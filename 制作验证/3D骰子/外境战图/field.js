function guardAmount(u){return u?.guard||u?.kind==='防御'?guardLimit(u):0}
function guardLimit(u){return [6,7,8,9].includes(u?.tier)?12-u.tier:3}
function guardText(u){return '防御 · 反应 1 · 本轮下一次伤害 −'+guardLimit(u)+' · 保留攻击'}
// Scene coordinates determine automatic rows and terrain intersections.
// Ranks are inputs to optional monster tactics. Only terrain can obstruct the line.
function fieldRules(){
 const point=p=>Number.isFinite(p?.x)&&Number.isFinite(p?.y)
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 const cross=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)
 function intersects(a,b,c,d){
  return ['x','y'].every(k=>Math.max(Math.min(a[k],b[k]),Math.min(c[k],d[k]))<=Math.min(Math.max(a[k],b[k]),Math.max(c[k],d[k]))+1e-6)
   &&cross(a,b,c)*cross(a,b,d)<=1e-6&&cross(c,d,a)*cross(c,d,b)<=1e-6
 }
 function actions(u){
  const list=[{name:'默认攻击',range:'近战'},{name:'远程攻击',range:'远程'},{name:'防御',range:'',block:guardLimit(u),ready:!!u.guard}]
  for(const line of (u.skill||'').split('\n')){
   const name=line.trim().slice(0,96)
   if(!name||list.some(a=>a.name===name))continue
   const old=name.match(/射程\s*[:：]?\s*([\d.]+)/)
   const range=/长柄/.test(name)?'长柄':/远程/.test(name)||Number(old?.[1])>1.5?'远程':'近战'
   list.push({name,range})
  }
  return list
 }
 function option(u,name){
  return actions(u).find(a=>a.name===name)||actions({skill:name||''})[3]||actions(u)[0]
 }
 function menuLabel(m){
  if(!m.range)return (m.ready?'已防御':'防御')+' · 反应 1 · 挡 '+m.block
  const suffix=m.range
  return m.name.split('·').at(-1).trim()===suffix?m.name:m.name+' · '+suffix
 }
 function rank(u,units,pos,g){
  if(['前排','后排'].includes(u.row))return u.row
  const xs=units.filter(v=>v.side===u.side&&point(pos(v.id))).map(v=>pos(v.id).x)
  const lo=Math.min(...xs),hi=Math.max(...xs)
  if(hi-lo<g||!point(pos(u.id)))return '前排'
  return (pos(u.id).x-(lo+hi)/2)*(u.side?-1:1)<0?'后排':'前排'
 }
 function attack(a,b,move,walls){
  if(!point(a)||!point(b))return {error:'棋子不在场'}
  const contacts=walls.filter(w=>intersects(a,b,w.a,w.b)),shot=move.range==='远程'
  const error=!move.range?'防御无需连线':contacts.some(w=>w.type==='wall')?'阻挡':''
  return {error,cover:!error&&shot&&contacts.some(w=>w.type==='cover')}
 }
 return {actions,option,menuLabel,point,attack,rank,dist}
}
function battleField({obr,curve,bar,read,token,title,act,box,field,note,commit,publish,declareMove,close,tag,own,controls,skills,handFor,inspectId}){
 const r=fieldRules(),offline=!obr,mark=tag+'/ground'
 let dpi=offline?140:150,terrain=[],busy=false
 const state=()=>read().state
 const pos=id=>offline&&r.point(state().units.find(u=>u.id===id)?.localPos)?state().units.find(u=>u.id===id).localPos:token(id)?.position
 function rank(u){return r.rank(u,state().units,pos,dpi)}
 const label=rank
 function rawOptions(u){return r.actions({tier:u.tier,guard:u.guard,skill:[u.skill,skills(u.id)].filter(Boolean).join('\n')})}
 function options(u,i=0){
  const all=rawOptions(u),hand=handFor?.(u,i,all)
  return hand?[...hand,...all.filter(m=>!m.range)]:all
 }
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
  return r.attack(pos(u.id),pos(v.id),move,walls())
 }
 function desc(x){return x.error||(x.cover?'掩体 −1':'可达')}
 function issue(u,v,move=spec(u)){
  const x=check(u,v,move)
  return x.error?title(u.id)+' → '+title(v?.id)+' · '+desc(x):''
 }
 function problem(units,targets=units){
  for(const u of units)for(const action of u.extra||[]){
   const err=issue(u,targets.find(v=>v.id===action.target),r.option(u,action.move))
   if(err)return err
  }
  for(const u of units)if(u.target){
   const err=issue(u,targets.find(v=>v.id===u.target))
   if(err)return err
  }
  return ''
 }
 function impact(a,b,e,dir){
  const i=e.win
  if(i<0)return {}
  const [from,to]=i?[b,a]:[a,b],cover=check(from,to).cover,defend=guardAmount(to)
  const raw=Math.max(0,Math.floor(e.tot[i])),damage=Math.max(0,raw-Number(cover)-Number(defend))
  const hits=[null,null]
  hits[1-i]={damage:String(damage),down:false,estimate:true}
  const text=[cover?'掩体 −1':'',defend?'防御 −'+defend:'',title(to.id)+' 预计受伤 '+damage].filter(Boolean).join(' · ')
  return {hits,text}
 }
 function step(){
  state().step='attack'
  for(const u of state().units){
   delete u.walked;delete u.guard;delete u.guardPaid
   if(u.kind&&!u.target)Object.assign(u,{kind:'',move:'',target:'',object:'',motif:''})
   if(u.delegate?.round<=state().round)delete u.delegate
  }
 }
 const action=act('选招连线',()=>open())
 const status=document.createElement('strong')
 let aiming=''
 const strip=document.createElement('div');strip.className='tacticStrip';strip.append(status,action);bar.before(strip)
 function showAim(actor,move,target){
  aiming=move?[title(actor),move.name,target?'→ '+title(target):move.range?'选目标':'自身'].join(' · '):''
  paint()
 }
 function paint(){
  status.textContent=aiming||(offline?'甲方 ▸ 阵线 ◂ 乙方':'点棋子查看与选招')
  action.disabled=read().blocked||busy||!state().units.length
 }
 async function terrainChange(type,a,b,id){
  if(!read().host||read().blocked||busy)throw Error('仅主持人可在攻击前布置地形')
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
  const list=state().units.filter(u=>token(u.id)),host=read().host
  if(!list.length)return note('请先编队')
  const personal=own(),actors=list.filter(controls)
  if(!actors.length)return note('尚无可控制棋子，请联系主持人')
  const area=box('阵线 · 选招与地形')
  const who=field(area,'行动者',actors.map(u=>[u.id,title(u.id)+' · '+u.id.slice(-4)]),id||(!host&&personal?.id)||inspectId())
  const pane=document.createElement('div')
  pane.className='fieldDesk';area.append(pane)
  let u,choice,mode='',start=null,end=null,target=null
  const el=(tag,txt,cn)=>{let x=document.createElement(tag);x.textContent=txt||'';if(cn)x.className=cn;return x}
  function reset(){
   u=list.find(v=>v.id===who.value)
   mode='';start=end=target=null
   choice=options(u).find(m=>m.name===(initial||u.move))||options(u)[0];initial=''
   draw()
  }
  who.onchange=reset
  function draw(){
   pane.replaceChildren()
   const info=el('div','','fieldInfo')
   const run=fn=>async()=>{try{
    if(read().blocked||!state().units.includes(u)||busy)throw Error('场景或阶段已改变，请重开')
    await fn()
   }catch(e){info.textContent=e.message}}
   {
    const menu=el('div','','fieldMenu')
    const cards=options(u)
    for(const m of cards){
     let b=act(m.face?m.face+'击 0'+(m.card+1)+' · '+m.name:r.menuLabel(m),()=>{choice=m;start=end=target=null;mode='';draw()})
     b.classList.toggle('primary',!mode&&choice.name===m.name&&choice.card===m.card);menu.append(b)
    }
    pane.append(menu)
   }
   if(host){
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
   const pad=1.4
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
   if(!mode&&choice.range)for(const v of list)if(v.side!==u.side&&!check(u,v,choice).error)ring(pos(v.id),26,'#79e2b9','#79e2b922')
   for(const w of walls())line(w.a,w.b,w.type==='wall'?'#ec7655':'#60d9ba',8)
   if(start)ring(start,7,'white','#fcd167')
   if(end)line(start||o,end,'#ffdf85',5)
   if(target)line(o,pos(target.id),'#ffdf85',5)
   for(const v of list){
    const p=pos(v.id),[x,y]=xy(p),clr=v.down?'#888':v.side?'#ff9167':'#ffd682'
    ring(p,19,clr,v===u?'#9a6223':'#201712')
    c.fillStyle='#fff';c.textAlign='center';c.font='bold 21px sans-serif';c.fillText(list.indexOf(v)+1,x,y+7)
    c.font='20px sans-serif';c.fillStyle=clr;c.fillText(label(v)+" "+title(v.id).slice(0,6),x,y+43,132)
   }
   canvas.onclick=ev=>{
    const rect=canvas.getBoundingClientRect(),p={x:((ev.clientX-rect.left)*960/rect.width-ox)/k,y:((ev.clientY-rect.top)*480/rect.height-oy)/k}
    if(mode==='remove')return
    if(mode){if(!start||end){start=p;end=null}else end=p}

    else{
     const v=list.find(x=>r.dist(pos(x.id),p)*k<28)
     if(!v)return
     if(v.side===u.side){if(controls(v)){who.value=v.id;reset()}return}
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
    info.textContent=(mode==='wall'?'朱红 · 阻断攻击':'青绿 · 远程减伤 1')+'　点两端后确认'
    err=!end||r.dist(start,end)<dpi*.1
    button=act('确认绘制',run(async()=>{await terrainChange(mode,start,end);start=end=null;draw()}))
   }else{
    const opts=el('div','','fieldMenu')
    if(choice.range)for(const v of list.filter(v=>v.side!==u.side)){
     const x=check(u,v,choice),b=act((list.indexOf(v)+1)+' '+title(v.id)+' · '+desc(x),()=>{target=v;draw()})
     b.disabled=!!x.error;b.classList.toggle('on',target===v);opts.append(b)
    }
    err=u.down?'已倒地':choice.range?target?issue(u,target,choice):'点对方棋子或下方目标':''
    info.textContent=err||(choice.range?title(u.id)+' → '+title(target.id)+' · '+desc(check(u,target,choice)):guardText(u))
    pane.append(opts)
    button=act(host?(choice.range?'确认连线':'确认防御'):'提交给主持人',run(async()=>{
     const error=choice.range&&issue(u,target,choice)
     if(error)throw Error(error)
     await declareMove({actor:u.id,target:choice.range?target.id:'',move:choice.name,card:choice.card,kind:choice.range?'交锋':'防御',motif:u.motif||'素描'})
    }))
   }
   button.className='primary';button.disabled=!!err;pane.append(button)
   pane.append(el('small','甲左乙右 · 前后排只供怪物策略使用，所有招式均可跨排。朱红阻挡，青绿掩体。'))
  }
  reset()
 }
 return {open,paint,step,collect,grid,check,issue,desc,spec,problem,rank,label,options,rawOptions,impact,r,pos,showAim}
}
