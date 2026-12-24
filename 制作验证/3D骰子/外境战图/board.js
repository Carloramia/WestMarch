'use strict'
const $=id=>document.getElementById(id),c=document.querySelector('canvas'),PI=Math.PI,C=['#ffbf49','#ff6445'],gold='#f4d49a',names=['乘客','对手']
let g=c.getContext('2d')
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>x*x*(3-2*x),sign=x=>x<0?'− '+(-x):'+ '+x
let events=[],t=0,raf,last,phase,playing=false
function text(s,x,y,size,color,font='Georgia,SimSun,serif'){g.fillStyle=color;g.font=size+'px '+font;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y)}
function line(x,y,X,Y,col,w=1){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=col;g.lineWidth=w;g.stroke()}
function ring(x,y,r,col){g.beginPath();g.arc(x,y,r,0,PI*2);g.strokeStyle=col;g.lineWidth=1;g.stroke()}
function glow(x,y,r,col){let f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,col);f.addColorStop(1,col.slice(0,7)+'00');g.fillStyle=f;g.fillRect(x-r,y-r,2*r,2*r)}
function face(n,i){
 if(typeof trayMaterial!=='undefined'&&trayMaterial)return mineral(n,i)
 let f=g.createLinearGradient(-50,-50,45,60);f.addColorStop(0,C[i]);f.addColorStop(.08,i?'#a44939':'#a45d10');f.addColorStop(.55,i?'#52222a':'#50270e');f.addColorStop(1,'#150c08')
 g.fillStyle=f;g.beginPath();g.roundRect(-50,-50,100,100,3);g.fill();g.lineWidth=2;g.strokeStyle=C[i];g.stroke()
 g.strokeStyle=gold;g.lineWidth=.9;g.strokeRect(-43,-43,86,86)
 for(let j=0;j<4;j++){g.rotate(PI/2);line(-43,-25,-25,-43,gold);g.fillStyle=gold;g.fillRect(-39,-39,4,4)}
 text(n,0,3,68,'#fff3d6')
}
function die(x,y,w,n,i,r,pitch=7*r,yaw=10*r){
 g.save();g.translate(x,y);g.scale(w/100,w/100)
 let A=pitch,B=yaw,sa=Math.sin(A),ca=Math.cos(A),sb=Math.sin(B),cb=Math.cos(B)
 let u=[cb,sa*sb,-ca*sb],v=[0,ca,sa],z=[sb,-sa*cb,ca*cb],neg=p=>p.map(a=>-a)
 let sides=[1,2,3].filter(a=>a!=Math.min(n,7-n));for(let [p,q,h,m] of [[u,v,z,n],[neg(u),v,neg(z),7-n],[neg(z),v,u,sides[0]],[z,v,neg(u),7-sides[0]],[u,neg(z),v,sides[1]],[u,z,neg(v),7-sides[1]]]){
 if(h[2]<.001)continue
 g.save();g.transform(p[0],p[1],q[0],q[1],50*h[0],50*h[1]);face(m,i);g.fillStyle='rgba(0,0,0,'+(.55*(1-h[2]))+')';g.fillRect(-50,-50,100,100);g.restore()}
 g.restore()
}
function shatter(x,y,n,i,s){
 if(s>=1)return
 for(let k=0;k<20;k++){
 let angle=k*PI/10,d=i?-1:1,step=1-(1-s)**3
 function edge(a){let X=Math.cos(a),Y=Math.sin(a),r=51/Math.max(Math.abs(X),Math.abs(Y));return [X*r,Y*r]}
 g.save();g.globalAlpha=1-s*s;g.translate(x+step*(Math.cos(angle)*(23+k*1.8)-d*18),y+step*Math.sin(angle)*(20+k*1.8)+47*s*s)
 g.rotate(s*(k%7-3)*2);g.scale(.72-s*.43,.72-s*.43);g.beginPath();g.moveTo(12*d,5);g.lineTo(...edge(angle));g.lineTo(...edge(angle+PI/10));g.closePath();g.strokeStyle='#fff4ca';g.lineWidth=2;g.stroke();g.clip();face(n,i);g.restore()}
}



