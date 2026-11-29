const poseDialog=$("pose-editor");
const poseWorld=$("pose-world");
const poseScreen=$("pose-screen");
const poseProgress=$("pose-progress");
const poseCurves=[["ease","缓入缓出"],["linear","匀速"],["ease-out","快速到位"],["ease-in","渐快"]];
let poseWork;
let poseFrame;
let poseZoom=1;
const poseDuration=pose=>clamp(number(pose.duration,570),100,6000);
const poseEasing=pose=>poseCurves.some(([key])=>key===pose.easing)?pose.easing:"ease";
const poseStretch=pose=>({x:clamp(number(pose.scale,1)*number(pose.stretchX,1),.1,6),
  y:clamp(number(pose.scale,1)*number(pose.stretchY,1),.1,6)});

function openPoseEditor(index) {
  const anchor=activeDraftAnchor();
  const pose=anchor.poses[index];
  const layer=drafting.scene.layers.find(layer=>layer.id===pose.target);
  if (!layer) { readingMessage.textContent="先选择要预演的拼贴图层。"; return; }
  poseWork={index,layer,pose:{...pose},scene:drafting.scene,anchor,items:new Map()};
  poseProgress.value="100";
  poseWorld.replaceChildren();
  for (const l of poseWork.scene.layers) {
    if (!l.visible) continue;
    const source=elements.get(l.id);
    if (!source) continue;
    const node=source.cloneNode(true);
    node.removeAttribute("tabindex");
    node.removeAttribute("role");
    node.style.transition="none";
    node.classList.toggle("pose-selected",l.id===layer.id);
    poseWorld.append(node);
    poseWork.items.set(l.id,node);
  }
  const guide=document.createElement("div");
  guide.className="pose-guide";
  const ghost=document.createElement("div");
  ghost.className="pose-ghost";
  ghost.textContent="起点";
  Object.assign(ghost.style,{left:layer.x+"px",top:layer.y+"px",width:layer.w+"px",height:layer.h+"px",
    transform:"rotate("+layer.rotate+"deg)"});
  poseWorld.append(guide,ghost);
  poseWork.guide=guide;
  poseDialog.showModal();
  resizePose();
  renderPoseControls();
  drawPose();
}

function resizePose() {
  if (!poseDialog.open || !poseWork) return;
  const {scene}=poseWork;
  poseZoom=Math.min(poseScreen.clientWidth/scene.width,poseScreen.clientHeight/scene.height);
  Object.assign(poseWorld.style,{width:scene.width+"px",height:scene.height+"px",
    left:(poseScreen.clientWidth-scene.width*poseZoom)/2+"px",top:(poseScreen.clientHeight-scene.height*poseZoom)/2+"px",
    transform:"scale("+poseZoom+")",background:scene.background});
}
function renderPoseControls() {
  const p=poseWork.pose;
  const prop=(name,key,value,options)=>field(name,key,value,{...options,scope:"visual-pose"});
  const num=(name,key,value,min,max,step=1)=>prop(name,key,value,{type:"number",min,max,step});
  $("pose-controls").innerHTML='<p class="muted">虚线框是起点。拖动画布上的选中碎片，或拖动进度条逐段检查。</p>'+
    grid(num("水平位移","x",p.x,-4000,4000),num("垂直位移","y",p.y,-4000,4000),
      num("旋转角","rotate",p.rotate,-360,360),num("色相偏移","hue",p.hue,-360,360),
      num("缩放倍数","scale",p.scale,.2,3,.05),num("时长（毫秒）","duration",poseDuration(p),100,6000,10),
      num("横向拉伸","stretchX",p.stretchX??1,.2,3,.05),num("纵向拉伸","stretchY",p.stretchY??1,.2,3,.05))+
    prop("速度曲线","easing",poseEasing(p),{list:poseCurves})+
    '<div class="actions"><button id="pose-at-start">看起点</button><button id="pose-at-end">看终点</button></div>';
}
function previewMove(progress,easing) {
  if (easing==="linear") return progress;
  const controls={ease:[.25,.1,.25,1],"ease-in":[.42,0,1,1],"ease-out":[0,0,.58,1]};
  const [x1,y1,x2,y2]=controls[easing] ?? controls.ease;
  const cubic=(t,a,b)=>3*(1-t)**2*t*a+3*(1-t)*t*t*b+t**3;
  let low=0,high=1;
  for (let i=0;i<14;i++){const t=(low+high)/2;if(cubic(t,x1,x2)<progress)low=t;else high=t;}
  return cubic((low+high)/2,y1,y2);
}
function drawPose(elapsed) {
  if (!poseWork) return;
  const {pose,layer,anchor,scene,items,guide}=poseWork;
  const patches=anchor.poses.map((item,i)=>i===poseWork.index?pose:item);
  const time=elapsed ?? number(poseProgress.value)/100*Math.max(...patches.map(poseDuration));
  for (const patch of patches) {
    const item=items.get(patch.target);
    const base=scene.layers.find(l=>l.id===patch.target);
    if (!item || !base) continue;
    const fraction=clamp(time/poseDuration(patch),0,1);
    const t=previewMove(fraction,poseEasing(patch));
    const stretch=poseStretch(patch);
    Object.assign(item.style,{left:base.x+patch.x*t+"px",top:base.y+patch.y*t+"px",
      transform:"rotate("+(base.rotate+patch.rotate*t)+"deg) scale("+(1+(stretch.x-1)*t)+","+(1+(stretch.y-1)*t)+")"});
    item.firstElementChild.style.filter="hue-rotate("+(base.hue+patch.hue*t)+"deg)";
  }
  const dx=number(pose.x),dy=number(pose.y);
  Object.assign(guide.style,{left:layer.x+layer.w/2+"px",top:layer.y+layer.h/2+"px",
    width:Math.hypot(dx,dy)+"px",transform:"rotate("+Math.atan2(dy,dx)+"rad)"});
  $("pose-percent").textContent=poseProgress.value+"%";
}

