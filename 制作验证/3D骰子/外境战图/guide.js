// Visual navigation. All actions delegate to the existing room controller.
function stationIcon(key){
 const paths={
 team:'M3 20v-2q0-5 6-5t6 5v2M9 3a4 4 0 1 0 .01 0M16 4q6 3 0 7m1 3q5 1 4 6',
 clash:'M4 4l16 16M4 20L20 4M14 4h6v6M4 14v6h6',
 dice:'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10M12 6v1M7 13v1m10-1v1',
 stage:'M2 4h20v16H2zM3 5q2 6 5 7l-4 7M21 5q-2 6-5 7l4 7M9 15l3-6 3 6z',
 music:'M9 16V5l11-2v11M9 16a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M20 14a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0',
 book:'M6 21h14V3H6q-3 0-3 3v13q0-2 3-2h14M8 7h7M8 11h5',
 state:'M12 2l9 4v6q-1 6-9 10-8-4-9-10V6zM7 12h3l2-4 2 8 1-4h2',
 tools:'M4 5h6v6H4zM15 5h5v6h-5zM4 15h6v5H4zM15 15h5v5h-5z',
 cue:'M3 4h18v16H3zM9 8l7 4-7 4z',
 eye:'M2 12Q12-3 22 12 12 27 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0'
 }
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true')
 const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',paths[key]);svg.append(path)
 return svg
}
function drawAssignments(board,units,list,selected,photo,title,token,choose){
 const groups=[0,1].map(i=>units.filter(u=>u.side===i&&token(u.id)))
 const rows=Math.max(1,...groups.map(g=>g.length))
 const pos=new Map(),height=rows*60
 board.className='assignmentMap';board.replaceChildren()
 for(let [i,team] of groups.entries()){
 let col=document.createElement('div');col.className='side'+i;board.append(col)
 team.forEach((u,j)=>{
 let card=document.createElement('button'),label=document.createElement('span')
 card.dataset.id=u.id;card.dataset.caption=title(u.id);card.append(photo(token(u.id)),label)
 label.textContent=title(u.id);let sub=document.createElement('small')
 sub.textContent=(i?'乙':'甲')+(j+1)+(u.id.startsWith('demo')?'':' · '+u.id.slice(-4));label.append(sub)
 card.title=title(u.id)+(u.target?' → '+title(u.target):' · 待命')
 card.setAttribute('aria-pressed',String(u.id===selected));card.onclick=()=>choose(u)
 col.append(card);pos.set(u.id,30*(rows-team.length)+j*60+30)
 })
 }
 let ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg')
 svg.setAttribute('viewBox','0 0 120 '+height);svg.setAttribute('preserveAspectRatio','none');svg.style.height=height+'px'
 function add(tag,attrs){
 const el=document.createElementNS(ns,tag);for(let [k,v] of Object.entries(attrs))el.setAttribute(k,v);svg.append(el);return el
 }
 for(let [index,p] of list.entries()){
 let y=pos.get(p.a.id),z=pos.get(p.b.id)
 if(y==null||z==null)continue
 let attr={fill:'none','stroke-linecap':'round',d:'M4 '+y+' C57 '+y+' 63 '+z+' 116 '+z}
 let gold='#ffd16c',red='#ff8963',col=p.dir==='a'?gold:p.dir==='b'?red:'#fff1c4'
 const line=add('path',{...attr,stroke:'#0b0808','stroke-width':6})
 let trace=add('path',{...attr,stroke:col,'stroke-width':2.5})
 if(p.dir!=='a')add('path',{d:'M0 '+y+' l14 -6 -3 6 3 6 Z',fill:red})
 if(p.dir!=='b')add('path',{d:'M120 '+z+' l-14 -6 3 6 -3 6 Z',fill:gold})
 const x=p.dir==='b'?88:32,t=p.dir==='b'?.76:.24
 const v=y+(z-y)*t*t*(3-2*t)
 add('circle',{cx:x,cy:v,r:10,fill:'#18120e',stroke:col})
 add('text',{x,y:v+4,'text-anchor':'middle',fill:col,'font-size':13}).textContent=index+1
 if([p.a.id,p.b.id].includes(selected)){trace.setAttribute('stroke-width','4');line.setAttribute('stroke-width','8')}
 }
 board.insertBefore(svg,board.lastChild)
}

