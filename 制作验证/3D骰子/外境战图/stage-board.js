// GM-only storyboard. A local drawing never moves a token or plays a room cue.
const stageLayers=['雾','干花','余火','血色']
const stageStrength=n=>n<=0?'关':n<36?'轻':n<68?'中':'浓'
function stageMixLabel(layers){
 return stageLayers.map((label,i)=>layers[i]>0?label+' · '+stageStrength(layers[i]):'').filter(Boolean).join('　')||'无持续效果'
}
// Keep preview lighting constant so layer strength and movement are distinguishable.
function sampleLandscape(canvas){
 const {width:w,height:h}=canvas,c=canvas.getContext('2d')
 c.save();c.translate(w*.59,h*.46)
 const halo=c.createRadialGradient(0,0,0,0,0,w*.68)
 halo.addColorStop(0,'#463b30');halo.addColorStop(.52,'#252426');halo.addColorStop(1,'#0c0d11')
 c.fillStyle=halo;c.fillRect(-w,-h,w*2,h*2)
 c.strokeStyle='#d0b48055';c.lineWidth=1.5
 for(const r of [.18,.31,.34,.42,.43,.68]){
  c.beginPath();c.arc(0,0,h*r,0,Math.PI*2);c.stroke()
 }
 for(let i=0;i<96;i++){
  c.rotate(Math.PI/48)
  c.beginPath();c.moveTo(0,h*.42);c.lineTo(0,h*(i%8?.39:.34));c.stroke()
  if(i%12===0){
   c.beginPath();c.moveTo(0,h*.32);c.lineTo(-h*.035,h*.08)
   c.lineTo(0,0);c.lineTo(h*.035,h*.08);c.closePath();c.stroke()
  }
 }
 c.restore()
}
function stageMonitor(node,send){
 const box=document.createElement('section')
 box.className='shotMonitor';box.hidden=true
 box.innerHTML=`<div class="shotHead"><b>分镜预览</b><span>仅本机</span></div>
 <div class="shotFrame"><canvas width="800" height="410"></canvas><div class="shotTop"><span></span><button type="button">重看动效</button></div><p></p></div>
 <div class="shotHeading"><small></small><strong></strong></div>
 <div class="shotFacts"></div><div class="shotHead"><b>步骤顺序</b><span>点选切换</span></div>
 <div class="shotTrack"></div><small class="shotExplain"></small>`
 const q=s=>box.querySelector(s),canvas=q('canvas'),ctx=canvas.getContext('2d')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let image,shot,timer,stamp,origin
 function frame(){
  const elapsed=performance.now()-origin
  const time=reduced.matches?950:elapsed
  ctx.drawImage(image,0,0)
  paintVillage(ctx,800,410,{layers:shot.layers,speed:1},time+1800)
  paintFront(ctx,800,410,shot.front,time+1800)
  if(shot.fx)stageTitle(ctx,800,410,{onlyEffect:true,start:Date.now()-time,effect:shot.fx})
  if(elapsed>5400||reduced.matches)clearInterval(timer)
 }
 function play(){
  clearInterval(timer)
  if(!shot)return
  origin=performance.now()
  timer=setInterval(frame,65);frame()
 }
 q('.shotTop button').onclick=play
 window.addEventListener('pagehide',()=>clearInterval(timer))
 return data=>{
  const next=data?JSON.stringify(data):''
  if(next===stamp)return
  stamp=next
  const entering=!shot&&data
  shot=data
  node.classList.toggle('isStoryboarding',!!data)
  if(!shot){clearInterval(timer);box.remove();return}
  if(!image){
   image=document.createElement('canvas');image.width=800;image.height=410;sampleLandscape(image)
  }
  if(entering){node.querySelector('.dockTitle').after(box);box.hidden=false;node.scrollTop=0}
  q('.shotHead span').textContent=shot.privateOnly?'仅主持人提词':'仅本机'
  q('.shotExplain').textContent=shot.privateOnly?'本场遵循仅战斗演出的限制。回到「表现」推进提词，玩家不会看到这些内容。':'仅预览效果，不更换地图。点选只切换草稿，正式演出需回到「表现」执行。'
  q('.shotTop span').textContent=shot.actor
  q('.shotFrame p').textContent=shot.caption
  q('.shotFrame p').hidden=!shot.caption
  q('.shotHeading small').textContent=shot.name+'　/　第 '+(shot.index+1)+' 步'
  q('.shotHeading strong').textContent=shot.title
  const facts=q('.shotFacts');facts.replaceChildren()
  for(const [key,value] of [['布景',shot.scene],['氛围',stageMixLabel(shot.layers)],['天气',shot.front?.kind||'无'],['声音',shot.music],['登场',shot.fx||'无动效'],['推进',shot.pace]]){
   seqNode(facts,'span','',key);seqNode(facts,'b','',value)
  }
  const track=q('.shotTrack');track.replaceChildren()
  shot.titles.forEach((title,i)=>{
   const b=seqButton(track,'',()=>send({type:'shotPick',index:i,key:shot.key}))
   seqNode(b,'i','',String(i+1).padStart(2,'0'));seqNode(b,'span','',title)
   b.setAttribute('aria-pressed',String(i===shot.index))
  })
  const selected=track.children[shot.index]
  if(selected)track.scrollTop=Math.max(0,selected.offsetTop-track.offsetTop-40)
  play()
 }
}

// Textual presets adjust one layer at a time. Untouched values retain their exact amounts.
function mixSwitch(parent,read,change,includeOff=true){
 const bar=seqNode(parent,'div','mixSwitch')
 for(const [v,label] of [[0,'关'],[20,'轻'],[50,'中'],[82,'浓']]){
  if(!includeOff&&!v)continue
  seqButton(bar,label,()=>{change(v);paint()})
 }
 function paint(){for(const b of bar.children)b.setAttribute('aria-pressed',String(b.textContent===stageStrength(read())))}
 paint()
 return paint
}
