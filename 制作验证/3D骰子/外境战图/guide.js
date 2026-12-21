// Visual navigation. All actions delegate to the existing room controller.
function stationIcon(key){
 const paths={
 team:'M3 20v-2q0-5 6-5t6 5v2M9 3a4 4 0 1 0 .01 0M16 4q6 3 0 7m1 3q5 1 4 6',
 clash:'M4 4l16 16M4 20L20 4M14 4h6v6M4 14v6h6',
 dice:'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10M12 6v1M7 13v1m10-1v1',
 stage:'M2 4h20v16H2zM3 5q2 6 5 7l-4 7M21 5q-2 6-5 7l4 7M9 15l3-6 3 6z',
 music:'M9 16V5l11-2v11M9 16a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M20 14a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0',
 book:'M6 21h14V3H6q-3 0-3 3v13q0-2 3-2h14M8 7h7M8 11h5',
 state:'M12 2l9 4v6q-1 6-9 10-8-4-9-10V6zM7 12h3l2-4 2 8 1-4h2',
 tools:'M4 5h6v6H4zM15 5h5v6h-5zM4 15h6v5H4zM15 15h5v5h-5z',
 cue:'M3 4h18v16H3zM9 8l7 4-7 4z',
 eye:'M2 12Q12-3 22 12 12 27 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0'
 }
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true')
 const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',paths[key]);svg.append(path)
 return svg
}

function segmentLabel(button,index,label){
 const number=document.createElement('span'),name=document.createElement('span')
 number.className='idx'
 number.textContent=index
 number.setAttribute('aria-hidden','true')
 name.textContent=label
 button.classList.add('wj-seg-btn')
 button.replaceChildren(number,name)
}

function clashTag(text,kind){
 const tag=document.createElement('span')
 tag.className='wj-tag'+(kind?' '+kind:'')
 tag.textContent=text;tag.title=text
 return tag
}

