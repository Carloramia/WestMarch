// Transparent Owlbear modal. Labels and public vitals stay local to this viewport.
const stageToken=new URLSearchParams(location.search).get('wmStage')
function mapStage(obr,token,enabled,warn){
 const key=crypto.randomUUID(),id='cn.westmarch.stage.'+key
 let bc=typeof BroadcastChannel==='function'?new BroadcastChannel(id):null
 let ribbon=[],railWatch
 function rail(rows){
  ribbon=rows;clearInterval(railWatch)
  if(rows.length){open();railWatch=setInterval(()=>sendFeed(),250)}
  bc?.postMessage({ribbon,blocked:document.getElementById('squad')?.stageInsets?.()||[]})
 }
 let feed=[],expiry,feedTimer,boundsKey=''
 function sendFeed(force=false){
  const blocked=document.getElementById('squad')?.stageInsets?.()||[]
  const sig=JSON.stringify(blocked)
  if(!force&&sig===boundsKey)return
  boundsKey=sig
  bc?.postMessage({feed,blocked})
 }
 let labels=[],labelTimer,labelBusy=false,results=[],selection=[],health=[],lastFrame=''
 const sizes=new Map()
 let routes=null,letters=null,letterTimer
 const positions=new Map()
 // Cache world dimensions, never screen positions. Moving a token is a cheap update.
 function measure(t){
  const sig=JSON.stringify([t.image?.width,t.image?.height,t.grid,t.scale,t.rotation,t.type])
  if(sizes.get(t.id)?.sig===sig)return
  const size={sig,rx:32,ry:32,dx:0,dy:0}
  sizes.set(t.id,size)
  const origin=t.position
  obr.scene.items.getItemBounds([t.id]).then(bounds=>{
   if(sizes.get(t.id)!==size||!(bounds?.width>0&&bounds.height>0))return
   const pos=token(t.id)?.position
   if(!pos||pos.x!==origin.x||pos.y!==origin.y){sizes.delete(t.id);return}
   size.rx=bounds.width/2;size.ry=bounds.height/2
   if(Number.isFinite(bounds.center?.x+bounds.center?.y)){
    size.dx=bounds.center.x-origin.x;size.dy=bounds.center.y-origin.y
   }
   project()
  }).catch(()=>{})
 }
 async function project(){
  if(labelBusy||!ready||(!labels.length&&!health.length))return
  labelBusy=true
  try{
   // Share one pan/zoom transform across the entire formation.
   const [origin,far]=await Promise.all([{x:0,y:0},{x:1024,y:1024}].map(p=>obr.viewport.transformPoint(p)))
   const zoom=(far.x-origin.x)/1024
   if(!ready||!Number.isFinite(zoom)||zoom<=0)return
   const point=b=>{
    const t=token(b.id),s=sizes.get(b.id)
    if(!t?.position)return null
    const x=origin.x+(t.position.x+(s?.dx||0))*zoom,y=origin.y+(t.position.y+(s?.dy||0))*zoom
    const rx=(s?.rx||32)*zoom,ry=(s?.ry||32)*zoom
    return {...b,x,y,rx,ry,gap:t.type==='LABEL'?8:t.text?.plainText||!t.image?.height?30:12,toolbar:!!b.selected}
   }
   const packet={badges:labels.map(point).filter(Boolean),vitals:health.map(point).filter(Boolean),routes}
   positions.clear()
   for(const {id,x,y,ry} of packet.vitals)positions.set(id,{x,y,ry})
   const frame=JSON.stringify(packet)
   if(lastFrame!==frame){lastFrame=frame;bc.postMessage(packet)}
  }catch{}finally{labelBusy=false}
 }
 function syncBadges(){
  // Targeting always has priority over the last result, independently for each player.
  labels=selection.length?selection:results
  if(labels.length||health.length){
   if(!bc||!obr)return
   if(!opened)open()
   if(!labelTimer)labelTimer=setInterval(project,90)
   project()
  }else{
   clearInterval(labelTimer);labelTimer=null;lastFrame=''
   positions.clear()
   bc?.postMessage({badges:[],vitals:[]});if(!active&&!weather)stop()
  }
 }
 function vitals(next){
  if(!bc||!obr)return
  const ids=new Set(next.map(v=>v.id))
  for(const id of sizes.keys())if(!ids.has(id))sizes.delete(id)
  for(const b of next){const t=token(b.id);if(t)measure(t)}
  health=next;syncBadges()
 }
 function badges(next){selection=next;syncBadges()}
 function report(next){results=next;if(!selection.length)syncBadges()}
 let spotTimer,projectCast,weather=null,opened=false,ready=false,active=null,op=Promise.resolve(),timer,checking=false
 if(bc)bc.onmessage=({data})=>{
 if(data==='ready'){ready=true;bc.postMessage({ribbon});lastFrame='';bc.postMessage({sky:weather});bc.postMessage({subtitle:letters});projectCast?.();sendFeed(true);send();project()}
 if(data==='gone'){opened=ready=false}
 }
 function send(){if(ready&&active?.points)bc.postMessage({...active,arrows:enabled(active.ids)})}
 async function sample(){
 if(checking||!active)return
 if(!active.preview&&Date.now()-active.start>3200){stop();return}
 let now=active
 checking=true
 try{
 let items=now.ids.map(token)
 if(items.some(x=>!x)){stop();return}
 let points=await Promise.all(items.map(x=>obr.viewport.transformPoint(x.position)))
 if(now!==active||points.some(p=>!Number.isFinite(p?.x)||!Number.isFinite(p?.y)))return
 if(now.preview&&active.points&&points.every((p,i)=>p.x===active.points[i].x&&p.y===active.points[i].y))return
 active.points=points;send()
 }catch{}finally{
  checking=false
  if(active&&now!==active)sample()
 }
 }
 async function open(){
 if(!obr||!bc||opened)return
 op=op.then(async()=>{
 if(opened)return
 await obr.modal.open({id,url:'/index.html?wmStage='+key,fullScreen:true,hidePaper:true,hideBackdrop:true,disablePointerEvents:true})
 opened=true
 }).catch(()=>warn('地图演出未打开，仍可在右栏查看'))
 await op
 }
 function play(cast){
 if(!obr||!bc)return
 clearInterval(timer)
 active={...cast,event:crypto.randomUUID()}
 open();sample();timer=setInterval(sample,cast.preview?105:55)
 }
 function stop(close=true){
 clearInterval(timer);active=null;bc?.postMessage(null)
 if(close&&!ribbon.length&&!feed.length&&!labels.length&&!health.length&&!weather&&!letters&&obr)op=op.then(async()=>{
  // Another selection may already be using this same transparent window.
  if(!opened||active||ribbon.length||feed.length||labels.length||health.length||weather||letters)return
  opened=ready=false;await obr.modal.close(id)
 }).catch(()=>{})
 }
 function subtitle(v){
  letters=v
  clearInterval(letterTimer)
  if(v){open();sendFeed(true);letterTimer=setInterval(sendFeed,180)}
  bc?.postMessage({subtitle:v})
  if(!v&&!active&&!weather)stop()
 }
 function climate(v){
 clearInterval(spotTimer)
 weather=v;projectCast=null
 if(!v&&!active)stop()
 else open()
 bc?.postMessage({sky:v})
 const take=v?.show
 if(!take?.actor)return
 const until=take.start+(take.onlyEffect?1700:7500)
 let pending=false
 const point=id=>{
  const t=token(id)
  return t&&t.visible!==false?obr.viewport.transformPoint(t.position):null
 }
 // Resolve both endpoints in the same frame and discard projections from superseded takes.
 projectCast=async()=>{
  if(weather!==v||pending)return
  if(Date.now()>until){clearInterval(spotTimer);projectCast=null;return}
  if(!ready)return
  pending=true
  try{
   const [spot,landing]=await Promise.all([point(take.actor),take.fxTarget?point(take.fxTarget):null])
   if(weather===v)bc?.postMessage({spot,landing,start:take.start})
  }catch{}finally{pending=false}
 }
 spotTimer=setInterval(projectCast,90);projectCast()
 }
 function announce(rows=[]){
  clearTimeout(expiry);clearInterval(feedTimer)
  feed=rows.slice(-3)
  if(feed.length){
   open()
   feedTimer=setInterval(sendFeed,160)
   expiry=setTimeout(()=>announce(),8500)
  }
  sendFeed(true)
  if(!feed.length&&!active&&!weather)stop()
 }
 window.addEventListener('pagehide',()=>{clearTimeout(expiry);clearInterval(feedTimer);clearInterval(letterTimer);clearInterval(spotTimer);projectCast=null;feed=[];weather=letters=null;labels=[];health=[];clearInterval(labelTimer);stop()})
 return {rail,open,play,stop,climate,subtitle,announce,badges,report,vitals,projected:id=>positions.get(id),
  routes(next){routes=next;project()}}
}
// Use the widest unoccupied stretch instead of the action's transient collapsed width.
function scoreArea(w,blocked=[],maxWidth=516){
 let start=12,left=12,width=0
 const ranges=blocked.filter(([l,r])=>Number.isFinite(l+r)&&r>0&&l<w).sort((a,b)=>a[0]-b[0])
 for(const [l,r] of [...ranges,[w,w]]){
  const span=l-12-start
  if(span>width){width=span;left=start}
  start=Math.max(start,r+12)
 }
 if(width<172){left=12;width=Math.max(1,w-24)}
 const size=Math.min(width,maxWidth)
 return {left:Math.round(left+(width-size)/2),width:size}
}
// Visual interpolation is local. A cue that only changes text or a pawn never restarts the weather.
function stageBackdrop(){
 let current,previous,started=0
 function paint(ctx,w,h,sky,show,units,now){
  if(!sky){previous=current=null;return}
  const quiet=!!wjCineMotion?.matches
  if(current!==sky){
   const same=(a,b)=>a?.kind===b?.kind&&a?.wind===b?.wind&&a?.angle===b?.angle&&a?.density===b?.density
   if(!current||!same(current.front,sky.front)||current.layers.some((n,i)=>n!==sky.layers[i])){
    previous=current;started=now
   }
   current=sky
  }
  const p=quiet||!previous?1:Math.max(0,Math.min(1,(now-started)/580))
  const k=p*p*(3-2*p)
  if(p===1)previous=null
  const layers=previous?sky.layers.map((n,i)=>previous.layers[i]*(1-k)+n*k):sky.layers
  const t=wjCinemaTime(ctx,w,h,show,quiet?2300:now%3600000)
  paintVillage(ctx,w,h,previous?{...sky,layers}:sky,t)
  if(layers[0]>60){
   const wash=ctx.createLinearGradient(0,h*.6,0,h)
   wash.addColorStop(0,'transparent');wash.addColorStop(1,'rgba(0,0,0,'+(layers[0]-60)*.01+')')
   ctx.save();ctx.globalCompositeOperation='destination-out';ctx.fillStyle=wash
   ctx.fillRect(0,h*.6,w,h*.4);ctx.restore()
  }
  if(previous?.front&&previous.front.kind!==sky.front?.kind)
   paintFront(ctx,w,h,{...previous.front,density:previous.front.density*(1-k)},t)
  if(sky.front){
   const initial=previous?.front?.kind===sky.front.kind?previous.front.density:0
   paintFront(ctx,w,h,previous?{...sky.front,density:initial*(1-k)+sky.front.density*k}:sky.front,t)
  }
  if(!units.length||!sky.front&&!layers.some(Boolean))return
  // This is still the transparent weather layer. Restore visibility around portraits before drawing any text or effects.
  ctx.save();ctx.globalCompositeOperation='destination-out'
  for(const u of units){
   const r=Math.max(36,u.rx||0,u.ry||0),x=u.x,y=u.y+6
   if(!Number.isFinite(x+y+r)||x<-3*r||x>w+3*r||y<-4*r||y>h+4*r)continue
   const shade=ctx.createRadialGradient(x,y,r*.54,x,y,r+72)
   shade.addColorStop(0,'rgba(0,0,0,.84)');shade.addColorStop(.45,'rgba(0,0,0,.62)');shade.addColorStop(1,'transparent')
   ctx.fillStyle=shade;ctx.fillRect(x-r-72,y-r-72,2*r+144,2*r+144)
  }
  ctx.restore()
 }
 return paint
}
function stageWindow(){
 document.body.replaceChildren()
 let canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 document.body.append(canvas)
 canvas.style='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2'
 let channel=new BroadcastChannel('cn.westmarch.stage.'+stageToken)
 const updateRail=eventRibbon(document.body)
 const actionLayer=pointBoard(document.body,null)
 let badges=[],health=[],routes=null
 const pulses=vitalFeedback()
 const backdrop=stageBackdrop()
 let state=null,raf=0,sky=null,last=0,intro=null,spot=null,landing=null,subtitle=null
 const feed=document.createElement('aside')
 feed.className='wj-score-feed';feed.setAttribute('aria-live','polite');document.body.append(feed)
 let blocked=[]
 function placeFeed(){
  const area=scoreArea(innerWidth,blocked)
  feed.style.left=area.left+'px';feed.style.width=area.width+'px'
 }
 function showScores(rows){
  const old=new Map([...feed.children].map(el=>[el.dataset.record,el]))
  const next=rows.slice(-3).reverse().map(({record,sides,ruled})=>{
   const line=old.get(record)||document.createElement('div')
   const signature=JSON.stringify([sides,ruled])
   if(line.scoreKey===signature)return line
   line.replaceChildren();line.scoreKey=signature
   line.dataset.record=record
   if(ruled){
    const stamp=document.createElement('mark')
    stamp.textContent='主持人裁定'
    line.append(stamp)
   }
   for(const side of sides){
    const who=document.createElement('span'),avatar=document.createElement('b'),name=document.createElement('span'),score=document.createElement('strong'),result=document.createElement('em')
    who.className=side.result==='胜'?'won':side.result==='负'?'lost':'draw'
    avatar.textContent=side.name[0]||'?'
    if(/^https:\/\//.test(side.url)){
     const img=new Image();img.alt='';img.onload=()=>avatar.replaceChildren(img);img.src=side.url
    }
    name.textContent=side.name
    score.textContent=side.total
    result.textContent=side.result
    if(side.damage!=null||side.down||side.due){
     const hp=document.createElement('small')
     hp.textContent=side.due?'待裁':(side.damage==null?'':'实扣 '+side.damage)+(side.down?' 倒地':'')
     result.append(hp)
    }
    who.append(avatar,name,score,result);line.append(who)
   }
   return line
  })
  feed.replaceChildren(...next)
 }
 function tick(){
 raf=0
 let age=state?Math.max(0,Date.now()-state.start):3000
 const finished=!state||age>=2500+wjClashCinema.extra(state.beat)
 if((finished||state?.preview)&&sky&&performance.now()-last<39){raf=requestAnimationFrame(tick);return}
 last=performance.now()
 let ratio=Math.min(devicePixelRatio,1.5)
 if(canvas.width!==Math.round(innerWidth*ratio)||canvas.height!==Math.round(innerHeight*ratio)){
 canvas.width=Math.round(innerWidth*ratio);canvas.height=Math.round(innerHeight*ratio)
 }
 ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,innerWidth,innerHeight)
 backdrop(ctx,innerWidth,innerHeight,sky,intro,health,Date.now())
 if(intro){
  // Only move a scenic effect with no assigned actor. Actor effects remain anchored.
  const w=innerWidth,h=innerHeight,clear=p=>health.every(u=>Math.abs(u.x-p.x)>u.rx+86||p.y<u.y-u.ry-76||p.y>u.y+u.ry+135)
  const near=intro.effect&&!intro.actor&&!intro.fxTarget&&!spot&&!clear({x:w/2,y:h/2})&&
   [[1,0],[-1,0],[0,-1],[0,1]].map(([x,y])=>({x:w/2+x*164,y:h/2+y*184})).find(p=>p.x>95&&p.y>135&&p.x<w-95&&p.y<h-90&&clear(p))
  if(near){
   stageTitle(ctx,w,h,{...intro,onlyEffect:true},near)
   if(!intro.onlyEffect)stageTitle(ctx,w,h,{...intro,effect:null},null)
  }else stageTitle(ctx,w,h,intro,spot,landing)
 }
 const writing=subtitle&&wjSubtitle.paint(ctx,innerWidth,innerHeight,subtitle,Date.now()-subtitle.start,health,scoreArea(innerWidth,blocked,innerWidth))
 const reserved=drawVitals(ctx,health,innerWidth,innerHeight)
 if(badges.length&&(finished||state.preview))drawOrderBadges(ctx,badges,innerWidth,innerHeight,reserved)
 const feedbackIds=new Set(),moving=pulses(ctx,health,innerWidth,innerHeight,feedbackIds)
 actionLayer.draw(routes,health,finished&&!state?.preview?null:state,age,feedbackIds)
 if(finished&&!sky&&!state?.preview&&!moving&&!writing)return
 if(!finished&&!state.preview)drawEncounter(ctx,{...state,arrows:false},age,innerWidth,innerHeight,health)
 if(state?.preview&&age>400&&!sky&&!moving&&!writing)return
 raf=requestAnimationFrame(tick)
 }
 channel.onmessage=({data})=>{
 if(data?.ribbon){updateRail(data.ribbon,data.blocked);return}
 if(data?.blocked)updateRail(null,data.blocked)
 if(data?.badges){badges=data.badges;health=data.vitals||[];routes=data.routes;if(!raf)tick();return}
 if(data?.feed){
  blocked=data.blocked||[];placeFeed()
  showScores(data.feed);return
 }
 if(data&&'spot' in data){
  if(intro&&data.start===intro.start){spot=data.spot;landing=data.landing}
  return
 }
 if(data&&'subtitle' in data){subtitle=data.subtitle;if(!raf)tick();return}
 if(data&&'sky' in data){intro=data.sky?.show;spot=landing=null;sky=weatherSpec(data.sky);if(sky)sky.front=skyConfig(data.sky.front);if(!raf)tick();return}
 if(!data){state=null;if(!raf)tick();return}
 if(state?.event!==data.event)state={...data,roll:data.preview?{win:-1}:reviewedRoll(data.pools,data.mods,data.broken,data.override)}
 else Object.assign(state,data)
 if(!raf&&(state.preview||Date.now()-data.start<2500+wjClashCinema.extra(state.beat)))tick()
 }
 channel.postMessage('ready')
 window.addEventListener('resize',()=>{placeFeed();if(!raf)tick()})
 window.onpagehide=()=>channel.postMessage('gone')
}
function drawOrderBadges(ctx,badges,width,height,reserved=[]){
 ctx.save()
 ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.textBaseline='middle'
 const placed=[]
 for(const b of badges.slice().sort((a,b)=>Number(b.active)-Number(a.active))){
  const {x,y,text}=b,col=b.ink||(b.valid===false?'#dfad9b':b.valid?'#8aefcf':b.side?'#ff956b':'#ffd585')
  if(!Number.isFinite(x+y)||x<0||x>width||y<0||y>height)continue
  if(b.active||b.valid){
   if(typeof wjArtV1==='function'&&wjArtV1()&&typeof wjSelectionRing==='function')wjSelectionRing(ctx,b)
   else{
   ctx.beginPath();ctx.arc(x,y,Math.max(14,b.rx||32,b.ry||32)+(b.active?10:8),0,Math.PI*2)
   ctx.lineWidth=b.active?7:6;ctx.strokeStyle='#160f0ecc';ctx.stroke()
   ctx.lineWidth=b.active?3.5:3;ctx.strokeStyle=col;ctx.stroke()
   }
  }
  const half=ctx.measureText(text).width/2+10
  const cx=Math.max(half+2,Math.min(width-half-2,x))
  let cy,score=Infinity
  const extent=Math.max(0,(b.ry||32)-32)
  for(const offset of [-60,-86,66,-112,94,120,-138,146]){
   const dy=offset+Math.sign(offset)*extent
   const ny=Math.max(13,Math.min(height-13,y+dy))
   const cost=placed.filter(p=>Math.abs(p.cx-cx)<half+p.half+3&&Math.abs(p.cy-ny)<25).length*5+
    badges.filter(p=>Math.abs(p.x-cx)<half+(p.rx||32)+3&&Math.abs(p.y-ny)<(p.ry||32)+20).length*8+
    reserved.filter(p=>Math.abs(p.x-cx)<half+p.rx+3&&Math.abs(p.y-ny)<p.ry+14).length*10+Math.abs(dy)/150+(dy>0&&b.active?3:0)
   if(cost<score){cy=ny;score=cost}
  }
  placed.push({cx,cy,half})
  ctx.strokeStyle=col;ctx.lineWidth=.9
  if(Math.abs(cy-y)>60+extent){ctx.beginPath();ctx.moveTo(x,y+Math.sign(cy-y)*(b.ry||32));ctx.lineTo(cx,cy);ctx.stroke()}
  ctx.fillStyle='#17100ef5'
  ctx.beginPath();ctx.moveTo(cx-half,cy);ctx.lineTo(cx-half+5,cy-11);ctx.lineTo(cx+half-5,cy-11)
  ctx.lineTo(cx+half,cy);ctx.lineTo(cx+half-5,cy+11);ctx.lineTo(cx-half+5,cy+11)
  ctx.closePath();ctx.fill();ctx.stroke()
  ctx.fillStyle=col;ctx.fillText(text,cx,cy)
 }
 ctx.restore()
}
function drawEncounter(c,s,t,w,h,units=[]){
 const cinema=typeof wjClashCinema==='undefined'||s.preview?null:wjClashCinema
 const age=t
 if(cinema)t=cinema.clock(age,s.beat)
 if(!s.preview)atmosphere(c,w,h,t,s.theme)
 if(cinema)cinema.paint(c,s,w,h,t,age,units)
 const r=s.roll,colors=['#ffd26e','#ff7452'],[a,b]=s.points
 const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,nx=dx/len,ny=dy/len
 const bend=Math.min(100,len*.19)*(nx>=0?1:-1)
 const at=u=>[a.x+u*dx+ny*4*bend*u*(1-u),a.y+u*dy-nx*4*bend*u*(1-u)]
 const hit=t-1430,shock=clamp((hit-62)/320),won=r.win
 const ruled=r.override!=null&&s.direct==null
 const skin=typeof wjArtV1==='function'&&wjArtV1()&&typeof clashArtV1!=='undefined'?clashArtV1:null
 if(!s.preview&&won>=0)paintImpact(c,s.points[1-won],s.arts?.[won]?.motif,hit)
 s.points.forEach((p,i)=>traceArt(c,p,s.points[1-i],s.arts?.[i],t,colors[i]))
 function path(points,color,width,fill=false){
 c.beginPath();points.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y))
 c.lineJoin='round';c.lineCap='round';c.lineWidth=width;c.strokeStyle=color;c.stroke()
 if(fill){c.fillStyle=color;c.fill()}
 }
 function label(str,x,y,size,col,max=270){
 c.font='bold '+size+'px Georgia,SimSun,serif';c.textAlign='center';c.textBaseline='middle'
 c.fillStyle=col;c.fillText(str,x,y,max)
 }
 if(s.arrows&&len>14&&hit<0){
 c.save()
 if(s.waiting){c.globalAlpha=.68;c.setLineDash([11,7])}
 let trim=Math.min(.21,35/len)
 for(let i of [0,1]){
 if(s.dir===(i?'a':'b'))continue
 let u=i?1-trim:trim,v=s.dir==='both'?(i?.525:.475):1-u
 v=u+(v-u)*(1-(1-clamp(t/270))**3)
 if(Math.abs(v-u)<.01)continue
 let pts=Array.from({length:49},(_,j)=>{
 let f=j/48,[x,y]=at(u+(v-u)*f),z=Math.sin(23*f)*Math.sin(f*Math.PI)*1.1
 return [x+ny*z,y-nx*z]
 })
 let [x,y]=pts.at(-1),[p,q]=pts.at(-3),ang=Math.atan2(y-q,x-p)
 let tip=Math.min(16,len*.18),wing=j=>[x-tip*Math.cos(ang+j*.46),y-tip*Math.sin(ang+j*.46)]
 let head=[wing(1),[x,y],wing(-1),[x-9*Math.cos(ang),y-9*Math.sin(ang)],wing(1)]
 for(let shadow of [true,false]){
 let col=shadow?'#21151b':colors[i]
 path(pts,col,shadow?6:2.7);path(head,col,shadow?4:1,true)
 }
 }
 c.restore()
 }
 if(s.preview)return
 let [mx,my]=at(.5)
 if(len<175){mx=Math.max(65,Math.min(w-65,mx+(Math.abs(nx)<.65?105:0)));my=Math.max(24,Math.min(h-24,my+(Math.abs(nx)<.65?0:my>h/2?-85:85)))}
 if(skin&&hit>=0&&hit<350&&won>=0)skin.strike(c,s.points[won],s.points[1-won],won,hit,mx,my,len<175)
 if(!skin&&hit>=0&&hit<250&&won>=0){
 let k=hit/250,start=s.points[won],end=s.points[1-won],v=1-(1-clamp(k*2.7))**3
 c.save();c.globalAlpha=(1-k)**1.6
 for(let j=-2;j<=2;j++){
 let off=j*5
 path([[start.x+off*ny,start.y-off*nx],[start.x+(end.x-start.x)*v+ny*off*.25,start.y+(end.y-start.y)*v-nx*off*.25]],j?colors[won]:'#fff9d4',j?2:6)
 }
 c.restore()
 }
 if(!skin&&hit>=0&&hit<350&&won>=0){
 c.save();c.translate(mx,my);c.globalAlpha=1-shock
 let d=1-(1-shock)**3
 for(let j=0;j<38;j++){
 let angle=j*2.4,l=24+(j*47%135)*d,x=Math.cos(angle)*l,y=Math.sin(angle)*l*.7
 path([[x*.24,y*.24],[x,y]],j%3?colors[won]:'#fff9da',1+j%4)
 }
 path([[-160*d,48*d],[160*d,-48*d]],'#fff4cd',11*(1-shock));c.restore()
 }
 const scale=Math.min(1,Math.max(.54,(w-16)/515),h/340)
 const half=120*scale,vertical=Math.abs(dy)>Math.abs(dx)
 let cards=s.points.map(({x,y},i)=>{
 let dir=(i?1:-1)*(vertical?(dy>=0?1:-1):(dx>=0?1:-1))
 let X=x+(vertical?0:dir*(half+54)),Y=y+(vertical?dir*(dir===1?155:114):0)
 if(!vertical&&(X<half+5||X>w-half-5)){X=x;Y=y+(y>170?-121:164)}
 if(vertical&&(Y<85||Y>h-60)){Y=y;X=x+(x>w/2?-1:1)*(half+55)}
 return [Math.min(w-half-5,Math.max(half+5,X)),Math.min(h-59,Math.max(85,Y))]
 })
 if(Math.abs(cards[0][0]-cards[1][0])<half*2+6&&Math.abs(cards[0][1]-cards[1][1])<112){
 let middle=Math.min(h-153,Math.max(153,(a.y+b.y)/2)),top=dy>=0?0:1
 cards[top][1]=middle-94;cards[1-top][1]=middle+94
 }
 // Compare candidate positions for both cards together, including other pawns and bars.
 const spots=s.points.map(({x,y},i)=>{
  const dx=half+55
  return [cards[i],[x,y-126],[x-dx,y],[x+dx,y],[x,y+176],[x-dx,y-110],[x+dx,y-110]].map(([u,v],index)=>{
   const X=Math.max(half+5,Math.min(w-half-5,u)),Y=Math.max(86,Math.min(h-64,v))
   let score=index*5+Math.hypot(X-u,Y-v)+Math.max(0,Y-h+168)
   for(const p of units.length?units:s.points){
    const left=Math.abs(X-p.x)-half
    if(left<(p.rx||32)+9&&Y>p.y-(p.ry||32)-64*scale&&Y<p.y+(p.ry||32)+85*scale)score+=500
    if(left<58&&Y>p.y+(p.ry||32)-45*scale&&Y<p.y+(p.ry||32)+160*scale)score+=160
   }
   return {X,Y,score}
  })
 })
 let best=Infinity
 for(const l of spots[0])for(const r of spots[1]){
  const overlap=Math.abs(l.X-r.X)<half*2+8&&Math.abs(l.Y-r.Y)<145*scale
  const score=l.score+r.score+(overlap?3000:0)
  if(score<best){best=score;cards=[[l.X,l.Y],[r.X,r.Y]]}
 }
 let old=g;g=c;trayMaterial=true
 try{
 for(let i of [0,1]){
 let {x,y}=s.points[i],color=colors[i],lose=won===1-i
 let [X,Y]=cards[i],kick=hit>=0&&hit<155?Math.sin(hit*.19)*(1-hit/155)*(lose?7:2):0
 let art=s.arts?.[i]
 if(lose){
  const [ox,oy]=recoilOffset(s.points[1-i],s.points[i],t)
  x+=ox;y+=oy
 }
 if(skin?.quiet)kick=0
 if(skin&&lose&&hit>=0&&hit<420)skin.pennant(c,x,y,i,color,t,art)
 else banner(c,x,y,i,color,t,lose,art)
 c.save();c.translate(x,y)
 c.shadowColor='#110c09';c.shadowBlur=4;c.strokeStyle=color;c.lineWidth=3
 c.beginPath();c.arc(0,0,34+Math.max(0,1-t/330)*14,0,Math.PI*2);c.stroke()
 c.restore()
 c.save();c.translate(X+kick,Y);c.scale(scale,scale)
 c.shadowColor='#080509';c.shadowBlur=9
 let border=[[-119,-47],[-108,-56],[119,-56],[119,45],[108,55],[-119,55],[-119,-47]]
 if(skin)skin.plate(c,border,i)
 else{
 let panel=c.createLinearGradient(-115,-54,104,60)
 panel.addColorStop(0,i?'#401e1b':'#1b2b37');panel.addColorStop(.61,'#161416');panel.addColorStop(1,'#0c0b10')
 path(border,color,2.5,true);c.shadowBlur=0
 c.fillStyle=panel;c.fill()
 c.strokeStyle=color;c.lineWidth=.8;c.setLineDash([2,4]);c.strokeRect(-114,-51,228,101);c.setLineDash([])
 }
 const status=cinema?.badge(s,i,t)
 if(status||art?.label&&art.label!=='交锋'){
 path([[-105,-57],[-91,-80],[86,-80],[103,-57]],'#181316',1,true)
 path([[-105,-57],[-91,-80],[86,-80],[103,-57]],color,1)
 if(status){
  const rescue=status==='拦截成功',accent=rescue?'#71ffec':'#ffad92',split=rescue?-7:-35
  const text=String(art?.label||'').replace(/【高危】/g,'').trim()||'交锋'
  const concise=rescue&&text==='拦截',left=concise?-43:-82
  path([[left-4,-68],[left,-74],[left+4,-68],[left,-62],[left-4,-68]],accent,1.5,!rescue)
  label(status,concise?2:(-74+split)/2,-68,14,accent,split+74)
  if(!concise)label(text,(split+90)/2,-68,14,'#f5ebd6',80-split)
 }else label(art.label,0,-68,14,color,174)
 }
 if(hit>=0){
 if(skin&&ruled)skin.seal(c,75,-40,84,27)
 else{
 c.fillStyle=lose?'#7f291e':won<0?'#584b45':color;c.fillRect(ruled?35:51,-54,ruled?80:64,28)
 }
 if(hit<240&&won>=0){
  // The strike passes behind the opaque cards. Only their rims catch the flash.
  c.save();c.globalAlpha=(1-hit/240)**2;path(border,'#fff1b5',4*(1-hit/240));c.restore()
 }
 }
 path([[-117,-24],[117,-24]],color,1)
 label(s.labels[i],ruled&&hit>=0?-42:-34,-40,16,color,ruled&&hit>=0?135:151)
 let tag=hit>=0?(won<0?'平局':s.direct!=null?(s.direct===i?'受击':'命中'):lose?'败北':'胜出'):i?'乙方':'甲方'
 if(ruled&&hit>=0)tag='裁定'+tag
 label(tag,ruled&&hit>=0?75:83,-40,16,hit>=0&&won===i&&!(skin&&ruled)?'#191315':'#fff1c8')
 if(s.direct===i){
 label(hit<0?'未对拼':s.hits?.[i]?outcomeText(s.hits[i]):'单向受击',0,13,22,color,202)
 c.restore();continue
 }
 if(t<1492||!lose){
 let frames=r.motion??=simulate(r),frame=frames[Math.min(frames.length-1,Math.floor(t*.178))]
 for(let p of frame.slice(i*3,i*3+3).sort((a,b)=>a.z-b.z)){
 let f=clamp((t-1000)/185),px=(p.x-(i?684:216))*.31*(1-f)+(p.k-1)*45*f
 c.save();c.translate(-38+px,3+(p.y-95)*.18*(1-f)-p.z*.05*(1-f));c.scale(.56,.56)
 if(r.broken?.[i]===p.k&&t>=1100){
 let pen=c
 if(skin){skin.frame(c,i,false,true);pen.scale(.65,.65);skin.fragments(c,p.n,i,clamp((t-1100)/300))}
 else{pen.scale(.65,.65);shatter(0,0,p.n,i,clamp((t-1100)/300))}
 pen.fillStyle='#ff9676';pen.font='bold 38px Georgia';pen.textAlign='center';pen.fillText('×'+p.n,0,10);pen.restore();continue
 }
 if(skin&&t>=1160){
  const kept=r.keep[i].includes(p.k)
  skin.frame(c,i,kept)
  if(!kept)c.globalAlpha=.47
 }else{
 if(t>=1160&&!r.keep[i].includes(p.k))c.globalAlpha=.35
 if(t>=1160&&r.keep[i].includes(p.k)){c.shadowColor=color;c.shadowBlur=8;c.strokeStyle=color;c.lineWidth=3;c.strokeRect(-32,-32,64,64)}
 }
 if(f===1)mineralAtRest(p);else jewel(p)
 c.restore()
 }
 }else{
 c.save();c.beginPath();c.rect(-114,-23,151,51);c.clip()
 for(let j=0;j<3;j++){
  c.save();c.translate(-83+j*45,3);c.scale(.48,.48)
  if(skin){if(r.broken?.[i]!==j)skin.fragments(c,r.pools[i][j],i,shock)}
  else shatter(0,0,r.pools[i][j],i,shock)
  c.restore()
 }
 if(shock>=1){
  c.globalAlpha=clamp((hit-382)/70)
  label('原骰  '+r.pools[i].map((v,j)=>r.broken?.[i]===j?'×'+v:v).join(' · '),-38,3,17,'#ffb49e',145)
 }
 c.restore()
 }
 label(t<1290?'·':r.tot[i],77,8,43,color,74)
 label(t<1120?(art?.kind||'交 锋'):equation(r,i,t<1290?730:1600),-27,39,17,'#fff0d3',173)
 c.restore()
 }
 }finally{g=old;trayMaterial=false}
 if(t>=1200&&t<1640){
 if(t<1430&&len>=175)my+=my>h/2?-33:33
 c.save();c.translate(mx,my);c.scale(scale,scale)
 path([[-62,0],[-47,-19],[47,-19],[62,0],[47,19],[-47,19],[-62,0]],'#efbb70',2,true)
 path([[-60,0],[-46,-17],[46,-17],[60,0],[46,17],[-46,17],[-60,0]],'#15121a',1,true)
 let first=(vertical?dy:dx)>=0?0:1
 if(s.direct!=null)label(t<1430?'单向':'命中',0,1,18,'#ffe4a5')
 else if(t<1430)label('VS',0,1,20,'#ffe4a5')
 else{
 label(r.tot[first],-31,0,20,colors[first],34)
 label(r.override!=null?'判':won<0?'=':won===first?'>':'<',0,1,19,'#fff')
 label(r.tot[1-first],31,0,20,colors[1-first],34)
 }
 c.restore()
 }
 // Keep the score legible between the two control panels even at the map edge.
 if(t>=1640&&!s.preview&&h>300){
 c.save();c.translate(w/2,h-101);let z=Math.min(1,(w-24)/462);c.scale(z,z)
 c.globalAlpha=clamp((t-1640)/85)
 if(skin)skin.result(c,ruled)
 else{
 path([[-226,0],[-207,-30],[207,-30],[226,0],[207,30],[-207,30],[-226,0]],'#c79c60',1.5,true)
 path([[-223,0],[-205,-28],[205,-28],[223,0],[205,28],[-205,28],[-223,0]],'#161115',1,true)
 }
 for(let i of [0,1]){
 let x=i?122:-122
 label(s.labels[i]+' · '+(won<0?'平局':s.direct!=null?(s.direct===i?'受击':'命中'):won===i?'胜出':'失败'),x,-10,16,colors[i],155)
 label(s.hits?.[i]?outcomeText(s.hits[i]):s.arts?.[i]?.label||'交锋',x,12,15,'#fff0d3',155)
 }
 if(ruled){
  if(skin)skin.seal(c,0,-14,90,21)
  else{c.fillStyle='#f0cb8b';c.fillRect(-42,-24,84,21)}
  label('主持人裁定',0,skin?-14:-13,14,skin?'#fff1ce':'#27150d',skin?70:78)
 }
 label(s.direct!=null?'命中':r.tot[0]+(ruled?' ∶ ':won<0?' = ':won===0?' > ':' < ')+r.tot[1],0,ruled?11:1,21,'#ffdfa1',88)
 c.restore()
 }
}
function stageDemo(){
 document.querySelector('main').hidden=true
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 canvas.style='position:fixed;inset:0;width:100%;height:100%;background:center/cover url(station.png);cursor:pointer'
 document.body.append(canvas)
 let time=performance.now(),rolls=[trayRoll(),trayRoll(),trayRoll()],freeze=new URLSearchParams(location.search).get('frame')
 const review=typeof wjArtV1==='function'&&new URLSearchParams(location.search).has('art')
 // A labelled fixed fixture demonstrates a successful interception on first open.
 // Clicking the board replaces the fixture with regular random rolls.
 const cinema=review&&new URLSearchParams(location.search).get('cinema')==='1'&&wjClashCinema.enabled()
 let fixture=cinema
 if(fixture)rolls[0]=reviewedRoll([[1,4,2],[3,6,5]],[0,0])
 let pauseButton,positionBar
 let beats,offsets,duration
 function timeline(){
  // Match one-way demo arrows to the direct-hit path used by the room.
  if(cinema)for(const i of [1,2]){
   const r=rolls[i]
   rolls[i]=reviewedRoll(r.pools,r.mods,r.broken,i-1)
  }
  beats=cinema?[wjClashCinema.beat(1,1,rolls[0].win),null,wjClashCinema.beat(2,-1,rolls[2].win)]:[null,null,null]
  offsets=[0,2400+wjClashCinema.extra(beats[0])]
  offsets.push(offsets[1]+2400)
  duration=offsets[2]+3100+wjClashCinema.extra(beats[2])
  if(positionBar)positionBar.max=duration-1
 }
 timeline()
 const elapsedNow=()=>freeze===null?(performance.now()-time)%duration:Math.max(0,Math.min(duration-1,Number(freeze)||0))
 const sceneAt=t=>t>=offsets[2]?2:t>=offsets[1]?1:0
 function scrub(v){
  if(v===null)time=performance.now()-elapsedNow()
  freeze=v
  if(positionBar)positionBar.value=elapsedNow()
  if(pauseButton)pauseButton.textContent=freeze===null?'暂停':'播放'
 }
 if(review){
  const bar=document.createElement('div')
  bar.className='skyTools';document.body.append(bar)
  const button=(name,fn)=>{const b=document.createElement('button');b.textContent=name;b.onclick=fn;bar.append(b);return b}
  const version=button(wjArtV1()?'切到 RC3':'切到刻纹',()=>{wjSetArt(wjArtV1()?'rc3':'v1');version.textContent=wjArtV1()?'切到 RC3':'切到刻纹'})
  pauseButton=button(freeze===null?'暂停':'播放',()=>scrub(freeze===null?elapsedNow():null))
  positionBar=document.createElement('input')
  positionBar.type='range';positionBar.min='0';positionBar.max=duration-1;positionBar.step='1'
  positionBar.setAttribute('aria-label','三组交锋时间轴');positionBar.style.width='clamp(80px,16vw,270px)'
  positionBar.oninput=()=>scrub(+positionBar.value)
  bar.append(positionBar)
  for(const [title,at] of [['起手',680],['碰撞',1510],['碎骰',1630],['战果',2070]]){
   button(title,()=>{
    const i=sceneAt(elapsedNow())
    scrub(offsets[i]+at+(at>=1430?wjClashCinema.before(beats[i]):0))
   })
  }
  if(cinema){
   button('高危前摇',()=>scrub(1370))
   button('拦截结果',()=>scrub(2080+wjClashCinema.before(beats[0])))
   button('未知高危',()=>scrub(offsets[2]+1370))
  }
 }
 canvas.onclick=()=>{scrub(null);time=performance.now();rolls=rolls.map(trayRoll);fixture=false;timeline()}
 function frame(){
 let w=innerWidth,h=innerHeight,d=devicePixelRatio
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
 ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h)
 ctx.fillStyle='#0e09163d';ctx.fillRect(0,0,w,h)
 let elapsed=elapsedNow(),j=sceneAt(elapsed)
 if(positionBar)positionBar.value=elapsed
 let pos=[[.34,.39],[.36,.68],[.49,.77],[.66,.56],[.6,.28],[.53,.46]].map(([x,y])=>({x:x*w,y:y*h}))
 for(let [i,p] of pos.entries()){
 ctx.save();ctx.globalAlpha=[j,j+3].includes(i)?1:.55;ctx.beginPath();ctx.arc(p.x,p.y,30,0,Math.PI*2);ctx.lineWidth=5;ctx.strokeStyle='#1a1010';ctx.stroke();ctx.clip();portrait(ctx,i,p.x-30,p.y-30,60);ctx.restore()
 }
 let ids=[j,j+3]
 const arts=[[{label:'持握雷霆',motif:'雷霆'},{label:'拦截',motif:'墨迹'}],[{label:'余音',motif:'余音'},{label:'交锋',motif:'蝶翼'}],[{label:'临时仪轨',motif:'烛火'},{label:'交锋',motif:'素描'}]][j]
 const direct=cinema&&j>0?2-j:undefined
 if(direct!=null)arts[direct]={label:'应对',motif:'素描'}
 if(cinema&&j===2)arts[1]={label:'未知技能',motif:'素描'}
 drawEncounter(ctx,{theme:['婚礼','聚巢','余烬'][j],beat:beats[j],arts,direct,points:ids.map(i=>pos[i]),labels:ids.map(i=>people[i].name),arrows:true,dir:['both','a','b'][j],roll:rolls[j]},elapsed-offsets[j],w,h)
 ctx.textAlign='center';ctx.fillStyle='#171111ed';ctx.fillRect(w/2-145,h-53,290,36)
 ctx.fillStyle='#ffe7b3';ctx.font='16px SimSun';ctx.fillText((fixture&&j===0?'固定示例':'地图演示')+'　0'+(j+1)+' / 03　·　点击重新投掷',w/2,h-30)
 requestAnimationFrame(frame)
 }
 frame()
}
if(window.parent===window&&new URLSearchParams(location.search).has('stage'))stageDemo()

