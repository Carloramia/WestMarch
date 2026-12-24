// Optional presentation timing. A public beat travels with the roll, never a skill name.
// Use the original animation clock for all calculations, including the sidebar and sound.
const wjClashCinema=(()=>{
 const quiet=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
 const enabled=()=>typeof wjCinemaOn==='function'&&wjCinemaOn()
 const pre=1320,post=2080,breath=260,relief=400
 const danger=b=>[1,2,3].includes(b?.danger)?b.danger:0
 function prepare(pair,win){
  if(!enabled())return
  let mask=0,interceptor=-1
  for(let i=0;i<2;i++){
   if(pair.dir===(i?'a':'b'))continue
   // A numbered extra belongs only to this strike. Do not inspect its unit's other moves.
   const action=pointAction(pair,i)
   if(action?.danger||skillMarks(action?.move).includes('高危'))mask|=1<<i
   if(pair.dir==='both'&&pair.intercept&&action?.kind==='拦截')interceptor=i
  }
  return beat(mask,interceptor,win)
 }
 function beat(mask,interceptor,win){
  if(!mask)return
  const saved=interceptor>=0&&interceptor===win&&!!(mask&(1<<(1-interceptor)))
  return {danger:mask,...(saved?{saved:true}:{}),...(quiet?.matches?{still:true}:{})}
 }
 const before=b=>danger(b)&&!b.still?breath:0
 const extra=b=>before(b)+(before(b)&&b.saved===true?relief:0)
 function clock(age,b){
  if(!before(b))return age
  const t=age-Math.max(0,Math.min(age-pre,breath))
  return b.saved===true?t-Math.max(0,Math.min(t-post,relief)):t
 }
 const basic=['默认攻击','远程攻击','应对','接招','未对拼','防御','交锋','拦截','未知技能','待命']
 function title(s){
  const mask=danger(s.beat)
  for(let i=0;i<2;i++){
   if(s.direct===i||s.dir===(i?'a':'b')||(mask&&!(mask&(1<<i))))continue
   // Only inspect the per-observer label already shown on the card. Never use fullMove.
   const a=s.arts?.[i]
   if(typeof a?.label!=='string'||a.kind==='应对'||a.label.includes('未知技能'))continue
   const text=a.label.split(/[·〈\n\r]/,1)[0].replace(/【[^】]*(?:】|$)/g,'').trim()
   if(!text||basic.includes(text))continue
   return [...text].slice(0,12).join('')
  }
  return ''
 }
 function badge(s,i,t){
  const high=danger(s.beat)
  if(!high||s.preview||!enabled()||s.direct===i||s.dir===(i?'a':'b'))return ''
  if(s.beat.saved===true&&i===s.roll?.win&&t>=1640)return '拦截成功'
  return high&(1<<i)?'高危':''
 }
 function paint(c,s,w,h,t,age,units=[]){
  if(s.preview||!enabled()||w<220||h<160)return
  const b=s.beat,high=danger(b),still=quiet?.matches||b?.still
  const held=!!before(b)&&age>=pre&&age<pre+breath
  const word=t>=170&&t<1760?title(s):''
  if(!word&&!held)return
  c.save()
  try{
   const center=w*.5,mid=h*.47
   const size=Math.max(24,Math.min(124,h*.16,w*.77/Math.max(3,[...word].length)))
   // Keep the ornament under the cards and outside active portraits, labels and vitals.
   for(const u of [...s.points,...units]){
    const rx=Math.max(46,(u.rx||31)+14),ry=Math.max(46,(u.ry||31)+14)
    if(u.y+ry<mid-size||u.y-ry>mid+size+80)continue
    c.beginPath();c.rect(0,0,w,h);c.rect(u.x-rx,u.y-ry,rx*2,ry*2);c.clip('evenodd')
   }
   c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
   if(word){
    c.save()
    const drift=still?0:Math.min(42,w*.05)*((t-900)/800)
    const alpha=still?.18:.31*Math.min(1,(t-170)/340,(1760-t)/330)
    c.font='bold '+size+'px "Songti SC", SimSun, serif'
    c.globalAlpha=alpha;c.lineWidth=4;c.strokeStyle='#0e1115'
    c.strokeText(word,center+drift,mid,w*.8)
    c.fillStyle=high?'#e9b9a3':'#dec99f';c.fillText(word,center+drift,mid,w*.8)
    c.restore()
   }
   if(held&&!still){
    const pen=c.createRadialGradient(center,mid,h*.26,center,mid,Math.hypot(w,h)*.54)
    pen.addColorStop(0,'#0e111500');pen.addColorStop(1,'#100b0bf0')
    c.fillStyle=pen;c.globalAlpha=.64*Math.sin(Math.PI*(age-pre)/breath);c.fillRect(0,0,w,h)
   }
  }finally{c.restore()}
 }
 return {prepare,beat,clock,before,extra,title,badge,paint,enabled}
})()