function clashReportRow(entry){
 const row=document.createElement('div')
 row.className='wj-clash-entry'
 const {names,pools,tot,mods,broken,win,trial,override,notes,summary}=entry
 if(![0,1].every(i=>names?.[i]&&Array.isArray(pools?.[i])&&Number.isFinite(tot?.[i]))){
  row.textContent=summary
  return row
 }
 const grid=document.createElement('div'),score=document.createElement('div')
 grid.className='wj-clash-grid'
 score.className='wj-clash-score'
 function side(i){
  const el=document.createElement('div'),name=document.createElement('strong'),dice=document.createElement('div')
  el.className='wj-clash-side'
  name.textContent=names[i];name.title=names[i]
  dice.className='wj-meta'
  dice.textContent='['+pools[i].map((v,j)=>(broken?.[i]===j?'×':'')+v).join('·')+']'+(Number.isFinite(mods?.[i])?' '+sign(mods[i]):'')
  if(entry.direct===i)dice.textContent='未对拼'
  el.append(name,dice)
  return el
 }
 for(const i of [0,1]){
  const points=document.createElement('span')
  points.className=win===-1?'':win===i?'hi':'lo'
  points.textContent=entry.direct===i?'—':tot[i]
  if(i)score.append(' : ')
  score.append(points)
 }
 grid.append(side(0),score,side(1))
 const result=document.createElement('div'),label=document.createElement('span')
 result.className='wj-clash-outcome'
 label.className='wj-meta'
 if(override!=null&&entry.direct==null)label.classList.add('rulingSeal')
 label.textContent=trial?'试掷':entry.direct!=null?'单向命中':override!=null?'主持人裁定':'拼点结算'
 result.append(label,clashTag(win===-1?'平局':names[win]+' 胜出',win===-1?'':'win'))
 row.append(grid,result)
 if(notes.length){
  const details=document.createElement('div')
  details.className='wj-clash-notes'
  details.textContent=notes.join(' / ')
  row.append(details)
 }
 return row
}
function drawAssignments(board,units,list,selected,photo,title,token,choose){
 const groups=[0,1].map(i=>units.filter(u=>u.side===i&&token(u.id)))
 const rows=Math.max(1,...groups.map(g=>g.length))
 const pos=new Map(),height=rows*60
 const previous=new Set(Array.from(board.querySelectorAll('[data-link]'),g=>g.dataset.link))
 board.className='assignmentMap';board.replaceChildren()
 for(let [i,team] of groups.entries()){
 let col=document.createElement('div');col.className='side'+i;board.append(col)
 team.forEach((u,j)=>{
 let card=document.createElement(choose?'button':'div'),label=document.createElement('span')
 card.className='assignmentCard'
 card.dataset.id=u.id;card.dataset.caption=title(u.id);card.append(photo(token(u.id)),label)
 label.textContent=title(u.id);let sub=document.createElement('small')
 sub.textContent=(i?'乙':'甲')+(j+1)+(u.id.startsWith('demo')?'':' · '+u.id.slice(-4));label.append(sub)
 card.title=title(u.id)+(choose?(token(u.target)?' → '+title(u.target):' · 待命'):'')
 if(choose){card.setAttribute('aria-pressed',String(u.id===selected));card.onclick=()=>choose(u)}
 col.append(card);pos.set(u.id,30*(rows-team.length)+j*60+30)
 })
 }
 let ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg')
 svg.setAttribute('viewBox','0 0 120 '+height);svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');svg.style.height=height+'px'
 svg.classList.add('wj-clash-svg')
 const links=[]
 function highlight(id,only){
  const related=links.filter(l=>only?l===only:l.ids.includes(id))
  svg.classList.toggle('has-hover',!!related.length)
  for(const l of links)l.group.classList.toggle('is-active',related.includes(l))
 }
 for(const card of board.querySelectorAll('.assignmentCard')){
  card.onpointerenter=card.onfocus=()=>highlight(card.dataset.id)
  card.onpointerleave=card.onblur=()=>highlight(selected)
 }
 for(let [index,p] of list.entries()){
  const y=pos.get(p.a.id),z=pos.get(p.b.id)
  if(y==null||z==null)continue
  const group=document.createElementNS(ns,'g'),ids=[p.a.id,p.b.id],link={group,ids}
  links.push(link);svg.append(group)
  group.dataset.link=JSON.stringify([...ids,p.dir])
  group.classList.toggle('fresh',!previous.has(group.dataset.link))
  group.classList.toggle('mutual',p.dir==='both')
  group.onpointerenter=()=>highlight(null,link)
  group.onpointerleave=()=>highlight(selected)
  function add(tag,attrs){
   const el=document.createElementNS(ns,tag)
   for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v)
   group.append(el);return el
  }
  // Split the cubic at t=.5 so both flows travel outward on a mutual link.
  const mid=(y+z)/2
  const d=p.dir==='both'
   ? 'M60 '+mid+' C45.25 '+(y*.75+z*.25)+' 30.5 '+y+' 4 '+y+' M60 '+mid+' C74.75 '+(z*.75+y*.25)+' 89.5 '+z+' 116 '+z
   : p.dir==='b'?'M116 '+z+' C63 '+z+' 57 '+y+' 4 '+y:'M4 '+y+' C57 '+y+' 63 '+z+' 116 '+z
  const attr={fill:'none','stroke-linecap':'round',d}
  const gold='#ffd16c',red='#ff8963',col=p.dir==='a'?gold:p.dir==='b'?red:'#fff1c4'
  add('path',{...attr,class:'link-outline',stroke:'#0b0808','stroke-width':6})
  add('path',{...attr,class:'link-base',pathLength:160,stroke:col,'stroke-width':2.5})
  if(p.dir)add('path',{...attr,class:'link-flow'})
  add('path',{...attr,class:'link-hit',stroke:'transparent','stroke-width':12})
  if(p.dir==='b'||p.dir==='both')add('path',{class:'link-tip',d:'M0 '+y+' l14 -6 -3 6 3 6 Z',fill:red})
  if(p.dir==='a'||p.dir==='both')add('path',{class:'link-tip',d:'M120 '+z+' l-14 -6 3 6 -3 6 Z',fill:gold})
  if(p.dir==='both')add('rect',{class:'clash-diamond',x:56.5,y:mid-3.5,width:7,height:7})
  const x=p.dir==='b'?88:32,t=p.dir==='b'?.76:.24,v=y+(z-y)*t*t*(3-2*t)
  add('circle',{cx:x,cy:v,r:10,fill:'#18120e',stroke:col})
  add('text',{x,y:v+4,'text-anchor':'middle',fill:col,'font-size':p.steps?.length>1?10:13}).textContent=p.steps?.length>1?'×'+p.steps.length:p.steps?.[0]??index+1
 }
 highlight(selected)
 board.insertBefore(svg,board.lastChild)
}