$("pose-controls").addEventListener("input",event=>{
  const input=event.target,{prop}=input.dataset;
  if (!prop || input.value==="") return;
  poseWork.pose[prop]=readValue(input);
  drawPose();
});
$("pose-controls").addEventListener("click",event=>{
  if (!["pose-at-start","pose-at-end"].includes(event.target.id)) return;
  cancelAnimationFrame(poseFrame);
  poseProgress.value=event.target.id==="pose-at-start"?"0":"100";
  drawPose();
});
poseProgress.addEventListener("input",()=>{cancelAnimationFrame(poseFrame);drawPose();});
$("pose-play").addEventListener("click",()=>{
  cancelAnimationFrame(poseFrame);
  const start=performance.now();
  const duration=Math.max(poseDuration(poseWork.pose),...poseWork.anchor.poses.map(poseDuration));
  const play=now=>{
    const elapsed=Math.min(now-start,duration);
    poseProgress.value=String(Math.round(100*elapsed/duration));
    drawPose(elapsed);
    if(elapsed<duration)poseFrame=requestAnimationFrame(play);
  };
  poseFrame=requestAnimationFrame(play);
});
let poseDrag;
poseWorld.addEventListener("pointerdown",event=>{
  if (!event.target.closest(".pose-selected") || !event.isPrimary || event.button !== 0) return;
  cancelAnimationFrame(poseFrame);
  poseDrag={id:event.pointerId,x:event.clientX,y:event.clientY,dx:poseWork.pose.x,dy:poseWork.pose.y};
  poseProgress.value="100";drawPose();
  poseWorld.setPointerCapture(event.pointerId);
});
poseWorld.addEventListener("pointermove",event=>{
  if(poseDrag?.id!==event.pointerId || !poseZoom)return;
  poseWork.pose.x=Math.round(poseDrag.dx+(event.clientX-poseDrag.x)/poseZoom);
  poseWork.pose.y=Math.round(poseDrag.dy+(event.clientY-poseDrag.y)/poseZoom);
  drawPose();
  for(const key of ["x","y"]) $("pose-controls").querySelector('[data-prop="'+key+'"]').value=poseWork.pose[key];
});
poseWorld.addEventListener("lostpointercapture",()=>{poseDrag=undefined;});
$("pose-save").addEventListener("click",()=>{
  Object.assign(activeDraftAnchor().poses[poseWork.index],poseWork.pose);
  poseDialog.close();
  renderReadingEditor();
  readingMessage.textContent="拼贴起止姿态已保存到当前批注。";
});
$("pose-cancel").addEventListener("click",()=>poseDialog.close());
poseDialog.addEventListener("close",()=>{cancelAnimationFrame(poseFrame);poseWork=undefined;poseDrag=undefined;});
new ResizeObserver(resizePose).observe(poseScreen);
