// B2 renderer. Callers own the clock, visible text, authorised effects and dice.
const clashArtV1=(()=>{
 const reduce=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
 const copper='#e4c68e',ink='#14171a'
 function shape(c,points,fill,stroke,width=1){
  c.beginPath();c.moveTo(...points[0])
  for(let k=1;k<points.length;k++)c.lineTo(...points[k])
  if(fill){c.closePath();c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
 }
 function diamond(c,x,y,d,color){
  shape(c,[[x-d,y],[x,y-d],[x+d,y],[x,y+d]],color)
 }
 // CL01–02. Draw only beneath the opaque cards. No additional animation clock.
 function strike(c,from,to,i,hit,mx,my,near){
  const quiet=reduce?.matches
  if(hit<250){
   const t=hit/250,length=Math.hypot(to.x-from.x,to.y-from.y)
   const end=length*(quiet?1:1-(1-Math.min(1,t*2.7))**3)
   c.save();c.translate(from.x,from.y);c.rotate(Math.atan2(to.y-from.y,to.x-from.x))
   c.globalAlpha*=(1-t)**1.4*(quiet?.48:1)
   const edge=i?'#e88a76':'#eed6a3'
   if(quiet)shape(c,[[0,0],[end,0]],null,edge,1.5)
   else{
    shape(c,[[0,3],[end*.38,-4],[end*.92,-2],[end,0],[end*.78,3]],ink,ink,3)
    shape(c,[[0,2],[end*.41,-2.5],[end,.2],[end*.79,1]],edge)
    shape(c,[[end*.24,1],[end*.68,-1.4],[end,0]],'#fff6e2')
    shape(c,[[end*.37,7],[end*.83,3],[end*.48,6]],copper)
   }
   c.restore()
  }
  const t=hit/350
  c.save();c.translate(mx,my+(near?26:0));c.globalAlpha*=1-t*t
  if(!quiet){
   c.rotate(-.3)
   const spread=1-(1-t)**3
   for(let j=0;j<21;j++){
    c.save();c.rotate(j*2.4)
    const r=18+(j*37%98)*spread
    shape(c,[[r,0],[r+10+j%11,-2-j%3],[r+5,1]],j%4?copper:'#fff0ce',ink,.7)
    c.restore()
   }
  }
  const size=quiet?42:72+38*t
  for(const s of [-1,1])shape(c,[[s*7,-2],[s*size,0],[s*7,3]],'#f3dfb4',ink,1.3)
  shape(c,[[0,-8],[8,0],[0,8],[-8,0],[0,-8]],null,copper,2)
  c.restore()
 }
 // CL03. Fold only the local pennant. No change to the unit's map position.
 function pennant(c,x,y,i,color,t,art){
  const k=(t-1430)/420,quiet=reduce?.matches
  const fold=Math.sin(Math.PI*k)*(1-k),shake=quiet?0:Math.sin(k*22)*fold
  c.save();c.translate(x,y);c.transform(1,0,(i?-1:1)*fold*(quiet?0:.14),1-fold*(quiet?.04:.15),shake*2,0)
  banner(c,0,0,i,color,quiet?1850:t,true,art)
  c.restore()
 }
 // CL04–05. A fan of clipped fragments retains the actual face, including the numeral.
 const edge=Array.from({length:12},(_,j)=>{
  const a=j*Math.PI/6+Math.PI/12,d=50/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a)))
  return [Math.cos(a)*d,Math.sin(a)*d]
 })
 function fragments(c,n,i,t){
  if(t>=1)return
  const quiet=reduce?.matches
  c.save();c.globalAlpha*=(1-t*t)**1.45
  for(let j=0;j<edge.length;j++){
   const a=edge[j],b=edge[(j+1)%edge.length],d=quiet?0:t*(.56+(j*7%11)*.16)
   c.save();c.translate(a[0]*d,a[1]*d+d*d*9)
   if(!quiet)c.rotate((j%5-2)*.31*t)
   shape(c,[[6,-7],a,b,[6,-7]],null,i?'#cd8666':'#c6b490',2.5)
   c.clip();mineral(n,i)
   if(j%3===0){c.fillStyle='#130d1666';c.fillRect(-50,-50,100,100)}
   c.restore()
  }
  c.restore()
 }
 // CL06. All three states use only the exterior of the face.
 function frame(c,i,kept,broken=false){
  const accent=broken?'#ff806a':i?'#f0aa7e':'#eed59c'
  c.save()
  if(!kept&&!broken){
   c.setLineDash([7,5]);c.strokeStyle='#c7bfb5';c.lineWidth=1.35;c.strokeRect(-32,-32,64,64)
  }else{
   for(let j=0;j<4;j++){
    c.rotate(Math.PI/2)
    if(broken)shape(c,[[19,19],[32,32]],null,accent,4)
    else shape(c,[[16,32],[32,32],[32,16],[28,27]],accent,accent,1)
   }
   if(!broken)diamond(c,0,33,4,accent)
  }
  c.restore()
 }
 // CL07–08. No embedded labels; the caller supplies the existing localised text.
 function plate(c,border,i){
  const edge=i?'#995d4b':'#788ba1'
  const f=c.createLinearGradient(0,-56,0,55)
  f.addColorStop(0,i?'#39211e':'#252f3a');f.addColorStop(1,'#111318')
  shape(c,border,f,edge,2)
  c.shadowBlur=0
  for(const y of [-51,50]){
   shape(c,[[-100,y],[100,y]],null,edge)
   for(const x of [-106,106])diamond(c,x,y,2.5,copper)
  }
 }
 function result(c,ruled){
  shape(c,[[-225,0],[-207,-29],[207,-29],[225,0],[207,29],[-207,29]],'#15181d',ruled?'#c98f5b':'#9b8765',1.6)
  for(const s of [-1,1]){
   diamond(c,s*211,0,3,copper)
   shape(c,[[s*44,-24],[s*201,-24]],null,'#866f53')
   shape(c,[[s*44,24],[s*201,24]],null,'#866f53')
  }
 }
 function seal(c,x,y,w,h){
  c.save();c.translate(x,y)
  const r=w/2-1,d=h/2-1
  shape(c,[[-r+4,-d],[r-4,-d],[r,-d+4],[r,d-4],[r-4,d],[-r+4,d],[-r,d-4],[-r,-d+4]],'#561d1c','#dfc388',1.2)
  for(const s of [-1,1])diamond(c,s*(r-5),0,2.2,copper)
  c.restore()
 }
 // CL09. One cached tile per die value and faction. Never sample gameplay randomness.
 function tile(n,i){
  const node=document.createElement('canvas');node.width=node.height=200
  const c=node.getContext('2d'),f=c.createLinearGradient(0,0,68,200)
  const stops=i?['#552d25','#3e1f1a','#261310']:['#39404a','#282d35','#1a1e24']
  stops.forEach((col,k)=>f.addColorStop(k/2,col))
  c.fillStyle=f;c.fillRect(0,0,200,200)
  let seed=71*n+394*i+51
  const next=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let j=0;j<1050;j++){
   c.fillStyle=j%2?'#ffdfad26':'#10121e40'
   c.fillRect(next()*200,next()*200,1+3*next(),1+next())
  }
  c.strokeStyle=i?'#b17254':'#919aa3';c.lineWidth=4;c.beginPath();c.roundRect(5,5,190,190,13);c.stroke()
  c.save();c.translate(100,100)
  for(let j=0;j<4;j++){
   shape(c,[[-87,-48],[-87,-87],[-48,-87],[-76,-77]],copper)
   diamond(c,0,-86,4,copper);c.rotate(Math.PI/2)
  }
  c.globalAlpha=.32
  const marks=[[],[[0,76],[-12,-46],[0,-76],[12,-46],[0,76]],[[-61,-49],[0,8],[61,-49],[0,8],[0,73]],[[-67,52],[0,-70],[67,52],[-67,52]],[[0,-75],[71,0],[0,75],[-71,0],[0,-75]]]
  if(n===6){
   c.beginPath();c.arc(0,0,70,.45,5.83);c.bezierCurveTo(-36,-80,-36,80,63,30)
   c.strokeStyle=copper;c.stroke()
  }else{
   const star=Array.from({length:6},(_,k)=>[71*Math.sin(k*2.51327),-71*Math.cos(k*2.51327)])
   shape(c,marks[n]||star,null,copper,5)
  }
  c.restore()
  c.textAlign='center';c.textBaseline='middle';c.font='bold 139px Georgia,serif'
  c.strokeStyle='#130e10';c.lineWidth=8;c.strokeText(n,100,105)
  c.fillStyle='#ffe7b5';c.fillText(n,100,105)
  if(n===6)c.fillRect(77,164,46,5)
  return node
 }
 return {get quiet(){return !!reduce?.matches},strike,pennant,fragments,frame,plate,result,seal,tile}
})()