function formationArrows(obr,curve,tag,warn){
 const local=obr.scene.local
 let desired=[],signature='',drawn=null,generation=0,revision=0,running=false,ready=false
 let pulse,phase=0,dpi=150,zoom=1,scaleTimer,unwatch,tracking=0
 // This SDK exposes viewport.getScale but no viewport change event.
 // Poll only when links are displayed and never queue overlapping requests.
 async function measure(scene,watch=++tracking){
  if(!ready||generation!==scene||!desired.length)return
  if(!document.hidden){
   try{
    const value=await obr.viewport.getScale()
    if(!ready||scene!==generation||watch!==tracking)return
    if(Number.isFinite(value)&&value>0&&value!==zoom){zoom=value;revision++;sync()}
   }catch{} // Retain the last valid scale across transient viewport changes.
  }
  if(ready&&scene===generation&&watch===tracking&&desired.length)scaleTimer=setTimeout(()=>measure(scene,watch),120)
 }
 function setDpi(value){
  if(Number.isFinite(value)&&value>0&&value!==dpi){dpi=value;revision++;sync()}
 }
 function stopTracking(){
  clearTimeout(scaleTimer);clearInterval(pulse);unwatch?.();unwatch=null
 }
 function paths({a,b,dir,settled,black,active,dim}){
  if(![a?.x,a?.y,b?.x,b?.y].every(Number.isFinite))return []
  const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)
  if(d<.001)return []
  // Clamp the appearance in screen pixels, then convert to scene coordinates.
  const u=dpi/150
  const size=(n,min,max)=>Math.max(min,Math.min(max,n*u*zoom))/zoom
  const width=size(active||dir==='both'?6:5,active||dir==='both'?2.8:2.3,active||dir==='both'?6:5)
  const edge=size(11,5.5,11),wingLength=size(22,10,22)
  const radius=p=>p.cells*dpi*.55+edge/2
  const ra=radius(a),rb=radius(b)
  const normal=Math.min(54*u,d*.15)
  const clearance=Math.max(ra,rb)+wingLength*1.5
  const bend=d>ra+rb+wingLength*2?normal:Math.max(normal,Math.sqrt(Math.max(0,clearance**2-(d/2)**2)))
  const at=(t,h)=>({x:a.x+dx*t+dy/d*h*4*t*(1-t),y:a.y+dy*t-dx/d*h*4*t*(1-t)})
  // Solve the distance on the curve independently at each token's rim.
  function trim(r){
   let lo=0,hi=1
   for(let i=0;i<16;i++){
    const t=(lo+hi)/2
    if(Math.hypot(d*t,bend*4*t*(1-t))<r)lo=t
    else hi=t
   }
   return hi
  }
  const left=trim(ra),right=1-trim(rb)
  function branch(start,end,h,color,arrow=true){
   const points=Array.from({length:17},(_,i)=>at(start+(end-start)*i/16,h))
   if(arrow){
    const tip=points.at(-1),prev=points.at(-2),angle=Math.atan2(tip.y-prev.y,tip.x-prev.x)
    const wing=side=>({x:tip.x-wingLength*Math.cos(angle+side*.48),y:tip.y-wingLength*Math.sin(angle+side*.48)})
    points.push(wing(-1),tip,wing(1))
   }
   const strength=dim?.3:active?1:settled?.9:1
   const line=(z,w,ink,opacity,pts=points)=>curve().name('外境 · 交锋箭头').layer('DRAWING').locked(true).disableHit(true)
    .metadata({[tag]:true}).zIndex(100+z).points(pts).tension(0).closed(false).fillOpacity(0)
    .strokeWidth(w).strokeColor(ink).strokeOpacity(opacity*strength)
   if(!black)return [line(0,edge,'#211810',.9).build(),line(1,width,active?'#fff1c4':color,1).build()]
   const ink=dir==='both'?'#d45b54':active?'#ffe2a4':'#c8b082'
   const thread=points.slice(0,17),r=size(3,1.6,3)
   const pin=({x,y})=>line(3,size(1,.8,1.5),'#c8b082',1,Array.from({length:12},(_,i)=>({
    x:x+r*Math.cos(i*Math.PI/6),y:y+r*Math.sin(i*Math.PI/6)
   }))).closed(true).fillColor('#0c0c0e').fillOpacity(strength).build()
   return [line(0,edge,'#0c0c0e',.85).build(),line(1,width,ink,active||dir==='both'?1:.92).build(),
    line(2,size(2,1,2),'#efeae0',active?.95:.65,thread).strokeDash([size(10,4,10),size(22,9,22)]).build(),pin(thread[0]),pin(thread.at(-1))]
  }
  if(dir==='both')return [...branch(left,right,bend,'#ffd16c'),...branch(right,left,-bend,'#ff8963')]
  if(dir==='a')return branch(left,right,bend,'#ffd16c')
  if(dir==='b')return branch(right,left,-bend,'#ff8963')
  return branch(left,right,bend,'#e9dbc4',false)
 }
 // Advance only local highlight dashes. Keep the original geometry for every tick.
 async function tick(){
  if(running||!ready||!drawn||document.hidden)return
  const flows=drawn.filter(x=>x.zIndex===102&&x.style.strokeOpacity>.8)
  if(!flows.length)return
  phase=(phase+1)%8
  const offset=new Map(flows.map(({id,points})=>{
   let remain=phase*flows[0].style.strokeDash.reduce((a,b)=>a+b,0)/8,i=1
   for(;i<points.length;i++){
    const a=points[i-1],b=points[i],length=Math.hypot(b.x-a.x,b.y-a.y)
    if(remain<length)return [id,[{x:a.x+(b.x-a.x)*remain/length,y:a.y+(b.y-a.y)*remain/length},...points.slice(i)]]
    remain-=length
   }
   return [id,points]
  }))
  running=true
  const before=revision
  try{await local.updateItems(flows,items=>items.forEach(x=>{x.points=offset.get(x.id)}))}
  catch{clearInterval(pulse)}
  finally{running=false;if(before!==revision)sync()}
 }
 async function sync(){
  if(running||!ready)return
  running=true
  let tried
  try{
   do{
    tried=revision
    const scene=generation
    const old=drawn??(await local.getItems()).filter(it=>it.type==='CURVE'&&it.metadata?.[tag]===true)
    if(scene!==generation)continue
    const next=desired.flatMap(paths)
    if(old.length){
     const retained=old.slice(0,next.length)
     const updates=new Map(retained.map((item,i)=>[item.id,next[i]]))
     if(retained.length)await local.updateItems(retained,items=>items.forEach(item=>{
      const replacement=updates.get(item.id)
      if(replacement){item.points=replacement.points;item.style=replacement.style;item.zIndex=replacement.zIndex}
     }))
     if(scene!==generation)continue
     if(old.length>next.length)await local.deleteItems(old.slice(next.length).map(item=>item.id))
    }
    if(scene!==generation)continue
    if(next.length>old.length)await local.addItems(next.slice(old.length))
    if(scene===generation)drawn=next.map((item,i)=>old[i]?{...item,id:old[i].id}:item)
   }while(ready&&tried!==revision)
  }catch(error){drawn=null;signature='';warn(error)}
  finally{running=false;if(ready&&tried!==revision)sync()}
 }
 window.addEventListener('pagehide',()=>{
  stopTracking();ready=false;generation++
  if(drawn?.length)local.deleteItems(drawn.map(item=>item.id)).catch(()=>{})
 })
 return {
  reset(){stopTracking();generation++;revision++;ready=false;drawn=null;desired=[];signature=''},
  start(){
   const scene=generation
   ready=true
   unwatch=obr.scene.grid.onChange(grid=>{if(scene===generation)setDpi(grid?.dpi)})
   obr.scene.grid.getDpi().then(value=>{if(scene===generation)setDpi(value)}).catch(()=>{})
   measure(scene);sync()
  },
  set(links){
   const key=JSON.stringify(links)
   if(key===signature)return
   clearInterval(pulse)
   if(links.some(x=>x.black&&x.active)&&!matchMedia('(prefers-reduced-motion: reduce)').matches)pulse=setInterval(tick,200)
   const wasEmpty=!desired.length
   signature=key;desired=links;revision++
   if(!links.length){tracking++;clearTimeout(scaleTimer)}
   else if(wasEmpty&&ready)measure(generation)
   sync()
  }
 }
}

