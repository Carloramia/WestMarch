const byId=id=>document.getElementById(id)
const {tasks,marks,nav,weather,village,preset,combos}=data
const entries=tasks.filter(v=>v.lab), db=new Map(entries.map(t=>[t.id,t]))
const backdrop=new Image(),cache=new Map()
backdrop.src=background
const slider=byId('time'),note=byId('note')
let selected='TR02',playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,closeRange=false,clock=650,previous=0,items={},from=new Map()
function message(s,err=false){note.textContent=s;note.classList.toggle('err',err)}
function number(n,lo,hi){return typeof n==='number'&&Number.isFinite(n)&&n>=lo&&n<=hi}
function ink(s){return /^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(s)}
function fail(s){throw Error(s)}
function validPath(s,id){
 if(typeof s!=='string'||s.length>1600||!/^\s*[Mm][\s\d.,+a-z-]*$/i.test(s)||/[a-z]/i.test(s.replace(/[MmLlHhVvQqCcSsTtAaZz]/g,'')))fail(id+' 路径格式不符')
 const c=document.createElement('canvas').getContext('2d')
 c.canvas.width=c.canvas.height=80;c.translate(40,40)
 const k=db.get(id).lab
 if(k==='NV'||k==='ST'){c.scale(2,2);c.translate(-8,-8)}
 else c.scale(.07,.07)
 const p=new Path2D(s)
 if(k==='ST')c.fill(p,'evenodd')
 else{c.lineWidth=k==='NV'?1.7:10;c.stroke(p)}
 const visible=()=>c.getImageData(0,0,80,80).data.some(v=>v)
 if(visible())return
 // At 7% a two-pixel flake can disappear entirely during browser rasterisation.
 if(k!=='ST'&&k!=='NV'){
  c.setTransform(1,0,0,1,40,40);c.lineWidth=1;c.stroke(p)
  if(visible())return
 }
 fail(id+' 路径为空或超出试映区')
}
function check(obj){
 if(!obj||obj.format!=='wm-art-1'||!Array.isArray(obj.items)||!obj.items.length||obj.items.length>48)fail('需提供 wm-art-1 的非空 items 数组，至多 48 项')
 const ids=new Set()
 for(const it of obj.items){
  const id=it?.id,task=db.get(id)
  if(!task||task.lab==='MX'||ids.has(id))fail(String(id)+' 编号无效、重复或仅用于组合')
  ids.add(id)
  if(['ST','NV'].includes(task.lab)){validPath(it.path,id);continue}
  if(!Array.isArray(it.layers)||!it.layers.length||it.layers.length>16)fail(id+' 需要 1 至 16 层')
  let budget=0
  for(const l of it.layers){
   const ok=Array.isArray(l?.from)&&Array.isArray(l.to)&&[l.from,l.to].every(v=>v.length===6&&v.every((x,i)=>number(x,[-2000,-2000,-50,-50,-3600,0][i],[2000,2000,50,50,3600,1][i])))
   if(!ok||!number(l.at,0,30000)||!number(l.ms,1,30000)||!ink(l.color)||!['fill','stroke'].includes(l.paint)||!number(l.width??1,.1,60))fail(id+' 图层字段不合法')
   if(!Number.isInteger(l.copies??1)||!number(l.copies??1,1,180)||!number(l.rotateStep??0,-360,360)||!number(l.delay??0,0,30000)||!['normal','screen','multiply'].includes(l.blend??'normal')||!['local','axis','scatter'].includes(l.space??'local')||!['linear','out','smooth'].includes(l.ease??'out')||(l.repeat!==undefined&&typeof l.repeat!=='boolean'))fail(id+' 图层选项不合法')
   budget+=l.copies??1
   if(budget>400)fail(id+' 超过 400 个实例')
   validPath(l.path,id)
  }
 }
 return obj.items
}
function mount(files){
 const ready=files.map(f=>[check(f.obj),f.name])
 // Do not pass development examples into a supplier delivery.
 if(files[0]?.demo||[...from.values()].some(v=>v==='开发示例 · 非 Gemini 返件')){items={};from.clear()}
 for(const [arr,name] of ready)for(const item of arr){items[item.id]=item;from.set(item.id,name)}
 cache.clear()
 select(ready[0][0][0].id)
 message('已载入 '+Object.keys(items).length+' / 48')
}
async function upload(files){
 try{
  if(files.length>12||!files.length)fail('请一次导入 1–12 个文件')
  const parsed=[]
  for(const f of files){if(f.size>2000000)fail('单个文件限 2 MB');parsed.push({name:f.name,obj:JSON.parse(await f.text())})}
  mount(parsed)
 }catch(e){message('未导入 · '+e.message,true)}
}
const tau=2*Math.PI,rad=Math.PI/180
function pathOf(s){if(!cache.has(s))cache.set(s,new Path2D(s));return cache.get(s)}
const rnd=n=>{const z=Math.sin(n*125.39)*5131.74;return z-Math.floor(z)}
function layers(c,id,x,y,t,q,amount=1,angle=90,wind=50){
 for(const l of items[id].layers){
  const scatter=l.space==='scatter',axis=l.space==='axis'
  const N=Math.ceil((l.copies??1)*(scatter?amount:1))
  for(let j=0;j<N;j++){
   let elapsed=t-l.at-j*(l.delay||0)
   if(elapsed<0&&!l.repeat||t<l.at)continue
   if(l.repeat)elapsed=((elapsed%l.ms)+l.ms)%l.ms
   if(elapsed>l.ms)continue
   const f=elapsed/l.ms,progress=l.ease==='linear'?f:l.ease==='smooth'?f*f*(3-2*f):1-(1-f)**3
   const [a,b,sx,sy,turn,opacity]=l.from.map((v,k)=>v+(l.to[k]-v)*progress)
   c.save()
   if(scatter){
    const s=j+1,d=.4+rnd(s+30)*.8,windDist=t*.001*wind*1.9*d
    c.translate(((rnd(s)*1060+Math.cos(angle*rad)*windDist)%1060+1060)%1060-50,((rnd(s+90)*640+Math.sin(angle*rad)*windDist)%640+640)%640-50)
    c.scale(d,d)
   }else c.translate(x,y)
   if(axis&&q){c.rotate(Math.atan2(q.y-y,q.x-x));c.scale(Math.hypot(q.y-y,q.x-x)/400,1)}
   c.rotate(j*(l.rotateStep||0)*rad);c.translate(a,b);c.rotate(turn*rad);c.scale(sx,sy)
   c.globalAlpha=opacity*(scatter?1:amount);c.globalCompositeOperation=l.blend==='normal'||!l.blend?'source-over':l.blend
   c.fillStyle=c.strokeStyle=l.color;c.lineWidth=l.width||1;c.lineJoin=c.lineCap='round'
   if(l.paint==='fill')c.fill(pathOf(l.path),'evenodd');else c.stroke(pathOf(l.path))
   c.restore()
  }
 }
}
function mark(c,key,j,kind,changed){
 const source=kind==='ST'?marks[j]:nav[j]
 const isStatus=kind==='ST',actual=changed&&items[key]?items[key].path:source.path
 c.fillStyle='#101216';c.fillRect(0,0,960,540)
 for(const [x,y,size] of [[230,230,206],[533,192,64],[645,192,32],[740,192,24],[820,192,16]]){
  c.save();c.translate(x,y)
  if(isStatus){
   const old=statusEmblems[source.name]
   statusEmblems[source.name]=[old[0],actual];emblemPaths.clear()
   paintMark(c,{key:source.name,stack:size===64?'2':''},0,0,size)
   statusEmblems[source.name]=old;emblemPaths.clear()
  }else{
   c.scale(size/24,size/24);c.translate(-12,-12);c.strokeStyle='#ece4d4';c.lineWidth=1.7;c.lineJoin=c.lineCap='round';c.stroke(pathOf(actual))
  }
  c.restore()
  c.fillStyle='#ddceaf';c.font='18px system-ui';c.textAlign='center';c.fillText(size===206?'轮廓放大':size+' px',x,size===206?388:280)
 }
 c.fillStyle='#b9ada4';c.textAlign='center';c.font='20px system-ui';c.fillText(isStatus?'16 × 16 路径　/　框线与层数由程序绘制':'24 × 24　/　线性导航图标',480,463)
}
function guards(c,a,b){
 for(const [p,i] of [[a,0],[b,1]]){
  const col=i?'#f39778':'#efcb86'
  c.save();c.translate(p.x,p.y);c.fillStyle='#100e0e';c.strokeStyle=col;c.lineWidth=2
  c.beginPath();c.arc(0,0,32,0,tau);c.fill();c.stroke()
  c.beginPath();for(let j=0;j<8;j++){const a=Math.PI/4*j,r=j%2?8:22;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.fillStyle=col;c.fill()
  c.fillStyle='#121316f0';c.fillRect(-64,42,128,40);c.fillRect(-84,-166,168,58)
  c.strokeStyle=col;c.strokeRect(-84,-166,168,58)
  c.font='bold 21px system-ui';c.fillStyle=col;c.textAlign='center';c.fillText(i?'执旗者':'落选者',0,69)
  c.fillText(i?'5 ＋ 3   /   8':'6 ＋ 4   /   10',0,-129)
  for(let j=-1;j<=1;j++){c.fillStyle=j===1?'#392529':'#bc4247';c.fillRect(j*36-17,84,34,8)}
  c.restore()
 }
}
function draw(c,job,changed){
 const {lab,key,id}=job
 const t=clock,w=960,h=540
 const a={x:closeRange?374:250,y:310},b={x:closeRange?586:710,y:278}
 c.save()
 try{
 c.fillStyle=byId('back').selectedIndex===1?'#dcd2b8':'#191617';c.fillRect(0,0,w,h)
 if(!byId('back').selectedIndex&&backdrop.naturalWidth)c.drawImage(backdrop,0,0,w,h)
 const has=k=>changed&&items[k]
 if(['ST','NV'].includes(lab)){mark(c,id,+id.slice(2)-1,lab,changed);return}
 if(lab==='TR'||lab==='IM'){
  for(const part of byId('pair').checked?['TR','IM']:[lab]){
   const local=part==='TR'?t-250:t-1430
   const p=part==='TR'?a:b,pairId=part+id.slice(2)
   if(!has(pairId)){
    if(part==='TR')traceArt(c,a,b,{motif:key},t,'#efce88')
    else paintImpact(c,b,key,local)
   }else if(local>=0&&local<(part==='TR'?1530:820))layers(c,pairId,p.x,p.y,local,b)
  }
 }
 if(lab==='TH'){
  if(has(id))layers(c,id,480,270,t,null,1,90,0)
  else atmosphere(c,w,h,t,key)
 }
 if(['MX','VL','WX'].includes(lab)){
  const mix=combos.find(r=>r[0]===key)
  const field=lab==='MX'?villagePresets[mix?preset[mix[1]]:key]:village.map(k=>k===key?85:0)
  const raw=field.slice()
  for(let i=0;i<4;i++)if(has('VL0'+(i+1)))raw[i]=0
  paintVillage(c,w,h,{layers:raw,speed:1},t)
  for(let i=0;i<4;i++)if(field[i]&&has('VL0'+(i+1)))layers(c,'VL0'+(i+1),480,270,t,null,field[i]/100,88,0)
  const n=mix?mix[2]:weather.indexOf(key)
  if(n>=0){
   const [angle,wind,density]=mix?mix.slice(3):[104,50,74],wx='WX0'+(n+1)
   if(has(wx))layers(c,wx,480,270,t,null,density/100,angle,wind)
   else paintFront(c,w,h,{kind:weather[n],angle,wind,density},t)
  }
 }
 if(byId('safe').checked)guards(c,a,b)
 }finally{c.restore()}
}
function refresh(){
 const job=db.get(selected)
 for(const [i,id] of ['before','after'].entries())draw(byId(id).getContext('2d'),job,!!i)
 byId('ms').textContent=Math.floor(clock)+' ms'
 slider.value=clock
}
function list(){
 const container=byId('list');container.replaceChildren()
 let category=''
 for(const job of [...entries].sort((a,b)=>('TR IM VL WX TH MX ST NV'.indexOf(a.lab)-'TR IM VL WX TH MX ST NV'.indexOf(b.lab)))){
  if(!(job.name+job.id+job.kind).toLowerCase().includes(byId('query').value.toLowerCase()))continue
  if(category!==job.lab){category=job.lab;const h=document.createElement('b');h.textContent=({TR:'施术起手',IM:'受击命中',MX:'组合验收',NV:'导航图标'})[category]||job.kind;container.append(h)}
  const button=document.createElement('button'),span=document.createElement('span');span.textContent=job.id;button.append(span,job.name.split(' · ')[0]);button.setAttribute('aria-pressed',String(selected===job.id))
  if(items[job.id]){const i=document.createElement('i');i.textContent='●';button.append(i)}
  button.onclick=()=>select(job.id);container.append(button)
 }
}
function select(id){
 const job=db.get(id);selected=id
 const still=['NV','ST'].includes(job.lab),loop=['VL','WX','MX'].includes(job.lab)
 byId('pair').disabled=!['TR','IM'].includes(job.lab)
 byId('heading').textContent=job.name;byId('pill').textContent=id
 byId('mode').textContent=job.lab==='MX'?'组合复验　/　使用已导入的图层':from.has(id)?'替换　/　'+from.get(id):'未导入　/　沿用现版'
 slider.max=loop?8000:job.lab==='TH'?2220:2250
 clock=loop?2300:job.lab==='IM'?1550:780
 slider.disabled=byId('play').disabled=byId('speed').disabled=byId('near').disabled=byId('safe').disabled=byId('back').disabled=still
 byId('steps').replaceChildren()
 for(const v of still?[]:loop?[0,2500,5000,7900]:[250,820,1430,1560,1770,1980,2180]){
  const btn=document.createElement('button');btn.textContent=v+' ms';btn.onclick=()=>{toggle(false);clock=v;refresh()};byId('steps').append(btn)
 }
 byId('info').replaceChildren()
 for(const [k,v] of Object.entries({'现有入口':job.source,'触发与锚点':job.clock+'　·　'+job.anchor,'建议画法':job.design,'检查重点':job.check,'对照材料':job.refs})){
  const el=document.createElement('div'),b=document.createElement('b');b.textContent=k;el.append(b,v);byId('info').append(el)
 }
 byId('code').textContent=items[id]?JSON.stringify(items[id],null,2):'沿用现版绘制或子图层。'
 list();refresh()
}
function toggle(p){playing=p;byId('play').textContent=p?'暂停':'播放'}
function step(now){
 if(playing&&!slider.disabled){clock=(clock+Math.min(100,now-previous)*Number(byId('speed').value))%(Number(slider.max)+1);refresh()}
 previous=now;requestAnimationFrame(step)
}
byId('demo').onclick=()=>mount([{demo:true,name:'开发示例 · 非 Gemini 返件',obj:example}])
byId('clean').onclick=()=>{items={};from.clear();cache.clear();select(selected);message('已恢复现版')}
byId('upload').onchange=e=>{upload([...e.target.files]);e.target.value=''}
byId('export').onclick=()=>{
 if(!from.size)return message('还没有替换稿',true)
 const url=URL.createObjectURL(new Blob([JSON.stringify({format:'wm-art-1',items:Object.values(items)},null,2)],{type:'application/json'}))
 const a=document.createElement('a');a.href=url;a.download='wm-art-1.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1200)
}
byId('query').oninput=list
byId('play').onclick=()=>toggle(!playing)
byId('near').onclick=()=>{closeRange=!closeRange;byId('near').textContent=closeRange?'切换远距':'切换近距';refresh()}
slider.oninput=()=>{toggle(false);clock=+slider.value;refresh()}
byId('pair').onchange=byId('back').onchange=byId('safe').onchange=refresh
document.addEventListener('dragover',e=>{e.preventDefault();document.body.classList.add('drop')})
document.addEventListener('dragleave',()=>document.body.classList.remove('drop'))
document.addEventListener('drop',e=>{e.preventDefault();document.body.classList.remove('drop');upload([...e.dataTransfer.files])})
backdrop.onload=refresh;toggle(playing)
if(typeof wjDelivery!=='undefined'){
 const reload=byId('delivery')
 reload.hidden=false
 reload.onclick=()=>{byId('pair').checked=true;mount([{demo:true,name:'刻纹 v1 · 原始图层',obj:wjDelivery}]);select('TR02')}
 reload.click()
}else byId('demo').click()
requestAnimationFrame(step)