// The standalone team view reuses the same cast payload as an Owlbear client.
function rehearsalStage(token,enabled){
 let surface,frame,overlay,panel,skyCanvas,skyFrame,sky,letterCanvas,letterFrame
 function subtitle(v){
  cancelAnimationFrame(letterFrame);letterCanvas?.remove();if(!v)return
  letterCanvas=document.createElement('canvas');letterCanvas.className='deskSky';document.body.append(letterCanvas)
  const pen=letterCanvas.getContext('2d')
  function draw(){
   if(letterCanvas.width!==innerWidth||letterCanvas.height!==innerHeight){
    letterCanvas.width=innerWidth;letterCanvas.height=innerHeight
   }
   pen.clearRect(0,0,innerWidth,innerHeight)
   if(wjSubtitle.paint(pen,innerWidth,innerHeight,v,Date.now()-v.start))letterFrame=requestAnimationFrame(draw)
   else letterCanvas.remove()
  }
  draw()
 }
 function climate(value){
 sky=value;cancelAnimationFrame(skyFrame);skyCanvas?.remove();if(!value)return
 skyCanvas=document.createElement('canvas');skyCanvas.className='deskSky';document.body.append(skyCanvas)
 let pen=skyCanvas.getContext('2d'),last=0
 function draw(t){if(t-last>39){last=t;if(skyCanvas.width!==innerWidth||skyCanvas.height!==innerHeight){skyCanvas.width=innerWidth;skyCanvas.height=innerHeight}pen.clearRect(0,0,innerWidth,innerHeight);const at=wjCinemaTime(pen,innerWidth,innerHeight,value.show,t);paintVillage(pen,innerWidth,innerHeight,value,at);paintFront(pen,innerWidth,innerHeight,value.front,at);if(value.show){
   const pair=value.show.fxTarget
   const point=x=>({x:innerWidth*x,y:innerHeight*.47})
   stageTitle(pen,innerWidth,innerHeight,value.show,value.show.actor?point(pair ? .36 : .5):null,pair?point(.64):null)
  }}skyFrame=requestAnimationFrame(draw)}
 skyFrame=requestAnimationFrame(draw)
 }
 function stop(){
 cancelAnimationFrame(frame);overlay?.remove();overlay=null
 }
 function play(data){
 stop()
 overlay=document.createElement('section');overlay.className='rehearsal'
 surface=document.createElement('canvas')
 panel=document.createElement('div')
 for(let id of ['hold','skipFilm']){
 let button=document.createElement('button')
 button.textContent=document.getElementById(id).textContent
 button.onclick=()=>{let source=document.getElementById(id);source.click();button.textContent=source.textContent}
 panel.append(button)
 }
 overlay.append(surface,panel);document.body.append(overlay)
 const ctx=surface.getContext('2d'),roll=reviewedRoll(data.pools,data.mods,data.broken,data.override)
 function draw(){
 let w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio,2)
 if(surface.width!==Math.round(w*d)||surface.height!==Math.round(h*d)){surface.width=Math.round(w*d);surface.height=Math.round(h*d)}
 ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h)
 const age=Date.now()-data.start,small=w<820
 if(data.replay&&age>2500+wjClashCinema.extra(data.beat)){stop();return}
 let points=[{x:w*(small?.46:.34),y:h*(small?.32:.44)},{x:w*(small?.54:.66),y:h*(small?.69:.56)}]
 points.forEach(({x,y},i)=>{
 ctx.save();ctx.beginPath();ctx.arc(x,y,31,0,2*Math.PI);ctx.clip();portrait(ctx,token(data.ids[i]).index,x-31,y-31,62);ctx.restore()
 })
 drawEncounter(ctx,{...data,points,arrows:enabled(),roll},age,w,h)
 frame=requestAnimationFrame(draw)
 }
 draw()
 }
 return {open:async()=>{},play,stop,climate,subtitle}
}