function guideBooth(box,groups){
 const tabs=document.createElement('nav');tabs.className='sceneTabs wj-seg-rail';tabs.setAttribute('aria-label','演出席')
 const entries=[[4,'I','战况'],[0,'II','舞台'],[1,'III','音乐'],[2,'IV','场次'],[3,'V','干涉']]
 let current=0,all=false,stamp,prior=0,queued=false,workspace,battle=false,planTip=''
 const preferredPane=new Map()
 const words=['先看预览，点「布景」同步给全桌。','播放与暂停影响全桌，收听音量由个人设置。','先选场次，点「开演」同步场景与配乐。','预约后，下一组在公布前等待你确认。','已预选受伤方。核对伤害后记入战报，可跨轮补记。']
 const hint=box.querySelector('.onAir')
 hint.after(tabs)
 const caption=document.createElement('div');caption.className='guideTip';tabs.after(caption)
 function paint(){
 box.classList.toggle('onePane',!all)
 for(let b of tabs.children){
 let i=+b.dataset.index
 b.hidden=groups[i].hidden&&!(i===3&&queued)
 b.setAttribute('aria-pressed',String(!all&&i===current))
 b.classList.toggle('active',!all&&i===current)
 groups[i].classList.toggle('activePane',i===current)
 }
 caption.textContent=all?'':workspace==='config'&&current<3?['修改后保存舞台，试演仅本机可见。','选择配乐后可在场次中保存。','保存新场次，切换到表现层开演。'][current]:
  workspace==='live'&&current===2&&planTip?planTip:
  workspace==='live'&&!battle&&current<3?'开始演出或开战后，可向全桌同步。':words[current]
 }
 function show(i){
 if(groups[i].hidden)i=entries.find(([j])=>!groups[j].hidden)?.[0]??i
 current=i;groups[i].open=true;paint()
 }
 for(let [i,index,label] of entries){
 let b=document.createElement('button');b.dataset.index=i;segmentLabel(b,index,label)
 b.onclick=()=>{if(workspace&&!queued)preferredPane.set(workspace,i);show(i);if(all)groups[i].scrollIntoView({block:'nearest'})}
 tabs.append(b)
 }
 const toggle=document.createElement('button')
 toggle.onclick=()=>{all=!all;toggle.textContent=all?'分栏':'展开全部';paint()}
 toggle.textContent='展开全部';box.querySelector('.boothBar').append(toggle)
 const scene=document.createElement('div');scene.className='sceneWindow'
 scene.innerHTML='<canvas width="840" height="372"></canvas><div><small>本机效果预览 · 不更换地图</small><b></b></div>'
 groups[0].querySelector('summary').after(scene)
 const canvas=scene.querySelector('canvas'),pen=canvas.getContext('2d'),weather=box.querySelector('.weather')
 const ranges=()=>[...box.querySelectorAll('.faders input')]
 let timer=0,background
 function draw(){
 if(!scene.getClientRects().length)return
 if(!background){
  background=document.createElement('canvas');background.width=840;background.height=372
  sampleLandscape(background)
 }
 const cast=scene.classList.contains('castSample')
 scene.querySelector('b').textContent=cast?box.querySelector('.route')?.textContent||'选择起点和目标':box.querySelector('.stageName')?.value||weather.value
 pen.drawImage(background,0,0)
 paintVillage(pen,840,372,{layers:box.layers?.()||ranges().map(x=>Number(x.value)),speed:1},performance.now())
 paintFront(pen,840,372,box.front(),performance.now())
 }
 const visible=new IntersectionObserver(([e])=>{
 clearInterval(timer);if(e.isIntersecting){draw();if(!matchMedia('(prefers-reduced-motion: reduce)').matches)timer=setInterval(draw,80)}
 })
 box.addEventListener('input',draw);box.addEventListener('stageRefresh',draw);visible.observe(scene);weather.addEventListener('change',draw)
 window.addEventListener('pagehide',()=>{clearInterval(timer);visible.disconnect()},{once:true})
 return {
 layout(){
 if(groups[current].hidden)current=entries.find(([i])=>!groups[i].hidden)?.[0]??0
 if(!all)groups[current].open=true
 paint()
 },
 update(view){
 const plan=view.encounter
 const nextTip=!plan?'':plan.waiting?'等玩家回应后点「结束等待」。':
  plan.deskOnly?'「推进提词」仅自己可见。进入交锋场次后再开战。':
  view.wrapped?'已收场。在左栏「收场核对」处理待裁或切换场次。':
  !view.battle?(plan.limited?'先点「开战」，再点「执行」播出。':'战斗点「开战」，只播剧情点「开始演出」。再点「执行」。'):
  plan.index>=plan.steps.length?'已播完。可在「目录」重选步骤，或切换遭遇。':
  '「执行」播当前步骤。「播预设」另播整套预设，含预设字幕。'
 const changed=battle!==view.battle||planTip!==nextTip
 battle=view.battle;planTip=nextTip
 let id=view.review?.nonce
 if(workspace!==view.workspace&&!queued){
  workspace=view.workspace
  if(workspace){all=false;toggle.textContent='展开全部';show(preferredPane.get(workspace)??(workspace==='live'?2:workspace==='log'?4:0))}
 }
 const last=view.ruling.logs.at(-1)?.key
 if(id&&!queued){prior=current;queued=true;groups[3].hidden=false;show(3)}
 if(!id&&queued){queued=false;show(prior)}
 if(last&&last!==stamp&&!queued&&workspace!=='config'&&!groups[4].hidden)show(4)
 stamp=last
 if(changed)paint()
 }
 }
}
