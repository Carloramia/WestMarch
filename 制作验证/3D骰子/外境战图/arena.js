// Local rehearsal. No SDK, network, scene writes or room data.
function practiceMap({root,read,token,title,select,enabled,villageRun,exerciseHint}){
 const pulses=vitalFeedback(),backdrop=stageBackdrop()
 document.body.classList.add('arenaMode')
 document.title='外境 · 阵线演练'
 const board=document.createElement('section')
 board.className='practiceMap'
 board.innerHTML=`<header><button data-panel="left">编队</button><strong>外 境　 /　阵 线 演 练</strong><button class="pointTrigger">行动点</button><button data-panel="right">详情</button></header>
  <div class="parquet"><canvas></canvas><div class="orderWindow" hidden></div></div>
  <footer><span>点棋子选招　·　行动点连线</span><button>结算交锋</button></footer>`
 document.body.append(board)
 const court=board.querySelector('.parquet'),card=court.querySelector('.orderWindow')
 const canvas=court.querySelector('canvas'),ctx=canvas.getContext('2d')
 const go=board.querySelector('footer button'),hint=board.querySelector('footer span')
 const actionLayer=pointBoard(court,null)
 let projection=null
 const ground=villageRun?villageGround():null
 if(ground){
  document.title='雾村 · 井畔伏击 | 外境演练'
  board.classList.add('villagePractice')
  board.querySelector('header strong').textContent='雾 村　 /　井 畔 伏 击'
  const fresh=document.createElement('a')
  fresh.textContent='新开演练 ↗';fresh.title='在新标签页从头演练，保留本页进度'
  fresh.target='_blank';fresh.rel='noopener'
  const link=new URL(location.href)
  const next=()=>{link.searchParams.set('take',crypto.randomUUID().replaceAll('-',''));fresh.href=link.href}
  next();fresh.onclick=next
  board.querySelector('header [data-panel=right]').before(fresh)
  ground.className='villageFloor';ground.style.zIndex='0';ground.setAttribute('aria-hidden','true')
  court.prepend(ground)
  canvas.className='villageEffects'
 }
 const buttons=new Map()
 let actor='',sky=null,badges=[],cast=null,subtitle=null,frame=0
 const localCard={postMessage:data=>receive({data})}
 const receive=orderCard(card,{postMessage:data=>localCard.onmessage?.({data})})
 const project=p=>{
  const w=court.clientWidth,h=court.clientHeight
  // Reserve the action strip before it opens so targeting never moves the pawns.
  if(read().state.drill){
   const compact=court.classList.contains('compactFormation')
   const top=112,base=Math.max(top,h-(w<560?204:compact?154:186))
   return {x:Math.max(52,Math.min(w-52,p.x*w/1296)),
    y:top+Math.max(0,Math.min(1,(p.y-100)/340))*(base-top)}
  }
  return {x:Math.max(48,Math.min(w-48,p.x*w/1296)),y:Math.max(80,Math.min(h-124,p.y*h/540))}
 }
 const position=id=>project(read().field.pos(id))
 function showCard(id){
  actor=id
  if(narrow.matches)closeDrawers()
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
  const now=Date.now(),small=court.classList.contains('compactFormation')
  const health=read().state.units.filter(u=>token(u.id)).map(u=>({
   ...pawnVitals(u,u.id===read().inspection),...position(u.id),rx:small?26:34,ry:small?26:34,gap:small?24:28
  }))
  backdrop(ctx,w,h,sky,sky?.show,health,now)
  for(const wall of read().state.ground||[]){
   const a=project(wall.a),b=project(wall.b)
   ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y)
   ctx.strokeStyle='#140d0b';ctx.lineWidth=6;ctx.stroke()
   ctx.strokeStyle=wall.type==='wall'?'#ef7a5a':'#6ed2b2';ctx.lineWidth=3;ctx.stroke()
  }
  if(sky){
   if(ground&&sky.layers?.[2]>0){
    ctx.save();ctx.translate(.538*w,.503*h);ctx.scale(w/1000,h/1000)
    ctx.strokeStyle='#ffc67d';ctx.shadowColor='#ff7022';ctx.shadowBlur=15;ctx.lineWidth=3
    ctx.globalAlpha=Math.min(1,sky.layers[2]/60)*(.85+Math.sin(now*.005)*.15)
    for(const radius of [134,128,93,53,39]){
     ctx.beginPath();ctx.arc(0,0,radius,0,2*Math.PI);ctx.stroke()
    }
    ctx.restore()
   }
   if(sky.show){
    const atToken=id=>id&&token(id)&&token(id).visible!==false?position(id):null
    stageTitle(ctx,w,h,sky.show,atToken(sky.show.actor),atToken(sky.show.fxTarget))
   }
  }
  // Action dots are drawn by the independent map layer.
  for(const p of health)p.dots=[]
  if(cast&&!cast.preview&&now-cast.start>2500+wjClashCinema.extra(cast.beat))cast=null
  const active=cast?.ids.every(token)?{...cast,arrows:enabled()}:null
  const writing=subtitle&&wjSubtitle.paint(ctx,w,h,subtitle,now-subtitle.start,health)
  const reserved=drawVitals(ctx,health,w,h)
  if(cast&&!cast.preview&&cast.ids.every(token)){
   const age=Math.max(0,now-cast.start)
   const winner=cast.roll.win
   if(winner===0||winner===1){
    const loser=cast.ids[1-winner],btn=buttons.get(loser)
    const [dx,dy]=recoilOffset(position(cast.ids[winner]),position(loser),wjClashCinema.clock(age,cast.beat))
    if(btn)btn.style.translate=dx+'px '+dy+'px'
   }
   drawEncounter(ctx,{...cast,points:cast.ids.map(position),arrows:false},age,w,h,health)
  }
  if(badges.length)drawOrderBadges(ctx,badges.filter(b=>token(b.id)).map(b=>({...b,...position(b.id)})),w,h,reserved)
  const feedbackIds=new Set(),moving=pulses(ctx,health,w,h,feedbackIds)
  actionLayer.draw(court.querySelector('.pointBoard')?null:projection,health,active,active?now-active.start:0,feedbackIds)
  if(writing||moving||sky||cast&&(!cast.preview||now-cast.start<420))redraw()
 }
 function redraw(){if(!frame)frame=requestAnimationFrame(draw)}
 function place(){
  court.classList.toggle('compactFormation',!!read().state.drill&&(court.clientHeight<740||court.clientWidth<560))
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
  if(ground)btn.style.zIndex='1'
  btn.append(document.createElement('span'),document.createElement('small'))
  btn.onclick=()=>{if(!read().blocked)select([id])}
  court.append(btn);buttons.set(id,btn)
  return btn
 }
 function sync(){
  const {state,blocked,field,inspection,paused}=read()
  const list=state.units.filter(u=>token(u.id))
  for(const [id,btn] of buttons)if(!list.some(u=>u.id===id)){btn.remove();buttons.delete(id)}
  const ready=list.some(u=>!u.down&&actionSlots(u).some(a=>token(a.target)))
  for(const u of list){
   const btn=buttons.get(u.id)||addUnit(u.id),i=token(u.id).index
   btn.style.backgroundPosition=(i%3)*50+'% '+(i>2?100:0)+'%'
   btn.dataset.side=u.side
   btn.setAttribute('aria-label',title(u.id))
   btn.setAttribute('aria-pressed',String(inspection===u.id))
   btn.classList.toggle('down',!!u.down)
   btn.firstChild.textContent=title(u.id)
   const last=state.log.filter(l=>l.ids.includes(u.id)).at(-1)
   const k=last?.ids.indexOf(u.id)
   const result=last&&(last.direct===k?'受击':(last.direct!=null?'命中':last.win<0?'平':last.win===k?'胜':'败')+' · '+last.tot[k])
   btn.lastChild.textContent=u.down?'倒地':u.guard||u.kind==='防御'?'防御':result&&!blocked&&!ready?result:field.label(u)
   btn.title=[title(u.id),field.label(u),u.durability&&'耐久 '+u.durability,unitCondition(u),u.skill,u.fx].filter(Boolean).join(' · ')
  }
  go.disabled=blocked||!ready
  go.textContent=paused?'已暂停':blocked?'交锋中':'结算交锋'
  const help=ground&&exerciseHint()
  hint.textContent=paused?'已暂停 · 继续不会重复扣血':blocked?'交锋演出中':ready?(ground?'核对目标 → 结算交锋':'点棋子更改行动　·　行动点连线'):help||'点棋子选招　·　行动点连线'
  place()
 }
 go.onclick=()=>$('settle').click()
 const narrow=matchMedia('(max-width:1050px)')
 const drawers=[...board.querySelectorAll('header [data-panel]')]
 function updateDrawers(){
  for(const el of drawers){
   const side=el.dataset.panel,label=side==='left'?'编队':'详情'
   const open=document.body.classList.contains('show-'+side)===narrow.matches
   el.textContent=narrow.matches&&open?'× 收起':label
   el.setAttribute('aria-expanded',String(open))
   el.title=(open?'收起':'展开')+label
  }
 }
 function closeDrawers(){document.body.classList.remove('show-left','show-right');updateDrawers()}
 narrow.addEventListener('change',closeDrawers)
 updateDrawers()
 for(const el of drawers)el.onclick=()=>{
  const side=el.dataset.panel
  if(narrow.matches){
   document.body.classList.remove(side==='left'?'show-right':'show-left')
   if(!card.hidden)card.querySelector('[aria-label="关闭地图指令"]')?.click()
  }
  document.body.classList.toggle('show-'+side)
  updateDrawers()
 }
 board.querySelector('.pointTrigger').addEventListener('click',()=>{if(narrow.matches)closeDrawers()})
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&narrow.matches&&!document.querySelector('dialog[open]'))closeDrawers()
 })
 court.onpointerdown=e=>{
  if(e.target===court)select([])
  if(narrow.matches)closeDrawers()
 }
 new ResizeObserver(place).observe(court)
 return {localCard,showCard,hideCard,sync,projected:position,open:async()=>{},
  routes(value){projection=value;redraw()},
  play(data){cast={...data,roll:data.preview?{win:-1}:reviewedRoll(data.pools,data.mods,data.broken,data.override)};redraw()},
  stop(){cast=null;for(const b of buttons.values())b.style.translate='';redraw()},
  climate(value){sky=value;redraw()},
  subtitle(value){subtitle=value;redraw()},
  badges(next){badges=next;redraw()}
 }
}

