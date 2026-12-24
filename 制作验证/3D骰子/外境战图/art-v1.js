// Local visual preference only. No OBR metadata, player knowledge or battle state.
const wjArtKey='wm/art/edition',wjArtItems=new Map(wjArtData.map(item=>[item.id,item]))
const wjArtNames={
 TR:['雷霆','余音','烛火','墨迹','蝶翼'],
 TH:['常夜','婚礼','聚巢','余烬','月夜','干花'],
 ST:['燃烧','流血','虚弱','受限','中毒','眩晕','破甲','护盾','潮湿','隐秘','防御','倒地'],
 NV:['team','clash','dice','stage','music','book','state','tools','cue','eye']
}
const wjArtPaths=new Map()
const wjArtReduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
function wjArtV1(){return document.documentElement.dataset.wjArt==='v1'}
function wjSetArt(version,notify=true){
 const root=document.documentElement
 if(version==='v1')root.dataset.wjArt='v1'
 else delete root.dataset.wjArt
 if(!notify)return
 document.querySelectorAll('select[data-room-look="art"]').forEach(e=>e.value=wjArtV1()?'v1':'rc3')
 document.dispatchEvent(new Event('wj-art-change'))
}
function wjArtControl(){
 const label=document.createElement('label'),input=document.createElement('select')
 label.textContent='美术'
 input.dataset.roomLook='art'
 input.add(new Option('RC3 原版','rc3'));input.add(new Option('刻纹 v1','v1'))
 input.value=wjArtV1()?'v1':'rc3'
 input.title='仅在本机切换，重新绘制时生效'
 input.onchange=()=>{
  saveRoomPreference(wjArtKey,input.value)
  wjSetArt(input.value)
 }
 label.append(input)
 return label
}
if(typeof document!=='undefined'&&document.documentElement?.dataset&&typeof window!=='undefined'){
 const query=new URLSearchParams(window.location.search).get('art')
 wjSetArt(['rc3','v1'].includes(query)?query:roomPreference(wjArtKey,'rc3'),false)
 window.addEventListener('storage',e=>{if(e.key===wjArtKey||e.key===null)wjSetArt(roomPreference(wjArtKey,'rc3'))})
}
function wjArtLookup(kind,key){
 const n=wjArtNames[kind==='IM'?'TR':kind]?.indexOf(key)??-1
 return n<0?null:wjArtItems.get(kind+String(n+1).padStart(2,'0'))
}
function wjArtIcon(kind,key){
 return wjArtV1()&&['ST','NV'].includes(kind)?wjArtLookup(kind,key)?.path||'':''
}
function wjArtPath(value){
 if(!wjArtPaths.has(value))wjArtPaths.set(value,new Path2D(value))
 return wjArtPaths.get(value)
}
// Paths refer to a 960 × 540 design surface or to the local origin of a token.
// A scatter copy uses the same seed for both its contour and its fill.
function wjArtLayers(c,item,x,y,t,q,amount=1){
 if(!item?.layers||amount<=0||t<0)return
 const rad=Math.PI/180,theme=item.id.startsWith('TH')
 const rnd=n=>{const a=Math.sin(n*125.39)*5131.74;return a-Math.floor(a)}
 for(const l of item.layers){
  // Retain the soft RC3 vignette in place of the hard-edged rectangular mask.
  if((theme&&l===item.layers[0])||t<l.at)continue
  const scatter=l.space==='scatter'
  const count=Math.ceil((l.copies||1)*(scatter?amount:1))
  for(let j=0;j<count;j++){
   // Fit staggered ornament tails in the existing theme window without extending a clash.
   const span=l.ms+((l.copies||1)-1)*(l.delay||0)
   let elapsed=(t-l.at)*(theme?Math.max(1,span/(2220-l.at)):1)-j*(l.delay||0)
   if(l.repeat)elapsed=((elapsed%l.ms)+l.ms)%l.ms
   if(elapsed<0||elapsed>=l.ms)continue
   let f=elapsed/l.ms,fade=1
   if(l.repeat){
    if(scatter)fade=Math.min(1,f*10,(1-f)*7)
    else f=.5-.5*Math.cos(2*Math.PI*f)
   }
   const k=l.ease==='linear'?f:l.ease==='smooth'?f*f*(3-2*f):1-(1-f)**3
   const mix=i=>l.from[i]+(l.to[i]-l.from[i])*k
   const alpha=mix(5)*fade*(scatter?Math.min(1,amount*(l.copies||1)-j):amount)
   if(alpha<.001)continue
   c.save()
   if(scatter){
    const s=j+1,d=.4+rnd(s+30)*.8
    c.translate(rnd(s)*1060-50,rnd(s+90)*640-50);c.scale(d,d)
   }else{
    c.translate(x,y)
    // Keep local motifs outside the opaque centre of the 72px portrait.
    if(!theme&&!l.repeat&&l.space!=='axis')c.scale(1.16,1.16)
   }
   if(l.space==='axis'&&q){
    c.rotate(Math.atan2(q.y-y,q.x-x));c.scale(Math.hypot(q.y-y,q.x-x)/400,1)
   }
   c.rotate(j*(l.rotateStep||0)*rad);c.translate(mix(0),mix(1));c.rotate(mix(4)*rad);c.scale(mix(2),mix(3))
   c.globalAlpha*=alpha
   c.globalCompositeOperation=l.blend==='normal'||!l.blend?'source-over':l.blend
   c.fillStyle=c.strokeStyle=l.color;c.lineWidth=l.width||1;c.lineCap=c.lineJoin='round'
   const path=wjArtPath(l.path)
   if(l.paint==='fill')c.fill(path,'evenodd');else c.stroke(path)
   c.restore()
  }
 }
}
function wjArtAt(c,kind,key,p,q,t){
 if(!wjArtV1())return false
 const item=wjArtLookup(kind,key)
 if(!item)return false
 wjArtLayers(c,item,p.x,p.y,t,q)
 return true
}
function wjArtTheme(c,w,h,t,theme){
 if(!wjArtV1())return false
 const item=wjArtLookup('TH',theme||'常夜')
 if(!item)return false
 c.save();c.scale(w/960,h/540)
 wjArtLayers(c,item,480,270,wjArtReduced?.matches?730:t)
 c.restore()
 return true
}
function wjArtVillage(c,w,h,t,fog,petal,fire,blood){
 c.save();c.scale(w/960,h/540);c.globalAlpha=1
 for(const [n,level] of [[1,fog],[4,blood],[3,fire],[2,petal]]){
  if(level>0)wjArtLayers(c,wjArtItems.get('VL0'+n),480,270,t,null,level/100)
 }
 c.restore()
}
