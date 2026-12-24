// Felt tray. Fixed-step contact simulation; the supplied rolls remain authoritative.
const surfaces=new Map()
function mineral(n,i){
 const skin=typeof wjArtV1==='function'&&wjArtV1()&&typeof clashArtV1!=='undefined'?clashArtV1:null
 let key=i*10+n+(skin?100:0)
 if(skin&&!surfaces.has(key))surfaces.set(key,skin.tile(n,i))
 if(!surfaces.has(key)){
 let tile=document.createElement('canvas');tile.width=tile.height=200
 let ctx=tile.getContext('2d'),seed=key*61+17,rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 ctx.beginPath();ctx.roundRect(1,1,198,198,19);ctx.clip()
 let f=ctx.createLinearGradient(15,0,148,208)
 ;[i?'#ffb179':'#a4d4df',i?'#a53021':'#30536a',i?'#350e1a':'#0e152e',i?'#ab5c46':'#528596'].forEach((v,k)=>f.addColorStop([0,.2,.84,1][k],v))
 ctx.fillStyle=f;ctx.fillRect(0,0,200,200)
 for(let k=0;k<680;k++){ctx.fillStyle=rnd()>.5?'#fff4db':'#150e18';ctx.globalAlpha=rnd()**3*.77;let w=.7+rnd()**4*4;ctx.fillRect(rnd()*200,rnd()*200,w,w*.68)}
 ctx.globalAlpha=1
 for(let j=0;j<14;j++){
 let x=rnd()*260-50,y=rnd()*150
 ctx.beginPath();ctx.moveTo(x,y-80)
 for(let l=0;l<40;l++){x+=rnd()*18-7;y+=rnd()*9;ctx.lineTo(x,y-80)}
 ctx.strokeStyle=j%3?'#fff8db30':'#08072046';ctx.lineWidth=.6+rnd()*2.5;ctx.stroke()
 }
 ctx.strokeStyle='#ffdf9b';ctx.lineWidth=5;ctx.strokeRect(6,6,188,188)
 for(let k=0;k<4;k++){ctx.translate(200,0);ctx.rotate(Math.PI/2);ctx.beginPath();ctx.moveTo(11,54);ctx.lineTo(15,15);ctx.lineTo(54,11);ctx.lineTo(28,21);ctx.lineTo(21,28);ctx.closePath();ctx.fillStyle='#ffda94';ctx.fill()}
 ctx.beginPath();ctx.roundRect(1,1,198,198,14);ctx.lineWidth=4;ctx.strokeStyle='#211920';ctx.stroke()
 ctx.beginPath();ctx.roundRect(7,7,186,186,15);ctx.strokeStyle='#ffffff68';ctx.lineWidth=2.5;ctx.stroke()
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 135px Georgia';ctx.shadowColor='#0b0914';ctx.shadowBlur=5;ctx.shadowOffsetY=4;ctx.strokeStyle='#210f12';ctx.lineWidth=7;ctx.strokeText(n,100,105);ctx.fillStyle='#fff4d1';ctx.fillText(n,100,105)
 if(n===6)ctx.fillRect(80,166,40,5)
 let shine=ctx.createLinearGradient(0,0,65,185)
 ;['#fff9e36b','#ffffff03','#ffffff00','#0c070c60'].forEach((c,j)=>shine.addColorStop([0,.17,.8,1][j],c))
 ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.fillStyle=shine;ctx.fillRect(0,0,200,200)
 for(let j=0;j<36;j++){let x=rnd()*200,y=rnd()*200;ctx.fillStyle='#fff1d696';ctx.fillRect(x,y,4,1);ctx.fillRect(x+1,y-1,1,4)}
 surfaces.set(key,tile)
 }
 g.drawImage(surfaces.get(key),-50,-50,100,100)
}
let trayMaterial=false
function trayRoll(){
 return resolve({ids:[0,3],pools:[0,1].map(()=>Array.from({length:3},()=>{let n;do{n=crypto.getRandomValues(new Uint8Array(1))[0]}while(n>=252);return n%6+1})),mods:[0,0]})
}
function runTray(ctx,e,check=()=>true,elapsed=0){
 return new Promise((ok,fail)=>{
 let start=performance.now()-elapsed
 function tick(now){
 try{if(!check())return ok(false)
 let age=wjClashCinema.clock(Math.max(0,now-start),e.beat);paintTray(ctx,e,age)
 if(age<2190)requestAnimationFrame(tick);else ok(true)
 }catch(err){fail(err)}
 }
 requestAnimationFrame(tick)
 })
}

