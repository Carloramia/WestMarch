// OBR broadcast is room-wide. Only control messages, ephemeral public keys and
// ciphertext cross it. The OBR-authenticated connection identifies the sender.
function privateClues({obr,host,uid,scope,work,act,note,intel,learn,submit}){
 const channel='cn.westmarch/clue-v1',rsa={name:'RSA-OAEP',hash:'SHA-256'}
 const waiters=new Map(),invitations=new Map()
 const bytes=s=>new TextEncoder().encode(s)
 const encode=b=>btoa(String.fromCharCode(...new Uint8Array(b)))
 const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
 const binding=m=>bytes(JSON.stringify([channel,m.id,m.room,m.from,m.source,m.to,m.target]))
 const valid=c=>c&&typeof c.title==='string'&&c.title.trim()&&c.title.length<=80&&
   typeof c.text==='string'&&c.text.trim()&&c.text.length<=2400
 const label=p=>(p.name||'玩家')+' · '+p.id.slice(-6)+' / '+p.connectionId.slice(-4)
 const storage=()=>scope()+'/clue-book/'+(host()?'gm':'player')
 let generation=0,me=null,keys,off,refresh,listener
 function reset(){
  generation++
  off?.();off=null;keys=null;me=null;refresh=null;listener=null
  for(const pending of [...waiters.values()])pending.stop()
  waiters.clear();invitations.clear()
 }
 function active(s){return !!s&&s===me&&s.uid===uid()&&s.gm===host()&&s.room===obr.room.id}
 async function identity(){
  const [id,connectionId,role]=await Promise.all([obr.player.getId(),obr.player.getConnectionId(),obr.player.getRole()])
  return {id,connectionId,role}
 }
 async function checked(s){
  const user=await identity()
  return active(s)&&user.id===s.id&&user.connectionId===s.connectionId&&user.role===s.role
 }
 async function peer(s,id,connectionId){
  const players=await obr.party.getPlayers()
  if(!await checked(s))return
  const matches=players.filter(p=>p.connectionId===connectionId)
  if(matches.length===1&&matches[0].id===id&&matches[0].role===(s.gm?'PLAYER':'GM'))return matches[0]
 }
 async function start(){
  reset()
  const current=generation
  if(!obr?.broadcast||!uid()||!obr.room?.id||!globalThis.crypto?.subtle||!crypto.randomUUID)return
  try{
   const user=await identity()
   if(current!==generation||!user.id||!user.connectionId||user.role!==(host()?'GM':'PLAYER')||uid()!==obr.room.id+'/'+user.id)return
   off=obr.broadcast.onMessage(channel,event=>{receive(me,event).catch(()=>{})})
   me={...user,room:obr.room.id,uid:uid(),gm:host()};refresh?.()
  }catch{if(current===generation)me=null}
 }
 function records(){
  const history=JSON.parse(localStorage.getItem(storage())||'[]')
  if(!Array.isArray(history))throw Error('线索册读取失败')
  return history
 }
 function add(entry){
  const history=records()
  if(!history.some(v=>v.id===entry.id)){
   localStorage.setItem(storage(),JSON.stringify([entry,...history]))
   listener?.()
  }
 }
 function send(s,p,type,id,fields={}){
  if(!active(s))throw Error('连接已变化')
  const packet={type,id,room:s.room,from:s.id,source:s.connectionId,to:p.id,target:p.connectionId,...fields}
  if(bytes(JSON.stringify(packet)).length>15800)throw Error('线索过长，请分段投递')
  return obr.broadcast.sendMessage(channel,packet,{destination:'REMOTE'})
 }
 async function receive(s,{connectionId,data:m}){
  if(!active(s)||!m||m.source!==connectionId||m.target!==s.connectionId||m.to!==s.id||m.room!==s.room||
   typeof m.id!=='string'||m.id.length!==36||!['request','key','mail','ack','observe'].includes(m.type))return
  const p=await peer(s,m.from,connectionId)
  if(!p)return
  if(s.gm&&m.type==='observe'){
   {
    const read=()=>intel?.(p.id,m.viewer,m.stamp)
    const data=read()
    if(data)await deliver(s,p,{title:'行动',text:'情报',intel:data},()=>!!read())
    return
   }
  }
  if(m.type==='ack'||m.type==='key'){
   const w=waiters.get(m.id)
   if(w&&w.type===m.type&&w.id===p.id&&w.connection===connectionId&&
    (w.type!=='ack'||m.proof===w.proof))w.done(m)
   return
  }
  if(m.type==='request'){
   for(const [id,v] of invitations)if(v.until<Date.now())invitations.delete(id)
   if(invitations.size>=32||invitations.has(m.id))return
   const owner={source:m.source,from:m.from,until:Date.now()+30000}
   invitations.set(m.id,owner)
   keys??=crypto.subtle.generateKey({...rsa,modulusLength:2048,publicExponent:new Uint8Array([1,0,1])},false,['encrypt','decrypt'])
   const pair=await keys
   const pub=await crypto.subtle.exportKey('spki',pair.publicKey)
   if(active(s)&&invitations.get(m.id)===owner)await send(s,p,'key',m.id,{pub:encode(pub)})
   return
  }
  const invite=invitations.get(m.id)
  if(m.type!=='mail'||!invite||invite.until<Date.now()||invite.source!==m.source||invite.from!==m.from||!keys)return
  invitations.delete(m.id)
  const raw=await crypto.subtle.decrypt({name:'RSA-OAEP'},(await keys).privateKey,decode(m.wrapped))
  const aes=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt'])
  const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(m.iv),additionalData:binding(m)},aes,decode(m.body))
  const clue=JSON.parse(new TextDecoder().decode(plain))
  if(!valid(clue)||typeof clue.proof!=='string'||clue.proof.length!==36||!await checked(s))return
  // Only acknowledge durable receipt. Never reveal clue text in a toast.
  if(s.gm){
   if(!clue.order||clue.order.type!=='proposal')return
   await submit?.({data:clue.order,connectionId:p.connectionId})
   await send(s,p,'ack',m.id,{proof:clue.proof});return
  }
  if(clue.intel){
   learn?.(clue.intel)
   await send(s,p,'ack',m.id,{proof:clue.proof});return
  }
  try{add({id:m.id,title:clue.title,text:clue.text,who:label(p),time:Date.now()})}
  catch{note('线索未存入本机，请检查浏览器存储');return}
  note('收到私密线索 · 请查看个人线索册')
  await send(s,p,'ack',m.id,{proof:clue.proof})
 }
 function expect(s,p,type,id,run,proof){
  return new Promise(resolve=>{
   const done=value=>{
    if(waiters.get(id)!==w)return
    clearTimeout(timer);waiters.delete(id);resolve(value)
   }
   const w={id:p.id,connection:p.connectionId,type,proof,done,stop:()=>done(null)}
   waiters.set(id,w)
   const timer=setTimeout(w.stop,8000)
   Promise.resolve().then(run).catch(w.stop)
  })
 }
 async function deliver(s,p,clue,stillOpen){
  if(!s||(!s.gm&&!clue.order)||!await peer(s,p.id,p.connectionId))throw Error('请刷新并重新选择在线玩家')
  const id=crypto.randomUUID(),proof=crypto.randomUUID()
  const reply=await expect(s,p,'key',id,()=>send(s,p,'request',id))
  if(!reply||!active(s))throw Error('未建立私密通道，未发送内容。可复制后手动私发')
  const pub=await crypto.subtle.importKey('spki',decode(reply.pub),rsa,false,['encrypt'])
  const aes=await crypto.subtle.generateKey({name:'AES-GCM',length:256},true,['encrypt'])
  const raw=await crypto.subtle.exportKey('raw',aes)
  const wrapped=await crypto.subtle.encrypt({name:'RSA-OAEP'},pub,raw)
  const iv=crypto.getRandomValues(new Uint8Array(12))
  const route={id,room:s.room,from:s.id,source:s.connectionId,to:p.id,target:p.connectionId}
  const body=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:binding(route)},aes,bytes(JSON.stringify({...clue,proof})))
  if(!stillOpen()||!await peer(s,p.id,p.connectionId)||!stillOpen())throw Error('现场已变化，请重新核对')
  const receipt=await expect(s,p,'ack',id,()=>send(s,p,'mail',id,{iv:encode(iv),wrapped:encode(wrapped),body:encode(body)}),proof)
  if(!active(s))return
  const status=receipt?'已送达':'未确认 · 请先向玩家核实，避免重复发送'
  if(clue.intel||clue.order)return status
  try{add({id,...clue,who:label(p),time:Date.now(),status})}catch{return status+' · 未能保存本机记录'}
  return status
 }
 function open(clue){
  if(!uid()||!scope())return note('请等待房间身份就绪')
  const gm=host(),owner=uid(),stamp=generation
  const {area,status}=work(gm?'定向投递':'个人线索册')
  area.dataset.private='true'
  const panel=document.createElement('div');panel.className='clueDesk';area.append(panel)
  const current=()=>panel.isConnected&&stamp===generation&&owner===uid()&&gm===host()&&panel.closest('dialog')?.open!==false
  const el=(tag,text='')=>{const e=document.createElement(tag);e.textContent=text;return e}
  const book=el('div');book.className='clueBook'
  function redraw(){
   if(!current())return
   let list
   try{list=records()}catch{book.textContent='无法读取本机线索册';return}
   book.replaceChildren(el('b',(gm?'投递记录':'我的线索')+' · '+list.length))
   if(!list.length)book.append(el('small',gm?'尚无投递记录':'收到的线索会保存在这里'))
   for(const item of list){
    const row=el('details'),title=el('summary',item.title),time=new Date(item.time).toLocaleString()
    const remove=el('div')
    const erase=act('删除本机记录',()=>{
     remove.replaceChildren(act('确认删除',()=>{
      if(!current())return
      try{localStorage.setItem(storage(),JSON.stringify(records().filter(v=>v.id!==item.id)));redraw()}
      catch{status.textContent='删除失败，请检查本机存储'}
     }),act('取消',()=>remove.replaceChildren(erase)))
    })
    remove.append(erase)
    row.append(title,el('small',item.who+' · '+time),el('p',item.text))
    if(gm)row.append(el('small',item.status))
    row.append(remove);book.append(row)
   }
  }
  listener=redraw
  refresh=null
  if(gm){
   panel.innerHTML=`<label>收件玩家<select class="clueRecipient"><option value="">请选择一名玩家</option></select></label>
    <label>标题<input class="clueTitle" maxlength="80"></label>
    <label>私密正文<textarea class="clueText" rows="5" maxlength="2400"></textarea></label>
    <small class="clueRoute"></small><div class="clueActions"></div><div class="clueCheck"></div>`
   const q=sel=>panel.querySelector(sel),select=q('select'),title=q('input'),text=q('textarea')
   const check=q('.clueCheck'),hint=q('.clueRoute')
   title.value=clue?.title||'';text.value=clue?.text||''
   let players=[],request=0,busy=false
   const invalidate=()=>{check.replaceChildren();status.textContent=''}
   panel.oninput=invalidate;select.onchange=invalidate
   async function refreshPlayers(){
    if(!current()||busy)return
    const serial=++request,s=me
    invalidate();players=[];select.replaceChildren(new Option('请选择一名玩家',''))
    hint.textContent='未连接私密通道。可复制后自行私发'
    if(!active(s))return
    try{
     const peers=await obr.party.getPlayers()
     if(!current()||serial!==request||!await checked(s))return
     players=peers.filter(p=>p.id&&p.connectionId&&p.role==='PLAYER')
     for(const p of players)select.add(new Option(label(p),p.connectionId))
     hint.textContent=players.length?'仅所选连接可解密。送达表示已存入对方本机。':'暂无在线玩家，可刷新或手动私发'
    }catch{if(current())hint.textContent='无法获取玩家，可复制后自行私发'}
   }
   const review=act('核对收件人',()=>{
    if(!current()||busy)return
    const p=players.find(v=>v.connectionId===select.value)
    if(!p){status.textContent='请先选择一名在线玩家';return}
    const draft={title:title.value,text:text.value}
    if(!valid(draft)){status.textContent='请填写标题与正文，正文最多 2400 字';return}
    const s=me
    const confirm=act('确认私发',async()=>{
     if(!current()||busy||!confirm.isConnected||select.value!==p.connectionId||draft.title!==title.value||draft.text!==text.value)return
     busy=true;check.replaceChildren()
     status.textContent='正在核验收件连接…'
     for(const field of [select,title,text,review,reload,copy])field.disabled=true
     try{
      const result=await deliver(s,p,draft,current)
      if(current())status.textContent=result||'投递未确认'
     }catch{if(current())status.textContent='未建立私密通道或连接已变化。可刷新后核对或复制手动私发'}
     finally{busy=false;for(const field of [select,title,text,review,reload,copy])field.disabled=false;select.value=''}
    })
    check.replaceChildren(el('b','仅投给 '+label(p)),el('small',draft.title),confirm,act('取消',invalidate))
    confirm.scrollIntoView({block:'nearest'})
   })
   const reload=act('刷新玩家',refreshPlayers)
   const copy=act('复制手动私发',async()=>{
    if(!text.value.trim()){status.textContent='请先填写正文';return}
    try{
     await navigator.clipboard.writeText([title.value,text.value].filter(Boolean).join('\n'))
     status.textContent='已复制，尚未发送。请自行选择私聊窗口'
    }catch{text.focus();text.select();status.textContent='已选中正文，可手动复制'}
   })
   q('.clueActions').append(review,reload,copy)
   refresh=refreshPlayers;refreshPlayers()
  }
  panel.append(book,el('small','内容保存在本机浏览器，同一设备的使用者可能看到。删除仅影响本机。'))
  redraw()
 }
 async function observe(viewer,stamp){
  const s=me;if(!s||s.gm)return
  const gm=(await obr.party.getPlayers()).find(p=>p.role==='GM')
  if(gm&&active(s))await send(s,gm,'observe',crypto.randomUUID(),{viewer,stamp})
 }
 async function order(message){
  const s=me,gm=(await obr.party.getPlayers()).find(p=>p.role==='GM')
  if(!s||s.gm||!gm||!active(s))throw Error('主持人未连接')
  return deliver(s,gm,{title:'行动',text:'提案',order:message},()=>active(s))
 }
 return {start,reset,open,observe,order}
}
