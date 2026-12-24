// Basic proposals are public. Custom moves use the private channel. Only the room transport identifies its sender.
// GM drafts stay local until publish(), including when an acknowledgement is sent.
function actionExchange({obr,tools,context,channel,update,note}){
 const inbox=[],sent=new Map(),accepted=new Map(),timeouts=new Map()
 let peers=[],generation=0,serial=Promise.resolve()
 const remote=data=>obr.broadcast.sendMessage(channel,data,{destination:'REMOTE'})
 function reset(){peers=[];clear()}
 function clear(){
  generation++;inbox.length=0;sent.clear();accepted.clear()
  for(const t of timeouts.values())clearTimeout(t)
  timeouts.clear()
 }
 function party(list){peers=Array.isArray(list)?list.filter(p=>p?.connectionId&&p.id):[]}
 async function connect(){
  if(!obr)return
  const version=generation
  const list=await obr.party.getPlayers().catch(()=>[])
  if(version===generation)party(list)
 }
 if(obr)obr.party.onChange(party)
 function roster(){
  return Array.from(new Map(peers.filter(p=>p.role==='PLAYER').map(p=>[p.id,p])).values())
 }
 function name(id){
  const p=peers.find(p=>p.id===id)
  return p?(p.name||'玩家')+' · '+id.slice(-5):'离线 · '+id.slice(-5)
 }
 const slotKey=(actor,slot)=>slot?JSON.stringify([actor,slot]):actor
 const bySlot=(actor,slot)=>sent.get(slotKey(actor,slot))
 const issue=p=>tools.issue(p,context())
 function ack(p,status,reason=''){
  if(!obr||!p.sender)return
  const change=p.adjusted?{target:p.target,kind:p.kind,move:typeof hiddenMove==='function'&&hiddenMove(p)?'未知技能':p.move,motif:'素描'}:null
  remote({type:'receipt',to:p.sender,id:p.id,actor:p.actor,status,reason,change}).catch(()=>note('回执发送失败，请让玩家核对行动'))
 }
 function clearTimer(id){clearTimeout(timeouts.get(id));timeouts.delete(id)}
 function set(p,status,reason=''){
  clearTimer(p.id);p.status=status;p.reason=reason
 }
 function remove(p,status,reason,edit){
  const i=inbox.indexOf(p)
  if(i<0)return
  inbox.splice(i,1)
  if(edit&&edit!==p){
   const {target,kind,move,motif}=edit
   Object.assign(p,{target,kind,move,motif,adjusted:true})
   reason='主持人已调整'
  }
  if(status==='accepted')accepted.set(slotKey(p.actor,p.kind==='防御'?'@guard':p.slot),p)
  ack(p,status,reason)
 }
 function closeRound(){
  for(const p of inbox.slice())remove(p,'expired','本轮已开始结算')
  for(const p of accepted.values())ack(p,'locked','本轮已开始结算')
  accepted.clear()
 }
 function afterPublish(payload){
  for(const [actor,p] of accepted){
   if(p.round<=payload.round||tools.matched(payload.units.find(u=>u.id===p.actor),p)){
    ack(p,'locked');accepted.delete(actor)
   }
  }
 }
 function changed(){
  const {state}=context()
  for(const [actor,p] of accepted){
   const u=state.units.find(u=>u.id===p.actor)
   if(!tools.matched(u,p)||tools.controller(u,state)!==p.user){
    ack(p,'returned','主持人已修改编排');accepted.delete(actor)
   }
  }
 }
 function sync(state,user){
  for(const [actor,p] of sent){
   const u=state.units.find(v=>v.id===p.actor)
   if(p.reset!==(state.resetId||'')||!u){clearTimer(p.id);sent.delete(actor);continue}
   if(p.round<=state.round){
    if(p.round<state.round){clearTimer(p.id);sent.delete(actor);continue}
    const attack=['交锋','拦截'].includes(p.kind)
    const completed=state.log.some(l=>l.ids.includes(p.actor)&&l.ids.includes(p.target)&&(!p.slot||l.points?.[l.ids.indexOf(p.actor)]===p.slot))
    if(['locked','accepted'].includes(p.status)){
     if(completed||!attack&&!state.cast)set(p,'done')
     else if(state.cast||tools.matched(u,p))set(p,'locked')
     else set(p,'expired','未在本轮结算')
    }else if(tools.open(p)){
     set(p,'expired','本轮已结束')
    }
   }else if(tools.controller(u,state)!==user){clearTimer(p.id);sent.delete(actor)}
   else if(['accepted','pending','unconfirmed','sending'].includes(p.status)&&tools.matched(u,p))set(p,'locked')
   else if(p.status==='locked'&&!tools.matched(u,p))set(p,'returned','已更改，请核对')
  }
 }
 async function send(proposal,cancel=false){
  const ctx=context(),{user,valid,state,stamp,blocked}=ctx
  if(blocked)throw Error('结算中，请稍后再试')
  if(!stamp)throw Error('请等待主持人发布编队')
  const actor=proposal.actor,key=slotKey(actor,proposal.kind==='防御'?'@guard':proposal.slot),previous=sent.get(key)
  const p=cancel?previous:{...proposal,user,id:crypto.randomUUID(),round:tools.next(state),reset:state.resetId||''}
  if(cancel&&(!p||!['pending','unconfirmed'].includes(p.status)))throw Error('当前提案无法撤回')
  if(!cancel){
   if(!valid(proposal))throw Error('请选择有效的行动与目标')
   const err=tools.issue(p,ctx)
   if(err)throw Error(err)
  }
  if(previous)clearTimer(previous.id)
  sent.set(key,p)
  set(p,cancel?'withdrawing':'sending')
  timeouts.set(p.id,setTimeout(()=>{
   if(sent.get(key)!==p)return
   set(p,'unconfirmed');update()
  },5500))
  update()
  try{
   const message={type:cancel?'withdraw':'proposal',id:p.id,actor,stamp,round:p.round,reset:p.reset}
   if(!cancel)message.proposal=proposal
   if(!cancel&&ctx.privateOrder&&(hiddenMove(proposal)||proposal.motif&&proposal.motif!=='素描'))await ctx.privateOrder(message)
   else await remote(message)
  }catch(e){
   if(sent.get(key)===p){set(p,'unconfirmed','发送失败');update()}
   throw Error('提案发送失败，请重试')
  }
 }
 async function receive({data:d,connectionId},version){
  if(!d||!connectionId||typeof d.id!=='string'||d.id.length>80||typeof d.actor!=='string')return
  if(!peers.some(p=>p.connectionId===connectionId))await connect()
  if(version!==generation)return
  const from=peers.find(p=>p.connectionId===connectionId)
  const {host,stamp,blocked,valid,state,connection}=context()
  if(!host){
   const p=[...sent.values()].find(x=>x.actor===d.actor&&x.id===d.id)
   if(from?.role!=='GM'||d.type!=='receipt'||d.to!==connection||!p||p.id!==d.id)return
   if(!['pending','withdrawn','accepted','returned','locked','expired'].includes(d.status))return
   if(['done','expired'].includes(p.status)||p.status==='locked'&&['pending','accepted'].includes(d.status))return
   if(d.change&&['accepted','locked'].includes(d.status)){
    const {target,kind,move,motif}=d.change
    if(valid({actor:p.actor,target,kind,move,motif}))Object.assign(p,{target,kind,move,motif})
   }
   set(p,d.status,typeof d.reason==='string'?d.reason.slice(0,96):'')
   update();note(tools.receipt(p))
   return
  }
  if(!['proposal','withdraw'].includes(d.type))return
  const p={id:d.id,actor:d.actor,sender:connectionId,user:from?.id,round:d.round,reset:d.reset}
  if(!from||from.role!=='PLAYER')return ack(p,'returned','未识别到在线玩家，请重试')
  if(blocked||d.round!==tools.next(state)||d.reset!==(state.resetId||''))return ack(p,'expired','本轮已结束')
  const old=inbox.find(x=>x.user===p.user&&x.actor===p.actor&&(d.type==='withdraw'?x.id===p.id:(x.kind==='防御')===(d.proposal?.kind==='防御')&&(x.slot||'')===(d.proposal?.slot||'')))
  if(d.type==='withdraw'){
   if(old?.id===p.id){remove(old,'withdrawn');update()}
   else ack(p,[...accepted.values()].some(v=>v.id===p.id&&v.user===p.user)?'accepted':'returned','提案已处理，请核对编排')
   return
  }
  if(!stamp||d.stamp!==stamp)return ack(p,'returned','编队已更新，请重选')
  if(!valid(d.proposal)||d.proposal.actor!==p.actor)return ack(p,'returned','无效行动')
  const {move,kind,target,motif,slot,aim}=d.proposal
  if(typeof aim==='string'&&typeof slot==='string')Object.assign(p,{slot,aim})
  if(Number.isInteger(d.proposal.card)&&d.proposal.card>=0&&d.proposal.card<6)p.card=d.proposal.card
  Object.assign(p,{move:kind==='防御'?'防御':move,kind,target,motif})
  const error=issue(p)
  if(error)return ack(p,'returned',error)
  if(old)remove(old,'returned','已替换为新的提案')
  inbox.push(p);ack(p,'pending');update()
 }
 if(obr)obr.broadcast.onMessage(channel,event=>{
  const version=generation
  serial=serial.then(()=>{if(version===generation)return receive(event,version)}).catch(()=>note('无法处理行动消息，请重新提交'))
 })
 return {bySlot,receivePrivate:event=>receive(event,generation),inbox,sent,remove,issue,name,roster,connect,send,sync,reset,clear,changed,afterPublish,closeRound}
}
