// Passenger insignia and chapter ambience. Presentation only.
function banner(c,x,y,i,color,age,loss,art){
 let hit=age-1430,impact=loss&&hit>=0&&hit<390?Math.sin(hit/390*Math.PI)*(1-hit/440):0
 const metal=typeof wjArtV1==='function'&&wjArtV1()
 const still=metal&&typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
 if(still)impact=0
 c.save();c.translate(x,y);c.rotate((i?1:-1)*impact*.23)
 let open=still?1:1-(1-clamp(age/280))**3
 c.scale(.9+.1*open,.9+.1*open)
 const shape=(pts,fill,stroke,width=1)=>{
 c.beginPath();for(let p of pts)c.lineTo(...p);c.closePath();c.fillStyle=fill;c.fill()
 c.strokeStyle=stroke;c.lineWidth=width;c.stroke()
 }
 c.shadowColor='#080307';c.shadowBlur=5
 if(metal){
  // Leave the 32 px portrait aperture free, even on a folding pennant.
  const rim=i?'#c45a4a':'#b7c4d4',brass=i?'#d4a076':'#dec387'
  const defeated=loss&&hit>=0,cloth=defeated?'#34272a':i?'#3d1716':'#1e242d'
  const fold=(1-open)*18+impact*12
  shape([[-18,28],[18,28],[14,52-.4*fold],[0,68-fold],[-14,52-fold]],cloth,rim,1.5)
  c.shadowBlur=0
  c.beginPath();c.arc(0,0,34.5,0,Math.PI*2)
  c.strokeStyle='#101317';c.lineWidth=5;c.stroke()
  c.strokeStyle=rim;c.lineWidth=2;c.stroke()
  for(const a of [0,Math.PI]){
   c.beginPath();c.arc(0,0,44,a-.45,a+.45);c.strokeStyle=brass;c.lineWidth=1.25;c.stroke()
  }
  shape([[0,-44],[4,-39],[0,-34],[-4,-39]],cloth,brass)
  if(open>.72){
   c.fillStyle=brass;c.font='bold 13px Georgia,SimSun';c.textAlign='center';c.textBaseline='middle'
   c.fillText(({雷霆:'ϟ',余音:'◎',墨迹:'◆',烛火:'✦',蝶翼:'⋈'})[art?.motif]||(i?'Ⅱ':'Ⅰ'),0,46)
   c.fillRect(-.5,54,1,Math.max(0,8-fold))
  }
  c.restore();return
 }
 let cloth=i?'#6a211b':'#263442'
 if(loss&&hit>=0)cloth='#34272a'
 let tip=33+open*38
 shape([[-24,21],[24,21],[20,tip-14],[0,tip],[-20,tip-14]],cloth,color,1.5)
 shape([[-15,32],[15,32],[13,tip-16],[0,tip-7],[-13,tip-16]],cloth,color,.7)
 for(let d of [-1,1]){
 c.save();c.scale(d,1)
 shape([[28,-18],[51,-31],[44,-13],[34,-4]],cloth,color)
 shape([[32,-5],[49,-13],[41,1],[33,9]],cloth,color)
 shape([[34,8],[45,4],[37,18],[32,19]],cloth,color)
 c.restore()
 }
 c.shadowBlur=0
 for(let r of [32,36]){
 c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.lineWidth=r===32?3:1;c.strokeStyle=r===32?'#151418':color;c.stroke()
 }
 c.strokeStyle=color;c.lineWidth=2
 for(let j=0;j<20;j++){
 let a=j*Math.PI/10
 c.beginPath();c.moveTo(34*Math.cos(a),34*Math.sin(a));c.lineTo(37*Math.cos(a),37*Math.sin(a));c.stroke()
 }
 shape([[-8,-35],[0,-46],[8,-35],[0,-29]],cloth,color)
 if(open>.72){
 c.fillStyle=color;c.font='bold 14px Georgia,SimSun';c.textAlign='center';c.textBaseline='middle'
 c.fillText(({雷霆:'ϟ',余音:'◎',墨迹:'◆',烛火:'✦',蝶翼:'⋈'})[art?.motif]|| (i?'Ⅱ':'Ⅰ'),0,47)
 }
 c.restore()
}
function atmosphere(c,w,h,t,theme){
 c.save()
 let tint=theme==='月夜'?'#122c4c':theme==='干花'?'#433022':theme==='婚礼'?'#73350e':theme==='聚巢'?'#08060c':theme==='余烬'?'#42140e':'#080815'
 let fade=Math.min(1,t/210,Math.max(0,(2220-t)/260))
 c.globalAlpha=fade
 let vignette=c.createRadialGradient(w*.5,h*.46,h*.19,w*.5,h*.5,Math.hypot(w,h)*.55)
 vignette.addColorStop(0,tint+'00');vignette.addColorStop(1,tint+'b0')
 c.fillStyle=vignette;c.fillRect(0,0,w,h)
 if(typeof wjArtTheme==='function'&&wjArtTheme(c,w,h,t,theme)){c.restore();return}
 if(theme&&theme!=='常夜'){
 for(let j=1;j<=52;j++){
 let k=theme==='聚巢',ash=theme==='余烬',v=j%7+2
 let x=(j*237.17+t*.018*v+13*Math.sin(j+t/650))%(w+44)-22,y=((j*113+(ash?-1:1)*v*.021*t+5000)%(h+36))-18
 c.save();c.translate(x,y);c.rotate(j+t*.0017)
 c.globalAlpha=fade*(k?.83:.22+.47*(j%5)/5)
 c.fillStyle=k?'#050407':ash?'#ff9642':j%2?'#ffedcf':'#fffaf3'
 c.beginPath();c.ellipse(0,0,v*.72,v*(ash?.12:.35),0,0,7);c.fill()
 if(k){c.beginPath();c.arc(v*.84,0,v*.25,0,7);c.fill()}
 c.restore()
 }
 }
 c.restore()
}
function traceArt(c,p,q,art,t,color){
 let type=art?.motif
 if(!type||type==='素描'||t<250||t>=1780)return
 if(typeof wjArtAt==='function'&&wjArtAt(c,'TR',type,p,q,t-250))return
 let dx=q.x-p.x,dy=q.y-p.y,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len
 let phase=Math.floor(t/55),power=t>1430?1-(t-1430)/350:clamp((t-250)/330)
 c.save();c.translate(p.x,p.y);c.globalAlpha=power*.85
 if(type==='余音'){
 for(let k=0;k<3;k++){
 let f=(t/920+k/3)%1
 c.globalAlpha=power*(1-f)*.72;c.strokeStyle='#a6efff';c.lineWidth=2
 c.beginPath();c.arc(0,0,36+f*62,0,7);c.stroke()
 }
 }else if(type==='雷霆'){
 c.shadowColor='#74cdff';c.shadowBlur=9;c.strokeStyle='#d9f7ff';c.lineWidth=1.8
 c.beginPath();for(let j=0;j<=18;j++){
 let f=j/18,k=Math.sin(f*3.14)*Math.sin(phase*15+j*27)*11
 let d=34+(len-68)*f*(t>1430?1:.46)
 c.lineTo(ux*d-uy*k,uy*d+ux*k)
 }c.stroke()
 }else for(let j=0;j<24;j++){
 let f=(j*.23+t/960)%1,a=j*2.4,r=37+35*f
 c.save();c.translate(Math.cos(a)*r,Math.sin(a)*r-(type==='烛火'?f*35:0));c.rotate(a+f*3)
 c.fillStyle=type==='墨迹'?'#080910':type==='蝶翼'?'#ffefcf':'#ffad48'
 c.globalAlpha=power*(1-f);c.beginPath();c.ellipse(0,0,6,2.4,0,0,7);c.fill()
 if(type==='蝶翼'){c.beginPath();c.ellipse(4,3,6,2,.85,0,7);c.fill()}
 c.restore()
 }
 c.restore()
}