function shape(path,fill,stroke,w=1){
 let p=new Path2D(path);if(fill){g.fillStyle=fill;g.fill(p)}if(stroke){g.lineWidth=w;g.strokeStyle=stroke;g.stroke(p)}
}

function resolve({ids,pools,mods}){
 if(![ids,pools,mods].every(a=>Array.isArray(a)&&a.length===2)||!ids.every(i=>Number.isInteger(i)&&i>=0&&i<6)||!mods.every(v=>Number.isInteger(v)&&Math.abs(v)<100)||!pools.every(p=>Array.isArray(p)&&p.length===3&&p.every(v=>Number.isInteger(v)&&v>=1&&v<=6)))throw Error('无效的拼点数据')
 let keep=pools.map(p=>[0,1,2].sort((a,b)=>p[b]-p[a]||a-b).slice(0,2))
 let tot=keep.map(([a,b],i)=>pools[i][a]+pools[i][b]+mods[i]),win=tot[0]===tot[1]?-1:Number(tot[0]<tot[1])
 return {ids,pools,mods,keep,tot,win}
}

const W=1296,B=540,D=2200,H=1480,pace=['高速','中速','低速'],demo=[[254,614],[441,562],[635,521],[324,553],[625,543],[316,462],[641,352],[531,361],[526,632]]
let people=['落选者','梦之侦探','送葬人','执旗者','守门人','司祭'].map((name,id)=>({name,mod:[2,0,1,1,0,1][id],x:[315,163,373,981,1133,923][id],y:[139,275,407][id%3],src:''}))
let routes=demo.map((_,j)=>[(j+Math.floor(j/3))%3,3+(j*2+1)%3])
let paper='station.png',ink=[],pen=false,cam={x:0,y:0,z:1},drag,cache=new Map(),muted=true,audio,notice='',room=null
const pos=id=>[cam.x+people[id].x*cam.z,cam.y+people[id].y*cam.z]
const current=()=>Math.min(events.length-1,Math.floor(t/D))
function img(src){
 if(!cache.has(src)){
 let a=new Image;cache.set(src,a);a.onload=()=>{phase=null;draw()};a.src=src
 }
 let a=cache.get(src);return a.complete&&a.naturalWidth?a:null
}
function portrait(ctx,id,x,y,w){
 let im=people[id].src&&img(people[id].src)
 if(im){let s=Math.min(im.width,im.height);ctx.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,x,y,w,w)}
 else{let atlas=img('portraits.png');if(atlas)ctx.drawImage(atlas,id%3*512+2,Math.floor(id/3)*512+2,508,508,x,y,w,w)}
}
function flag(id,active,done,loser){
 let i=+(id>=3),col=C[i],p=people[id],[x,y]=pos(id)
 g.save();g.translate(x,y);g.globalAlpha=active?1:done?.66:.92
 g.save();g.translate(0,69);g.scale(1,.27);glow(0,0,75,'#000000ef')
 for(let r of [38,45])ring(0,0,r,col);g.restore()
 line(0,34,0,69,gold,3)
 let frame='M-49 -56H49V34L0 61L-49 34Z'
 if(active){g.shadowColor=col;g.shadowBlur=24}
 shape(frame,'#140e0c',col,active?3:1.5);g.shadowBlur=0
 shape('M-44 -52H44V31L0 55L-44 31Z',i?'#7a2418':'#8a4d13',gold)
 g.save();g.beginPath();g.rect(-41,-49,82,78);g.clip();portrait(g,id,-41,-49,82);g.restore()
 line(-56,-57,56,-57,'#120b08',7);line(-56,-57,56,-57,col,3)
 for(let a of [-56,56]){g.save();g.translate(a,-57);shape('M-6 0L0 -6L6 0L0 6Z',gold,'#412917');g.restore()}
 shape('M-61 22H61L55 34L61 47H-61L-55 34Z','#160f0c',col)
 text(p.name,0,35,p.name.length>5?13:17,'#fff1d0','Microsoft YaHei')
 g.translate(i?45:-45,-36)
 shape('M-16 -16H16V12L0 20L-16 12Z','#14100d',col,2)
 text(sign(p.mod).replace(' ',''),0,0,16,col)
 g.restore()
 if(loser){g.save();g.translate(x,y-10);g.rotate(-.17);shape('M-53 -15H53V15H-53Z','#320e0cee','#ff7251',2);text('行动打断',0,0,19,'#ffac7e');g.restore()}
}
function arc(ev,active,age){
 let [x,y]=pos(ev.ids[0]),[a,b]=pos(ev.ids[1]),cx=(x+a)/2,cy=Math.max(-30,Math.min(y,b)-Math.min(180,Math.abs(a-x)*.23))
 let at=u=>[(1-u)**2*x+2*u*(1-u)*cx+u*u*a,(1-u)**2*y+2*u*(1-u)*cy+u*u*b]
 let [mx,my]=at(.5)
 g.save();g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(cx,cy,a,b)
 if(active){
 let f=g.createLinearGradient(x,y,a,b);f.addColorStop(0,C[0]);f.addColorStop(.5,'#ffe9b4');f.addColorStop(1,C[1])
 g.strokeStyle='#140a07';g.lineWidth=7;g.stroke();g.strokeStyle=f;g.lineWidth=3;g.stroke()
 for(let i of [0,1]){let u=.15+(.32*(age%700)/700),v=i?1-u:u,[X,Y]=at(v),[U,V]=at(v+(i?-.01:.01))
 g.save();g.translate(X,Y);g.rotate(Math.atan2(V-Y,U-X));shape('M-11 -7L10 0L-11 7L-6 0Z',C[i],'#2b1508');g.restore()}
 g.translate(mx,my)
 let hit=age>=H
 if(hit&&age<H+220){let k=(age-H)/220;g.save();g.globalAlpha=1-k;glow(0,0,112,'#fffac9');for(let j=0;j<20;j++){g.rotate(2.4);line(27,0,40+70*k+j*2,0,gold,2)}g.restore()}
 shape('M-33 0L0 -32L33 0L0 32Z','#160f0d',gold,2);ring(0,0,23,'#ac7e44')
 text(hit?(['>','<'][ev.win]||'='):'VS',0,1,22,gold)
 }else{g.strokeStyle='#ffe2a488';g.lineWidth=1.6;g.setLineDash([4,8]);g.stroke()}
 g.restore()
}
function layout(e){
 let occupied=people.map((_,id)=>[...pos(id),65,68])
 return e.ids.map((id,i)=>{
 let [x,y]=pos(id),d=i?-1:1
 let options=[[150*d,5],[-150*d,5],[0,-120],[0,122],[150*d,-98],[-150*d,-98],[150*d,104],[-150*d,104]]
 let best,cost=Infinity
 for(let [dx,dy] of options){
 let X=Math.max(89,Math.min(W-89,x+dx)),Y=Math.max(46,Math.min(B-70,y+dy))
 let n=occupied.reduce((s,[u,v,w,h])=>s+Math.max(0,w+87-Math.abs(X-u))*Math.max(0,h+46-Math.abs(Y-v)),0)
 if(n<cost){best=[X,Y];cost=n}
 }
 occupied.push([...best,87,45]);return best
 })
}
function dice(e,i,age,[x,y]){
 let id=e.ids[i],p=e.pools[i],lost=e.win===1-i&&age>=H
 let [u,v]=pos(id)
 if(Math.abs(y-v)>60||Math.abs(x-u)>170)line(u,v,x,y,C[i],1.6)
 g.save();g.translate(x,y)
 shape('M-85 -41H73L85 -29V31L73 43H-85Z','#110d0bf2',C[i])
 for(let k=0;k<3;k++){
 let X=(k-1)*52
 if(lost){g.save();g.translate(X,-12);g.scale(.62,.62);shatter(0,0,p[k],i,clamp((age-H-42)/365));g.restore();continue}
 g.save()
 if(age>=600){
 if(e.keep[i].includes(k)){g.strokeStyle=C[i];g.lineWidth=1.8;g.strokeRect(X-23,-35,46,46)}
 else g.globalAlpha=.34}
 die(X,-12,39,p[k],i,(1-clamp(age/(430+k*70)))**2);g.restore()
 }
 if(lost&&age>H+310)text('碎  裂',0,-12,19,'#f07c61')
 text(equation(e,i,age),0,28,18,gold);g.restore()
}
function equation(e,i,age){
 let [k,l]=e.keep[i],p=e.pools[i]
 return age<600?'投掷中':p[k]+' + '+p[l]+(age<960?'':' '+sign(e.mods[i])+' = '+e.tot[i])
}
function draw(){
 if(!events.length||!c.isConnected)return
 let j=current(),e=events[j],age=t-j*D,hit=age>=H,end=t>=events.length*D,round=Math.floor(j/3)
 g.setTransform(2,0,0,2,0,0);g.fillStyle='#100e0b';g.fillRect(0,0,W,B)
 g.save();g.translate(cam.x,cam.y);g.scale(cam.z,cam.z)
 let backdrop=img(paper)
 if(backdrop){let s=Math.min(W/backdrop.width,B/backdrop.height),w=backdrop.width*s,h=backdrop.height*s;g.drawImage(backdrop,(W-w)/2,(B-h)/2,w,h)}
 g.fillStyle='#0c080626';g.fillRect(0,0,W,B)
 for(let stroke of ink){g.beginPath();for(let [x,y] of stroke)g.lineTo(x,y);g.strokeStyle='#ffdc80';g.lineWidth=3/cam.z;g.stroke()}
 g.restore()
 for(let h=j+1;h<round*3+3;h++)arc(events[h],false,0)
 arc(e,true,age)
 for(let id of [0,1,2,3,4,5].filter(id=>!e.ids.includes(id)).concat(e.ids)){
 let f=events.slice(round*3,j+Number(hit)).find(ev=>ev.ids.includes(id))
 flag(id,e.ids.includes(id),!!f,f&&f.ids[1-f.win]===id)
 }
 let slots=layout(e)
 slots.forEach((xy,i)=>dice(e,i,age,xy))
 let key=[j,age>=600,age>=960,hit,end,playing].join()
 if(key===phase)return
 phase=key
 let past=events.slice(0,j+Number(hit))
 $('a').textContent=past.filter(v=>v.win===0).length;$('b').textContent=past.filter(v=>v.win===1).length
 $('round').textContent=end?'轮战结束':'第 '+(round+1)+' 轮'
 $('stage').textContent=pace[j%3]+'　/　0'+(j+1)+'　'+(hit?'结算':age>=960?'加值':age>=600?'取高':'投掷')
 $('log').textContent=!hit?'双方拼点':e.win<0?'平局 · 双方保留':people[e.ids[e.win]].name+' 胜出'
 ;['left','right'].forEach((s,i)=>$(s).textContent=people[e.ids[i]].name+'　'+equation(e,i,age))
 $('go').textContent=end?'再看一次':playing?'暂停':t&&t!==1070?'继续':'开始轮战'
 $('prev').disabled=!j;$('next').disabled=end
 Array.from($('track').children).forEach((btn,h)=>{
 let ev=events[h];btn.className=h===j?'now':''
 let label=btn.lastChild
 label.textContent=h<past.length?ev.tot.join(' : '):'0'+(h+1)+' '+pace[h%3]
 label.style.color=h<past.length?(C[ev.win]||gold):gold
 ev.ids.forEach((id,k)=>portrait(btn.children[k].getContext('2d'),id,0,0,72))
 })
}

