// Shared turn rules and view models. No DOM or Owlbear calls.
function roundTools(){
 const next=s=>(s.round||0)+1
 const controller=(u,s)=>u?.delegate?.round===next(s)?u.delegate.id:u?.pilot||''
 const open=p=>p&&['sending','pending','withdrawing','accepted','unconfirmed'].includes(p.status)
 const matched=(u,p)=>p.kind==='防御'?!!u?.guard:!!u&&[u,...(u.extra||[])].some(a=>(p.aim==null||(a===u?'':a.id)===p.slot&&a.aim===p.aim)&&a.kind===p.kind&&(a.move===p.move||a.move==='未知技能')&&(a.target||a.object||'')===p.target)
 const label={sending:'发送中',pending:'待主持人确认',accepted:'已采纳 · 等待发布',locked:'已锁定',returned:'已退回',withdrawn:'已撤回',withdrawing:'撤回中',expired:'已过期',done:'已结算',unconfirmed:'未收到回执 · 可重发'}
 function receipt(entry){
  if(!entry)return ''
  return [label[entry.status],entry.reason].filter(Boolean).join(' · ')
 }
 function issue(p,ctx){
  const {state,token,check}=ctx,u=state.units.find(v=>v.id===p.actor)
  if(p.round!==next(state)||p.reset!==(state.resetId||''))return '本轮已结束'
  if(!u||!token(p.actor))return '行动者已离场'
  if(!p.user||controller(u,state)!==p.user)return '控制权已变更'
  if(u.down)return '行动者已倒地'
  if(p.target&&!token(p.target))return '目标已离场'
  if(p.kind==='交锋'||p.kind==='拦截'){
   const v=state.units.find(v=>v.id===p.target)
   if(!v||u.side===v.side)return '目标不在对方编队'
   if(p.aim!=null){
    if(p.slot&&!u.extra?.some(a=>a.id===p.slot))return '行动点已撤回'
    if(p.aim&&!v.extra?.some(a=>a.id===p.aim))return '目标行动已撤回'
   }
   return check(u,v,p.move)
  }
  return ''
 }
 function summary(s,units,problem,proposals){
  const rows=units.filter(u=>!u.down).map(u=>{
   const proposal=proposals.find(p=>p.actor===u.id)
   const error=problem(u)
   const ready=!!(u.guard||u.target||u.extra?.length||u.kind&&!['交锋','拦截'].includes(u.kind))&&!error
   return {id:u.id,player:!!controller(u,s),ready,error,proposal}
  })
  const tally=group=>[group.filter(r=>r.ready).length,group.length].join('/')
  return {rows,players:tally(rows.filter(r=>r.player)),gm:tally(rows.filter(r=>!r.player)),
   invalid:rows.filter(r=>r.error),idle:rows.filter(r=>!r.ready&&!r.error)}
 }
 function pendingSides(l){
  const first=l?.win>=0?1-l.win:0
  return [first,1-first].filter(i=>l?.estimate?.[i]&&(!l.hits?.[i]||l.hits[i].damage===''))
 }
 const pending=l=>pendingSides(l)[0]??-1
 // A compact copy of previous outcomes keeps unresolved estimates available
 // after the full dice log rotates. Previously confirmed entries can be trimmed.
 function archive(s){
  const rows=[...(s.past||[])]
  for(const [index,l] of s.log.entries()){
   if(!l.estimate?.some(Boolean)&&!l.hits?.some(Boolean))continue
   const {ids,names,tot,win,estimate,hits,record,direct}=l
   rows.push({record:record||JSON.stringify([s.round,index,ids,l.pools]),round:s.round,index,ids,names,tot,win,estimate,hits,direct})
  }
  return rows.filter((l,i)=>pending(l)>=0||i>=rows.length-12)
 }
 function fit(payload,limit=14500){
  const size=()=>new TextEncoder().encode(JSON.stringify(payload)).length
  while(size()>limit){
   const i=(payload.past||[]).findIndex(l=>pending(l)<0)
   if(i<0)throw Error('战局记录过大，请先处理待裁定伤害或精简公开资料')
   payload.past.splice(i,1)
  }
  return payload
 }
 function shouldPause(rule,step,tot,participants,resolveActor){
  if(!rule||rule.type==='off')return false
  // Older saves kept the first menu choice in actor even for unfiltered rules.
  const bound=rule.type==='actor'?rule.actor:rule.only
  if(bound&&!participants.includes(resolveActor(bound)))return false
  switch(rule.type){
   case 'actor':return !!bound
   case 'nth':return step===rule.n
   case 'tie':return tot[0]===tot[1]
   case 'gap':return Math.abs(tot[0]-tot[1])<=rule.n
   case 'low':return Math.min(...tot)<=rule.n
   default:return false
  }
 }
 return {shouldPause,next,controller,open,matched,label,receipt,issue,summary,pending,pendingSides,archive,fit}
}
