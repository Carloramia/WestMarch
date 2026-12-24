const pointWindowKey=new URLSearchParams(location.search).get('wmPoints')
// Resolve collisions in screen space. Never reposition the actual token.
function layoutPoints(rows,w,h){
 const placed=[]
 for(const row of rows){
  const {x,y}=row
  if(!Number.isFinite(x+y)||x<-60||x>w+60||y<-110||y>h+40)continue
  const bx=Math.max(21,Math.min(w-21,x)),by=Math.max(40,Math.min(h-84,y))
  const offset=i=>Math.ceil(i/2)*(i%2?1:-1)
  let pos
  for(let n=0;n<120&&!pos;n++){
   const px=bx+offset(n%7)*56,py=by+offset(Math.floor(n/7))*60
   if(px<20||px>w-20||py<39||py>h-72)continue
   if(placed.every(p=>Math.abs(px-p.x)>=55||Math.abs(py-p.y)>=58))pos={x:px,y:py}
  }
  placed.push({...row,...(pos||{x:bx,y:by})})
 }
 return placed
}
// Visual routing only. Pairing is supplied by actionPairs and never inferred
// from curve intersections. Prefer clear approaches to the two endpoint pips.
function pointRoutes(model,w,h){
 const key=a=>JSON.stringify([a.unit,a.slot])
 const nodes=new Map(model.map(a=>[key(a),a])),routes=[]
 const obstacles=[...new Map(model.filter(a=>a.anchor).map(a=>[a.unit,a.anchor])).values()]
 const edges=model.filter(a=>nodes.has(a.to)).sort((a,b)=>Number(a.paired)-Number(b.paired))
 for(const a of edges){
  const b=nodes.get(a.to),dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy)
  if(length<12)continue
  const near=model.filter(p=>p!==a&&p!==b)
  // Start and arrive sideways, keeping clear of names below the portraits.
  // Even with the same target, single attacks and both halves of a clash
  // take separate lanes. Try asymmetric bends on crowded boards.
  const dir=Math.sign(dx)||1,reach=Math.min(155,Math.max(39,Math.abs(dx)*.32))
  const double=a.n>1||b.n>1
  const first=a.count>1||b.count>1
  const bias=double?(a.paired?(dir>0?-114:-27):-55):a.paired?dir*43:first?18:-15
  const lift=Math.min(1,length/185)
  let best=null
  function consider(segments,score){
    const samples=[]
    const steps=Math.ceil(32/segments.length)
    for(const [index,[x1,y1,x2,y2,end]] of segments.entries()){
    const start=index===0?a:segments[index-1][4]
    for(let i=1;i<=steps;i++){
     const t=i/steps,u=1-t
     const x=u*u*u*start.x+3*u*u*t*x1+3*u*t*t*x2+t*t*t*end.x
     const y=u*u*u*start.y+3*u*u*t*y1+3*u*t*t*y2+t*t*t*end.y
     samples.push({x,y})
     if(x<8||x>w-8||y<8||y>h-69)score+=500
     for(const p of near){
      const dist=(x-p.x)**2+(y-p.y)**2
      if(dist<25**2||(p.danger&&Math.abs(x-p.x)<25&&y>p.y-42&&y<p.y))score+=650
     }
     for(const p of obstacles){
      const rx=Math.abs(x-p.x),ry=y-p.y
      const r=p.compact?26:34
      if(rx<60&&ry>=r-3&&ry<(p.compact?74:89))score+=300
      else if(rx<r+7&&ry>-r-26&&ry<r)score+=100
     }
     for(const route of routes){
      // Do not charge for the unavoidable shared origin. Penalize adjacent
      // segments more than an isolated crossing in a reversed 5v5 formation.
      if(route.samples.some(p=>(p.x-x)**2+(p.y-y)**2<14**2))score+=samples.length<2||samples.length>30?1:35
     }
     if(best&&score>=best.score)return
    }
    }
    best={a,b,segments,score,samples}
  }
  for(const skew of [0,-46,46]){
   for(const bend of [bias,0,25,-25,55,-55,86,-86,120,-120,158,-158]){
    consider([[a.x+dir*reach,a.y+(bend+skew)*lift,b.x-dir*reach,b.y+(bend-skew)*lift,b]],
     Math.abs(bend-bias)*.48+Math.abs(skew)*.45)
   }
  }
  // A long rear-to-rear diagonal can cross two front portraits. Allow it
  // to level off briefly in a free band between ranks.
  if(best.score>180&&Math.abs(dx)>320&&Math.abs(dy)>90){
   const margin=dir*40
   for(const offset of [-36,-44,-50,-54,-60,-64,-72,36,54,72]){
    const middle=(a.y+b.y)/2+offset,slope=Math.sign(dy)*14
    const left={x:a.x+.24*dx,y:middle-slope},right={x:b.x-.24*dx,y:middle+slope}
    consider([[a.x+margin,a.y,left.x-margin,left.y,left],
     [left.x+margin,left.y,right.x-margin,right.y,right],
     [right.x+margin,right.y,b.x-margin,b.y,b]],55)
   }
  }
  routes.push(best)
 }
 return routes
}
// Read-only and interactive maps use the same screen coordinates and routes.
function placeActionPoint(row,anchor){
 const {x,y,compact,ry}=anchor
 return {...row,anchor,x:x+(row.n-(row.count+1)/2)*56,
  y:y-Math.max(compact?68:80,(ry||0)+46)-Math.min(2,row.n-1)*22}
}
// Only public ordinals and danger travel with a cast. Snapshot the queue before
// consumption so removing the previous extra never renumbers the next hit.
function pointFrame(pair){
 const attack=pair.dir==='b'?pair.b:pair.a
 const move=pair.extra||attack
 return [pair.a,pair.b].map((u,i)=>{
  const acting=pair.dir!==(i?'a':'b')
  const slot=acting?pointAction(pair,i):pointSlot(u,move.aim)||u
  const list=actionSlots(u),n=Math.max(1,list.indexOf(slot)+1)
  return [n,list.length,!!(acting&&(slot?.danger||skillMarks(slot?.move).includes('高危')))]
 })
}
function pointBoard(parent,send){
 const board=document.createElement('div')
 const interactive=typeof send==='function'
 board.className=interactive?'pointBoard':'mapPoints'
 if(!interactive){
  board.setAttribute('aria-hidden','true')
  board.style='position:'+(parent===document.body?'fixed':'absolute')+';inset:0;pointer-events:none;z-index:2;overflow:hidden'
 }
 board.innerHTML=!interactive?'<svg width="100%" height="100%"></svg>':'<svg width="100%" height="100%"></svg><div class="pointTools"><b>行动点</b><span>拖动己方圆点到敌方圆点 · 右键撤线</span><button>撤线</button><button>返回地图</button></div>'
 parent.append(board)
 const svg=board.querySelector('svg'),hint=board.querySelector('span'),[undo,exit]=board.querySelectorAll('button')
 let source=[],model=[],from=null,chosen=null,pointer=null
 const id=o=>JSON.stringify([o.unit,o.slot])
 const find=k=>model.find(x=>id(x)===k)
 const here=e=>{const r=board.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
 const element=(tag,attrs,parent=svg)=>{
  const el=document.createElementNS(svg.namespaceURI,tag)
  for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value)
  parent.append(el);return el
 }
 let routes=[],hovered='',preview,mask=''
 const metal=()=>typeof wjArtV1==='function'&&wjArtV1()
 function spotlight(key){
  hovered=key
  const dense=routes.length>=4&&routes.some(({a})=>id(a)===key||a.to===key)
  for(const g of svg.querySelectorAll('g[data-from]')){
   const related=g.dataset.from===key||g.dataset.to===key
   g.style.opacity=dense&&!related?'.25':'1'
   if(dense&&related)svg.append(g)
  }
 }
 function line({a,b,segments},live=false){
  if(Math.hypot(b.x-a.x,b.y-a.y)<18)return
  const art=metal(),draft=live||a.pending,paired=a.paired&&!draft
  const color=live||art&&draft?'#fff6d9':a.paired?'#71ffec':a.side?'#ff6049':'#ffe58d'
  const g=element('g',live?{}:{'data-from':id(a),'data-to':a.to,'data-paired':!!a.paired})
  const [,,x2,y2]=segments.at(-1)
  const t=Math.atan2(b.y-y2,b.x-x2),x=b.x-18*Math.cos(t),y=b.y-18*Math.sin(t)
  const d='M'+a.x+' '+a.y+segments.map(([cx,cy,ex,ey,p])=>' C'+cx+' '+cy+' '+ex+' '+ey+' '+(p===b?x:p.x)+' '+(p===b?y:p.y)).join('')
  const ink=art?'#121519':'#120d10',widths=art?(paired?[6.5,2.2]:[7.5,2.7]):[8,3]
  for(const w of widths){
   const p=element('path',{d,stroke:w===widths[0]?ink:color,'stroke-width':w,fill:'none','stroke-linecap':'round'},g)
   if(mask)p.setAttribute('mask',mask)
   if(art?draft:a.pending&&!live)p.setAttribute('stroke-dasharray','8 8')
  }
  const transform='translate('+x+' '+y+') rotate('+t*180/Math.PI+')'
  const points=art?(paired?'0,0 -10,-5 -10,5':'0,0 -13,-6 -13,6'):'0,0 -15,-7 -12,0 -15,7'
  element('polygon',{points,transform,fill:art&&draft?ink:color,stroke:art&&draft?color:ink,'stroke-width':2,'stroke-linejoin':'round'},g)
  // Mark a confirmed pair on its arrowhead, never where unrelated lines cross.
  if(art&&paired&&Math.hypot(b.x-a.x,b.y-a.y)>100){
   element('rect',{x:-4,y:-4,width:8,height:8,transform:transform+' translate(-18 0) rotate(45)',fill:ink,stroke:color,'stroke-width':1.65},g)
  }
  return g
 }
 function dragLine(){
  preview?.remove()
  const a=find(from)
  if(a&&pointer)preview=line({a,b:pointer,segments:[[a.x,a.y,a.x,a.y,pointer]]},true)
 }
 function lines(){
  svg.replaceChildren()
  // On tight rehearsal maps a clear lane may not exist. Place lines behind
  // the actual portrait, name, rank and health regions. Keep arrowheads sharp.
  mask=''
  if(parent.classList.contains('compactFormation')){
   const m=element('mask',{id:'point-occlusion',maskUnits:'userSpaceOnUse',x:0,y:0,width:board.clientWidth,height:board.clientHeight})
   element('rect',{width:'100%',height:'100%',fill:'white'},m)
   const rect=board.getBoundingClientRect()
   for(const pawn of parent.querySelectorAll('[data-unit]')){
    const r=pawn.getBoundingClientRect(),x=r.x-rect.x+r.width/2,y=r.y-rect.y+r.height/2
    element('circle',{cx:x,cy:y,r:r.width/2+1,fill:'black'},m)
    for(const label of pawn.querySelectorAll('small,span')){
     const box=label.getBoundingClientRect()
     element('rect',{x:box.x-rect.x-1,y:box.y-rect.y-1,width:box.width+2,height:box.height+2,fill:'black'},m)
    }
    element('rect',{x:x-51,y:y+49,width:102,height:24,rx:6,fill:'black'},m)
   }
   mask='url(#point-occlusion)'
  }
  for(const a of model){
   const raw=source.find(b=>id(b)===id(a))
   if(!raw||Math.hypot(raw.x-a.x,raw.y-a.y)<12)continue
   const path=document.createElementNS(svg.namespaceURI,'path')
   path.setAttribute('d','M'+raw.x+' '+(raw.y+52)+' L'+a.x+' '+a.y)
   path.setAttribute('stroke','#fff4c6');path.setAttribute('stroke-dasharray','2 4')
   svg.append(path)
  }
  for(const r of routes)if(id(r.a)!==from)line(r)
  spotlight(from||hovered);dragLine()
 }
 if(!interactive){
  let last=''
  function pin(a){
   const ink='#121519',color=a.paired?'#71ffec':a.side?'#ff927c':'#ffe58d'
   const pin=element('g',{'data-pin':id(a),'data-danger':!!a.danger,transform:'translate('+a.x+' '+a.y+')'})
   element('circle',{r:13,fill:ink,stroke:ink,'stroke-width':4},pin)
   element('circle',{r:12,fill:ink,stroke:color,'stroke-width':1.8},pin)
   const label={fill:color,'font-size':14,'font-weight':700,'text-anchor':'middle','font-family':'system-ui,sans-serif'}
   element('text',{...label,y:5},pin).textContent=a.n
   if(a.danger){
    element('path',{d:'M-16 -35 H16 L21 -26 L16 -17 H-16 L-21 -26 Z',fill:'#a32e20',stroke:ink,'stroke-width':2},pin)
    element('text',{...label,y:-22,fill:'#fff8e8','font-size':12},pin).textContent='高危'
   }
  }
  function draw(plan,pawns,cast,age,feedbackIds){
   const strike=cast&&!cast.preview,w=board.clientWidth,h=board.clientHeight
   const compact=parent.classList.contains('compactFormation')
   const positions=new Map(pawns.map(({id,x,y,ry})=>[id,{x,y,ry,compact}]))
   let list=plan?.rows||[]
   if(plan?.enabled===false)list=list.map(a=>({...a,to:'',paired:false}))
   if(strike){
    list=[]
    if(cast.arrows&&age>=0&&age<1430&&cast.ids?.length===2){
     list=cast.ids.map((unit,side)=>{
      const ordinal=cast.pointFrame?.[side]
      const count=Number.isInteger(ordinal?.[1])&&ordinal[1]>=1&&ordinal[1]<=512?ordinal[1]:1
      const n=Number.isInteger(ordinal?.[0])&&ordinal[0]>=1&&ordinal[0]<=count?ordinal[0]:1
      const paired=cast.dir==='both'
      return {unit,slot:'',n,count,side,danger:!!ordinal?.[2],paired,
       to:paired||cast.dir===(side?'b':'a')?id({unit:cast.ids[1-side],slot:''}):''}
     })
    }
   }else if(cast?.draft&&cast.arrows){
    // The tentative target replaces only the selected action, never its extras.
    const {from,to}=cast.draft
    list=list.map(a=>id(a)===from?{...a,to,paired:false,pending:true}:a.to===from?{...a,paired:false}:a)
   }
   const rows=list.filter(a=>positions.has(a.unit)).map(a=>placeActionPoint(a,positions.get(a.unit)))
   const key=JSON.stringify([w,h,!!strike,rows,metal(),plan?.hover,[...feedbackIds]])
   if(last===key)return
   // The dice and score must always sit above an incoming trajectory.
   board.style.zIndex=strike?'1':'2'
   last=key;source=rows;model=layoutPoints(rows,w,h);routes=pointRoutes(model,w,h)
   hovered=!strike&&plan?.hover?id({unit:plan.hover,slot:''}):''
   lines()
   // Yield the idle marker to damage text until the pulse clears. Never
   // conceal a pending threat or any endpoint still connected to an action.
   for(const a of model){
    if(!strike&&feedbackIds.has(a.unit)&&!a.danger&&!a.to&&!routes.some(r=>r.b===a))continue
    pin(a)
   }
  }
  return {draw}
 }
 const describe=a=>a.name+' · '+a.n+'　'+(a.danger&&!(metal()&&/【高危】/.test(a.move))?'⚠ 高危　':'')+a.move+'　'+a.status
 const picker=document.createElement('select')
 picker.setAttribute('aria-label','本次行动招式')
 hint.setAttribute('role','status');hint.after(picker)
 const hand=document.createElement('div');hand.className='pipHand';picker.after(hand)
 const empty='拖动圆点连线 · 可先选招 · 右键撤线'
 function choose(key){
  const a=find(key)
  if(!a?.can)return
  const last=key===chosen?picker.value:'',oldIndex=key===chosen?picker.selectedIndex:-1
  chosen=key
  picker.replaceChildren(...a.choices.map((m,i)=>new Option(a.cards?.[i]!=null?'0'+(a.cards[i]+1)+' · '+m:m,m)))
  picker.value=a.choices.includes(last)?last:a.choices.includes(a.move)?a.move:a.choices[0]||''
  if(oldIndex>=0&&a.choices[oldIndex]===last)picker.selectedIndex=oldIndex
  picker.hidden=!!a.cards?.some(n=>n!=null);undo.disabled=false
  hand.replaceChildren()
  if(picker.hidden)a.cards.forEach((n,i)=>{
   const b=document.createElement('button')
   b.className='sixPick';b.dataset.face=['轻','轻','轻','中','中','重'][n]
   b.textContent=b.dataset.face+'击 0'+(n+1)+' · '+a.choices[i]
   b.setAttribute('aria-pressed',String(i===picker.selectedIndex))
   b.onclick=()=>{picker.selectedIndex=i;for(const child of hand.children)child.setAttribute('aria-pressed',String(child===b))}
   hand.append(b)
  })
  for(const el of board.querySelectorAll('.actionPip'))el.setAttribute('aria-pressed',String(el.dataset.key===key))
  hint.textContent=describe(a)
 }
 function clearChoice(){
  chosen=from=null;hand.replaceChildren();picker.hidden=true;picker.replaceChildren();undo.disabled=true
  for(const el of board.querySelectorAll('.actionPip'))el.removeAttribute('aria-pressed')
  hint.textContent=empty
 }
 clearChoice()
 function cancel(){if(find(chosen)?.can)send({from:chosen,clear:true})}
 function link(a,b){
  if(!a?.can||!b||a.side===b.side)return
  const data={from:id(a),to:id(b),move:picker.value,card:a.cards?.[picker.selectedIndex]??undefined}
  if(!a.gm||!b.attack||b.attack===a.unit)return send(data)
  const box=document.createElement('dialog')
  box.innerHTML='<p></p><button>取消</button><button>确认拦截</button>'
  box.className='pointPrompt'
  box.firstChild.textContent=a.name+' 能接触 '+b.name+' 并挡住去路吗？确认后仅接下第 '+b.n+' 次行动。'
  board.append(box)
  box.querySelector('button').onclick=()=>box.close()
  box.onclose=()=>box.remove()
  box.onkeydown=e=>e.stopPropagation()
  box.lastChild.onclick=()=>{box.close();send({...data,confirmed:b.attack})}
  box.showModal()
 }
 undo.onclick=cancel;exit.onclick=()=>send({close:true})
 board.tabIndex=-1;board.focus()
 board.onkeydown=e=>{
  if(e.target===picker)return
  if(e.key==='Escape'){if(chosen){clearChoice();lines()}else exit.click()}
  if(e.key==='Delete'&&chosen)cancel()
 }
 board.onpointermove=e=>{if(from){pointer=here(e);dragLine()}}
 board.onpointerup=e=>{
  if(!from)return
  const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('.actionPip')
  const a=find(from),b=find(hit?.dataset.key)
  if(a&&b&&a.side!==b.side)link(a,b)
  else if(a)hint.textContent=describe(a)
  hovered=hit?.dataset.key||'';from=null;lines()
 }
 board.onpointercancel=()=>{from=null;lines()}
 function draw(rows,message){
  source=rows
  const prev=find(chosen)
  model=layoutPoints(rows,board.clientWidth,board.clientHeight)
  routes=pointRoutes(model,board.clientWidth,board.clientHeight)
  const current=find(chosen)
  if(!current?.can)clearChoice()
  else if(JSON.stringify(prev?.choices)!==JSON.stringify(current.choices)||prev?.move!==current.move||JSON.stringify(prev?.cards)!==JSON.stringify(current.cards)){
   picker.value=''
   choose(chosen)
  }
  hint.textContent=message||(find(chosen)?describe(find(chosen)):empty)
  for(const b of board.querySelectorAll('.actionPip'))if(!find(b.dataset.key))b.remove()
  for(const a of model){
   let b=[...board.querySelectorAll('.actionPip')].find(b=>b.dataset.key===id(a))
   if(!b){
    b=document.createElement('button');b.className='actionPip';b.dataset.key=id(a);board.append(b)
    b.onpointerdown=e=>{
     const item=find(b.dataset.key)
     if(e.button||!item||from)return
     if(!item.can){hint.textContent=describe(item);return}
     choose(b.dataset.key);from=chosen;pointer=here(e);b.setPointerCapture(e.pointerId);lines()
    }
    b.onclick=e=>{
     if(e.detail)return
     const a=find(chosen),target=find(b.dataset.key)
     if(a&&target.side!==a.side)link(a,target)
     else choose(b.dataset.key)
    }
    b.oncontextmenu=e=>{e.preventDefault();if(find(b.dataset.key)?.can){choose(b.dataset.key);cancel()}}
    b.onfocus=b.onpointerenter=()=>{
     hint.textContent=describe(find(b.dataset.key))
     if(!from)spotlight(b.dataset.key)
    }
    b.onblur=b.onpointerleave=()=>{if(!from)spotlight('')}
   }
   b.style.left=a.x+'px';b.style.top=a.y+'px';b.dataset.side=a.side
   b.classList.toggle('danger',a.danger);b.classList.toggle('paired',a.paired)
   b.classList.toggle('unavailable',!a.can)
   b.title=describe(a);b.textContent=a.n;b.setAttribute('aria-label',b.title)
  }
  lines()
 }
 const resize=new ResizeObserver(()=>draw(source))
 resize.observe(board)
 const repaint=()=>draw(source)
 document.addEventListener('wj-art-change',repaint)
 return {draw,close:()=>{document.removeEventListener('wj-art-change',repaint);resize.disconnect();board.remove()}}
}
function pointWindow(){
 document.body.replaceChildren();document.body.className='pointMode'
 const bc=new BroadcastChannel(pointWindowKey),ui=pointBoard(document.body,m=>bc.postMessage(m))
 bc.onmessage=({data})=>ui.draw(data.rows,data.message)
 window.addEventListener('pagehide',()=>{bc.postMessage({close:true});bc.close()},{once:true})
 bc.postMessage({ready:true})
}
function pointTransport(obr,rows,act,toggle,projected){
 let name='',generation=0,sequence=0
 let bc,ui,timer,last='',busy=false
 function close(){
  generation++;busy=false;clearInterval(timer);timer=null;last='';ui?.close();ui=null;bc?.close();bc=null
  if(obr&&name)obr.modal.close(name).catch(()=>{})
  name='';toggle(false)
 }
 async function sample(message){
  if(!name||busy&&!message)return
  const ticket=++sequence,version=generation
  busy=true
  try{
   const list=rows()
   const court=document.querySelector('.parquet')
   const rect=court?.getBoundingClientRect()
   const points=new Map()
   for(const a of list){
    if(!points.has(a.unit)){
     const el=court?.querySelector('[data-unit="'+CSS.escape(a.unit)+'"]')?.getBoundingClientRect()
     points.set(a.unit,projected?.(a.unit)||(obr?obr.viewport.transformPoint(a.pos):el?{x:el.x+el.width/2-rect.x,y:el.y-rect.y+el.height/2}:a.pos))
    }
   }
   await Promise.all(list.map(async a=>{
    const p=await points.get(a.unit)
    const compact=!!court?.classList.contains('compactFormation')
    Object.assign(a,placeActionPoint(a,{x:p.x,y:p.y,ry:p.ry,compact}))
   }))
   if(version!==generation||ticket!==sequence)return
   const sig=JSON.stringify(list)
   if(last===sig&&!message)return
   last=sig;ui?.draw(list,message);bc?.postMessage({rows:list,message})
  }finally{if(ticket===sequence)busy=false}
 }
 async function on(m){
  if(m.close)return close()
  if(m.ready){last='';return sample()}
  try{await sample(await act(m))}catch(e){await sample(e.message)}
 }
 async function open(){
  if(name)close()
  const version=++generation
  name='cn.westmarch.points.'+crypto.randomUUID();toggle(true)
  try{
  if(obr){
   bc=new BroadcastChannel(name);bc.onmessage=({data})=>{if(version===generation)on(data)}
   await obr.modal.open({id:name,url:'/index.html?wmPoints='+name,fullScreen:true,hidePaper:true,hideBackdrop:true,disablePointerEvents:false})
  }else ui=pointBoard(document.querySelector('.parquet')||document.body,on)
  if(version!==generation)return
  timer=setInterval(()=>sample().catch(()=>{}),220);await sample()
  }catch(e){if(version===generation)close();throw e}
 }
 return {open,close:()=>{if(name)close()}}
}