function villagePreview(){
 document.querySelector('main').hidden=true
 const film=document.createElement('canvas'),c=film.getContext('2d')
 film.style='position:fixed;inset:0;width:100%;height:100%;background:center/cover url(station.png)'
 let bar=document.createElement('div')
 bar.className='skyTools'
 document.body.append(film,bar)
 let sky,roll,start=0,preview=true,last=0
 function btn(name,cb){let b=document.createElement('button');b.textContent=name;b.onclick=cb;bar.append(b);return b}
 let badge=document.createElement('b');badge.textContent='病 村　/　舞台';bar.append(badge)
 for(let [name,layers] of Object.entries(villagePresets)){
 let b=btn(name,()=>{
 sky={preset:name,layers,speed:1}
 for(let n of bar.querySelectorAll('button'))n.classList.toggle('skyOn',b===n)
 })
 if(!sky)b.click()
 }
 let front,weather
 if(typeof wjArtV1==='function'&&new URLSearchParams(location.search).has('art')){
  weather=document.createElement('select');weather.setAttribute('aria-label','叠加天气')
  for(const kind of climateTypes)weather.add(new Option(kind==='关闭'?'天气关':kind,kind))
  weather.onchange=()=>{front=skyConfig({kind:weather.value,density:72,wind:50,angle:104,screen:true})}
  bar.append(weather)
  const change=btn(wjArtV1()?'切到 RC3':'切到刻纹',()=>{wjSetArt(wjArtV1()?'rc3':'v1');change.textContent=wjArtV1()?'切到 RC3':'切到刻纹'})
 }
 btn('停景',()=>{sky=null;front=null;if(weather)weather.selectedIndex=0;bar.querySelector('.skyOn')?.classList.remove('skyOn')})
 btn('切换指向',()=>{preview=!preview})
 btn('拼点',()=>{start=performance.now();roll=trayRoll()})
 function tick(t){
 requestAnimationFrame(tick)
 if(!roll&&t-last<35)return
 last=t
 let w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio,1.5)
 if(film.width!==Math.round(w*d)||film.height!==Math.round(h*d)){film.width=Math.round(w*d);film.height=Math.round(h*d)}
 c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h)
 let points=[{x:w*.34,y:h*.42},{x:w*.66,y:h*.57}]
 for(let [i,p] of points.entries()){
 c.save();c.beginPath();c.arc(p.x,p.y,30,0,7);c.strokeStyle=i?'#e6784f':'#ffd383';c.lineWidth=3;c.stroke();c.clip();portrait(c,i*3,p.x-30,p.y-30,60);c.restore()
 }
 if(sky)paintVillage(c,w,h,sky,t)
 if(front)paintFront(c,w,h,front,t)
 if(roll&&t-start>2290){roll=null;preview=false}
 if(roll||preview)drawEncounter(c,{points,arrows:true,dir:'both',labels:[people[0].name,people[3].name],preview:!roll,roll:roll||{win:-1}},roll?t-start:400,w,h)
 }
 requestAnimationFrame(tick)
}
if(window.parent===window&&new URLSearchParams(location.search).has('village'))villagePreview()


