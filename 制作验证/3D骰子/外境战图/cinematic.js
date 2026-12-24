// Artwork is a local preference. The public cue contains only this moment's approved text.
const wjCinemaKey='wm/art/cinema'
const wjCineMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
let wjCineMode=typeof location!=='undefined'?new URLSearchParams(location.search).get('cinema'):null
function wjCinemaOn(){
 return wjCineMode==='1'||(wjCineMode!=='0'&&(typeof wjArtV1==='function'&&wjArtV1()))
}
function wjCinemaMode(value){
 wjCineMode=value===true?'1':value===false?'0':null
 document.querySelectorAll('[data-room-look="cinema"]').forEach(s=>s.value=wjCineMode??'auto')
 document.dispatchEvent(new Event('wj-cinema-change'))
}
if(typeof window!=='undefined'&&typeof document!=='undefined'&&typeof roomPreference==='function'){
 if(!['1','0'].includes(wjCineMode))wjCinemaMode(roomPreference(wjCinemaKey,null))
 window.addEventListener('storage',e=>{
  if(e.key===wjCinemaKey||e.key===null)wjCinemaMode(roomPreference(wjCinemaKey,null))
 })
}
function wjCinemaControl(){
 const l=document.createElement('label'),s=document.createElement('select')
 l.textContent='剧场';s.dataset.roomLook='cinema'
 for(const [id,name] of [['auto','随刻纹开启'],['1','开启'],['0','关闭']])s.add(new Option(name,id))
 s.value=wjCineMode??'auto'
 s.onchange=()=>{
  const v=s.value==='auto'?null:s.value==='1'
  saveRoomPreference(wjCinemaKey,v);wjCinemaMode(v)
 }
 l.append(s)
 return l
}
function wjCinePublic(raw){
 if(!raw||!['phase','line','tension'].includes(raw.kind)||![1,2,3].includes(raw.tension))return null
 const clean=(v,n)=>typeof v==='string'&&v.length<=n?v.replace(/[\x00-\x1f]/g,' ').trim():''
 const cue={kind:raw.kind,tension:raw.tension}
 if(cue.kind==='tension')return cue
 cue.quote=clean(raw.quote,80)
 if(cue.kind==='line'){
  cue.speaker=clean(raw.speaker,30)
  return cue.quote?cue:null
 }
 cue.phaseTag=clean(raw.phaseTag,24)
 return cue.phaseTag?cue:null
}
// Keep the clock continuous across tension changes. Never feed elapsed seconds to combat resolution.
const wjCineClocks=new WeakMap()
function wjCinemaTime(c,w,h,info,t){
 const motion=!wjCineMotion?.matches
 const tier=wjCinemaOn()&&!info?.story?info?.cinema?.tension||1:1
 const speed=motion&&tier===3?1.45:motion&&tier===2?1.22:1
 const previous=wjCineClocks.get(c)
 if(!previous&&tier===1)return t
 const dt=previous?t-previous.last:0
 const now=previous&&dt>=0&&dt<2000?previous.now+dt*speed:t
 wjCineClocks.set(c,{last:t,now})
 if(tier===2||tier===3){
  const edge=c.createRadialGradient(w/2,h*.48,Math.min(w,h)*.21,w/2,h*.48,Math.hypot(w,h)*.52)
  edge.addColorStop(0,'#0e111500');edge.addColorStop(.55,'#0e111500');edge.addColorStop(1,tier===3?'#1f070dbe':'#0e111573')
  c.save();c.fillStyle=edge;c.fillRect(0,0,w,h);c.restore()
 }
 return now
}
function wjCinemaTitle(c,w,h,info,point,age){
 if(!wjCinemaOn()||info.story||info.onlyEffect||age<0)return false
 const cue=info.cinema
 const phase=cue?.kind==='phase',line=cue?.kind==='line',tail=info.cinemaTail
 if(cue?.kind==='tension'&&!tail&&!info.caption)return false
 if(!phase&&!line&&!tail&&!info.caption)return false
 const span=tail?880:info.persist?Infinity:phase?3400:line?3600:info.span||7500
 const still=!!wjCineMotion?.matches
 if(age>=span||still&&tail)return true
 const text=tail?.caption??cue?.quote??info.caption??''
 const heading=tail?.name??cue?.phaseTag??cue?.speaker??info.name??''
 const anchored=line&&point&&Number.isFinite(point.x)&&Number.isFinite(point.y)
 const width=Math.max(70,Math.min(w-24,phase?620:anchored?298:560))
 const body=width-36,size=phase?(text.length*19>width-36?16:19):anchored?15:17
 c.save()
 const font='500 '+size+'px "Microsoft YaHei",sans-serif'
 const lines=captionLayout(c,text,body,font)
 const top=heading?(phase?44:26):0,step=size+7,H=top+lines.length*step+24
 const a=still?1:Math.min(tail?1:clamp(age/420),clamp((span-age)/880))
 // Leave the first row of action dots below the phase header on a 720 × 764 court.
 let x=w/2,y=phase?H/2+Math.min(14,h*.014):Math.max(H/2+10,h*.15)
 if(anchored){
  x=Math.min(w-width/2-8,Math.max(width/2+8,point.x))
  const up=point.y-H-72
  y=Math.max(H/2+6,Math.min(h-H/2-6,up>0?up+H/2:point.y+104+H/2))
 }
 if(phase){
  const band=Math.min(62,h*.086)*(still?1:a)
  c.globalAlpha*=a;c.fillStyle='#0e111593';c.fillRect(0,0,w,h)
  c.fillStyle='#080a0ded';c.fillRect(0,0,w,Math.min(h*.2,2*y)*(still?1:a));c.fillRect(0,h-band,w,band)
 }else c.globalAlpha*=a
 c.translate(x,y)
 const half=width/2,L=half-12
 if(!still&&span-age<880){
  // Uneven retreat towards the centre. This clip affects only the outgoing caption.
  const edge=L*(.32+.74*Math.sqrt(a))
  c.beginPath()
  for(let i=0;i<=16;i++)c.lineTo(-edge+Math.sin(i*17)*4,H*(i/16-.5)-1)
  for(let i=16;i>=0;i--)c.lineTo(edge+Math.sin(i*13)*4,H*(i/16-.5)+1)
  c.clip()
 }
 c.fillStyle='#0e1115f2';c.fillRect(-half,-H/2,width,H)
 c.fillStyle='#c8b082'
 for(const yy of [-H/2+3,H/2-4]){
  c.fillRect(-L,yy,2*L,1)
  for(const xx of [-L,L]){
   c.save();c.translate(xx,yy);c.rotate(Math.PI/4);c.fillRect(-2,-2,4,4);c.restore()
  }
 }
 c.textBaseline='middle';c.textAlign='center'
 if(heading){
  c.font='bold '+(phase?29:17)+'px Georgia,SimSun,serif'
  c.fillStyle='#efd59d';c.fillText(heading,0,-H/2+12+top/2,body)
 }
 c.font=font;c.fillStyle='#efe7d8'
 lines.forEach((s,i)=>c.fillText(s,0,-H/2+12+top+(i+.5)*step,body))
 c.restore()
 return true
}
