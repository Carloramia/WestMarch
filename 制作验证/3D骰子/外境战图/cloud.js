// The scene is visible to players. Only sealed, compressed packets belong here.
// The recovery code stays in the GM tab and is never part of a transfer or map marker.
function campaignCloud({obr,host,volume,snapshot,validate,notify,trial=false,clearTrial=()=>{}}){
 let rehearsal=null
 const prefix=trial?'WJT':'WJ1'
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
  const m=/^WJ[1T]\.([\w-]{16})\.([\w-]{43})$/.exec(code.trim())
  if(m&&!code.trim().startsWith(prefix+'.'))throw Error(trial?'演练只能使用试存码':'试存码请在联机试存中使用')
  if(!m||encode(decode(m[2]))!==m[2])throw Error('请完整粘贴主持人接续码')
  const key=await crypto.subtle.importKey('raw',decode(m[2]),'AES-GCM',false,['encrypt','decrypt'])
  const name=(trial?'cn.westmarch/rehearsal1/':'cn.westmarch/cloud1/')+m[1]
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
 let badge=null,edits=0
 function statusText(){
  const c=connection
  if(c?.writing&&(changed||c.saving))return (changed?'有进度待同步':'正在同步')+' · 上次'+latest(c)
  return last
 }
 function paint(){
  if(!badge?.isConnected)return
  const c=connection
  badge.dataset.cloud=!c?'':c.fault?'warn':c.writing?(changed||c.saving?'saving':'live'):'read'
  badge.title=statusText()||'进度交接'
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
  if(!session)return
  try{
   if(connection){
    const {code,target,writing,accepted,head}=connection
    // Keep the exact acknowledged revision in this tab, never write authority.
    // A revision number alone cannot distinguish simultaneous updates.
    const checked=writing||accepted===head
    sessionStorage.setItem(session,JSON.stringify(checked?{code,id:target,head}:{code}))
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
  // Even an unchanged local copy needs a live head check before reporting success.
  if(((await readMap(v))[c.name]||null)!==c.head){conflict(c);return}
  if(!claim&&content===c.script&&key===c.progress){say('已同步 · '+latest(c));return}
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
  edits++
  if(!connection?.writing||!host())return
  changed=true;refresh();paint()
  clearTimeout(timer)
  timer=setTimeout(()=>flush(),900)
 }
 async function persist(c,v){
  clearTimeout(timer);changed=false;c.saving=true;refresh();paint()
  try{await save(c,v)}
  catch(e){
   if(v!==version)return
   if(e.drill){say(e.message);return}
   if(e.wait){mark();return}
   c.fault=true;c.writing=false;c.accepted=c.head;cache()
   say('同步暂停 · '+e.message+'。请重试或导出文件')
   notify(last)
  }finally{c.saving=false;paint()}
 }
 async function flush(){
  const c=connection,v=version
  if(!c?.writing||busy)return
  busy=true
  try{await persist(c,v)}
  finally{busy=false;refresh();if(changed)mark()}
 }
 async function load(c,v,restore){
  const data=await decodeFile(await readMap(v),c)
  ensure(v)
  if(c.header&&data.header.index<c.header.index)throw Error('读取到过期版本，请稍后重试')
  Object.assign(c,data,{writing:false,fault:false})
  const matched=restore?.id&&volume()?.id===restore.id&&restore.head===c.head
  if(matched){c.target=restore.id;c.accepted=c.head}
  connection=c;cache()
  say(matched?'已重新连接 · '+latest(c)+' · 核对进度后可接管自动保存':'只读跟随 · '+latest(c))
 }
 function receive(meta){
  rehearsal?.receive(meta)
  const c=connection,v=version
  if(!c||!meta)return
  // Some clients omit deleted keys, others deliver an explicit undefined.
  // Confirm absence against the scene before dropping a peer's trial preview.
  if(trial&&meta[c.name]==null&&!c.cleaning){
   readMap(v).then(map=>{
    if(v!==version||c!==connection||c.cleaning||map[c.name]!=null)return
    version++;clearTimeout(timer);connection=null;changed=false;clearTrial()
    say('另一端已清理本次试存 · 正式存档未变')
   }).catch(()=>{})
   return
  }
  if(!Object.hasOwn(meta,c.name)||meta[c.name]===c.head||meta[c.name]===c.sending)return
  if(c.writing){conflict(c);return}
  if(!busy)load(c,v).catch(e=>{if(v===version)say(e.message)})
 }
 function reset(){
  rehearsal?.reset();rehearsal=null
  clearTimeout(timer);version++;connection=null;changed=false;last='';refresh=()=>{};session=''
 }
 function start(scope){
  if(!scope||!supported())return
  session=scope+'/cloud-key'
  let info
  try{info=JSON.parse(sessionStorage.getItem(session))}catch{}
  if(!info?.code)return
  const v=version
  openKey(info.code).then(c=>load(c,v,info)).catch(()=>{if(v===version)say('本标签页的接续码未找到对应存档，请核对场景')})
 }
 function mount(panel,preview,invalidate=()=>{}){
  const add=(parent,tag,text='')=>{const n=document.createElement(tag);n.textContent=text;parent.append(n);return n}
  const view=add(panel,'details');view.className='cloudDesk'
  const line=add(view,'summary','云端实时存档')
  if(!supported()){
   add(view,'small','在联网的 Owlbear 主持人端打开同一场景即可使用。离线时请保存交接包。')
   return
  }
  if(!trial){
   const practice=add(view,'button','联机试存')
   practice.type='button'
   practice.onclick=()=>{
    if(!host()||!view.isConnected)return
    const sandbox=add(panel,'section')
    sandbox.className='cloudTrial'
    view.after(sandbox)
    if(!rehearsal)rehearsal=cloudRehearsal({obr,host,validate,notify})
    rehearsal.mount(sandbox)
    practice.hidden=true
    view.open=false
   }
  }
  add(view,'small',trial?'仅操作占位剧本。请留在本场景，另一端也打开「联机试存」，粘贴试存码。':'在当前场景保存加密剧本和进度。接续码能解锁未公开内容，仅私下交给接任主持人。换场景或关闭标签页前请另存交接包。')
  const status=add(view,'p');status.setAttribute('role','status')
  const code=add(view,'input');code.type='password';code.autocomplete='off';code.spellcheck=false
  code.placeholder='粘贴主持人接续码';code.setAttribute('aria-label','主持人接续码')
  if(trial){
   code.placeholder='粘贴另一端的试存码'
   code.setAttribute('aria-label','联机试存码')
  }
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
  const create=btn(trial?'发起试存':'新建并自动保存',async v=>{
   if(!volume())throw Error('请先选定整剧')
   const c=await openKey(prefix+'.'+encode(random(12))+'.'+encode(random(32)))
   ensure(v)
   c.head=null;c.target=volume().id
   say('正在保存首版…')
   const start=edits
   await save(c,v,true)
   ensure(v)
   if(c.writing){
    connection=c;cache();say('已同步 · '+latest(c)+' · 请保管接续码')
    if(edits!==start)mark()
   }
  })
  const connect=btn(trial?'读取试存':'连接并预览',async v=>{
   invalidate();const c=await openKey(code.value)
   await load(c,v);await preview(c.file,c.head)
  })
  const reveal=btn('显示接续码',()=>{code.type=code.type==='password'?'text':'password';if(code.type==='text')code.select()})
  const copy=btn(trial?'复制试存码':'复制接续码',async()=>{
   try{await navigator.clipboard.writeText(connection.code);say('已复制 · 请勿发到公开频道')}
   catch{code.type='text';code.select();say('请按 Ctrl+C 复制，勿发到公开频道')}
  })
  const read=btn('预览最新',async v=>{invalidate();const c=connection;await load(c,v);await preview(c.file,c.head)})
  const resume=btn('接管自动保存',async v=>{
   const c=connection,selected=volume()
   if(!selected||selected.id!==c.target)throw Error('先预览最新存档并确认接续，再接管写入')
   if(c.accepted!==c.head)throw Error('云端有新进度，请重新预览并接续')
   const start=edits
   await save(c,v,true)
   if(c.writing&&edits!==start)mark()
  })
  const pause=btn('暂停自动保存',()=>{
   const pending=changed
   connection.writing=false;connection.accepted=connection.head;changed=false;clearTimeout(timer);cache()
   say((pending?'已暂停 · 本机有待同步进度 · 上次':'已暂停 · ')+latest(connection))
  })
  const push=btn('立即保存',v=>persist(connection,v))
  const leave=btn('断开连接',()=>{
   version++;clearTimeout(timer);connection=null;changed=false;cache()
   if(trial)clearTrial()
   code.value='';code.type='password';say('已断开 · 云端保留原存档')
  })
  const clean=trial&&btn('清理本次试存',async v=>{
   const c=connection
   const meta=await readMap(v)
   if(meta[c.name]!=null){
    await decodeFile(meta,c)
    const update={}
    for(const k of Object.keys(meta))if(k===c.name||k.startsWith(c.name+'/'))update[k]=undefined
    ensure(v)
    c.writing=false;c.cleaning=true;clearTimeout(timer)
    try{
     await obr.scene.setMetadata(update)
     const proof=await readMap(v)
     if(Object.keys(update).some(k=>proof[k]!=null))throw Error('试存清理尚未同步，请稍后重试')
    }finally{c.cleaning=false}
   }
   version++;connection=null;changed=false;code.value='';code.type='password'
   clearTrial()
   say('已清理本次试存 · 正式存档未变')
  })
  refresh=()=>{
   if(!view.isConnected)return
   const c=connection
   for(const b of controls)b.disabled=busy
   status.textContent=statusText()||'尚未启用 · 默认只保存在本机'
   if(clean)clean.hidden=!c
   line.textContent=(trial?'试存通道':'云端实时存档')+(c?c.writing?' · 自动':' · 只读':'')
   create.hidden=connect.hidden=!!c
   create.disabled=busy||!volume()
   if(trial&&!c&&code.readOnly){code.value='';code.type='password'}
   code.readOnly=!!c
   if(c)code.value=c.code
   reveal.textContent=code.type==='text'?'隐藏接续码':'显示接续码'
   copy.hidden=reveal.hidden=leave.hidden=!c
   read.hidden=resume.hidden=!c||!!c.writing
   pause.hidden=push.hidden=!c?.writing
   if(c&&!c.writing&&c.accepted===c.head&&volume()?.id===c.target)resume.textContent=c.fault?'重试自动保存':'接管自动保存'
   else if(c&&!c.writing)resume.hidden=true
  }
  if(trial)view.open=true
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
  if(head&&connection){connection.accepted=head;connection.target=id;cache();refresh()}
 }
 return {mark,receive,start,reset,mount,check,verify,adopted,indicator,canAdvance:()=>connection?.writing&&!busy}
}

// Per-tab throwaway book. Use the real transport and importer, without picking up
// any active campaign, scene roster, stage, session key or local recovery point.
function cloudRehearsal({obr,host,validate,notify}){
 const script=scriptDemo()
 script.name='联机试存 · 占位剧本'
 const scene=()=>({id:'',mode:'待机',atmosphere:'',music:'',round:0,count:0})
 const file={format:'westmarch/handoff-2',savedAt:Date.now(),script,active:0,
  positions:script.scenes.map(()=>({index:0,last:''})),facts:[],waiting:null,stage:scene(),history:[],
  source:{series:crypto.randomUUID(),room:'',stamp:'',batches:[],skipped:0}}
 let volume=validate(file).volume
 let current=file
 const snapshot=()=>({...current,savedAt:Date.now()})
 let discardPreview=()=>{}
 const channel=campaignCloud({obr,host,volume:()=>volume,snapshot,validate,notify,trial:true,clearTrial:()=>discardPreview()})
 function mount(panel){
  const add=(tag,title)=>{const n=document.createElement(tag);n.textContent=title;panel.append(n);return n}
  add('strong','联机试存 · 不改本机战役')
  const local=add('small','')
  const describe=f=>'第 '+(f.active+1)+' 场 · 第 '+(f.positions[f.active].index+1)+' 步'
  const paint=()=>local.textContent='本端　'+describe(current)
  paint()
  let preview=null,stamp=''
  channel.mount(panel,(file,head)=>{
   preview=file;stamp=head
   confirm.hidden=false
   readout.textContent='另一端　'+describe(file)+' · '+file.script.scenes[file.active].plan.name
  })
  const readout=add('p','发起端推进一步，等版号更新。接收端读取、确认后再接管。')
  const confirm=add('button','确认试接')
  confirm.hidden=true
  discardPreview=()=>{
   preview=null;stamp='';confirm.hidden=true
   readout.textContent='可发起新的试存或读取另一端的试存码。'
  }
  confirm.onclick=async()=>{
   if(!preview||confirm.disabled||!host())return
   confirm.disabled=true
   try{
    const data=validate(preview)
    await channel.verify(stamp)
    if(!panel.isConnected||data.file!==preview)throw Error('预览变化，请重新读取')
    current=structuredClone(data.file);volume=data.volume
    channel.adopted(stamp,volume.id);paint();confirm.hidden=true
    readout.textContent='试接成功 · '+describe(current)+' · 可接管自动保存'
   }catch(e){readout.textContent=e.message}
   finally{confirm.disabled=false}
  }
  add('button','推进试存一步').onclick=()=>{
   if(!channel.canAdvance()){readout.textContent='请在写入端操作，或先确认试接并接管。';return}
   const i=current.active,position=current.positions[i]
   if(++position.index>=current.script.scenes[i].plan.steps.length){
    current.active=(i+1)%current.positions.length
    current.positions[current.active].index=0
   }
   paint();channel.mark()
   readout.textContent='请等待版号更新，再到另一端预览最新进度。'
  }
  add('small','本端演练进度在页面关闭后丢弃。结束前在任一端点「清理本次试存」。')
 }
 return {mount,receive:channel.receive,reset:channel.reset}
}
