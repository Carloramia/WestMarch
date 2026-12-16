// Positions use scene coordinates. Ranges use grid cells and straight centre-to-centre distance.
function fieldRules(){
 const point=p=>Number.isFinite(p?.x)&&Number.isFinite(p?.y)
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 const cross=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)
 function intersects(a,b,c,d){
  return ['x','y'].every(k=>Math.max(Math.min(a[k],b[k]),Math.min(c[k],d[k]))<=Math.min(Math.max(a[k],b[k]),Math.max(c[k],d[k]))+1e-6)
   &&cross(a,b,c)*cross(a,b,d)<=1e-6&&cross(c,d,a)*cross(c,d,b)<=1e-6
 }
 function actions(u){
  const list=[{name:'默认攻击',range:1.5},{name:'远程攻击',range:8},{name:'防御',range:0}]
  for(let s of (u.skill||'').split('\n')){
   const name=s.trim().slice(0,96)
   if(!name||list.some(a=>a.name===name))continue
   const tag=name.match(/(?:射程|远程|近战)\s*[:：]?\s*(\d+(?:\.\d+)?)/)
   const range=tag?Math.max(.5,Math.min(100,+tag[1])):/远程/.test(name)?8:1.5
   list.push({name,range})
  }
  return list
 }
 function option(u,name){
  return actions(u).find(a=>a.name===name)||actions({skill:name||''})[3]||actions(u)[0]
 }
 function attack(a,b,move,g,walls){
  if(!point(a)||!point(b))return {error:'棋子不在场'}
  const distance=dist(a,b)/g,contacts=walls.filter(w=>intersects(a,b,w.a,w.b))
  const error=!move.range?'防御无需连线':distance>move.range+1e-6?'超出射程':contacts.some(w=>w.type==='wall')?'阻挡':''
  return {distance,error,cover:!error&&move.range>1.5&&contacts.some(w=>w.type==='cover')}
 }
 function moveError(u,to,units,pos,g,walls){
  const from=pos(u.id)
  if(!point(from)||!point(to))return '落点无效'
  if(u.down||u.bound||/(?:^|[，、,\s])(?:受限|定身|束缚)(?:$|[，、,\s])/.test(u.condition||''))return '受限或倒地，不能移动'
  if(dist(from,to)>3*g+1e-5)return '移动最多 3 格'
  if(dist(from,to)<.01*g)return '请选择新的落点'
  if(walls.some(w=>intersects(from,to,w.a,w.b)))return '路径穿过阻挡或掩体'
  for(const v of units){
   const p=pos(v.id)
   if(v.id===u.id||!point(p)||v.down)continue
   if(dist(p,to)<.9*g)return '落点已被占用'
   if(v.side!==u.side&&dist(p,from)<=1.5*g+1e-5&&dist(p,to)>1.5*g+1e-5&&!walls.some(w=>intersects(from,p,w.a,w.b)))return '近战受限，不能离开接敌范围'
  }
  return ''
 }
 return {actions,option,point,attack,moveError,dist}
}

