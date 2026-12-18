// Local rehearsal. No SDK, network, scene writes or room data.
function practiceMap({root,read,token,title,select,refresh,enabled}){
 const pulses=vitalFeedback()
 document.body.classList.add('arenaMode')
 document.title='外境 · 阵线演练'
 const board=document.createElement('section')
 board.className='practiceMap'
 board.innerHTML=`<header><button data-panel="left">编队</button><strong>外 境　 /　阵 线 演 练</strong><button data-panel="right">详情</button></header>
  <div class="parquet"><canvas></canvas><div class="orderWindow" hidden></div></div>
  <footer><span>点棋子选招　·　拖动换位</span><button>结算交锋</button></footer>`
 document.body.append(board)
 const court=board.querySelector('.parquet'),card=court.querySelector('.orderWindow')
 const canvas=court.querySelector('canvas'),ctx=canvas.getContext('2d')
 const go=board.querySelector('footer button'),hint=board.querySelector('footer span')
 const buttons=new Map()
 let actor='',sky=null,badges=[],cast=null,frame=0,drag=null
 const localCard={postMessage:data=>receive({data})}
 const receive=orderCard(card,{postMessage:data=>localCard.onmessage?.({data})})
 const project=p=>({x:Math.max(38,Math.min(court.clientWidth-38,p.x*court.clientWidth/1296)),
  y:Math.max(64,Math.min(court.clientHeight-108,p.y*court.clientHeight/540))})
 const position=id=>project(read().field.pos(id))
 function showCard(id){
  actor=id
  const others=read().state.units.filter(u=>token(u.id)&&u.id!==id).map(u=>position(u.id))
  const {left,top}=orderAnchor(position(id),others,court.clientWidth,court.clientHeight)
  card.style.left=left+'px';card.style.top=top+'px';card.hidden=false
 }
 function hideCard(){actor='';card.hidden=true}
 function draw(){
  frame=0
  const w=court.clientWidth,h=court.clientHeight,d=Math.min(devicePixelRatio,2)
  if(!w||!h)return
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
   canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
  }
  ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h)
  for(const wall of read().state.ground||[]){
   const a=project(wall.a),b=project(wall.b)
   ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y)
   ctx.strokeStyle='#140d0b';ctx.lineWidth=6;ctx.stroke()
   ctx.strokeStyle=wall.type==='wall'?'#ef7a5a':'#6ed2b2';ctx.lineWidth=3;ctx.stroke()
  }
  const now=Date.now()
  if(sky){
   paintVillage(ctx,w,h,sky,now%3600000);paintFront(ctx,w,h,sky.front,now%3600000)
   if(sky.show)stageTitle(ctx,w,h,sky.show,token(sky.show.actor)?position(sky.show.actor):null)
  }
  const health=read().state.units.filter(u=>token(u.id)).map(u=>({
   ...pawnVitals(u,u.id===read().inspection),...position(u.id),rx:34,ry:34,gap:28
  }))
  if(cast?.preview&&cast.ids.every(token))drawEncounter(ctx,{...cast,points:cast.ids.map(position),arrows:enabled()},Math.min(now-cast.start,420),w,h)
  const reserved=drawVitals(ctx,health,w,h)
  if(cast&&!cast.preview&&cast.ids.every(token)){
   const age=Math.max(0,now-cast.start)
   const winner=cast.roll.win
   if(winner===0||winner===1){
    const loser=cast.ids[1-winner],btn=buttons.get(loser)
    const [dx,dy]=recoilOffset(position(cast.ids[winner]),position(loser),age)
    if(btn)btn.style.translate=dx+'px '+dy+'px'
   }
   if(age>2500)cast=null
   else drawEncounter(ctx,{...cast,points:cast.ids.map(position),arrows:enabled()},age,w,h,health)
  }
  if(badges.length)drawOrderBadges(ctx,badges.filter(b=>token(b.id)).map(b=>({...b,...position(b.id)})),w,h,reserved)
  if(pulses(ctx,health,w,h)||sky||cast&&(!cast.preview||now-cast.start<420))redraw()
 }
 function redraw(){if(!frame)frame=requestAnimationFrame(draw)}
 function place(){
  for(const [id,btn] of buttons){
   const p=position(id)
   btn.style.left=p.x+'px';btn.style.top=p.y+'px'
  }
  if(actor&&token(actor))showCard(actor)
  redraw()
 }
 function addUnit(id){
  const btn=document.createElement('button')
  btn.className='pawn';btn.dataset.unit=id
  btn.append(document.createElement('span'),document.createElement('small'))
  btn.onpointerdown=e=>{
   if(e.button||drag||read().blocked)return
   const p=position(id)
   drag={id,x:e.clientX,y:e.clientY,p,moved:false}
   btn.setPointerCapture(e.pointerId)
  }
  btn.onpointermove=e=>{
   if(drag?.id!==id||read().blocked)return
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   if(!drag.moved&&Math.hypot(dx,dy)<5)return
   drag.moved=true
   const u=read().state.units.find(v=>v.id===id)
   if(!u)return
   const p=drag.p
   u.localPos={x:1296*clamp((p.x+dx)/court.clientWidth),y:540*clamp((p.y+dy)/court.clientHeight)}
   refresh()
  }
  btn.onpointerup=()=>{
   if(drag?.id!==id)return
   const moved=drag.moved;drag=null
   if(!moved)select([id])
  }
  btn.onlostpointercapture=btn.onpointercancel=()=>{drag=null}
  btn.onclick=e=>{if(!e.detail)select([id])}
  court.append(btn);buttons.set(id,btn)
  return btn
 }
 function sync(){
  const {state,blocked,field,inspection}=read()
  const list=state.units.filter(u=>token(u.id))
  for(const [id,btn] of buttons)if(!list.some(u=>u.id===id)){btn.remove();buttons.delete(id)}
  for(const u of list){
   const btn=buttons.get(u.id)||addUnit(u.id),i=token(u.id).index
   btn.style.backgroundPosition=(i%3)*50+'% '+(i>2?100:0)+'%'
   btn.dataset.side=u.side
   btn.setAttribute('aria-label',title(u.id))
   btn.setAttribute('aria-pressed',String(inspection===u.id))
   btn.classList.toggle('down',!!u.down)
   btn.firstChild.textContent=title(u.id)
   const last=state.log.filter(l=>l.ids.includes(u.id)).at(-1)
   const result=last&&(last.win<0?'平':last.ids[last.win]===u.id?'胜':'败')
   btn.lastChild.textContent=u.down?'倒地':u.kind==='防御'?'防御':result&&!blocked?result+' · '+last.tot[last.ids.indexOf(u.id)]:field.label(u)
   btn.title=[title(u.id),field.label(u),u.durability&&'耐久 '+u.durability,unitCondition(u),u.skill,u.fx].filter(Boolean).join(' · ')
  }
  const ready=list.some(u=>token(u.target))
  go.disabled=blocked||!ready
  go.textContent=blocked?'交锋中':'结算交锋'
  hint.textContent=blocked?'交锋演出中':ready?'点棋子更改行动　·　拖动换位':'点棋子选招　·　拖动换位'
  place()
 }
 go.onclick=()=>$('settle').click()
 board.querySelectorAll('header button').forEach(el=>el.onclick=()=>{
  const side=el.dataset.panel
  document.body.classList.toggle('show-'+side)
  if(innerWidth<=1050)document.body.classList.remove(side==='left'?'show-right':'show-left')
 })
 court.onpointerdown=e=>{
  if(e.target===court)select([])
  if(innerWidth<=1050)document.body.classList.remove('show-left','show-right')
 }
 new ResizeObserver(place).observe(court)
 return {localCard,showCard,hideCard,sync,open:async()=>{},
  play(data){cast={...data,roll:data.preview?{win:-1}:reviewedRoll(data.pools,data.mods,data.broken,data.override)};redraw()},
  stop(){cast=null;for(const b of buttons.values())b.style.translate='';redraw()},
  climate(value){sky=value;redraw()},
  badges(next){badges=next;redraw()}
 }
}
