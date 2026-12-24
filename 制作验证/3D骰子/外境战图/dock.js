const dockToken=new URLSearchParams(location.search).get('wmDock')
function makeInspector(node,send){
 node.className='inspector wj-popover'
 node.innerHTML=`<div class="dockTitle wj-head wj-double-rule"><b class="wj-title">乘客随身簿</b><button class="fold">收起骰盘</button></div>
 <section class="personal"><div class="dockTitle"><b>我的能力</b><select aria-label="我的角色"></select><button class="editMe">编辑</button></div><pre></pre></section>
 <section class="inspect"><div class="dockTitle"><b>选中单位</b><strong></strong></div><pre></pre></section>
 <div class="rollbox"><div class="dockTitle"><b>交锋记录</b><span></span></div><div class="felt"><canvas width="900" height="920"></canvas></div></div>
 <div class="dockTitle wj-report-head wj-double-rule"><b>本轮战报 <span class="wj-meta wj-report-round"></span></b><button class="closeDock">合并面板</button></div><div class="reports wj-scroll-body"></div>`
 const get=s=>node.querySelector(s),sel=get('select'),surface=get('canvas'),paper=surface.getContext('2d'),strip=document.createElement('canvas')
 strip.width=1800;strip.height=460
 const desk=makeBooth(node,send)
 const updateRecap=wjRoundPanel(node,'dock')
 const filter=document.createElement('button')
 filter.textContent='与我有关';filter.hidden=true
 get('.reports').previousElementSibling.append(filter)
 let onlyMine=false,current=null
 function logs(){
  if(!current)return
  const chosen=sel.value
  filter.hidden=current.host||!current.involved||!chosen||chosen==='self'
  const mine=onlyMine&&!filter.hidden
  filter.textContent=mine?'全部交锋':'与我有关'
  const rows=current.log.filter((_,i)=>!mine||current.involved[i]?.includes(chosen))
  const log=JSON.stringify([mine,rows])
  if(stored===log)return
  stored=log;get('.reports').replaceChildren()
  if(!current.host&&rows.length>1){
    const recap=document.createElement('div');recap.className='roundRecap'
    for(const s of rows){
     if(!s.names||!s.tot)continue
     const line=document.createElement('div'),win=s.win
     const score=i=>s.direct===i?'—':s.tot[i]
     line.textContent=(current.log.indexOf(s)+1)+'　'+s.names[0]+' '+score(0)+' ∶ '+score(1)+' '+s.names[1]+'　'+(s.direct!=null?'单向命中':s.override!=null?'主持人裁定':'对拼')+' · '+(win<0?'平局':s.names[win]+' 胜')
     recap.append(line)
    }
    get('.reports').append(recap)
   }
   for(const s of rows.slice().reverse()){
   get('.reports').append(clashReportRow(typeof s==='string'?{summary:s}:s))
  }
  if(!rows.length)get('.reports').textContent=mine?'本轮尚无你的交锋':'结算后在这里查看双方原骰、加值和胜负'
 }
 filter.onclick=()=>{onlyMine=!onlyMine;logs()}
 let choices=[],prefix='',selected='',snapshot='',rid='',turn=0,stored=''
 function personal(){
 let memo=''
 try{if(prefix)memo=localStorage.getItem(prefix+sel.value)||''}catch{}
 let shared=choices.find(x=>x[0]===sel.value)?.[2]
 get('.personal pre').textContent=[shared,memo&&shared?'我的记录 · '+memo:memo].filter(Boolean).join('\n')||'暂无记录 · 选定自己的角色后编辑，仅保存在本机'
 }
 sel.onchange=()=>{try{if(prefix)localStorage.setItem(prefix+'@mine',sel.value)}catch{};personal();logs();send({type:'role',id:sel.value})}
 get('.editMe').onclick=()=>send({type:'edit',id:sel.value})
 get('.closeDock').onclick=()=>send({type:'close'})
 get('.fold').onclick=()=>{if(desk.cycle())return;get('.rollbox').hidden=!get('.rollbox').hidden;get('.fold').textContent=get('.rollbox').hidden?'展开骰盘':'收起骰盘'}
 function drawRoll(event){
 const serial=++turn
 function tick(){
 if(serial!==turn)return
 let age=wjClashCinema.clock(Math.max(0,Date.now()-event.start),event.beat)
 paintTray(strip.getContext('2d'),event,age)
 paper.clearRect(0,0,900,920)
 for(let i=0;i<2;i++){
 paper.drawImage(strip,i?936:0,0,864,460,18,i*460,864,460)
 }
 paper.fillStyle='#987445';paper.fillRect(20,459,860,2)
 if(age<2200)requestAnimationFrame(tick)
 }
 tick()
 }
 return data=>{
 node.dataset.skin=data.skin||0;desk.apply(data);updateRecap(data.recap)
 get('.dockTitle b').textContent=data.host?({config:'主持人·备场',log:'主持人·记录'}[data.booth?.workspace]||'主持人·演出席'):'乘客·随身簿';choices=data.choices;prefix=data.prefix
 let mark=JSON.stringify([data.choices,prefix,data.mine])
 let pick=sel.value
 try{pick=prefix&&localStorage.getItem(prefix+'@mine')||pick}catch{}
 if(mark!==snapshot||pick!==sel.value&&[...sel.options].some(o=>o.value===pick)){
 snapshot=mark
 try{selected=prefix&&localStorage.getItem(prefix+'@mine')}catch{}
 sel.replaceChildren(new Option('个人记录','self'))
 for(let [id,name] of data.choices)sel.add(new Option(name,id))
 if(data.choices.some(([id])=>id===selected))sel.value=selected
 else if(data.mine)sel.value=data.mine
 }
 personal()
 get('.inspect strong').textContent=data.name||'未选中'
 get('.inspect pre').textContent=data.detail||'点左侧头像，或在原地图上选择一个棋子'
 get('.wj-report-round').textContent=data.round?'第 '+data.round+' 轮':''
 current=data;logs()
 get('.rollbox span').textContent=data.match||(data.log.length?'本轮 '+data.log.length+' 组 · 显示最近一组':'等待拼点')
 const ruled=data.roll?.override!=null&&data.roll.direct==null
 const header=get('.rollbox .dockTitle')
 header.classList.toggle('isRuled',ruled);header.querySelector('b').textContent=ruled?'主持人裁定':'交锋记录'
 node.classList.toggle('passengerLog',!data.host&&!!data.log.length)
 if(data.roll&&rid!==data.roll.key){if(!data.host)get('.rollbox').hidden=false;rid=data.roll.key;drawRoll(data.roll)}
 if(!data.host&&!data.roll)get('.rollbox').hidden=true
 if(!data.roll){turn++;rid='';paper.clearRect(0,0,900,920);paper.fillStyle='#c9ab84';paper.font='36px serif';paper.textAlign='center';paper.fillText('投骰后显示双方骰池',450,460)}
 }
}
function rightWindow(){
 document.querySelector('main').hidden=true
 document.body.classList.add('dockOnly')
 let el=document.createElement('aside');document.body.append(el)
 let bc=new BroadcastChannel('wm-table-'+dockToken)
 panelRail(el,'right',move=>bc.postMessage({type:'move',move}))
 let receive=makeInspector(el,x=>bc.postMessage(x))
 const monitor=stageMonitor(el,x=>bc.postMessage(x))
 let gm=false
 bc.onmessage=({data})=>{
  if(data.type==='view'){gm=data.host;receive(data);monitor(gm&&data.shot||null)}
  if(data.type==='draftShot'&&gm)monitor(data.shot)
 }
 bc.postMessage({type:'ready'})
 window.addEventListener('pagehide',()=>bc.postMessage({type:'bye',generation:Number(new URLSearchParams(location.search).get('gen'))}))
}
function splitView(obr,root,edit,command){
 let token=crypto.randomUUID(),bc=typeof BroadcastChannel==='function'?new BroadcastChannel('wm-table-'+token):null
 const id='cn.westmarch.tray.'+token
 let gmLayout=false,storyboard=null,pickShot=null
 let size={width:480,rightWidth:480,height:680},leftPanel,offset={x:0,y:0},generation=0
 let opened=false,connected=false,view=null,active=true,roll=null,auto=true,actionVisible=true
 let inline=document.createElement('aside');root.append(inline)
 let button=document.createElement('button');button.textContent='双侧';root.querySelector('.bar').append(button)
 let viewing=false,restoreRight=false,restoreTimer,previousCast=false,closing=Promise.resolve()
 function exitWatch(){
  clearTimeout(restoreTimer)
  if(!viewing)return
  viewing=false;root.classList.remove('watchClash');leftPanel.fit()
  const reopen=restoreRight;restoreRight=false
  if(reopen)closing.then(()=>{if(active&&auto&&!viewing&&!opened)return switchMode(true)})
 }
 function followCast(data){
  const cast=!!data.watching&&!data.host
  if(previousCast===cast)return
  previousCast=cast
  clearTimeout(restoreTimer)
  if(!cast){if(viewing)restoreTimer=setTimeout(exitWatch,240);return}
  if(viewing||!leftPanel||!active||leftPanel.floating()||root.querySelector('#sheet').open)return
  viewing=true;root.classList.add('watchClash');leftPanel.fit()
  restoreRight=opened
  if(opened){
   generation++;opened=connected=false
   closing=obr.popover.close(id).catch(()=>{restoreRight=false;opened=connected=true;sync()})
  }
 }
 root.addEventListener('leaveWatch',exitWatch)
 function onmsg(data){
 if(data.type==='shotPick'&&active&&view?.host&&storyboard?.key===data.key)return pickShot?.(data.index)
 if(data.type==='role'&&active)return command({op:'localRole',id:data.id})
 if(data.type==='booth'&&active)return command(data)
 if(data.type==='move'){
 let m=data.move
 if(m.balance||m.home)return reframe(m.balance?'both':'right')
 if(Number.isFinite(m.zoom)){scalePane('right',m.zoom);return fitRight()}
 if(Number.isFinite(m.resize)){if(resizePane('right',m.resize))fitRight();return}
 offset={x:offset.x+m.dx,y:offset.y+m.dy}
 relocate();return
 }
 if(data.type==='ready'){connected=true;button.removeAttribute('title');sync()}
 if(data.type==='bye'&&data.generation===generation){opened=connected=false;sync();leftPanel?.restore()}
 if(data.type==='close')switchMode(false)
 if(data.type==='edit'&&active)edit(data.id)
 }
 if(bc)bc.onmessage=({data})=>onmsg(data)
 let receive=makeInspector(inline,onmsg)
 function sync(){
 let split=active&&connected&&opened
 root.classList.toggle('split',split)
 inline.hidden=split
 button.textContent=split?'合并':'双侧'
 if(!view)return
 let payload={...view,type:'view',roll}
 if(split)bc.postMessage({...payload,shot:view.host?storyboard:null})
 else receive(payload)
 }
 function measure(w,h){
 let height=Math.max(280,h-124)
 const base=roomPaneSizes(w,gmLayout)
 size={...base,base,height,baseHeight:height,w,h}
 for(const side of ['left','right'])scalePane(side,Number(roomPreference('wm/panel/zoom/'+side,100))||100)
 }
 // The action's usable height can be capped by the host. At equal zoom the
 // detached inspector should end at the same baseline as the visible action.
 function trayHeight(top){
  const aligned=!offset.y&&!leftPanel.floating()&&!viewing&&size.leftRatio===size.rightRatio&&innerHeight>220
  return Math.min(size.rightHeight,size.h-top-12,aligned?innerHeight:Infinity)
 }
 async function reframe(side){
  if(!active||!size.w)return
  if(side!=='right'){
   resetPaneSize('left',gmLayout);leftPanel.resetZoom()
   if(leftPanel.floating())await leftPanel.restore()
  }
  if(side!=='left'){resetPaneSize('right',gmLayout);offset={x:0,y:0}}
  if(side==='both'&&!opened)return switchMode(true)
  measure(size.w,size.h)
  await leftPanel.fitFloating()
  if(opened)await (side==='left'?fitRight():relocate())
 }
 async function switchMode(on){
 if(!obr)return
 auto=on
 if(!on){
 await leftPanel?.restore()
 if(opened)await obr.popover.close(id).catch(()=>{})
 opened=connected=false;sync();return
 }
 try{
 let [w,h,role]=await Promise.all([obr.viewport.getWidth(),obr.viewport.getHeight(),obr.player.getRole()])
 gmLayout=role==='GM'
 if(!Number.isFinite(w)||!Number.isFinite(h)||!active)return
 measure(w,h)
 await leftPanel.fit()
 if(w<=roomSplitBreakpoint&&opened){
  generation++;opened=connected=false
  await obr.popover.close(id).catch(()=>{})
  await leftPanel.restore()
 }
 if(!bc||w<=roomSplitBreakpoint||opened||!active){sync();return}
 await place()
 }catch(e){opened=connected=false;sync();button.title='无法打开右栏，点击重试'}
 }
 function scalePane(side,percent){
  if(!size.base)return
  const left=side==='left',key=left?'width':'rightWidth'
  const ratio=Math.max(.75,Math.min(1.25,percent/100))
  size[side+'Ratio']=ratio
  const limit=size.w>roomSplitBreakpoint?size.w-roomMapClearance-(left?size.rightWidth:size.width):size.w-24
  size[key]=Math.max(roomMinFrame,Math.min(limit,Math.round(size.base[key]*ratio)))
  size[left?'height':'rightHeight']=Math.min(size.h-roomPanelTop-12,Math.round(size.baseHeight*ratio))
 }
 function resizePane(side,delta){
  if(!size.w)return false
  const split=size.w>roomSplitBreakpoint
  if(side==='right'&&!opened)return false
  const key=side==='left'?'width':'rightWidth'
  const opposite=side==='left'?size.rightWidth:size.width
  const max=split?size.w-roomMapClearance-opposite:size.w-24
  const ratio=size[side+'Ratio']
  const width=Math.max(roomMinFrame,Math.round(Math.min(roomMaxPane*ratio,max,Math.max(roomMinPane*ratio,size[key]+delta))))
  if(width===size[key])return false
  size[key]=width
  size.base[key]=Math.round(size[key]/ratio)
  saveRoomPreference(roomPaneKey(side,gmLayout),size.base[key]);saveRoomPreference(roomPaneKey(side,gmLayout)+'/viewport',size.w)
  return true
 }
 async function place(){
 let {rightWidth:width,w,h}=size
 let top=Math.max(12,Math.min(h-245,roomPanelTop+offset.y)),right=Math.max(width+12,Math.min(w-12,w-70+offset.x))
 offset={x:right-w+70,y:top-roomPanelTop}
 opened=true
 let rev=++generation
 await obr.popover.open({id,url:'/index.html?wmDock='+token+'&gen='+rev,width,height:trayHeight(top),anchorReference:'POSITION',anchorPosition:{left:right,top},transformOrigin:{horizontal:'RIGHT',vertical:'TOP'},disableClickAway:true})
 sync()
 setTimeout(()=>{if(rev===generation&&opened&&!connected){obr.popover.close(id).catch(()=>{});opened=false;sync();leftPanel.restore()}},4000)
 }
 async function fitRight(){
 if(!opened||!active)return
 const {w,rightWidth}=size,rev=generation
 if(w-70+offset.x-rightWidth<12)return relocate()
 try{
  await Promise.all([obr.popover.setWidth(id,rightWidth),obr.popover.setHeight(id,trayHeight(roomPanelTop+offset.y))])
 }catch{if(rev===generation&&opened&&active)await relocate()}
 }
 async function relocate(){
 generation++;connected=false
 await obr.popover.close(id).catch(()=>{})
 try{await place()}catch{opened=false;sync();leftPanel.restore()}
 }
 button.onclick=()=>switchMode(!opened)
 if(!obr){
 button.hidden=true;root.classList.add('solo');inline.querySelector('.closeDock').hidden=true
 root.querySelector('.bar').append(roomAppearanceControls())
 }
 else{
 root.classList.add('dockLeft');leftPanel=floatingController(obr,root,()=>size,delta=>resizePane('left',delta),n=>scalePane('left',n),reframe)
 // The transparent stage lives in another frame. Supply bounds in host pixels,
 // including the settled layout while action and inspector windows are reopening.
 root.stageInsets=()=>{
  const {x,y}=leftPanel.origin(),right=size.w-70+offset.x
  const occupied=[]
  if(y<155)occupied.push([x,x+size.width])
  if(leftPanel.floating())occupied.push([20,166])
  if((opened||restoreRight)&&roomPanelTop+offset.y<155)occupied.push([right-size.rightWidth,right])
  return occupied
 }
 const adjust=()=>{active=!root.hidden;document.body.classList.toggle('panelBody',active);sync()
 if(!active){exitWatch();let restore=auto;switchMode(false);auto=restore;obr.action.setWidth(1050).catch(()=>{});obr.action.setHeight(680).catch(()=>{})}
 else switchMode(true)}
 new MutationObserver(adjust).observe(root,{attributes:true,attributeFilter:['hidden']})
 if(obr.action.onOpenChange)obr.action.onOpenChange(v=>{actionVisible=v;if(!v){restoreRight=false;exitWatch();let restore=auto;switchMode(false);auto=restore}else if(!root.hidden&&auto)switchMode(true)})
 // A change of the outer viewport need not trigger a resize in either iframe.
 let checking=false,alignTimer
 const watchViewport=setInterval(async()=>{
  if(checking||document.hidden||!active||!actionVisible||viewing||!size.w||opened&&!connected)return
  checking=true
  try{
   const [w,h]=await Promise.all([obr.viewport.getWidth(),obr.viewport.getHeight()])
   if(!active||!actionVisible||viewing||!w||!h||w===size.w&&h===size.h)return
   if(!auto){measure(w,h);return await leftPanel.fit()}
   if(w<=roomSplitBreakpoint||!opened)return await switchMode(true)
   const moved=w!==size.w||h<roomPanelTop+offset.y+245
   measure(w,h);await leftPanel.fitFloating()
   if(opened)await (moved?relocate():fitRight())
  }catch{/* Keep the last usable layout while the room reconnects. */}
  finally{checking=false}
 },500)
 window.addEventListener('resize',()=>{
  clearTimeout(alignTimer)
  alignTimer=setTimeout(()=>{if(opened&&active&&!viewing)fitRight()},100)
 })
 window.addEventListener('pagehide',()=>{clearInterval(watchViewport);clearTimeout(alignTimer);if(opened)obr.popover.close(id).catch(()=>{})})
 switchMode(true)
 }
 return {preview(shot,pick){
  storyboard=shot;pickShot=pick
  if(active&&opened&&connected&&view?.host)bc.postMessage({type:'draftShot',shot})
 },set(data){
  if(!data.host){storyboard=null;pickShot=null}
  view=data;followCast(data);sync()
 },roll(e,elapsed=0){roll=e?{beat:e.beat,direct:e.direct,override:e.override,broken:e.broken,labels:e.labels,ids:e.ids,mods:e.mods,pools:e.pools,keep:e.keep,tot:e.tot,win:e.win,key:crypto.randomUUID(),start:Date.now()-elapsed}:null;sync()}}
}

