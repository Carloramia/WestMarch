// The popover is a local view. Only the main action can commit or propose orders.
const ordersKey=new URLSearchParams(location.search).get('wmOrders')
function ordersWindow(){
 document.body.replaceChildren()
 document.body.className='orderWindow'
 const bc=new BroadcastChannel(ordersKey)
 bc.onmessage=orderCard(document.body,bc)
 bc.postMessage({action:'ready'})
}
// Reuse the very same controls on the local rehearsal map and in the Owlbear popover.
function orderCard(container,bc){
 const box=document.createElement('article')
 container.append(box)
 let last='',view
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&view&&!document.querySelector('dialog[open]'))bc.postMessage({action:'close',version:view.version})
 })
 return ({data})=>{
  if(!Array.isArray(data?.buttons))return
  const serial=JSON.stringify(data)
  if(serial===last)return
  last=serial;view=data
  box.replaceChildren()
  const line=(type,text)=>{
   const el=document.createElement(type);el.textContent=text;box.append(el);return el
  }
  const send=(action)=>bc.postMessage({action,version:data.version})
  const close=line('button','×')
  close.setAttribute('aria-label','关闭地图指令')
  close.onclick=()=>send('close')
  line('strong',data.name)
  line('small',data.info)
  for(const [action,label,disabled,detail] of data.buttons){
   const b=line('button',label);b.disabled=disabled;b.onclick=()=>send(action)
   if(action==='commit')b.className='primary'
   if(action.startsWith('target:')){
    b.className='aimChoice'
    const tag=document.createElement('span');tag.textContent=detail;b.append(tag)
   }
  }
  box.parentNode.scrollTop=0
  bc.postMessage({action:'fit',height:box.offsetHeight,version:data.version})
 }
}
function mapOrders({obr,stage,tactical,read,unit,title,token,own,note,submit,changed,highlight,endArrow,pickTarget,guideAim}){
 if(!stage.localCard&&(!obr||!window.BroadcastChannel))return {select(){},refresh(){},clear(){},aiming:()=>false}
 const id='wm.orders.'+crypto.randomUUID(),bc=stage.localCard||new BroadcastChannel(id)
 let actor='',target='',move='',version=0,queue=Promise.resolve(),sending=false,warning=''
 const can=u=>read().host||own()?.id===u.id
 const list=()=>read().units.filter(u=>token(u.id))
 const choice=u=>tactical.options(u).find(m=>m.name===move)
 function clear(){
  if(!actor)return
  if(move)endArrow(false)
  actor=target=move=warning='';version++
  tactical.showAim()
  guideAim(null)
  stage.badges([])
  if(stage.localCard)return stage.hideCard()
  queue=queue.then(()=>obr.popover.close(id)).catch(()=>{})
 }
 function refresh(){
  if(!actor)return
  const u=unit(actor),v=unit(target)
  if(!u||!token(actor)||read().blocked)return clear()
  const aiming=!!move
  if(!can(u)||u.down||!choice(u))move=target=''
  if(!v||!token(target)||v.side===u.side)target=''
  const m=choice(u),buttons=[]
  tactical.showAim(actor,m,target)
  const enemies=m?.range?list().filter(t=>t.side!==u.side).map(t=>({t,x:tactical.check(u,t,m)})):[]
  const count=enemies.filter(e=>!e.x.error).length
  guideAim(m?{actor,move:m.name,target,count,range:m.range,error:target?tactical.issue(u,v,m):''}:null)
  // Rank, cover and eligibility can change while the same token stays selected.
  if(aiming){
   if(m&&target&&!tactical.issue(u,v,m))highlight(actor,target,m)
   else endArrow(false)
  }
  let info=['拼点 '+sign(u.mod),unitCondition(u),u.fx,u.move,u.target&&token(u.target)?'→ '+title(u.target):''].filter(Boolean).join(' · ')
  if(!can(u))info=[info,u.skill,'仅查看 · 选择自己的棋子下令'].filter(Boolean).join('\n')
  else if(!u.down){
   if(m&&!m.range){
    info='防御 · 放弃本轮攻击，每次受击预计减伤 1'
    buttons.push(['commit',read().host?'确认防御':'提交给主持人',sending],['back','重选招式'])
   }else if(m){
    const err=target?tactical.issue(u,v,m):''
    const match=target&&!err?(v.target===actor?'双方对拼':v.kind==='防御'?'单向攻击 · 对方防御':'单向攻击'):''
    info=m.name+' · '+(target?[title(target),tactical.desc(tactical.check(u,v,m)),match].filter(Boolean).join(' · '):count?'点亮起的敌人或名字 ('+count+')':'无可达目标，请重选')
    if(target)buttons.push(['commit',read().host?'确认攻击':'提交给主持人',!!err||sending])
    if(target)buttons.push(['retarget','换目标'])
    buttons.push(['back','重选招式'])
    if(!target)for(const {t,x} of enemies.sort((a,b)=>Number(!!a.x.error)-Number(!!b.x.error))){
     const duplicate=enemies.some(e=>e.t!==t&&title(e.t.id)===title(t.id))
     buttons.push(['target:'+t.id,title(t.id)+(duplicate?' · '+t.id.slice(-4):''),!!x.error||sending,t.down?'已倒地':tactical.label(t)+' · '+tactical.desc(x)])
    }
   }else{
    const back=tactical.effective(u)==='后排'
    if(back)info+=' · 后排无法近战'
    tactical.options(u).forEach((m,i)=>buttons.push(['pick'+i,m.name+' · '+(m.range||'减伤 1'),sending||m.range==='近战'&&back]))
    if(read().host)for(const row of ['自动','前排','后排'])buttons.push(['row'+row,(u.row||'自动')===row?'✓ '+row:row])
   }
  }
  bc.postMessage({version,name:title(actor)+' · '+tactical.label(u),info:warning||info||'选择行动',buttons})
  stage.badges(list().map(t=>{
   const enemy=t.side!==u.side,x=m?.range&&enemy?tactical.check(u,t,m):null
   return {id:t.id,side:t.side,active:t.id===actor||t.id===target,valid:x?!x.error:null,
    text:t.down?'已倒地':tactical.label(t)+(x?' · '+tactical.desc(x):'')}
  }))
 }
 function select(next){
  if(!unit(next)||read().blocked||sending)return
  const u=unit(actor),v=unit(next)
  warning=''
  if(u&&choice(u)?.range&&v.side!==u.side){
   target=next;version++;return refresh()
  }
  if(next===actor){refresh();return}
  if(actor)clear()
  actor=next;version++;refresh()
  if(stage.localCard)return stage.showCard(next)
  const rev=version
  queue=queue.then(async()=>{
   if(rev!==version)return
   const [p,w,h,others]=await Promise.all([obr.viewport.transformPoint(token(next).position),obr.viewport.getWidth(),obr.viewport.getHeight(),
    Promise.all(list().filter(t=>t.id!==next).map(t=>obr.viewport.transformPoint(token(t.id).position)))])
   if(rev!==version)return
   const anchorPosition=orderAnchor(p,others,w,h,true)
   await obr.popover.open({id,url:'/index.html?wmOrders='+id,width:238,height:238,anchorReference:'POSITION',anchorPosition,transformOrigin:{horizontal:'LEFT',vertical:'TOP'},disableClickAway:true})
  }).catch(()=>{clear();note('浮窗未打开，请使用侧栏选招')})
 }
 bc.onmessage=async({data})=>{
  const u=unit(actor),a=data.action
  if(a==='ready')return refresh()
  if(data.version!==version||!u||sending)return
  if(a==='fit'){
   if(obr?.popover.setHeight&&Number.isFinite(data.height)){
    const height=Math.max(78,Math.min(238,data.height))
    queue=queue.then(()=>data.version===version?obr.popover.setHeight(id,height):undefined).catch(()=>{})
   }
   return
  }
  if(a==='close')return clear()
  if(!can(u)||u.down||read().blocked)return
  if(a.startsWith('target:')){
   const id=a.slice(7),m=choice(u)
   if(m?.range&&token(id)&&!tactical.issue(u,unit(id),m))pickTarget(id)
   return
  }
  warning='';version++
  if(a==='retarget'||a==='back'){
   const hadTarget=!!target
   target='';if(a==='back')move=''
   endArrow(false)
   return hadTarget?pickTarget(actor):refresh()
  }
  if(read().host&&['row自动','row前排','row后排'].includes(a)){
   u.row=a.slice(3);changed();return refresh()
  }
  if(a.startsWith('pick')){
   const m=tactical.options(u)[Number(a.slice(4))]
   if(!m)return
   move=m.name;target='';endArrow(false)
   return refresh()
  }else if(a!=='commit')return
  const m=choice(u),v=unit(target)
  if(!m||m.range&&(!v||tactical.issue(u,v,m)))return refresh()
  const rev=version
  sending=true
  try{
   await submit({actor,target,move,kind:m.range?'交锋':'防御',motif:u.motif||'素描'})
   if(rev===version){clear();if(v)highlight(u.id,v.id,read().host?undefined:m)}
  }catch(e){warning=e.message}finally{sending=false;refresh()}
 }
 window.addEventListener('pagehide',clear)
 return {select,clear,refresh,aiming:()=>!!move}
}
// Prefer a position beside the actor. Leave other visible tokens clickable.
function orderAnchor(p,others,w,h,room=false){
 const left=p.x-308,right=p.x+70,below=p.y+78,above=p.y-316
 const xs=p.x>w/2?[left,right]:[right,left]
 const candidates=xs.flatMap(x=>[[x,p.y-150],[x,above],[x,below]])
 candidates.push([p.x-119,below],[p.x-119,above])
 const rail=room&&w>=1200?Math.min(504,Math.max(330,Math.floor((w-390)*.31))):0
 if(rail)candidates.push([rail+34,68],[w-rail-328,68],[w/2-119,68],[w/2-119,h-310])
 // Search the free lane behind a tight formation before covering a pawn.
 for(const x of [rail+30,w/2-119,w-rail-(rail?316:268)]){
  for(const y of [8,h-246,h/2-119,p.y-120])candidates.push([x,y])
 }
 let best,score=Infinity
 for(const [x,y] of candidates){
  const a=Math.max(8,Math.min(w-246,x)),b=Math.max(8,Math.min(h-246,y))
  const overlaps=t=>t.x>a-51&&t.x<a+289&&t.y>b-60&&t.y<b+298
  const toolbar=room&&Math.abs(a+119-p.x)<232&&b<p.y+128&&b+238>p.y+48
  const onPanel=rail&&(a<rail+25||a+238>w-rail-70)
  const covers=t=>t.x>a-35&&t.x<a+273&&t.y>b-35&&t.y<b+273
  const cost=Number(overlaps(p))*100+others.filter(covers).length*18+others.filter(overlaps).length*3+Number(toolbar)*8+Number(onPanel)*25+
   (Math.hypot(a+119-p.x,b+119-p.y)+Math.abs(a-x)+Math.abs(b-y))/Math.max(1,w+h)
  if(cost<score){best={left:a,top:b};score=cost}
 }
 return best
}