// A local practice board for the village exercise. Never drawn over an Owlbear map.
function villageGround(){
 const paper=document.createElement('canvas'),ctx=paper.getContext('2d')
 paper.width=paper.height=1500
 ctx.scale(1.5,1.5)
 let seed=381
 const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296)
 function line(points,color,width=1,fill){
  ctx.beginPath()
  for(const [i,[x,y]] of points.entries())i?ctx.lineTo(x,y):ctx.moveTo(x,y)
  if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()
 }
 const circle=(x,y,r,color,w=1,fill)=>{
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2)
  if(fill){ctx.fillStyle=fill;ctx.fill()}
  ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke()
 }
 const earth=ctx.createRadialGradient(561,500,22,500,520,700)
 earth.addColorStop(0,'#8b775c');earth.addColorStop(.6,'#635340');earth.addColorStop(1,'#252321')
 ctx.fillStyle=earth;ctx.fillRect(0,0,1000,1000)
 for(let i=0;i<320;i++){
  let x=rand()*1000,y=rand()*1000
  const pts=[[x,y]]
  for(let j=0;j<9;j++)pts.push([x+=(rand()-.4)*43,y+=rand()*35])
  line(pts,'#201d193b',rand()*3)
 }
 const road=[[352,1040],[368,912],[451,722],[545,548],[520,410],[640,249],[684,110],[647,-45]]
 ctx.lineJoin=ctx.lineCap='round'
 for(const path of [road,[[0,388],[238,477],[545,548],[813,453],[1040,424]]]){
  for(let i=0;i<45;i++)line(path.map(([x,y])=>[x+rand()*92-46,y+rand()*95-46]),'#d5c59809',43+rand()*160)
 }
 for(let i=0;i<35000;i++){
  const x=rand()*1000,y=rand()*1000,a=rand()
  ctx.fillStyle=a>.52?'#e8d7aa24':'#0f0e0d29'
  ctx.fillRect(x,y,rand()*6+.1,rand()*1.9+.25)
 }
 // Low stone walls, roof tiles and repair patches, drawn in map space.
 function wall(x,y,w,a){
  ctx.save();ctx.translate(x,y);ctx.rotate(a)
  ctx.fillStyle='#1818137a';ctx.fillRect(-6,3,w+8,23)
  for(let i=0;i<w-6;){
   const t=10+rand()*17
   ctx.fillStyle=rand()<.65?'#685e49':'#736954'
   ctx.fillRect(i,0,t-1,14+rand()*3)
   line([[i,14],[i,1],[i+t-2,rand()*2]],'#b1a381',1.2)
   i+=t
  }
  ctx.restore()
 }
 function hut(x,y,w,h,a){
  ctx.save();ctx.translate(x,y);ctx.rotate(a)
  ctx.fillStyle='#1b1813a6';ctx.shadowColor='#171414bc';ctx.shadowBlur=22
  ctx.fillRect(-18,12,w+18,h+11);ctx.shadowBlur=0
  ctx.fillStyle='#342f29';ctx.fillRect(-5,-5,w+10,h+10)
  for(let i=0;i<2;i++){
   ctx.save()
   if(i){ctx.translate(w,h);ctx.rotate(Math.PI)}
   const grad=ctx.createLinearGradient(0,0,0,h*.5)
   grad.addColorStop(0,i?'#67503c':'#433c34');grad.addColorStop(1,i?'#987956':'#695542')
   ctx.fillStyle=grad;ctx.fillRect(0,0,w,h*.51)
   for(let t=0;t<h*.5;t+=11){
    line([[0,t+1],[w,t]],'#2c2925bc',2)
    for(let j=rand()*16;j<w;j+=15+rand()*6)line([[j,t],[j+1,t+10]],'#2e211a80',1.3)
   }
   for(let j=0;j<=w;j+=w/5)line([[j,0],[j,h*.5]],'#382a20a0',3)
   ctx.restore()
  }
  line([[0,0],[w,0],[w,h],[0,h],[0,0]],'#c3ac7b',1.5)
  line([[-4,h*.5],[w+4,h*.5]],'#3e3227',9)
  line([[-3,h*.5-2],[w+3,h*.5-2]],'#dab87e',2)
  ctx.fillStyle='#2b2620';ctx.fillRect(w*.57,h-5,27,15)
  ctx.fillStyle='#eabe7c';ctx.fillRect(w*.57+1,h-2,24,2)
  ctx.restore()
 }
 for(const b of [[-30,251,333,.16],[372,246,162,.42],[741,285,352,-.1],[1,624,267,.2],[678,685,344,.1],[570,863,76,-.87],[258,744,201,1.86],[326,32,185,1.15]])wall(...b)
 for(const b of [[-32,24,193,131,.18],[221,-48,176,124,.41],[398,6,142,118,.38],[799,4,198,123,-.1],[794,166,132,86,-.21],[-28,702,219,168,.23],[34,925,142,113,.15],[738,750,226,126,.15],[586,829,142,116,.46],[790,947,191,108,-.08],[-72,382,156,90,.18],[940,502,166,135,-.16]])hut(...b)
 for(const [x,y] of [[305,190],[922,714],[655,795],[215,908],[728,146],[83,656],[858,946],[140,105],[965,169],[930,305]]){
  for(let i=0;i<99;i++){
   const a=rand()*Math.PI*2,r=rand()*74,v=x+r*Math.cos(a),t=y+r*Math.sin(a)
   line([[x,y],[v,t],[v+rand()*15-9,t-12]],'#3b352adc',1+rand()*2)
   if(i%4===0)circle(v,t,rand()*11+3,'#a99d6f74',1,'#424438c9')
  }
 }
 ctx.save();ctx.translate(538,503)
 for(const r of [134,128,93,65,53])circle(0,0,r,'#412d21a6',2)
 for(let i=0;i<40;i++){
  ctx.rotate(Math.PI/20)
  line([[0,104],[0,122]],'#543921ad',i%5===0?4:1)
  if(i%5===0)line([[-7,113],[0,124],[7,113],[0,102],[-7,113]],'#382c21',1.8,'#e4c18b')
 }
 circle(-5,7,61,'#2019168c',9,'#251e17')
 for(let i=0;i<16;i++){
  ctx.rotate(Math.PI/8)
  line([[-11,58],[11,58],[8,40],[-8,40]],'#352e25',2,rand()>.5?'#ac9a72':'#8a785c')
 }
 circle(0,0,39,'#191716',3,'#1c2425')
 circle(0,1,28,'#91897577',1.6)
 ctx.restore()
 const shadow=ctx.createRadialGradient(521,533,270,500,500,661)
 shadow.addColorStop(0,'#1013151a');shadow.addColorStop(1,'#0a0c0edb')
 ctx.fillStyle=shadow;ctx.fillRect(0,0,1000,1000)
 return paper
}