function paintTray(ctx,e,age){
 let old=g;g=ctx;trayMaterial=true
 try{
 ctx.setTransform(ctx.canvas.width/900,0,0,ctx.canvas.height/230,0,0)
 ctx.clearRect(0,0,900,230)
 if(!e){text('选择头像，再点对方棋子指定目标',450,110,23,'#c3b199');return}
 const frames=e.motion??=simulate(e),step=frames[Math.min(frames.length-1,Math.floor(age*.178))]
 const impact=age-1430,hit=impact>=0,pull=1-(1-clamp((age-1020)/175))**3
 const ruled=e.override!=null&&e.direct==null
 const skin=typeof wjArtV1==='function'&&wjArtV1()&&typeof clashArtV1!=='undefined'?clashArtV1:null
 for(let i of [0,1]){
 let center=i?684:216,color=i?'#ff8962':'#ffd276',loss=e.win===1-i
 g.save();g.translate(center,0);g.beginPath();g.rect(-216,0,432,230);g.clip()
 let wash=g.createRadialGradient(0,95,10,0,95,255)
 wash.addColorStop(0,i?'#48242a':'#233445');wash.addColorStop(1,'#0b0a10');g.fillStyle=wash;g.fillRect(-216,0,432,230)
 g.globalAlpha=.18
 for(let k=0;k<8;k++)ring(0,105,68+k*k*3,color)
 for(let j=-215;j<240;j+=11)line(j,0,j-30,46,color,.6)
 g.globalAlpha=1
 if(e.direct===i){text(hit?'单向受击':'未对拼',0,112,28,color);g.restore();continue}
 if(hit&&impact<150&&e.win>=0&&!skin?.quiet)g.translate(Math.sin(impact*.23)*(1-impact/150)*(loss?6:2),0)
 if(hit&&impact<330&&e.win>=0&&!skin?.quiet){
  const t=impact/330
  g.save()
  g.globalAlpha=(1-t)**3*.48;g.fillStyle=loss?'#ff805d':'#ffdc84';g.fillRect(-216,0,432,230)
  g.globalAlpha=1-t
  for(let j=0;j<33;j++){
   const a=j*2.4,r=(12+17*(j%10))*Math.sqrt(t)
   line(r*Math.cos(a),103+r*Math.sin(a)*.56,(r+26)*Math.cos(a),103+(r+26)*Math.sin(a)*.56,j%2?'#fff1c8':color,j%4+1)
  }
  line(-230,160+t*35,230,20+t*35,'#fff4c7',8*(1-t))
  g.restore()
 }
 for(let p of step.slice(i*3,i*3+3).sort((a,b)=>a.z-b.z)){
 let kept=e.keep[i].includes(p.k),x=(p.x-center)*(.95-.95*pull)+pull*(p.k-1)*102,y=102+(23+(p.y-95)*.85)*(1-pull)
 g.save();g.translate(x,y)
 if(e.broken?.[i]===p.k&&age>=1100&&!(skin&&hit&&loss)){
 let pen=g
 if(skin){skin.frame(g,i,false,true);pen.scale(.65,.65);skin.fragments(g,p.n,i,clamp((age-1100)/300))}
 else{pen.scale(.65,.65);shatter(0,0,p.n,i,clamp((age-1100)/300))}
 pen.fillStyle='#ff9676';pen.font='bold 38px Georgia';pen.textAlign='center';pen.fillText('×'+p.n,0,10);pen.restore();continue
 }
 if(hit&&loss){
  g.scale(.65,.65)
  if(skin){if(e.broken?.[i]!==p.k)skin.fragments(g,p.n,i,clamp(impact/325))}
  else shatter(0,0,p.n,i,clamp(impact/325))
  g.restore();continue
 }
 g.save();g.translate(5+p.z*.06,10);g.scale(1,.72);glow(0,0,54+p.z*.1,p.z>12?'#0000008c':'#000000fa');g.restore()
 g.translate(0,-p.z*.09*(1-pull))
 if(age>=1160){
 if(skin){skin.frame(g,i,kept);if(!kept)g.globalAlpha=.47}
 else if(!kept)g.globalAlpha=.38
 else{g.shadowColor=color;g.shadowBlur=13;g.strokeStyle=color;g.lineWidth=2;g.strokeRect(-32,-32,64,64);g.shadowBlur=0}
 }
 if(pull===1)mineralAtRest(p)
 else jewel({...p,axes:p.axes.map((v,j)=>v.map((n,k)=>n*(1-pull)+(j===k?pull:0)))})
 g.restore()
 }
 g.fillStyle='#100e17ea';g.fillRect(-216,0,432,39);if(age>=1120)g.fillRect(-216,160,432,70)
 line(-216,39,216,39,color,1);if(age>=1120)line(-216,161,216,161,color,1)
 g.textAlign='left';g.textBaseline='middle';g.fillStyle=color;g.font='bold 21px Georgia,SimSun,serif'
 g.fillText((i?'乙  /  ':'甲  /  ')+(e.labels?.[i]||['甲方','乙方'][i]),-200,21,hit&&ruled?208:277)
 if(hit){
 let tag=e.direct!=null?'命 中':e.win<0?'平 局':loss?'败 北':'胜 出'
 if(ruled)tag='主持人裁定 · '+tag.replace(' ','')
 if(skin&&ruled)skin.seal(g,121,20,188,37)
 else{
 g.fillStyle=loss?'#9c3027':e.win<0?'#716a65':'#ffd17a'
 g.beginPath();g.moveTo(ruled?18:98,39);g.lineTo(ruled?42:122,0);g.lineTo(216,0);g.lineTo(216,39);g.fill()
 }
 text(tag,ruled?(skin?121:124):164,20,ruled?20:22,loss||e.win<0||(skin&&ruled)?'#ffefe3':'#20141a')
 if(loss&&impact>=330){
 g.save();g.globalAlpha=clamp((impact-330)/70)
 text('拼 点 失 败',0,90,31,'#ff947b')
 text('原骰   '+e.pools[i].map((v,j)=>skin&&e.broken?.[i]===j?'×'+v:v).join('   ·   '),0,128,19,'#f6cbb5')
 g.restore()
 }
 }
 if(age<1160)text('投   掷   中',0,213,16,color)
 else{
 let [a,b]=e.keep[i].map(k=>e.pools[i][k])
 text(a+' + '+b+(age>=1290?'  '+sign(e.mods[i])+'  =':''),-72,196,26,'#f5e9d5')
 if(age>=1290){line(44,172,33,220,color,2);g.font='bold 52px Georgia';g.fillStyle=color;g.textAlign="center";g.fillText(e.tot[i],119,194)}
 }
 g.restore()
 }
 text(hit&&ruled?'判':hit&&e.direct!=null?(e.direct?'→':'←'):hit?(['>','<'][e.win]||'='):'VS',450,114,22,gold)
 }finally{g=old;trayMaterial=false}
}
function mineralAtRest(p){if(roundedMesh)jewel({...p,z:0,axes:[[1,0,0],[0,1,0],[0,0,1]]});else{g.scale(.59,.59);mineral(p.n,p.i)}}