function sound(hit){
 if(muted||!audio)return
 let osc=audio.createOscillator(),vol=audio.createGain(),s=audio.currentTime
 osc.type=hit?'triangle':'sine';osc.frequency.setValueAtTime(hit?285:920,s);osc.frequency.exponentialRampToValueAtTime(hit?38:500,s+.13)
 vol.gain.setValueAtTime(hit?.23:.05,s);vol.gain.exponentialRampToValueAtTime(.001,s+.24)
 osc.connect(vol).connect(audio.destination);osc.start();osc.stop(s+.25)
}
function tick(now){
 let before=t
 t=Math.min(events.length*D,t+Math.min(120,Math.max(0,now-last))*Number($('speed').value));last=now
 if(before%D<H&&t%D>=H)sound(true)
 if(before%D<600&&t%D>=600)sound(false)
 if(t>=events.length*D)playing=false
 draw();if(playing)raf=requestAnimationFrame(tick)
}
function seek(time,run){
 cancelAnimationFrame(raf);t=Math.max(0,Math.min(time,events.length*D));playing=run&&t<events.length*D;last=performance.now();phase=null;draw()
 if(playing)raf=requestAnimationFrame(tick)
}
function loadEvents(list,time=0,run=false){
 if(!Array.isArray(list)||list.length!==9)throw Error('需要三轮共九场数据')
 let next=structuredClone(list).map(resolve)
 for(let j=0;j<9;j+=3){
 let set=new Set(next.slice(j,j+3).flatMap(f=>f.ids))
 if(set.size!==6||next.slice(j,j+3).some(f=>f.ids[0]>=3||f.ids[1]<3))throw Error('每轮每人须出场一次，左乘客、右守卫')
 }
 events=next;routes=events.map(e=>e.ids);$('track').replaceChildren()
 events.forEach((e,j)=>{
 let el=document.createElement('button');el.title=e.ids.map(i=>people[i].name).join(' / ')
 for(let i of e.ids){let d=document.createElement('canvas');d.width=d.height=72;el.append(d)}
 el.append(document.createElement('b'));el.onclick=()=>seek(j*D,true);$('track').append(el)
 })
 seek(time,run)
}
window.playBattle=list=>loadEvents(list,0,true)
function plan(random=false){
 return routes.map((ids,j)=>({ids,mods:ids.map(id=>people[id].mod),pools:demo[j].map(n=>String(n).split('').map(v=>random?1+Math.floor(Math.random()*6):+v))}))
}
$('go').onclick=()=>seek(t>=9*D||(!playing&&t===1070)?0:t,!playing)
$('prev').onclick=()=>seek((current()-1)*D,playing)
$('next').onclick=()=>seek((current()+1)*D,playing)
$('replay').onclick=()=>seek(0,true)
$('fresh').onclick=()=>loadEvents(plan(true),0,true)
$('sound').onclick=()=>{audio??=new AudioContext();audio.resume();muted=!muted;$('sound').textContent=muted?'音效关':'音效开';sound(false)}
if(!c.closest('[inert]'))onkeydown=e=>{if(e.code==='Space'&&c.isConnected&&e.target===document.body&&!$('panel').open){e.preventDefault();$('go').click()}}
function zoom(f,x=W/2,y=B/2){
 let z=Math.max(.55,Math.min(3,cam.z*f))
 cam={x:x-(x-cam.x)*z/cam.z,y:y-(y-cam.y)*z/cam.z,z};draw()
}
function home(){cam={x:0,y:0,z:1};draw()}
$('home').onclick=home;$('less').onclick=()=>zoom(.8);$('more').onclick=()=>zoom(1.25)
$('pen').onclick=()=>{pen=!pen;$('pen').classList.toggle('active',pen);c.style.cursor=pen?'crosshair':'grab'}
$('undo').onclick=()=>{ink.pop();draw()}
function point(e){let r=c.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*B/r.height]}
c.onwheel=e=>{e.preventDefault();zoom(e.deltaY>0?.9:1/.9,...point(e))}
c.onpointerdown=e=>{
 if(drag)return
 let [x,y]=point(e),id=people.findIndex((p,i)=>Math.abs(pos(i)[0]-x)<58&&Math.abs(pos(i)[1]-y)<63)
 drag={pointer:e.pointerId,x,y,id,origin:{...(people[id]||cam)},moved:false,pen}
 if(pen)ink.push([[(x-cam.x)/cam.z,(y-cam.y)/cam.z]])
 c.setPointerCapture(e.pointerId)
}
c.onpointermove=e=>{
 if(!drag||e.pointerId!==drag.pointer)return
 let [x,y]=point(e),{id,origin:o}=drag,dx=x-drag.x,dy=y-drag.y
 if(Math.hypot(dx,dy)>3)drag.moved=true
 if(!drag.moved)return
 if(drag.pen)ink.at(-1)?.push([(x-cam.x)/cam.z,(y-cam.y)/cam.z])
 else if(id<0){cam.x=o.x+dx;cam.y=o.y+dy}
 else{people[id].x=Math.max(64,Math.min(W-64,o.x+dx/cam.z));people[id].y=Math.max(67,Math.min(B-72,o.y+dy/cam.z))}
 draw()
}
c.onpointerup=e=>{if(!drag||e.pointerId!==drag.pointer)return;let {id,moved,pen}=drag;drag=null;if(id>=0&&!moved&&!pen)editPerson(id)}
c.onpointercancel=()=>drag=null
function panel(title,html){
 seek(t,false);$('title').textContent=title;$('content').innerHTML=html
 if(!$('panel').open)$('panel').showModal()
}
function message(s){$('status').textContent=s}
function closePanel(){$('panel').close()}
async function fileImage(file){
 if(!file||!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>12*1024*1024)throw Error('请使用 12 MB 以内的 PNG、JPEG 或 WebP')
 let s=await new Promise((ok,bad)=>{let r=new FileReader;r.onload=()=>ok(r.result);r.onerror=bad;r.readAsDataURL(file)})
 let a=new Image();a.src=s;await a.decode();return s
}
function editPerson(id){
 let p=people[id]
 panel('角色旗 · '+names[+(id>=3)],'<label>姓名　<input id="who" maxlength="8"></label><label>拼点加值　<input type="number" min="-99" max="99" id="mod"></label><label>头像　<input id="portrait" type="file" accept="image/jpeg,image/png,image/webp"></label><label><input id="clear" type="checkbox"> 恢复默认头像</label><p>改变加值会用原骰重算整场，保留对阵。</p><button class="primary" id="save">应用</button>')
 $('who').value=p.name;$('mod').value=p.mod
 $('save').onclick=async()=>{try{
 let src=$('portrait').files[0]?await fileImage($('portrait').files[0]):$('clear').checked?'':p.src
 let mod=Number($('mod').value)
 if(!Number.isInteger(mod)||Math.abs(mod)>99)throw Error('加值须为 −99 至 99 的整数')
 let changed=mod!==p.mod;Object.assign(p,{name:$('who').value.trim()||p.name,mod,src})
 let list=structuredClone(events)
 if(changed)for(let e of list)e.ids.forEach((v,k)=>{if(id===v)e.mods[k]=mod})
 loadEvents(list,changed?0:t);closePanel()
 }catch(e){alert(e.message)}}
}
$('edit').onclick=()=>{
 panel('编排交锋','<p>按高速、中速、低速结算。换人时自动交换本轮席位。每行可手填两组骰面。</p><div id="rows"></div><button id="apply" class="primary">保存编排</button>')
 let draft=structuredClone(events)
 function rows(){
 $('rows').replaceChildren()
 draft.forEach((e,j)=>{
 let d=document.createElement('div');d.className='entry';d.append((1+Math.floor(j/3))+' · '+pace[j%3])
 e.ids.forEach((id,k)=>{
 let s=document.createElement('select')
 for(let m=k*3;m<k*3+3;m++)s.add(new Option(people[m].name,m,false,m===id))
 s.onchange=()=>{let other=draft.find((f,h)=>Math.floor(j/3)===Math.floor(h/3)&&f.ids[k]===+s.value)
 other.ids[k]=id;e.ids[k]=+s.value;other.mods[k]=people[id].mod;e.mods[k]=people[e.ids[k]].mod;rows()}
 d.append(s)
 let input=document.createElement('input');input.style.width='60px';input.maxLength=3;input.title='三颗骰，例 254';input.value=e.pools[k].join('');input.oninput=()=>e.pools[k]=[...input.value].map(Number);d.append(input)
 })
 $('rows').append(d)
 })
 }
 rows();$('apply').onclick=()=>{try{loadEvents(draft);closePanel()}catch{alert('每组请填三个 1–6 的数字，例如 254')}}
}
$('history').onclick=()=>{
 panel('交锋记录','<p>每侧取最高两骰，加修正。仅显示已结算场次。</p>')
 events.filter((e,j)=>t>=j*D+H).forEach((e,j)=>{
 let p=document.createElement('p')
 p.textContent=(j+1)+'　'+e.ids.map((id,i)=>people[id].name+' ['+e.pools[i].join(' ')+'] '+sign(e.mods[i])+' → '+e.tot[i]).join('　/　')+'　'+(e.win<0?'平局':people[e.ids[e.win]].name+'胜')
 $('content').append(p)
 })
}
function snapshot(){return {v:1,people,events:events.map(({ids,pools,mods})=>({ids,pools,mods})),ink,paper,t}}
function restore(s){
 const validSrc=x=>typeof x==='string'&&(!x||x==='station.png'||/^data:image\/(jpeg|png|webp);base64,/.test(x)||/^https:\/\//.test(x))
 if(s.v!==1||!Number.isFinite(s.t)||!Array.isArray(s.people)||s.people.length!==6||!s.people.every(p=>typeof p.name==='string'&&p.name.length<=8&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isInteger(p.mod)&&Math.abs(p.mod)<100&&validSrc(p.src))||!validSrc(s.paper)||!s.paper||!Array.isArray(s.ink)||!s.ink.every(l=>Array.isArray(l)&&l.every(a=>Array.isArray(a)&&a.length===2&&a.every(Number.isFinite))))throw Error('战图存档格式不符')
 let old=people;people=s.people
 try{loadEvents(s.events,s.t)}catch(err){people=old;throw err}
 ink=s.ink;paper=s.paper;home()
}
$('files').onclick=()=>{
 panel('地图与存档','<label>导入地图 <input id="map" type="file" accept="image/png,image/jpeg,image/webp"></label><button id="reset">恢复车站地图</button><p>存档包括角色、地图、轨迹、每场原骰和当前进度。换图后可拖旗调整位置。</p><button class="primary" id="export">导出战图</button><label>读入存档 <input id="import" type="file" accept=".json"></label>')
 $('map').onchange=async e=>{try{paper=await fileImage(e.target.files[0]);home();closePanel()}catch(err){alert(err.message)}}
 $('reset').onclick=()=>{paper='station.png';home();closePanel()}
 $('export').onclick=()=>{let a=document.createElement('a');a.download='外境战图.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(snapshot())],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
 $('import').onchange=async e=>{try{restore(JSON.parse(await e.target.files[0].text()));closePanel()}catch(err){alert(err.message)}}
}
// Auxiliary windows reuse the drawing helpers but never mount a board.
if(!c.closest('[inert]')&&!['wmStage','wmOrders','wmDock','wmLeft'].some(k=>new URLSearchParams(location.search).has(k)))loadEvents(plan(),1070)
$('go').textContent='开始轮战'



