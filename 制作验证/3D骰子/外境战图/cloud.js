// The scene is visible to players. Only sealed, compressed packets belong here.
// The recovery code stays in the GM tab and is never part of a transfer or map marker.
function campaignCloud({obr,host,volume,snapshot,validate,notify}){
 const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true})
 const random=n=>crypto.getRandomValues(new Uint8Array(n))
 function encode(bytes){
  let s=''
  for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192))
  return btoa(s).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
 }
 const decode=str=>Uint8Array.from(atob(str.replaceAll('-','+').replaceAll('_','/')),x=>x.charCodeAt(0))
 async function transform(data,stream){
  const input=new Blob([data]).stream().pipeThrough(stream),reader=input.getReader()
  const parts=[];let size=0
  for(;;){
   const {done,value}=await reader.read()
   if(done)break
   if((size+=value.length)>16000000){await reader.cancel();throw Error('存档过大')}
   parts.push(value)
  }
  return new Uint8Array(await new Blob(parts).arrayBuffer())
 }
 async function openKey(code){
  const m=/^WJ1\.([\w-]{16})\.([\w-]{43})$/.exec(code.trim())
  if(!m||encode(decode(m[2]))!==m[2])throw Error('请完整粘贴主持人接续码')
  const key=await crypto.subtle.importKey('raw',decode(m[2]),'AES-GCM',false,['encrypt','decrypt'])
  const name='cn.westmarch/cloud1/'+m[1]
  const algo=(iv,label)=>({name:'AES-GCM',iv,additionalData:enc.encode(name+'/'+label)})
  return {name,code:code.trim(),async seal(json,label){
   const iv=random(12),data=await transform(enc.encode(json),new CompressionStream('gzip'))
   const encrypted=await crypto.subtle.encrypt(algo(iv,label),key,data)
   return encode(iv)+encode(new Uint8Array(encrypted))
  },async read(text,label){
   try{
    if(typeof text!=='string'||text.length<38||text.length>800000)throw Error()
    const data=await crypto.subtle.decrypt(algo(decode(text.slice(0,16)),label),key,decode(text.slice(16)))
    return JSON.parse(dec.decode(await transform(data,new DecompressionStream('gzip'))))
   }catch{throw Error('无法读取存档，请核对接续码和场景，或使用交接包')}
  }}
 }
 let connection=null,version=0,timer,busy=false,changed=false,last='',refresh=()=>{},session=''
 let badge=null
 function paint(){
  if(!badge?.isConnected)return
  const c=connection
  badge.dataset.cloud=!c?'':c.fault?'warn':c.writing?(changed?'saving':'live'):'read'
  badge.title=last||'进度交接'
 }
 function indicator(b){badge=b;paint()}
 const supported=()=>!!(obr&&host()&&globalThis.crypto?.subtle&&globalThis.CompressionStream&&globalThis.DecompressionStream)
 function say(text){last=text;refresh();paint()}
 function ensure(v){
  if(v!==version||!host())throw Error('主持人或场景已切换')
 }
 async function readMap(v){
  if(!supported())throw Error('需在联网的 Owlbear 主持人端使用')
  ensure(v)
  if(await obr.player.getRole()!=='GM'||!await obr.scene.isReady())throw Error('请核对主持人权限和当前场景')
  const meta=await obr.scene.getMetadata()
  ensure(v)
  return meta
 }
 function join(meta,c,section,ref){
  if(!ref||!/^[\w-]{16}$/.test(ref.id)||!Number.isInteger(ref.n)||ref.n<1||ref.n>56)throw Error('云端分片引用无效')
  let body=''
  for(let i=0;i<ref.n;i++){
   const part=meta[c.name+'/'+section+'/'+ref.id+'/'+i]
   if(typeof part!=='string'||part.length>12500)throw Error('云端分片未到齐，请重新读取')
   body+=part
  }
  return body
 }
 async function decodeFile(meta,c){
  const head=meta[c.name]
  if(!head)throw Error('本场景没有此存档，请核对场景与接续码')
  const header=await c.read(head,'head')
  if(!Number.isSafeInteger(header.index)||header.index<1)throw Error('云端版本无效')
  const script=await c.read(join(meta,c,'book',header.book),'book')
  const progress=header.rest?await c.read(join(meta,c,'progress',header.rest),'progress'):header.progress
  const file={...progress,script}
  validate(file)
  return {file,head,header,script:JSON.stringify(script)}
 }
 async function storeBlob(v,c,label,value){
  const id=encode(random(12)),body=await c.seal(value,label),n=Math.ceil(body.length/12000)
  if(n>56)throw Error('压缩后超过本版云档容量，请使用交接文件')
  for(let i=0;i<n;i++){
   ensure(v)
   await obr.scene.setMetadata({[c.name+'/'+label+'/'+id+'/'+i]:body.slice(i*12000,(i+1)*12000)})
  }
  return {id,n}
 }
 function dispose(meta,c,section,ref){
  if(!ref)return
  for(let i=0;i<ref.n;i++)meta[c.name+'/'+section+'/'+ref.id+'/'+i]=null
 }
 function cache(){
  try{
   if(connection){
    const {code,header,target,writing}=connection
    sessionStorage.setItem(session,JSON.stringify({code,id:target,rev:header.index,writing}))
   }
   else if(session)sessionStorage.removeItem(session)
  }catch{}
 }
 const latest=c=>'第 '+c.header.index+' 版 · 第 '+(c.file.active+1)+' 场 · '+new Date(c.file.savedAt).toLocaleTimeString('zh-CN',{hour12:false})
 function conflict(c){
  c.writing=false;c.fault=true;c.accepted=null;changed=false;clearTimeout(timer)
  cache();say('另一端已有更新 · 自动保存已暂停，请预览最新版本')
  notify(last)
 }
 async function save(c,v,claim=false){
  const file=snapshot()
  if(volume()?.id!==c.target)throw Error('当前剧本已切换，暂停保存原剧')
  const {script,savedAt,...data}=file
  const content=JSON.stringify(script),key=JSON.stringify(data)
  if(!claim&&content===c.script&&key===c.progress){say('已同步 · '+latest(c));return}
  if(((await readMap(v))[c.name]||null)!==c.head){conflict(c);return}
  // Write new parts first. The previous head remains readable until the last write.
  const old=c.header,book=content===c.script?old.book:await storeBlob(v,c,'book',content)
  const packet={index:(old?.index||0)+1,book,progress:{...data,savedAt}}
  let head=await c.seal(JSON.stringify(packet),'head')
  if(head.length>12000){
   packet.rest=await storeBlob(v,c,'progress',JSON.stringify(packet.progress))
   delete packet.progress
   head=await c.seal(JSON.stringify(packet),'head')
  }
  const current=await readMap(v)
  if((current[c.name]||null)!==c.head){conflict(c);return}
  join(current,c,'book',book)
  if(packet.rest)join(current,c,'progress',packet.rest)
  c.sending=head
  try{
   await obr.scene.setMetadata({[c.name]:head})
   const proof=await readMap(v)
   if(proof[c.name]!==head){conflict(c);return}
   Object.assign(c,{file,head,header:packet,script:content,progress:key,writing:true,fault:false})
   cache();say('已同步 · '+latest(c))
   const remove={}
   if(old?.book.id&&book.id!==old.book.id)dispose(remove,c,'book',old.book)
   if(old?.rest)dispose(remove,c,'progress',old.rest)
   if(Object.keys(remove).length&&version===v)await obr.scene.setMetadata(remove).catch(()=>{})
  }finally{c.sending=null}
 }
 function mark(){
  if(!connection?.writing||!host())return
  changed=true;paint()
  clearTimeout(timer)
  timer=setTimeout(()=>flush(),900)
 }
 async function persist(c,v){
  clearTimeout(timer);changed=false
  try{await save(c,v)}
  catch(e){
   if(v!==version)return
   if(e.wait){mark();return}
   c.fault=true;c.writing=false;c.accepted=c.head;cache()
   say('同步暂停 · '+e.message+'。请重试或导出文件')
   notify(last)
  }
 }
 async function flush(){
  const c=connection,v=version
  if(!c?.writing||busy)return
  busy=true
  try{await persist(c,v)}
  finally{busy=false;refresh();if(changed)mark()}
 }
 async function load(c,v){
  const data=await decodeFile(await readMap(v),c)
  ensure(v)
  if(c.header&&data.header.index<c.header.index)throw Error('读取到过期版本，请稍后重试')
  Object.assign(c,data,{writing:false,fault:false})
  connection=c;cache();say('只读跟随 · '+latest(c))
 }
 function receive(meta){
  const c=connection,v=version
  if(!c||!meta||!Object.hasOwn(meta,c.name)||meta[c.name]===c.head||meta[c.name]===c.sending)return
  if(c.writing){conflict(c);return}
  if(!busy)load(c,v).catch(e=>{if(v===version)say(e.message)})
 }
 function reset(){
  clearTimeout(timer);version++;connection=null;changed=false;last='';refresh=()=>{};session=''
 }
 function start(scope){
  if(!scope||!supported())return
  session=scope+'/cloud-key'
  let info
  try{info=JSON.parse(sessionStorage.getItem(session))}catch{}
  if(!info?.code)return
  const v=version
  openKey(info.code).then(async c=>{
   await load(c,v)
   if(v===version&&info.writing&&info.id&&volume()?.id===info.id&&info.rev===c.header.index){
    // Never overwrite another device's edits on reload. Re-enable only for the same local copy.
    c.target=info.id;c.accepted=c.head
    say('已重新连接 · '+latest(c)+' · 核对进度后可接管自动保存')
   }
  }).catch(()=>{if(v===version)say('本标签页的接续码未找到对应存档，请核对场景')})
 }
 function mount(panel,preview){
  const add=(parent,tag,text='')=>{const n=document.createElement(tag);n.textContent=text;parent.append(n);return n}
  const view=add(panel,'details');view.className='cloudDesk'
  const line=add(view,'summary','云端实时存档')
  if(!supported()){
   add(view,'small','在联网的 Owlbear 主持人端打开同一场景即可使用。离线时请保存交接包。')
   return
  }
  add(view,'small','在当前场景保存加密剧本和进度。接续码能解锁未公开内容，仅私下交给接任主持人。换场景或关闭标签页前请另存交接包。')
  const status=add(view,'p');status.setAttribute('role','status')
  const code=add(view,'input');code.type='password';code.autocomplete='off';code.spellcheck=false
  code.placeholder='粘贴主持人接续码';code.setAttribute('aria-label','主持人接续码')
  const actions=add(view,'div')
  const controls=[]
  const btn=(label,fn)=>{
   const b=add(actions,'button',label);controls.push(b)
   b.onclick=async()=>{
    if(busy||!host())return
    busy=true
    const v=version
    try{refresh();await fn(v)}
    catch(e){if(v===version)say(e.message||'未能同步，请使用交接包')}
    finally{busy=false;refresh();if(changed)mark()}
   }
   return b
  }
  const create=btn('新建并自动保存',async v=>{
   if(!volume())throw Error('请先选定整剧')
   const c=await openKey('WJ1.'+encode(random(12))+'.'+encode(random(32)))
   ensure(v)
   c.head=null;c.target=volume().id
   say('正在保存首版…')
   await save(c,v,true)
   ensure(v)
   if(c.writing){connection=c;cache();say('已同步 · '+latest(c)+' · 请保管接续码');mark()}
  })
  const connect=btn('连接并预览',async v=>{
   const c=await openKey(code.value)
   await load(c,v);await preview(c.file,c.head)
  })
  const reveal=btn('显示接续码',()=>{code.type=code.type==='password'?'text':'password';if(code.type==='text')code.select()})
  const copy=btn('复制接续码',async()=>{
   try{await navigator.clipboard.writeText(connection.code);say('已复制 · 请勿发到公开频道')}
   catch{code.type='text';code.select();say('请按 Ctrl+C 复制，勿发到公开频道')}
  })
  const read=btn('预览最新',async v=>{const c=connection;await load(c,v);await preview(c.file,c.head)})
  const resume=btn('接管自动保存',async v=>{
   const c=connection,selected=volume()
   if(!selected||selected.id!==c.target)throw Error('先预览最新存档并确认接续，再接管写入')
   if(c.accepted!==c.head)throw Error('云端有新进度，请重新预览并接续')
   await save(c,v,true)
  })
  const pause=btn('暂停自动保存',()=>{connection.writing=false;connection.accepted=connection.head;changed=false;clearTimeout(timer);cache();say('已暂停 · '+latest(connection))})
  const push=btn('立即保存',v=>persist(connection,v))
  const leave=btn('断开连接',()=>{
   version++;clearTimeout(timer);connection=null;changed=false;cache()
   code.value='';code.type='password';say('已断开 · 云端保留原存档')
  })
  refresh=()=>{
   if(!view.isConnected)return
   const c=connection
   for(const b of controls)b.disabled=busy
   status.textContent=last||'尚未启用 · 默认只保存在本机'
   line.textContent='云端实时存档'+(c?c.writing?' · 自动':' · 只读':'')
   create.hidden=connect.hidden=!!c
   create.disabled=busy||!volume()
   code.readOnly=!!c
   if(c)code.value=c.code
   reveal.textContent=code.type==='text'?'隐藏接续码':'显示接续码'
   copy.hidden=reveal.hidden=leave.hidden=!c
   read.hidden=resume.hidden=!c||!!c.writing
   pause.hidden=push.hidden=!c?.writing
   if(c&&!c.writing&&c.accepted===c.head&&volume()?.id===c.target)resume.textContent=c.fault?'重试自动保存':'接管自动保存'
   else if(c&&!c.writing)resume.hidden=true
  }
  view.ontoggle=()=>{if(!view.open)code.type='password';refresh()}
  refresh()
 }
 async function verify(head){
  if(!head)return
  check(head)
  const meta=await readMap(version)
  check(head)
  if(meta[connection.name]!==head)throw Error('云端进度已变化，请重新预览')
 }
 function check(head){if(head&&(!connection||head!==connection.head))throw Error('云端进度已变化，请重新预览')}
 function adopted(head,id){
  if(head&&connection){connection.accepted=head;connection.target=id}
 }
 return {mark,receive,start,reset,mount,check,verify,adopted,indicator}
}