function battleField({obr,curve,bar,read,token,title,act,box,field,note,commit,publish,declareMove,close,tag,own,skills,inspectId}){
 const r=fieldRules(),offline=!obr,mark=tag+'/ground'
 let dpi=offline?140:150,terrain=[],busy=false
 const state=()=>read().state
 const pos=id=>offline&&r.point(state().units.find(u=>u.id===id)?.localPos)?state().units.find(u=>u.id===id).localPos:token(id)?.position
 const moving=()=>state().step==='move'
 const walls=()=>offline?(state().ground||[]):terrain
 function collect(all){
  terrain=[]
  for(const item of all){
   const type=item.metadata?.[mark]
   if(!['wall','cover'].includes(type)||item.type!=='CURVE'||item.visible===false||item.points?.length!==2)continue
   const angle=(item.rotation||0)*Math.PI/180
   const [a,b]=item.points.map(p=>({x:item.position.x+p.x*Math.cos(angle)-p.y*Math.sin(angle),y:item.position.y+p.y*Math.cos(angle)+p.x*Math.sin(angle)}))
   if(r.point(a)&&r.point(b))terrain.push({id:item.id,type,a,b})
  }
 }
 async function grid(){
  if(obr){const d=await obr.scene.grid.getDpi();dpi=Number.isFinite(d)&&d>0?d:150}
 }
 function spec(u){return r.option(u,u.move)}
 function check(u,v,move=spec(u)){
  if(!u||!v||u.side===v.side||!token(u.id)||!token(v.id))return {error:'无效目标'}
  if(u.down||v.down)return {error:'棋子已倒地'}
  return r.attack(pos(u.id),pos(v.id),move,dpi,walls())
 }
 function desc(x){return [Number.isFinite(x.distance)?x.distance.toFixed(2)+' 格':'',x.error||(x.cover?'掩体 −1':'可达')].filter(Boolean).join(' · ')}
 function issue(u,v,move=spec(u)){
  if(moving())return '请先结束移动'
  const x=check(u,v,move)
  return x.error?title(u.id)+' → '+title(v.id)+' · '+desc(x)+' · 射程 '+move.range+' 格':''
 }
 function problem(units){
  for(const u of units)if(u.target){
   const err=issue(u,units.find(v=>v.id===u.target))
   if(err)return err
  }
  return ''
 }
 function impact(a,b,e,dir){
  const i=e.win
  if(i<0)return {}
  const [from,to]=i?[b,a]:[a,b],cover=check(from,to).cover,defend=to.kind==='防御'
  const raw=Math.max(0,Math.floor(e.tot[i]/3)),damage=Math.max(0,raw-Number(cover)-Number(defend))
  const hits=[null,null]
  hits[1-i]={damage:String(damage),down:false,estimate:true}
  const text=[dir==='both'?'':'单向命中',cover?'掩体 −1':'',defend?'防御 −1':'',title(to.id)+' 预计受伤 '+damage].filter(Boolean).join(' · ')
  return {hits,text}
 }
 function step(next){
  state().step=next
  for(const u of state().units){
   delete u.walked
   if(u.kind==='防御')Object.assign(u,{kind:'',move:'',target:''})
  }
 }
 const action=act('选招连线',()=>open()),switcher=act('',async()=>{
  if(!read().host||busy||read().blocked)return
  if(!moving()&&state().units.some(u=>u.target))return note('请先结算或撤销攻击')
  const prev=structuredClone(state())
  if(!moving()){state().round++;state().log=[]}
  step(moving()?'attack':'move')
  try{await publish();commit(false);note(moving()?'移动阶段 · 每人一次':'下一轮 · 选择行动')}catch(e){Object.assign(state(),prev,{step:prev.step});commit(false);note(e.message)}
 })
 const status=document.createElement('strong')
 const strip=document.createElement('div');strip.className='tacticStrip';strip.append(status,action,switcher);bar.before(strip)
 function paint(){
  const {host,blocked}=read()
  status.textContent=moving()?'Ⅱ　移动':'Ⅰ　攻击'
  action.textContent=moving()?'选择落点':'选招连线'
  action.disabled=blocked||!state().units.length
  switcher.hidden=!host
  switcher.disabled=blocked||busy||!moving()&&state().units.some(u=>u.target)
  switcher.textContent=moving()?'结束移动':'无攻击 · 移动'
 }
 function validateWalk(u,to){
  if(!moving()||!u||!token(u.id))return '当前无法移动'
  if(u.walked)return '本轮已经移动'
  return r.moveError(u,to,state().units,pos,dpi,walls())
 }
 async function walk(u,to){
  if(busy||!read().host||read().blocked)throw Error('请等待主持人')
  const current=state(),origin=pos(u.id)
  busy=true;paint()
  try{
   if(obr){
    if(await obr.player.getRole()!=='GM')throw Error('需要主持人权限')
    const all=await obr.scene.items.getItems()
    collect(all)
    for(const v of current.units){
     const it=all.find(o=>o.id===v.id)
     if(it&&token(v.id)&&r.dist(it.position,token(v.id).position)>.01)throw Error('棋子位置已改变，请重选')
    }
   }
   if(current!==state()||!current.units.includes(u)||read().blocked)throw Error('场景有变，请重选')
   const error=validateWalk(u,to)
   if(error)throw Error(error)
   if(offline)u.localPos={x:to.x,y:to.y}
   else {
    await obr.scene.items.updateItems([u.id],list=>{
     if(!list[0]||r.dist(origin,list[0].position)>.01)throw Error('棋子已被移动')
     list[0].position={x:to.x,y:to.y}
    })
   }
   if(current!==state())return
   u.walked=true;commit(false,true)
   await publish()
  }finally{busy=false;paint()}
 }
 async function terrainChange(type,a,b,id){
  if(!read().host||moving()||read().blocked||busy)throw Error('仅主持人可在攻击前布置地形')
  busy=true;paint()
  try{
   if(offline){
    const ground=state().ground||=[]
    if(id)state().ground=ground.filter(w=>w.id!==id)
    else ground.push({type,a,b,id:crypto.randomUUID()})
    commit(true)
   }else{
    if(await obr.player.getRole()!=='GM')throw Error('需要主持人权限')
    if(id){
     if(!terrain.some(w=>w.id===id))throw Error('地形已经改变')
     await obr.scene.items.deleteItems([id])
    }else{
     const item=curve().name(type==='wall'?'外境 · 阻挡':'外境 · 掩体').layer('DRAWING').metadata({[mark]:type}).points([a,b]).tension(0).closed(false).fillOpacity(0).strokeWidth(8).strokeColor(type==='wall'?'#ec7655':'#60d9ba').strokeOpacity(.96).build()
     await obr.scene.items.addItems([item])
    }
    collect(await obr.scene.items.getItems())
   }
  }finally{busy=false;paint()}
 }
 function open(id,initial){
  if(read().blocked||busy)return
  const list=state().units.filter(u=>token(u.id)),host=read().host,phase=moving()
  if(!list.length)return note('请先编队')
  const personal=own()
  const area=box(phase?'Ⅱ　战后移动':'Ⅰ　选招与连线')
  const who=field(area,'行动者',list.map(u=>[u.id,title(u.id)+' · '+u.id.slice(-4)]),id||(!host&&personal?.id)||inspectId())
  const pane=document.createElement('div')
  pane.className='fieldDesk';area.append(pane)
  let u,choice,mode='',start=null,end=null,target=null
  const el=(tag,txt,cn)=>{let x=document.createElement(tag);x.textContent=txt||'';if(cn)x.className=cn;return x}
  function reset(){
   u=list.find(v=>v.id===who.value)
   mode='';start=end=target=null
   choice=r.option(u,initial||u.move);initial=''
   draw()
  }
  who.onchange=reset
  function draw(){
   pane.replaceChildren()
   const info=el('div','','fieldInfo')
   const run=fn=>async()=>{try{
    if(read().blocked||phase!==moving()||!state().units.includes(u)||busy)throw Error('场景或阶段已改变，请重开')
    await fn()
   }catch(e){info.textContent=e.message}}
   if(!phase){
    const menu=el('div','','fieldMenu')
    let options=r.actions({skill:[u.skill,skills(u.id)].filter(Boolean).join('\n')})
    if(!options.some(v=>v.name===choice.name))options.push(choice)
    for(const m of options){
     let b=act(m.name+' · '+(m.range?m.range+' 格':'减伤 1'),()=>{choice=m;start=end=target=null;mode='';draw()})
     b.classList.toggle('primary',!mode&&choice.name===m.name);menu.append(b)
    }
    pane.append(menu)
   }
   if(host&&!phase){
    const tools=el('div','','fieldMenu')
    for(let [key,text] of [['wall','画阻挡'],['cover','画掩体']]){
     const b=act(text,()=>{start=end=target=null;mode=mode===key?'':key;draw()})
     b.classList.toggle('on',mode===key);tools.append(b)
    }
    if(walls().length)tools.append(act('移除地形',()=>{mode=mode==='remove'?'':'remove';start=end=target=null;draw()}))
    pane.append(tools)
   }
   const canvas=el('canvas');canvas.width=960;canvas.height=480
   canvas.className='fieldMap'
   const c=canvas.getContext('2d'),o=pos(u.id)
   const bounds=[...list.map(x=>pos(x.id)),...walls().flatMap(w=>[w.a,w.b])]
   const xs=bounds.map(p=>p.x),ys=bounds.map(p=>p.y)
   const pad=phase?3.6:1.4
   const loX=Math.min(...xs,o.x-pad*dpi)-dpi*.5,hiX=Math.max(...xs,o.x+pad*dpi)+dpi*.5
   const loY=Math.min(...ys,o.y-pad*dpi)-dpi*.5,hiY=Math.max(...ys,o.y+pad*dpi)+dpi*.5
   const k=Math.min(960/(hiX-loX),480/(hiY-loY)),ox=480-(hiX+loX)*k/2,oy=240-(hiY+loY)*k/2
   const xy=p=>[ox+p.x*k,oy+p.y*k]
   function line(a,b,color,w){c.beginPath();c.moveTo(...xy(a));c.lineTo(...xy(b));c.strokeStyle=color;c.lineWidth=w;c.stroke()}
   function ring(p,radius,color,fill){
    c.beginPath();c.arc(...xy(p),radius,0,Math.PI*2)
    if(fill){c.fillStyle=fill;c.fill()}
    c.lineWidth=3;c.strokeStyle=color;c.stroke()
   }
   const cell=dpi*k
   if(cell>6){
    c.fillStyle='#47382f'
    for(let x=ox%cell;x<960;x+=cell)c.fillRect(x,0,1,480)
    for(let y=oy%cell;y<480;y+=cell)c.fillRect(0,y,960,1)
   }
   if(!mode)ring(o,cell*(phase?3:choice.range),'#daa85488','#ce913516')
   for(const w of walls())line(w.a,w.b,w.type==='wall'?'#ec7655':'#60d9ba',8)
   if(start)ring(start,7,'white','#fcd167')
   if(end)line(start||o,end,'#ffdf85',5)
   if(target)line(o,pos(target.id),'#ffdf85',5)
   for(const v of list){
    const p=pos(v.id),[x,y]=xy(p),clr=v.down?'#888':v.side?'#ff9167':'#ffd682'
    ring(p,19,clr,v===u?'#9a6223':'#201712')
    c.fillStyle='#fff';c.textAlign='center';c.font='bold 21px sans-serif';c.fillText(list.indexOf(v)+1,x,y+7)
    c.font='20px sans-serif';c.fillStyle=clr;c.fillText(title(v.id).slice(0,8),x,y+43,132)
   }
   canvas.onclick=ev=>{
    const rect=canvas.getBoundingClientRect(),p={x:((ev.clientX-rect.left)*960/rect.width-ox)/k,y:((ev.clientY-rect.top)*480/rect.height-oy)/k}
    if(mode==='remove')return
    if(mode){if(!start||end){start=p;end=null}else end=p}
    else if(phase)end=p
    else{
     const v=list.find(x=>r.dist(pos(x.id),p)*k<28)
     if(!v)return
     if(v.side===u.side){who.value=v.id;reset();return}
     if(choice.range)target=v
    }
    draw()
   }
   pane.append(canvas,info)
   let err='',button
   if(mode==='remove'){
    info.textContent='选择要移除的本扩展线段'
    walls().forEach((w,i)=>{const b=act((w.type==='wall'?'阻挡':'掩体')+' '+(i+1),run(async()=>{await terrainChange(null,null,null,w.id);draw()}));const p={x:(w.a.x+w.b.x)/2,y:(w.a.y+w.b.y)/2};c.fillStyle='#fff';c.font='bold 29px sans-serif';c.fillText(i+1,...xy(p));pane.append(b)})
    return
   }
   if(mode){
    info.textContent=(mode==='wall'?'朱红 · 阻断攻击和移动':'青绿 · 远程减伤 1，阻断移动')+'　点两端后确认'
    err=!end||r.dist(start,end)<dpi*.1
    button=act('确认绘制',run(async()=>{await terrainChange(mode,start,end);start=end=null;draw()}))
   }else if(phase){
    err=validateWalk(u,end||o)
    info.textContent=(end?(r.dist(o,end)/dpi).toFixed(2)+' 格 · ':'')+(err||'可移动')+'　每轮一次，最多 3 格'
    button=act(host?'确认移动':'提议移动',run(async()=>{
     if(host)await walk(u,end)
     else await declareMove({actor:u.id,walk:end})
     close();note(host?'移动完成 · '+title(u.id):'已提交落点')
    }))
   }else{
    const opts=el('div','','fieldMenu')
    if(choice.range)for(const v of list.filter(v=>v.side!==u.side)){
     const x=check(u,v,choice),b=act((list.indexOf(v)+1)+' '+title(v.id)+' · '+desc(x),()=>{target=v;draw()})
     b.disabled=!!x.error;b.classList.toggle('on',target===v);opts.append(b)
    }
    err=u.down?'已倒地':choice.range?target?issue(u,target,choice):'点对方棋子或下方目标':''
    info.textContent=err||(choice.range?title(u.id)+' → '+title(target.id)+' · '+desc(check(u,target,choice)):'本轮放弃攻击，受到的每次攻击伤害 −1')
    pane.append(opts)
    button=act(host?(choice.range?'确认连线':'确认防御'):'提交给主持人',run(async()=>{
     const error=choice.range&&issue(u,target,choice)
     if(error)throw Error(error)
     await declareMove({actor:u.id,target:choice.range?target.id:'',move:choice.name,kind:choice.range?'交锋':'防御',motif:u.motif||'素描'})
    }))
   }
   button.className='primary';button.disabled=!!err;pane.append(button)
   pane.append(el('small','格距按中心直线计算。朱红阻挡，青绿掩体。'+(phase?'接敌后不可离开 1.5 格。':'公开秘仪可标「射程 6」指定距离。')))
  }
  reset()
 }
 return {open,paint,step,collect,grid,check,issue,desc,spec,problem,moving,impact,walk,validateWalk,r,pos}
}