function bindSkillDrag(zone,origin,send){
 bindDrag(zone,'.ritual','.unit',(a,b)=>send([{...a.dataset},b.dataset.id]),(a,e)=>{
 if(e.clientX>=0&&e.clientX<innerWidth&&e.clientY>=0&&e.clientY<innerHeight)return
 send([{...a.dataset},'',{x:origin.x+e.clientX,y:origin.y+e.clientY}])
 })
}
function bindDrag(zone,selector,target,onDrop,outside){
 let drag=null,over=null,frame=0,block=false
 function hit(){
 if(!drag?.ghost)return
 let n=document.elementFromPoint(drag.x,drag.y)?.closest(target)
 if(n&&!zone.contains(n))n=null
 if(n!==over){over?.classList.remove('drop');n?.classList.add('drop');over=n;if(n?.dataset.id&&drag.from.dataset.id)zone.closest('#squad')?.dispatchEvent(new CustomEvent('hoverdrop',{detail:[drag.from.dataset.id,n.dataset.id]}))}
 // Docked factions share a scroll surface. Continue past the gap between teams.
 const pane=zone.closest('#squad.dockLeft')
 const box=n?.closest('.roster')||pane||n?.closest('.camp')||n
 if(box){
  const r=box.getBoundingClientRect()
  if(drag.x>=r.left&&drag.x<=r.right){
   const delta=drag.y<r.top+24?-7:drag.y>r.bottom-24?7:0
   if(delta)box.scrollTop+=delta
  }
 }
 frame=requestAnimationFrame(hit)
 }
 function stop(e,commit){
 if(!drag||e&&e.pointerId!==drag.pointer)return
 let from=drag.from,to=commit?document.elementFromPoint(e.clientX,e.clientY)?.closest(target):over,dragged=!!drag.ghost
 if(drag.ghost){block=true;setTimeout(()=>block=false,60);drag.ghost.remove();drag.pen?.remove()}
 drag=null;cancelAnimationFrame(frame);over?.classList.remove('drop');over=null
 if(commit&&dragged&&to&&from!==to)onDrop(from,to)
 else if(commit&&dragged&&!to)outside?.(from,e)
 }
 zone.addEventListener('click',e=>{if(block){e.preventDefault();e.stopImmediatePropagation()}},true)
 zone.addEventListener('dragstart',e=>{if(e.target.closest(selector))e.preventDefault()})
 zone.addEventListener('pointerdown',e=>{
 let from=e.target.closest(selector)
 if(!from||e.button!==0||drag)return
 drag={from,pointer:e.pointerId,x0:e.clientX,y0:e.clientY}
 })
 zone.addEventListener('pointermove',e=>{
 if(!drag||drag.pointer!==e.pointerId)return
 drag.x=e.clientX;drag.y=e.clientY
 if(!drag.ghost&&Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)>6){
 if(e.isTrusted)zone.setPointerCapture(e.pointerId)
 let pen=document.createElementNS('http://www.w3.org/2000/svg','svg')
 pen.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9998;filter:drop-shadow(1px 1px 1px black)'
 pen.innerHTML='<path fill="none" stroke="#ffce72" stroke-width="2.4" stroke-linecap="round"/><path fill="#ffce72"/>'
 zone.append(pen);drag.pen=pen
 let ghost=document.createElement('div');ghost.className='carry'
 ghost.textContent=drag.from.dataset.caption||drag.from.innerText.split('\n')[0]
 zone.append(ghost);drag.ghost=ghost
 }
 if(drag.ghost){
 let {x0:a,y0:b,x,y,pen}=drag,dx=x-a,dy=y-b,r=Math.hypot(dx,dy)||1
 let k=Math.min(36,r*.19),p=(a+x)/2-dy*k/r,q=(b+y)/2+dx*k/r
 pen.firstChild.setAttribute('d', 'M'+a+' '+b+' Q'+p+' '+q+' '+x+' '+y+' M'+(a+2)+' '+b+' Q'+(p+4)+' '+(q+1)+' '+x+' '+y)
 pen.lastChild.setAttribute('d','M0 0 L-21 -7 L-13 0 L-17 6 Z')
 pen.lastChild.setAttribute('transform','translate('+x+' '+y+') rotate('+Math.atan2(y-q,x-p)*180/Math.PI+')')
 drag.ghost.style.transform='translate('+(drag.x+12)+'px,'+(drag.y+10)+'px)';cancelAnimationFrame(frame);hit()}
 })
 zone.addEventListener('pointerup',e=>stop(e,true))
 zone.addEventListener('pointercancel',e=>stop(e,false))
 zone.addEventListener('lostpointercapture',e=>stop(e,false))
 zone.addEventListener('pointerleave',e=>{if(!drag?.ghost)stop(e,false)})
 zone.addEventListener('keydown',e=>{if(e.key==='Escape')stop(null,false)})
}

