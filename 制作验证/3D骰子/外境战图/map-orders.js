// The published deck contains only physical card numbers. Card names come from
// the observer's own skill list. A reset starts a new shuffle.
function sixCards(u,reset,options,slot=0){
 let seed=2166136261
 for(const c of JSON.stringify([reset||'',u.id]))seed=Math.imul(seed^c.charCodeAt(0),16777619)
 const shuffle=(a,n)=>{
  let x=seed^Math.imul(n+1,2654435761)
  for(let i=a.length-1;i>0;i--){
   x=(Math.imul(x,1664525)+1013904223)>>>0
   const j=Math.floor((x/4294967296)*(i+1))
   ;[a[i],a[j]]=[a[j],a[i]]
  }
  return a
 }
 const valid=u.six&&Array.isArray(u.six.cards)&&u.six.cards.slice().sort().join(',')==='0,1,2,3,4,5'&&Number.isInteger(u.six.used)&&u.six.used>=0&&u.six.used<=6
 const deck=valid?structuredClone(u.six):{cards:shuffle([0,1,2,3,4,5],0),used:0,cycle:0}
 const available=options.filter(m=>m.range)
 const custom=available.filter(m=>!['默认攻击','远程攻击'].includes(m.name))
 const pool=[...custom,...available.filter(m=>!custom.includes(m))]
 const cards=Array.from({length:6},(_,n)=>({...pool[n%pool.length],card:n,face:['轻','轻','轻','中','中','重'][n]}))
 function refill(count){
  if(6-deck.used<count&&deck.used){
   deck.cards.push(...shuffle(deck.cards.splice(6-deck.used),++deck.cycle))
   deck.used=0
  }
 }
 function deal(count,spent=[]){
  if(count<1||count>3)return []
  refill(count*2)
  const live=deck.cards.slice(0,count*2),draw=deck.cards.slice(count*2,6-deck.used)
  const discard=deck.cards.slice(6-deck.used)
  const holes=[]
  for(const id of new Set(spent)){
   const i=live.indexOf(id)
   if(i<0)continue
   holes.push(i);discard.push(id)
  }
  for(const i of holes){
   if(!draw.length)draw.push(...shuffle(discard.splice(0),++deck.cycle))
   live[i]=draw.shift()
  }
  if(holes.length)u.six={cards:[...live,...draw,...discard],used:discard.length,cycle:deck.cycle}
  return live.slice(2*slot,2*slot+2).map(i=>cards[i])
 }
 return {hand:deal(Math.min(3,Math.max(slot+1,1+(u.extra?.length||0)))),deal}
}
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
   if(action.startsWith('pick')&&detail?.face){
    b.className='sixPick';b.dataset.face=detail.face
    b.textContent=''
    const n=document.createElement('span');n.textContent=detail.face+'击 · 0'+(1+detail.card)
    const t=document.createElement('b');t.textContent=label
    b.append(n,t)
   }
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
 let card,rankOpen=false
 const choice=u=>tactical.options(u).find(m=>m.name===move&&(card==null||card===m.card))
 function clear(){
  if(!actor)return
  if(move)endArrow(false)
  actor=target=move=warning='';card=undefined;rankOpen=false;version++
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
    info=guardText(u)
    buttons.push(['commit',read().host?'确认防御':'提交给主持人',sending],['back','重选招式'])
   }else if(m){
    const err=target?tactical.issue(u,v,m):''
    const match=target&&!err?(v.target===actor?'互相指定':guardAmount(v)?'单向攻击 · 对方防御':'单向攻击'):''
    info=m.name+' · '+(target?[title(target),tactical.desc(tactical.check(u,v,m)),match].filter(Boolean).join(' · '):count?'点亮起的敌人或名字 ('+count+')':'无可达目标，请重选')
    if(target)buttons.push(['commit',read().host?'确认攻击':'提交给主持人',!!err||sending])
    if(target)buttons.push(['retarget','换目标'])
    buttons.push(['back','重选招式'])
    if(!target)for(const {t,x} of enemies.sort((a,b)=>Number(!!a.x.error)-Number(!!b.x.error))){
     const duplicate=enemies.some(e=>e.t!==t&&title(e.t.id)===title(t.id))
     buttons.push(['target:'+t.id,title(t.id)+(duplicate?' · '+t.id.slice(-4):''),!!x.error||sending,t.down?'已倒地':tactical.label(t)+' · '+tactical.desc(x)])
    }
   }else{
    const picked=tactical.options(u)
    if(picked.some(m=>m.face))info='行动槽 01 · 六抽二　选一张，再指定目标'+(u.guard?' · 已防御':'')
    if(read().host)buttons.push(['rank','阵线 · '+tactical.label(u)])
    if(read().host&&rankOpen)for(const row of ['自动','前排','后排'])buttons.push(['row'+row,(u.row||'自动')===row?'✓ '+row:row])
    picked.forEach((m,i)=>buttons.push(['pick'+i,m.face?m.name:tactical.r.menuLabel(m),sending,m.face&&{card:m.card,face:m.face}]))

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
  if(read().host&&a==='rank'){rankOpen=!rankOpen;return refresh()}
  if(read().host&&['row自动','row前排','row后排'].includes(a)){
   u.row=a.slice(3);changed();return refresh()
  }
  if(a.startsWith('pick')){
   const m=tactical.options(u)[Number(a.slice(4))]
   if(!m)return
   move=m.name;card=m.card;target='';endArrow(false)
   return refresh()
  }else if(a!=='commit')return
  const m=choice(u),v=unit(target)
  if(!m||m.range&&(!v||tactical.issue(u,v,m)))return refresh()
  const rev=version
  sending=true
  try{
   await submit({actor,target,move,card,kind:m.range?'交锋':'防御',motif:u.motif||'素描'})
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