// Map-local, non-interactive. Reuse keyed rows so completing an event lifts the rest.
function eventRibbon(parent){
 const list=document.createElement('aside')
 list.className='wmEventRail';list.hidden=true;list.setAttribute('aria-label','主持人事件队列')
 parent.append(list)
 let blocked=[],last=''
 function place(){
  const area=scoreArea(parent.clientWidth||innerWidth,blocked,innerWidth)
  list.style.left=(area.left+10)+'px'
  list.style.width=Math.max(100,Math.min(235,area.width-20))+'px'
 }
 window.addEventListener('resize',place)
 return (rows,insets=blocked)=>{
  blocked=insets;place()
  if(!rows)return
  const sig=JSON.stringify(rows)
  if(last===sig)return
  last=sig;list.hidden=!rows.length
  const old=new Map([...list.children].map(el=>[el.dataset.event,[el,el.offsetTop]]))
  const els=rows.map((r,i)=>{
   const el=old.get(r.id)?.[0]||document.createElement('div')
   el.dataset.event=r.id;el.dataset.type=r.type
   const type=document.createElement('small'),name=document.createElement('b')
   type.textContent=(i===0?'▶  ':'')+r.type
   name.textContent=r.label
   el.replaceChildren(type,name);return el
  })
  list.replaceChildren(...els)
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
  for(const el of els){
   const dy=(old.get(el.dataset.event)?.[1]??el.offsetTop)-el.offsetTop
   if(dy>0)el.animate([{transform:'translateY('+dy+'px)'},{transform:'none'}],{duration:270,easing:'ease-out'})
  }
 }
}