function guideBooth(box,groups){
 const tabs=document.createElement('nav');tabs.className='sceneTabs'
 const entries=[[4,'state','战况'],[0,'stage','舞台'],[1,'music','音乐'],[2,'cue','场次'],[3,'dice','干涉']]
 let current=0,all=false,stamp,prior=0,queued=false
 const words=['先看预览，点「布景」同步给全桌。','播放与暂停影响全桌，收听音量由个人设置。','先选场次，点「开演」同步场景与配乐。','预约后，下一组在公布前等待你确认。','已预选受伤方。核对伤害后记入战报，可跨轮补记。']
 const hint=box.querySelector('.onAir')
 hint.before(tabs)
 const caption=document.createElement('div');caption.className='guideTip';tabs.after(caption)
 function paint(){
 box.classList.toggle('onePane',!all)
 for(let b of tabs.children){
 let i=+b.dataset.index
 b.hidden=groups[i].hidden&&!(i===3&&queued)
 b.setAttribute('aria-pressed',String(!all&&i===current))
 groups[i].classList.toggle('activePane',i===current)
 }
 caption.textContent=all?'':words[current]
 }
 function show(i){
 current=i;groups[i].open=true;paint()
 }
 for(let [i,icon,label] of entries){
 let b=document.createElement('button');b.dataset.index=i;b.append(stationIcon(icon),label)
 b.onclick=()=>{show(i);if(all)groups[i].scrollIntoView({block:'nearest'})}
 tabs.append(b)
 }
 const toggle=document.createElement('button')
 toggle.onclick=()=>{all=!all;toggle.textContent=all?'分栏':'展开全部';paint()}
 toggle.textContent='展开全部';box.querySelector('.boothBar').append(toggle)
 const scene=document.createElement('div');scene.className='sceneWindow'
 scene.innerHTML='<canvas width="840" height="246"></canvas><div><small>STAGE　/　本机预览</small><b></b></div>'
 groups[0].querySelector('summary').after(scene)
 const canvas=scene.querySelector('canvas'),pen=canvas.getContext('2d'),weather=box.querySelector('.weather')
 const ranges=()=>[...box.querySelectorAll('.faders input')]
 let timer=0
 function draw(){
 scene.querySelector('b').textContent=box.querySelector('.stageName')?.value||weather.value
 pen.clearRect(0,0,840,246)
 paintVillage(pen,840,246,{layers:box.layers?.()||ranges().map(x=>Number(x.value)),speed:1},performance.now())
 paintFront(pen,840,246,box.front(),performance.now())
 }
 const visible=new IntersectionObserver(([e])=>{
 clearInterval(timer);if(e.isIntersecting){draw();if(!matchMedia('(prefers-reduced-motion: reduce)').matches)timer=setInterval(draw,80)}
 })
 box.addEventListener('input',draw);visible.observe(scene);weather.addEventListener('change',draw)
 window.addEventListener('pagehide',()=>{clearInterval(timer);visible.disconnect()},{once:true})
 return {
 layout(){
 if(groups[current].hidden)current=entries.find(([i])=>!groups[i].hidden)?.[0]??0
 if(!all)groups[current].open=true
 paint()
 },
 update(view){
 let id=view.review?.nonce
 const last=view.ruling.logs.at(-1)?.key
 if(id&&!queued){prior=current;queued=true;groups[3].hidden=false;show(3)}
 if(!id&&queued){queued=false;show(prior)}
 if(last&&last!==stamp&&!queued&&!groups[4].hidden)show(4)
 stamp=last
 }
 }
}
