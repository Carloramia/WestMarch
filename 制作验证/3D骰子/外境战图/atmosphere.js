// Original scene effects. Only parameters travel between clients.
const climateTypes=['关闭','雨幕','落雪','灰烬','花潮','尘风','云影']
// Starting looks for a fresh layer. Native Weather quantizes them to its existing levels.
const stageWeatherLooks={
 雨幕:{angle:104,wind:48,density:55},落雪:{angle:108,wind:25,density:58},
 灰烬:{angle:254,wind:42,density:46},花潮:{angle:308,wind:55,density:47},
 尘风:{angle:7,wind:70,density:48},云影:{angle:16,wind:24,density:62}
}
function skyConfig(v){
 if(!v||!climateTypes.includes(v.kind)||v.kind==='关闭')return null
 const limit=(n,max)=>Math.max(0,Math.min(max,Number(n)||0))
 return {official:!!(v.official&&v.map&&!v.screen),kind:v.kind,angle:limit(v.angle,360),wind:limit(v.wind,100),density:limit(v.density,100),
  map:typeof v.map==='string'?v.map.slice(0,80):'',screen:!!v.screen}
}
function weatherVector(s){
 const a=s.angle*Math.PI/180
 return [Math.cos(a),Math.sin(a)]
}
function activeWeatherArt(){
 return typeof wjWeatherV1!=='undefined'&&typeof wjArtV1==='function'&&wjArtV1()?wjWeatherV1:null
}
function paintFront(c,w,h,s,now){
 if(!s?.density||!w||!h)return
 const [dx,dy]=weatherVector(s),kind=climateTypes.indexOf(s.kind),t=now*.001*s.wind/50
 const art=activeWeatherArt()
 if(art&&kind>0)return art.paint(c,w,h,s,now,kind,dx,dy)
 const wrap=(a,b)=>a-b*Math.floor(a/b)
 c.save()
 if(kind===6){
  for(let j=0;j<9;j++){
   const x=wrap(j*531+t*dx*42,w*2)-w*.5,y=wrap(j*247+t*dy*42,h*2)-h*.5
   const g=c.createRadialGradient(x,y,0,x,y,w*.36)
   g.addColorStop(0,'#10172b');g.addColorStop(1,'#10172b00')
   c.globalAlpha=s.density*.006;c.fillStyle=g;c.fillRect(0,0,w,h)
  }
 }else{
  const count=Math.min(960,Math.ceil(w*h/2900*s.density/65))
  for(let j=1;j<=count;j++){
   const z=.35+wrap(Math.sin(j*73)*751,1),v=t*z*[0,540,62,91,84,170][kind]
   const x=wrap(Math.sin(132*j)*18333+dx*v+(kind===1?0:12*Math.sin(j+t)),w+32)-16
   const y=wrap(Math.cos(j*39)*16273+dy*v,h+32)-16
   c.globalAlpha=z*(kind===1?.31:.58)
   c.fillStyle=c.strokeStyle=['','#c6e1ff','#f5f9ff','#ff9148','#f2baba','#e9c18f'][kind]
   c.beginPath()
   if(kind===1){c.lineWidth=z;c.moveTo(x,y);c.lineTo(x+dx*z*17,y+dy*z*17);c.stroke()}
   else{c.ellipse(x,y,z*(kind===4?5:2.2),z*(kind===5?.75:1.8),j+t,0,Math.PI*2);c.fill()}
  }
 }
 c.restore()
}
// SkSL attachment, in map coordinates. Output is premultiplied.
const frontShader=`
uniform float time;
uniform float2 size;
uniform float2 drift;
uniform float power;
uniform float cover;
uniform float mode;
float salt(float2 p){return fract(sin(dot(p,float2(27.13,67.81)))*9137.21);}
float grain(float2 uv,float depth){
 float2 cell=uv*depth-drift*time*power*depth;
 float2 id=floor(cell);
 float u=salt(id);
 float2 q=fract(cell)-0.5;
 if(mode>5.5)return 0.45+0.25*sin(uv.x*depth+sin(uv.y*1.4)-time*power*drift.x)+0.25*cos(uv.y*depth-time*power*drift.y);
 q-=float2(u-.5,salt(id+6.1)-.5)*.55;
 if(mode>1.5)q.x+=0.1*sin(time*power+u*60.);
 float2 axis=mode>3.5&&mode<4.5?float2(cos(time*power+u*20.),sin(time*power+u*20.)):drift;
 float2 r=float2(dot(q,axis),dot(q,float2(-axis.y,axis.x)));
 float2 reach=mode<1.5?float2(.198,.012):mode>3.5?float2(.072,.026):float2(.033);
 return (1.-smoothstep(.45,1.,length(r/reach)))*step(u,cover)*(.52+.48*salt(id+3.));
}
half4 main(float2 coord){
 float2 p=coord/(mode>5.5?560.:min(180.,max(65.,size.y*.044)));
 float a=grain(p,.87)+grain(p+7.,1.52);
 float3 ink=mode<1.5?float3(.72,.86,1.):mode<2.5?float3(.97,.99,1.):mode<3.5?float3(1.,.48,.19):mode<4.5?float3(1.,.69,.71):mode<5.5?float3(.92,.71,.47):float3(.05,.06,.14);
 a=clamp(a*(mode>5.5?.38*cover:mode<1.5?.55:.9),0.,1.);
 return half4(ink*a,a);
}`
function localClimate(obr,buildEffect,warn){
 const key='cn.westmarch/front',api=obr.scene.local
 const motion=typeof wjWeatherV1!=='undefined'?wjWeatherV1.motion:null
 let regions=[],maps=[],wanted=null,last='',queue=Promise.resolve(),revision=0
 function sync(force=false){
  const s=wanted,m=s?.map?maps.find(t=>t.id===s.map):maps[0]
  const active=!!(s?.density&&!s.official&&!s.screen&&m)
  const art=activeWeatherArt(),still=!!(art&&motion?.matches)
  const sig=JSON.stringify(active?[s,m.id,m.position,m.rotation,!!art,still]:null)
  if(!force&&sig===last)return queue
  last=sig
  const rev=++revision
  queue=queue.then(async()=>{
   if(rev!==revision||!await obr.scene.isReady())return
   const old=(await api.getItems()).filter(t=>t.metadata?.[key]===true)
   if(rev!==revision)return
   if(old.length)await api.deleteItems(old.map(t=>t.id))
   if(!active||rev!==revision)return
   const [x,y]=weatherVector(s),mode=climateTypes.indexOf(s.kind)
   const effect=shader=>buildEffect().attachedTo(m.id).effectType('ATTACHMENT').position(m.position)
    .rotation(m.rotation||0).locked(true).disableHit(true).disableAttachmentBehavior(['COPY'])
    .disableAutoZIndex(true).layer('RULER').zIndex(0).metadata({[key]:true}).sksl(shader)
    .uniforms([{name:'drift',value:{x,y}},{name:'power',value:still?0:s.wind/50*[0,4,.48,.71,.59,1.3,.16][mode]},
      {name:'cover',value:s.density/100},{name:'mode',value:mode}]).build()
   if(art){
    try{await api.addItems([effect(art.shader)]);return}
    catch{
     if(rev!==revision)return
     const partial=(await api.getItems()).filter(t=>t.metadata?.[key]===true)
     if(partial.length)await api.deleteItems(partial.map(t=>t.id))
     if(rev!==revision)return
     warn('新版地图天气加载失败，尝试切回原版天气')
    }
   }
   await api.addItems([effect(frontShader)])
  }).catch(()=>{last='';warn('地图天气加载失败，可切换到「画面」再布景')})
  return queue
 }
 function collect(items){
  regions=items.filter(t=>t.layer==='FOG'&&t.visible!==false)
  maps=items.filter(t=>t.type==='IMAGE'&&t.layer==='MAP'&&t.visible!==false).sort((a,b)=>(b.zIndex||0)-(a.zIndex||0)||a.id.localeCompare(b.id))
  sync()
 }
 const refresh=()=>sync()
 motion?.addEventListener?.('change',refresh)
 globalThis.document?.addEventListener?.('wj-art-change',refresh)
 window.addEventListener('pagehide',()=>{
  motion?.removeEventListener?.('change',refresh)
  globalThis.document?.removeEventListener?.('wj-art-change',refresh)
  wanted=null;sync(true)
 })
 return {collect,choices:()=>[...maps,...regions].map(m=>[m.id,m.name||'地图',m.metadata?.[nativeSkyKey],m.layer]),set(s){wanted=skyConfig(s);return sync()},reset(){regions=[];maps=[];wanted=null;return sync(true)}}
}
const emberModes={'火矢':'fire_bolt','雷震':'thunderwave','焰爆':'fireball.explosion'}
function emberPacket(mode,actor,target){
 const point=p=>({x:p.x,y:p.y})
 if(!Object.hasOwn(emberModes,mode)||!Number.isFinite(target?.x+target?.y))throw Error('请指定目标棋子')
 const bolt=mode==='火矢'
 if(bolt&&(!Number.isFinite(actor?.x+actor?.y)||actor.x===target.x&&actor.y===target.y))throw Error('火矢需要不同的起点和目标')
 return {instructions:[{type:'effect',id:emberModes[mode],loops:1,duration:bolt?1200:1450,
  effectProperties:bolt?{source:point(actor),destination:point(target),copies:1}:{source:point(target),size:3,rotation:0}}]}
}
// A short recoil on the local banner. Never move a shared scene item.
function recoilOffset(a,b,age){
 const t=(age-1430)/420
 if(t<=0||t>=1||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return [0,0]
 const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1
 const d=Math.min(19,len*.14)*Math.sin(t*Math.PI)*(1-t)**3*3.9
 return [dx/len*d,dy/len*d]
}
function impactGlyph(c,m,k){
 const tau=2*Math.PI
 if(m==='余音'){
  for(let i=0;i<4;i++){
   const p=k*1.5-i*.16
   if(p<=0||p>=1)continue
   c.save();c.globalAlpha*=1-p;c.lineWidth=3.5-2*p
   c.beginPath();c.ellipse(0,0,24+p*139,15+p*80,-.22,0,tau);c.stroke();c.restore()
  }
  c.beginPath()
  for(let x=-114;x<=114;x+=2)c.lineTo(x,Math.sin(x*.28-k*35)*22*Math.exp(-Math.abs(x)/59))
  c.stroke();return
 }
 c.fillStyle=c.strokeStyle
 for(let i=0;i<({烛火:20,墨迹:26,蝶翼:10})[m];i++){
  const a=i*2.4,r=24+Math.sin(i*61)**2*83
  c.save()
  if(m==='烛火'){
   c.translate(Math.cos(a)*r*(.5+k*.34),28-k*(72+r)+Math.sin(a)*17)
   c.rotate(.23*Math.cos(a+k*8));c.scale(.7+Math.sin(i)**2,.75)
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-14,-8,2,-16,-2,-34);c.bezierCurveTo(4,-20,12,-7,0,0);c.fill()
  }else if(m==='墨迹'){
   c.rotate(a);c.translate(14+r*(1-(1-k)**4),0)
   c.beginPath();c.ellipse(0,0,4+i%7*2,2+i%5,.2,0,tau);c.fill()
   c.beginPath();c.moveTo(-r*.65,0);c.lineTo(0,0);c.lineWidth=1+i%4;c.stroke()
  }else{
   c.translate(Math.cos(a)*(28+r*k),Math.sin(a)*(29+75*k)-52*k)
   c.rotate(a*.32);c.scale(.3+.7*Math.abs(Math.sin(i+13*k)),1)
   for(const sign of [-1,1]){
    c.beginPath();c.moveTo(0,1);c.bezierCurveTo(14*sign,-20,19*sign,-6,7*sign,1)
    c.bezierCurveTo(15*sign,9,6*sign,14,0,1);c.fill()
   }
  }
  c.restore()
 }
}
// Manual stage effects use the chosen portraits only. No action or dice data is consumed.
function paintStageCast(c,w,h,info,from,to,age){
 if(age<0||age>=1700)return
 if(info.actor&&!from||info.fxTarget&&!to)return
 const src=from||{x:w/2,y:h/2},dest=to||src,m=info.effect
 const dx=dest.x-src.x,dy=dest.y-src.y,len=Math.hypot(dx,dy)
 const quiet=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
 const ink=({'雷霆':'#ffd477','余音':'#aed9df','烛火':'#ff9c57','墨迹':'#b2a1c3','蝶翼':'#e5b6b8'})[m]
 if(!ink)return
 if(quiet){
  paintImpact(c,dest,m,290)
  if(len>86){
   c.save();c.translate(src.x,src.y);c.rotate(Math.atan2(dy,dx))
   c.strokeStyle=ink;c.lineWidth=1.4;c.beginPath();c.moveTo(38,0)
   c.lineTo(len-40,0);c.lineTo(len-49,-4);c.stroke();c.restore()
  }
  return
 }
 if(len<86){
  if(m!=='雷霆')traceArt(c,dest,dest,{motif:m},age+200,ink)
  paintImpact(c,dest,m,age-195)
  return
 }
 const travel=Math.round(Math.min(730,Math.max(415,len*.95)))
 const launch=120,arrival=launch+travel
 traceArt(c,src,dest,{motif:m},age+(m==='雷霆'?200:245),ink)
 if(age>=launch&&age<arrival+240){
  const a=Math.min(1,(age-launch)/travel)
  const bend=Math.min(68,len*.115)*(m==='雷霆'?0:dx<0?1:-1)
  const x=f=>32+(len-64)*f,y=f=>bend*Math.sin(f*Math.PI)
  c.save();c.translate(src.x,src.y);c.rotate(Math.atan2(dy,dx))
  c.lineCap='round'
  // A tapered wake converges on the target rim. The portrait centre stays legible.
  const tail=Math.max(0,(age-launch-240)/travel),alpha=Math.min(1,(arrival+240-age)/235)
  for(let j=1;j<=18;j++){
   const f=tail+(a-tail)*j/18,prev=tail+(a-tail)*(j-1)/18
   c.globalAlpha=alpha*j/20
   c.strokeStyle=m==='墨迹'?'#211827':ink;c.lineWidth=(m==='墨迹'?9:3)*j/18
   c.beginPath();c.moveTo(x(prev),y(prev));c.lineTo(x(f),y(f));c.stroke()
  }
  if(a<1){
   c.translate(x(a),y(a));c.fillStyle=ink;c.strokeStyle=ink;c.globalAlpha=.9;c.lineWidth=1.6
   if(m==='余音'){
    for(let j=0;j<3;j++){
     c.beginPath();c.ellipse(-12*j,0,5,19-4*j,0,-1.45,1.45);c.stroke()
    }
   }else if(m==='蝶翼'){
    for(const sign of [-1,1]){
     c.beginPath();c.ellipse(-2,sign*6,9,3+2*Math.cos(age*.038),sign*.7,0,Math.PI*2);c.fill()
    }
   }else{
    c.shadowBlur=9;c.shadowColor=ink
    c.beginPath();c.ellipse(0,0,9,3.5,0,0,Math.PI*2);c.fill()
   }
  }
  c.restore()
 }
 paintImpact(c,dest,m,age-arrival)
}
function paintImpact(c,p,m,t){
 if(!p||t<0||t>820||!['雷霆','余音','烛火','墨迹','蝶翼'].includes(m))return
 if(typeof wjArtAt==='function'&&wjArtAt(c,'IM',m,p,null,t))return
 const k=t/820,angle=Math.PI*2
 c.save();c.translate(p.x,p.y);c.globalAlpha=(1-k)**1.5
 c.strokeStyle=({雷霆:'#f9ec9c',余音:'#93edff',烛火:'#ff9d51',墨迹:'#d6a6f1',蝶翼:'#ecadc0'})[m]
 c.shadowColor=c.strokeStyle;c.shadowBlur=7
 if(m!=='雷霆'){impactGlyph(c,m,k);c.restore();return}
 if(t<350){
  c.beginPath();c.moveTo(25,-280)
  for(let i=13;i>=0;i--)c.lineTo(i*2+Math.sin(i*25.5+Math.floor(t/80))*i*2,-i*20)
  c.lineWidth=4;c.stroke()
 }
 for(let i=0;i<2;i++){
  const r=40+Math.max(0,k-i*.1)**.55*105
  c.beginPath();c.ellipse(0,0,r,r*.62,0,0,angle);c.lineWidth=3-i*.5;c.stroke()
 }
 for(let i=0;i<22;i++){
  const a=i*2.4,r=26+(1-(1-k)**3)*(40+i%7*11)
  c.beginPath();c.moveTo(Math.cos(a)*r,Math.sin(a)*r*.76);c.lineTo(Math.cos(a)*(r+14),Math.sin(a)*(r+14)*.76);c.stroke()
 }
 c.restore()
}
