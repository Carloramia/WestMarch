// Stage directions inspired by 病村. No gameplay modifiers or plot triggers.
const villagePresets={
 '村口 · 暮霭':[52,22,10,0],
 '干花笔记':[24,76,22,0],
 '五界分株礼':[40,27,55,70],
 '血盲':[50,0,4,92],
 '祭典之后':[18,52,72,9]
}
function weatherSpec(v){
 if(!v||!Array.isArray(v.layers))return null
 return {preset:Object.hasOwn(villagePresets,v.preset)?v.preset:'村口 · 暮霭',layers:[0,1,2,3].map(i=>Math.min(100,Math.max(0,Number(v.layers[i])||0))),speed:Math.min(2,Math.max(.25,Number(v.speed)||1))}
}
function paintVillage(c,w,h,spec,now){
 let [fog,petal,fire,blood]=spec.layers.map(n=>Math.min(100,Math.max(0,Number(n)||0))),t=now*.001*spec.speed
 const engraved=typeof wjArtV1==='function'&&wjArtV1()
 if(engraved&&typeof wjArtReduced!=='undefined'&&wjArtReduced?.matches)t=2.3
 const hash=j=>{let n=Math.sin(j*74.121)*9533;return n-Math.floor(n)}
 c.save()
 if(fog){
 // Dense fog reaches the paths in the middle without covering the unit labels.
 if(fog>60){
  c.globalAlpha=(fog-60)*.0065
  for(let i=0;i<10;i++){
   const x=(hash(41+i)*(w+640)+t*(21+i))%(w+640)-320
   const y=h*(.08+hash(i+17)*.61)+Math.cos(t*.25+i)*16
   c.save();c.translate(x,y);c.scale(1.45,.24+hash(i)*.37)
   const f=c.createRadialGradient(0,0,1,0,0,320)
   f.addColorStop(0,'#c2d4c6db');f.addColorStop(1,'#a3b9b400')
   c.fillStyle=f;c.fillRect(-320,-320,640,640);c.restore()
  }
 }
 c.globalAlpha=fog*(engraved?.004:.006)
 let wash=c.createLinearGradient(0,0,0,h)
 wash.addColorStop(0,'#41555399');wash.addColorStop(.58,'#65817b11');wash.addColorStop(1,'#a6ae96c9')
 c.fillStyle=wash;c.fillRect(0,0,w,h)
 if(!engraved)for(let i=0;i<11;i++){
 let x=(hash(i+3)*(w+700)+t*(9+hash(i)*12))%(w+700)-350,y=h*(.68+.28*hash(91+i)) + Math.sin(i+t*.37)*20
 c.save();c.translate(x,y);c.scale(1,.22+hash(i)*.16)
 let f=c.createRadialGradient(0,0,1,0,0,365)
 f.addColorStop(0,'#b8c8b6c2');f.addColorStop(1,'#adbda600')
 c.fillStyle=f;c.fillRect(-365,-365,730,730);c.restore()
 }
 }
 if(blood){
 let pulse=.84+.12*Math.sin(t*2.2)+.035*Math.sin(t*5)
 c.globalAlpha=blood*(engraved?.007:.009)*pulse
 c.save();c.scale(w,h)
 let tone=c.createRadialGradient(.5,.47,.21,.5,.47,.67)
 tone.addColorStop(0,'#4b091000');tone.addColorStop(.65,'#5b0d18a6');tone.addColorStop(1,'#240408f0')
 c.fillStyle=tone;c.fillRect(0,0,1,1);c.restore()
 if(!engraved)for(let j=0;j<5;j++){
 c.save();c.translate((.5+.45*Math.cos(j*1.256-1.57))*w,(.5+.44*Math.sin(j*1.256-1.57))*h)
 c.strokeStyle='#ef9d6480';c.lineWidth=1.2
 for(let k=0;k<7;k++){
 c.rotate(2.6928);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-14,-12,12,-23,0,-42*pulse);c.bezierCurveTo(20,-10,-5,-4,0,0);c.stroke()
 }
 c.restore()
 }
 }
 if(engraved){wjArtVillage(c,w,h,t*1000,fog,petal,fire,blood);c.restore();return}
 for(let j=0;j<Math.floor(fire*.92);j++){
 let f=(t*(.04+.08*hash(j+53))+hash(j+6))%1,x=w*hash(j+22)+Math.sin(t*.91+j+f*7)*25,y=h*(1-f*.91)
 c.globalAlpha=Math.sin(f*Math.PI)*(.57+.38*Math.sin(j+3*t))
 c.beginPath();c.arc(x,y,.7+hash(j)*1.5,0,7);c.fillStyle='#ffd082';c.fill()
 c.beginPath();c.arc(x,y,4,0,7);c.fillStyle='#ffa44230';c.fill()
 }
 for(let j=0;j<Math.ceil(petal*.69);j++){
 let f=(t*(.026+.041*hash(j+16))+hash(j+2))%1
 let x=((hash(j+4)*(w+160)+90+t*16)%(w+160))-80+24*Math.sin(t*.68+j*7),y=f*(h+60)-30
 c.save();c.translate(x,y);c.rotate(j+t*.56+Math.sin(t*.6+j));c.scale(.35+hash(j+5),.28+.66*Math.abs(Math.cos(j+t*.95)))
 c.globalAlpha=.86*Math.sin(f*Math.PI)
 c.beginPath();c.moveTo(-9,0);c.quadraticCurveTo(-5,-7,7,-1);c.quadraticCurveTo(8,8,-9,0)
 c.fillStyle=['#b9945f','#f1c395','#934538','#ece0b5'][j%4];c.fill()
 c.beginPath();c.moveTo(-10,0);c.lineTo(4,0);c.strokeStyle='#5c3827';c.stroke();c.restore()
 }
 c.restore()
}
function villageDesk(area,host,value,commit,personal){
 let card=document.createElement('section');card.className='weatherDesk'
 card.innerHTML='<header>病村　/　持续舞台</header><canvas width="680" height="176"></canvas><div class="weatherChoices"></div><div class="sliders"></div><div class="weatherBtns"></div>'
 area.append(card)
 let sky=card.querySelector('canvas'),pen=sky.getContext('2d'),btns=card.querySelector('.weatherBtns')
 let data=weatherSpec(value)||{preset:'村口 · 暮霭',layers:[...villagePresets['村口 · 暮霭']],speed:1}
 function action(parent,text,cb){let b=document.createElement('button');b.textContent=text;b.onclick=cb;parent.append(b);return b}
 let ranges=['湿雾','干花','余火','血色','流速'].map((title,i)=>{
 let row=document.createElement('label'),r=document.createElement('input'),v=document.createElement('output')
 r.type='range';r.min=i===4?25:0;r.max=i===4?200:100
 r.oninput=()=>{if(i===4)data.speed=r.value/100;else data.layers[i]=+r.value;v.textContent=r.value+'%'}
 row.append(title,r,v);card.querySelector('.sliders').append(row);return r
 })
 function refresh(){
 ranges.forEach((r,i)=>{r.value=i===4?data.speed*100:data.layers[i];r.oninput()})
 for(let b of card.querySelectorAll('.weatherChoices button'))b.classList.toggle('chosen',b.textContent===data.preset)
 }
 for(let [name,layers] of Object.entries(villagePresets))action(card.querySelector('.weatherChoices'),name,()=>{data.preset=name;data.layers=[...layers];refresh()})
 refresh()
 if(host){
 action(btns,'开启 / 更新',()=>commit(weatherSpec(data)))
 action(btns,'关闭持续动效',()=>commit(null))
 }
 action(btns,'本机隐藏 / 恢复',personal)
 let last=0
 function frame(t){
 if(!card.isConnected||!card.closest('dialog')?.open)return
 if(t-last>44){pen.clearRect(0,0,680,176);paintVillage(pen,680,176,data,t);last=t}
 requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}

