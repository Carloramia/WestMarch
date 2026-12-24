const roomAppearanceKey = 'wm/panel/appearance'
const roomAppearanceOptions = [['obsidian','暗色石板'],['paper','宣纸'],['black-chapter','黑之章']]

function roomPreference(key,fallback){
 try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}
}
function saveRoomPreference(key,value){
 try{localStorage.setItem(key,JSON.stringify(value))}catch{}
}
function applyRoomAppearance(value=roomPreference(roomAppearanceKey,{}).theme){
 const root=document.documentElement
 if(root.classList.contains('mapFX'))return
 const theme=roomAppearanceOptions.some(([id])=>id===value)?value:'obsidian'
 root.dataset.wjTheme=theme
 root.dataset.theme=theme==='paper'?'paper':'night'
 document.querySelectorAll('select[data-room-look="theme"]').forEach(input=>input.value=theme)
}
function roomAppearanceControls(balance){
 const block=document.createElement('details')
 block.className='roomAppearance'
 const summary=document.createElement('summary')
 summary.textContent='外观'
 const settings=document.createElement('div')
 settings.className='roomAppearanceSettings'
 const label=document.createElement('label')
 label.textContent='配色'
 const input=document.createElement('select')
 input.dataset.roomLook='theme'
 roomAppearanceOptions.forEach(([id,name])=>input.add(new Option(name,id)))
 input.value=document.documentElement.dataset.wjTheme
 input.onchange=()=>{
  saveRoomPreference(roomAppearanceKey,{theme:input.value})
  applyRoomAppearance(input.value)
 }
 label.append(input)
 settings.append(label)
 if(typeof wjArtControl==='function')settings.append(wjArtControl())
 if(typeof wjCinemaControl==='function')settings.append(wjCinemaControl())
 if(balance){
  const reset=document.createElement('button')
  reset.type='button';reset.className='resetPaneLayout';reset.textContent='双栏归位'
  reset.title='恢复两栏的推荐宽度、位置和 100% 缩放'
  reset.onclick=()=>{block.open=false;balance()}
  settings.append(reset)
 }
 block.append(summary,settings)
 block.addEventListener('keydown',event=>{
  if(event.key!=='Escape'||!block.open)return
  event.stopPropagation()
  block.open=false
  summary.focus()
 })
 return block
}

const roomSplitBreakpoint=920
const roomPanelTop=56
// Base widths are measured at 100%. A 260px layout can still be zoomed to 75%.
const roomMinPane=260,roomMinFrame=200,roomMaxPane=520
const roomMapClearance=360
const roomPaneKey=(side,gm=false)=>(gm?'wm/panel/gm/width/':'wm/panel/width/')+side
const clampRoomPane=width=>Math.max(roomMinPane,Math.min(roomMaxPane,width))
function resetPaneSize(side,gm=false){
 try{localStorage.removeItem(roomPaneKey(side,gm));localStorage.removeItem(roomPaneKey(side,gm)+'/viewport');localStorage.removeItem('wm/panel/zoom/'+side)}catch{}
}
function roomPaneSizes(viewportWidth,gm=false){
 const preferred=w=>Math.max(roomMinPane,Math.min(440,Math.round(Math.min((w-roomMapClearance)*.31,248+w*.04375)/4)*4))
 // Reserve the map before sharing the remaining space between the two desks.
 const gmWidth=viewportWidth<=roomSplitBreakpoint?440:Math.min(480,192+viewportWidth/8,(viewportWidth-roomMapClearance)*.39)
 const target=gm?clampRoomPane(4*Math.round(gmWidth/4)):preferred(viewportWidth)
 const get=side=>Number(roomPreference(roomPaneKey(side,gm),target))||target
 let left=get('left'),right=get('right')
 // Migrate the old max/min pair together. Keep usable hand-adjusted widths.
 if(Math.min(left,right)<roomMinPane&&Math.max(left,right)>=roomMaxPane){
  left=right=target
  try{for(const side of ['left','right'])localStorage.removeItem(roomPaneKey(side,gm))}catch{}
 }
 function adapted(side,width){
  const key=roomPaneKey(side,gm)
  if(!roomPreference(key,0))return target
  const from=Number(roomPreference(key+'/viewport',0))
  if(!(from>0)){saveRoomPreference(key+'/viewport',viewportWidth);return clampRoomPane(width)}
  // Never compound rounding as the window is resized back and forth.
  return clampRoomPane(Math.round(clampRoomPane(width)*Math.sqrt(viewportWidth/from)))
 }
 left=adapted('left',left);right=adapted('right',right)
 if(viewportWidth<=roomSplitBreakpoint)return {width:Math.min(left,Math.max(roomMinFrame,viewportWidth-24)),rightWidth:right}
 const extra=left+right-2*roomMinPane
 const shrink=extra ? Math.max(0,Math.min(1,(viewportWidth-roomMapClearance-2*roomMinPane)/extra)) : 1
 return {
  width:Math.floor(roomMinPane+(left-roomMinPane)*shrink),
  rightWidth:Math.floor(roomMinPane+(right-roomMinPane)*shrink),
 }
}

function roomResizeHandle(side,resize){
 const handle=document.createElement('span')
 handle.className='roomGutter'
 handle.tabIndex=0
 handle.setAttribute('role','separator')
 handle.setAttribute('aria-orientation','vertical')
 handle.setAttribute('aria-label',side==='left'?'调整左栏宽度':'调整右栏宽度')
 handle.title='拖动调整栏宽'
 const sign=side==='left'?1:-1
 let drag
 handle.onpointerdown=event=>{
  if(event.button!==0||drag)return
  drag={id:event.pointerId,x:event.screenX}
  handle.setPointerCapture(event.pointerId)
  handle.classList.add('active')
 }
 handle.onpointerup=event=>{
  if(drag?.id!==event.pointerId)return
  const delta=Math.round((event.screenX-drag.x)*sign)
  if(delta)resize(delta)
 }
 handle.onlostpointercapture=()=>{
  drag=null
  handle.classList.remove('active')
 }
 handle.onkeydown=event=>{
  if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return
  event.preventDefault()
  if(event.repeat)return
  resize((event.key==='ArrowRight'?1:-1)*sign*(event.shiftKey?40:10))
 }
 return handle
}

applyRoomAppearance()
window.addEventListener('storage',event=>{if(event.key===roomAppearanceKey)applyRoomAppearance()})
