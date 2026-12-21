const floatKey=new URLSearchParams(location.search).get('wmLeft')
function panelRail(node,side,send){
 let bar=document.createElement('div');bar.className='panelRail'
 bar.innerHTML='<strong title="按住拖动，放开定位">⠿ 拖动</strong><div class="railZoom" role="group" aria-label="面板缩放"><button aria-label="缩小面板">−</button><button title="重置缩放">100%</button><button aria-label="放大面板">+</button></div><button class="railHome">归位</button>'
 node.before(bar)
 let [handle,zoomGroup,home]=bar.children
 home.title='恢复本栏宽度、位置和缩放'
 let [less,percent,more]=zoomGroup.children
 let store='wm/panel/zoom/'+side,zoom=100
 try{zoom=Number(localStorage.getItem(store))||100}catch{}
 function scale(n){zoom=Math.max(75,Math.min(125,n));node.style.zoom=zoom+'%';percent.textContent=zoom+'%';try{localStorage.setItem(store,zoom)}catch{}}
 function adjust(n){scale(n);send({zoom})}
 bar.syncZoom=scale;scale(zoom);less.onclick=()=>adjust(zoom-5);more.onclick=()=>adjust(zoom+5);percent.onclick=()=>adjust(100)
 home.onclick=()=>{scale(100);send({home:true,zoom})}
 let anchor
 handle.onpointerdown=e=>{
 if(e.button)return
 anchor=[e.screenX,e.screenY]
 if(e.isTrusted)handle.setPointerCapture(e.pointerId)
 }
 function delta(e){return {dx:Math.round(e.screenX-anchor[0]),dy:Math.round(e.screenY-anchor[1])}}
 handle.onpointermove=e=>{
 if(!anchor)return
 let {dx,dy}=delta(e);handle.textContent=(dx>=0?'+':'')+dx+' , '+dy
 }
 handle.onpointerup=e=>{
 if(!anchor)return
 let d=delta(e);anchor=null;handle.textContent='⠿ 拖动'
 if(Math.abs(d.dx)+Math.abs(d.dy)>4)send(d)
 }
 handle.onpointercancel=handle.onlostpointercapture=()=>{anchor=null;handle.textContent='⠿ 拖动'}
 bar.append(roomAppearanceControls(()=>send({balance:true})),roomResizeHandle(side,resize=>send({resize})))
 return bar
}
// Keep the action iframe as the single authoritative controller. Float only public controls.
function bindPerformanceKeys(root){
 document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.repeat||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||!/^([1-8])$/.test(e.key))return
  if(root.hidden||!root.matches('.director.layer-live:not(.parked)')||document.querySelector('dialog[open]')||e.target.isContentEditable||e.target.closest('input,select,textarea,[role=textbox]'))return
  const pad=root.querySelector('.padExpanded')
  if(!pad?.querySelector('button[aria-pressed=true]'))return
  const b=pad.querySelector('[data-pad="'+e.key+'"]')
  if(!b||b.disabled||!b.getClientRects().length)return
  e.preventDefault();b.click()
 })
}
function detachedLeft(){
 document.body.replaceChildren();document.body.className='panelBody'
 let root=document.createElement('article');root.id='squad';root.className='dockLeft split wj-popover';document.body.append(root)
 let ch=new BroadcastChannel('wm-float-'+floatKey),post=data=>ch.postMessage(data)
 bindPerformanceKeys(root)
 panelRail(root,'left',d=>post({move:d}))
 let down=false,pending=null,origin={x:20,y:56}
 bindSkillDrag(root,origin,skill=>post({skill}))
 function show(data){
 if(down){pending=data;return}
 let scroll=[...root.querySelectorAll('.camp,.tickets')].map(el=>[el.scrollTop,el.scrollLeft])
 let fragment=document.createRange().createContextualFragment(data.html)
 for(let cls of ['layer-config','layer-log','layer-live','simple','director','passenger','hasInbox'])root.classList.toggle(cls,data.flags?.includes(cls));root.dataset.skin=data.skin||0;root.replaceChildren(fragment)
 root.querySelectorAll('.camp,.tickets').forEach((el,i)=>{if(scroll[i]){el.scrollTop=scroll[i][0];el.scrollLeft=scroll[i][1]}})
 root.querySelectorAll('[data-command]').forEach(el=>{
 el.onclick=e=>{e.preventDefault();post({command:el.dataset.command})}
 })
 root.querySelectorAll('.unit').forEach(el=>el.onmouseenter=()=>post({hover:el.dataset.id}))
 let zone=root.querySelector('.columns')
 if(zone)bindDrag(zone,'.head','.unit',(a,b)=>post({drag:[a.dataset.id,b.dataset.id]}))
 }
 root.addEventListener('pointerdown',()=>down=true,true)
 for(let name of ['pointerup','pointercancel','blur'])window.addEventListener(name,()=>setTimeout(()=>{down=false;if(pending){let p=pending;pending=null;show(p)}},75))
 ch.onmessage=({data})=>{if(data.html){Object.assign(origin,data.where);show(data)}}
 root.addEventListener('hoverdrop',e=>post({aim:e.detail}));post({ready:true})
}
function floatingController(obr,root,mainSize,resizeLeft,scaleFrame,reframe){
 document.body.classList.add('panelBody')
 let float=false,bc=null,frame=0,commands=new Map(),ids=new WeakMap(),serial=0
 let where={x:20,y:56},key='cn.westmarch.left.'+crypto.randomUUID()
 let rail=panelRail(root,'left',d=>move(d))
 let pin=document.createElement('button');pin.className='returnPin';pin.textContent='↤ 调度台归位';pin.hidden=true;root.before(pin)
 let sheet=root.querySelector('#sheet')
 function mirror(){
 frame=0;if(!float||!bc)return
 let snap=document.createElement('div');commands.clear()
 for(let source of root.children){
 if(!source.matches('.bar:not(#match),.dispatch,.columns,.roleDesk,.toolsBar,.routeCard,.tacticStrip'))continue
 let clone=source.cloneNode(true),els=clone.querySelectorAll('button,input')
 source.querySelectorAll('button,input').forEach((real,j)=>{
 let n=els[j]
 if(!ids.has(real))ids.set(real,++serial)
 let code=ids.get(real);commands.set(code,real);n.dataset.command=code
 if(real.type==='checkbox')n.toggleAttribute('checked',real.checked)
 })
 snap.append(clone)
 }
 bc.postMessage({html:snap.innerHTML,where,flags:[...root.classList],skin:root.dataset.skin})
 }
 function update(){if(float&&!frame)frame=requestAnimationFrame(mirror)}
 new MutationObserver(update).observe(root,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['hidden','disabled','class']})
 root.addEventListener('change',update)
 async function fit(){
 const watch=root.classList.contains('watchClash')&&!float&&!sheet.open
 let compact=(float||watch)&&!sheet.open
 pin.textContent=watch?'展开面板':'↤ 调度台归位'
 pin.hidden=!compact;root.classList.toggle('parked',compact);rail.hidden=float||watch||root.hidden
 if(!root.hidden){
 let size=mainSize()
 await Promise.all([obr.action.setWidth(compact?146:size.width),obr.action.setHeight(compact?44:size.height)]).catch(()=>{})
 }
 }
 new MutationObserver(fit).observe(sheet,{attributes:true,attributeFilter:['open']})
 async function restore(){
 let had=!!bc;bc?.close();bc=null;float=false
 await fit();if(had)await obr.popover.close(key).catch(()=>{})
 }
 pin.onclick=()=>root.classList.contains('watchClash')&&!float?root.dispatchEvent(new Event('leaveWatch')):restore()
 async function fitFloating(){
 if(!float)return fit()
 const s=mainSize()
 if(where.x+s.width>s.w-12)return move({dx:0,dy:0})
 const current=bc
 try{await Promise.all([obr.popover.setWidth(key,s.width),obr.popover.setHeight(key,Math.min(s.height,s.h-where.y-12))])}
 catch{if(float&&current===bc)return move({dx:0,dy:0})}
 }
 async function move(d){
 if(d.balance||d.home)return reframe(d.balance?'both':'left')
 if(Number.isFinite(d.zoom)){
  rail.syncZoom(d.zoom);scaleFrame(d.zoom);return fitFloating()
 }
 if(Number.isFinite(d.resize)){
  if(resizeLeft(d.resize))return fitFloating()
  return
 }
 let size=mainSize()
 if(!size.w||!root.classList.contains('split')){rail.querySelector('strong').textContent='先开双侧';return}
 where.x=Math.min(size.w-size.width-12,Math.max(12,(float?where.x:20)+d.dx))
 where.y=Math.min(size.h-245,Math.max(12,(float?where.y:56)+d.dy))
 if(bc){bc.close();await obr.popover.close(key).catch(()=>{})}
 let token=crypto.randomUUID(),local=new BroadcastChannel('wm-float-'+token),ready=false
 bc=local
 local.onmessage=({data})=>{
 if(bc!==local)return
 if(data.ready){ready=true;float=true;fit();update()}
 if(data.move)move(data.move)
 if(data.command){commands.get(+data.command)?.click();update()}
 let row=id=>[...root.querySelectorAll('.unit')].find(n=>n.dataset.id===id)
 if(data.hover)row(data.hover)?.onmouseenter?.()
 if(data.aim)root.dispatchEvent(new CustomEvent('hoverdrop',{detail:data.aim}))
 if(data.skill)root.dispatchEvent(new CustomEvent('skilldrop',{detail:data.skill}))
 if(data.drag)root.dispatchEvent(new CustomEvent('floatdrop',{detail:data.drag}))
 }
 try{
 await obr.popover.open({id:key,url:'/index.html?wmLeft='+token,width:size.width,height:Math.min(size.height,size.h-where.y-12),anchorReference:'POSITION',anchorPosition:{left:where.x,top:where.y},transformOrigin:{horizontal:'LEFT',vertical:'TOP'},disableClickAway:true})
 setTimeout(()=>{if(bc===local&&!ready)restore()},3500)
 }catch{restore()}
 }
 window.addEventListener('pagehide',restore)
 return {restore,fit,fitFloating,resetZoom:()=>rail.syncZoom(100),floating:()=>float,
  origin:()=>float?where:{x:20,y:56}}
}
