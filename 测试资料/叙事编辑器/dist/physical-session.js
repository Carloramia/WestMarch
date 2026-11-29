const worldMenu=$("world-menu");
const depositText=$("deposit-text");
const worldStatus=$("world-status");
const pointerTool=$("world-pointer");
let armedDeposit=false;
let lastSweep;

function isPhysicsPaused() {
  return Boolean(runtime?.pausedPages.has(runtime.current));
}
function renderPhysicsControls() {
  const groups=[...(physicsWorld?.groups.values()??[])];
  const paused=isPhysicsPaused();
  $("pause-physics").textContent=paused?"继续物理":"暂停物理";
  $("step-physics").disabled=!paused || !groups.length;
  $("undo-drop").disabled=!groups.some(group=>group.key==="@drop");
  $("world-stats").textContent="本页 "+groups.reduce((n,group)=>n+group.items.length,0)+" 个字块 · "+
    groups.filter(group=>group.detached).length+" 批落字"+(paused?" · 已暂停":"");
}

function reportPhysics(message) {
  worldStatus.textContent=message;
  say(message);
}
function enableWorldTools() {
  const playable=Boolean(runtime);
  const canDeposit=playable && (!embeddedStory || viewScene().freeDrop);
  worldMenu.hidden=!playable || (Boolean(embeddedStory) && !project.scenes.some(scene=>scene.freeDrop));
  $("deposit-tools").hidden=!canDeposit;
  if(!playable)worldMenu.open=false;
  armDeposit(false);
  lastSweep=undefined;
  renderPhysicsControls();
}
function armDeposit(armed) {
  armedDeposit=armed;
  stage.classList.toggle("drop-armed",armed);
  $("drop-at-point").setAttribute("aria-pressed",String(armed));
}
function visibleDropText() {
  const text=depositText.value.trim();
  if(!text){reportPhysics("先输入要投放的文字。");depositText.focus();}
  return text;
}
function addDroppedText(text, point) {
  if(!runtime || !text)return;
  const scene=viewScene();
  const measure=document.createElement("span");
  measure.className="physics-measure";
  measure.textContent=text;
  measure.style.maxWidth=Math.max(60,scene.width-45)+"px";
  stage.append(measure);
  const runs=textRuns(measure,"glyph");
  measure.remove();
  if(!runs.length)return;
  const x0=Math.min(...runs.map(run=>run.x));
  const x1=Math.max(...runs.map(run=>run.x+run.w));
  const y0=Math.min(...runs.map(run=>run.y));
  const left=clamp(point.x-(x1-x0)/2,8,Math.max(8,scene.width-(x1-x0)-8));
  const top=clamp(point.y,6,Math.max(6,scene.height-28));
  for(const run of runs){
    run.x=left+run.x-x0;
    run.y=top+run.y-y0;
    run.style.lineHeight=run.h+"px";
  }
  const batch=uid();
  const config=physicsConfig(null,{preset:"splatter",finish:"hold",force:.38,
    gravityMode:"custom",gravity:.85,bounce:.16,air:.055,seed:Date.now()});
  insertPhysicsGroup("@drop",batch,config,runs,{persistent:true,detached:true});
  if(physicsWorld?.groups.has(batch))reportPhysics("已投放 "+runs.length+" 个字块。");
}
function depositReadingMark(layer,anchor,mark) {
  const config=physicsConfig(layer,{preset:anchor.physicsPreset||layer.physics?.preset||"splatter",finish:"hold"});
  const runs=textRuns(mark,config.unit);
  for(const run of runs)run.style.lineHeight=run.h+"px";
  const reaction=anchor.poseOn ? {layer:layer.id,anchor:anchor.id,target:anchor.poseOn}:undefined;
  insertPhysicsGroup(layer.id,uid(),config,runs,{persistent:true,detached:true,reaction});
}

$("drop-text-form").addEventListener("submit",event=>{
  event.preventDefault();
  const text=visibleDropText();
  if(!text)return;
  armDeposit(false);
  addDroppedText(text,{x:viewScene().width/2,y:35+Math.max(0,viewport.scrollTop-23)/scale});
});
$("drop-at-point").addEventListener("click",()=>{
  if(armedDeposit){armDeposit(false);return;}
  if(!visibleDropText())return;
  armDeposit(true);
  worldMenu.open=false;
  reportPhysics("点画布上的位置投放。按 Esc 取消。");
});
stage.addEventListener("click",event=>{
  if(!armedDeposit || !runtime)return;
  event.preventDefault();
  event.stopImmediatePropagation();
  armDeposit(false);
  addDroppedText(visibleDropText(),stagePoint(event.clientX,event.clientY));
},true);
document.addEventListener("keydown",event=>{
  if(event.key==="Escape" && armedDeposit)armDeposit(false);
});
pointerTool.addEventListener("change",()=>{
  lastSweep=undefined;
  reportPhysics(pointerTool.value==="brush"?"移动鼠标即可拨动字块。按住仍可拖拽。":"按住字块可以拖动，松手后会继续运动。");
});
$("pause-physics").addEventListener("click",()=>{
  if(!runtime)return;
  const paused=isPhysicsPaused();
  if(paused)runtime.pausedPages.delete(runtime.current);
  else runtime.pausedPages.add(runtime.current);
  if(physicsWorld){physicsWorld.accumulator=0;physicsWorld.steps=0;physicsWorld.last=performance.now();}
  lastSweep=undefined;
  renderPhysicsControls();
  reportPhysics(paused?"物理已继续。":"物理已暂停，可以逐帧检查。新投放的字会在恢复或步进后开始运动。");
});
$("step-physics").addEventListener("click",()=>{
  if(physicsWorld && isPhysicsPaused())physicsWorld.steps=Math.min(physicsWorld.steps+1,20);
});
$("undo-drop").addEventListener("click",()=>{
  const last=[...(physicsWorld?.groups??[])].findLast(([,group])=>group.key==="@drop");
  if(!last)return;
  const [id,group]=last;
  const count=group.items.length;
  finishPhysicsGroup(physicsWorld,id);
  reportPhysics("已收回最近投放的 "+count+" 个字块。");
});
stage.addEventListener("pointerleave",()=>{lastSweep=undefined;});
stage.addEventListener("pointermove",event=>{
  if(!physicsWorld || !runtime || isPhysicsPaused() || pointerTool.value!=="brush" || armedDeposit || event.buttons ||
    event.pointerType==="touch" || event.target.closest("#annotation-card")) {lastSweep=undefined;return;}
  const point=stagePoint(event.clientX,event.clientY);
  const last=lastSweep;
  lastSweep=point;
  if(!last)return;
  const dx=point.x-last.x,dy=point.y-last.y,distance=Math.hypot(dx,dy);
  if(distance<2 || distance>280)return;
  for(const group of physicsWorld.groups.values()){
    if(group.config.pointer==="none")continue;
    for(const {body,w,h} of group.items){
      if(body.isStatic)continue;
      const startX=body.position.x-last.x,startY=body.position.y-last.y;
      const pos=clamp((startX*dx+startY*dy)/distance**2,0,1);
      const radius=23+Math.min(28,Math.max(w,h)/2);
      const separation=Math.hypot(startX-pos*dx,startY-pos*dy);
      if(separation>=radius)continue;
      const power=(1-separation/radius)*Math.min(.85,11/distance);
      Matter.Sleeping.set(body,false);
      const v=Matter.Body.getVelocity(body);
      Matter.Body.setVelocity(body,{x:clamp(v.x+dx*power,-24,24),y:clamp(v.y+dy*power,-24,24)});
    }
  }
},true);
function restorePageText() {
  if(!physicsWorld)return;
  for(const [key,group] of physicsWorld.groups)if(!group.detached)finishPhysicsGroup(physicsWorld,key);
}
$("clear-deposits").addEventListener("click",()=>{
  if(!physicsWorld || ![...physicsWorld.groups.values()].some(group=>group.detached)){
    reportPhysics("本页没有散落的文字。");return;
  }
  if(!confirm("清掉本页的落字？正文和已采用的读法会保留。"))return;
  for(const [key,group] of physicsWorld.groups)if(group.detached)finishPhysicsGroup(physicsWorld,key);
  reportPhysics("本页落字已清理。");
});

function rememberPhysicalPage() {
  if(!runtime?.current)return;
  runtime.scrollPages.set(runtime.current,viewport.scrollTop/scale);
  const groups=[];
  for(const [id,group] of physicsWorld?.groups??[]){
    if(!group.persistent)continue;
    groups.push({id,key:group.key,config:group.config,detached:Boolean(group.detached),reaction:group.reaction,
      reacted:Boolean(group.reacted),runs:group.items.map(({body,run})=>{
        const v=Matter.Body.getVelocity(body);
        return {...run,state:{x:body.position.x,y:body.position.y,angle:body.angle,
          vx:v.x,vy:v.y,spin:Matter.Body.getAngularVelocity(body),sleep:body.isSleeping}};
      })});
  }
  if(groups.length)runtime.physicalPages.set(runtime.current,groups);
  else runtime.physicalPages.delete(runtime.current);
}
function restorePhysicalPage() {
  viewport.scrollTop=(runtime.scrollPages.get(runtime.current)??0)*scale;
  placePinned();
  for(const group of runtime.physicalPages.get(runtime.current)??[]){
    const source=group.detached?undefined:elements.get(group.key)?.firstElementChild;
    if(!group.detached && !source)continue;
    insertPhysicsGroup(group.key,group.id,physicsConfig(null,{...group.config,finish:"hold"}),group.runs,
      {source,persistent:true,detached:group.detached,reaction:group.reaction,reacted:group.reacted});
  }
}
function physicsWorkKey() {
  const shape=JSON.stringify(project);
  let hash=2166136261;
  for(let i=0;i<shape.length;i++)hash=Math.imul(hash^shape.charCodeAt(i),16777619);
  return (hash>>>0).toString(36);
}
function saveReadingProgress() {
  if(!runtime)return;
  rememberPhysicalPage();
  const state={kind:"waijing-progress",version:1,work:physicsWorkKey(),current:runtime.current,start:editScene,
    vars:[...runtime.vars],scenes:[...runtime.scenes].map(([id,map])=>[id,[...map]]),
    readings:[...runtime.readings].map(([id,map])=>[id,[...map].map(([id,values])=>[id,[...values]])]),
    fired:[...runtime.fired],physicalPages:[...runtime.physicalPages],scrollPages:[...runtime.scrollPages],
    pausedPages:[...runtime.pausedPages],pointer:pointerTool.value};
  const url=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:"application/json"}));
  const link=document.createElement("a");
  link.href=url;
  link.download="外境-试玩进度.json";
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  reportPhysics("已保存当前场景与落字状态。");
}
function readProgressPairs(rows,convert) {
  if(!Array.isArray(rows) || rows.length>4000)throw Error("存档记录无效");
  const map=new Map();
  for(const pair of rows){
    if(!Array.isArray(pair) || pair.length!==2 || typeof pair[0]!=="string" || map.has(pair[0]))throw Error("存档记录无效");
    map.set(pair[0],convert(pair[1],pair[0]));
  }
  return map;
}
const progressText=value=>{
  if(typeof value!=="string")throw Error("存档文字无效");
  return value;
};
function readProgressScene(value,id) {
  const scene=project.scenes.find(scene=>scene.id===id);
  if(!scene)throw Error("存档场景不存在");
  return scene;
}
function readDepositGroups(groups,sceneId) {
  const scene=readProgressScene(null,sceneId);
  if(!Array.isArray(groups) || groups.length>1600)throw Error("落字分组无效");
  const ids=new Set();
  let pieces=0;
  for(const group of groups){
    if(!group || typeof group.id!=="string" || ids.has(group.id) || typeof group.key!=="string" ||
       !group.config || !Object.hasOwn(physicalPresets,group.config.preset) ||
       !Array.isArray(group.runs) || group.runs.length>1200 ||
       (!group.detached && !scene.layers.some(l=>l.id===group.key)))throw Error("落字分组无效");
    ids.add(group.id);
    pieces+=group.runs.length;
    if(pieces>1600)throw Error("存档超过单页字块上限");
    for(const run of group.runs){
      if(!run || typeof run.text!=="string" ||
        !["x","y","w","h"].every(k=>Number.isFinite(run[k])) || run.w<=0 || run.h<=0 ||
        !run.state || !["x","y","angle","vx","vy","spin"].every(k=>Number.isFinite(run.state[k])) ||
        !run.style || !Object.entries(run.style).every(([k,v])=>
          ["fontFamily","fontSize","fontWeight","color","writingMode","lineHeight"].includes(k) && typeof v==="string"))throw Error("落字的坐标或样式无效");
    }
  }
  return groups;
}
function readProgress(data) {
  if(data?.kind!=="waijing-progress" || data.version!==1 || data.work!==physicsWorkKey())throw Error("请用同一版本的作品或项目打开这个进度");
  readProgressScene(null,data.start);
  readProgressScene(null,data.current);
  const scenes=readProgressPairs(data.scenes,(rows,id)=>{
    const scene=readProgressScene(null,id);
    return readProgressPairs(rows,(changes,layerId)=>{
      if(!scene.layers.some(l=>l.id===layerId) || !changes || Array.isArray(changes) || typeof changes!=="object")throw Error("存档图层无效");
      const state={};
      for(const key of ["x","y","hue","order","rotate","poseScaleX","poseScaleY","poseDuration"])if(Number.isFinite(changes[key]))state[key]=changes[key];
      for(const key of ["visible","blackout"])if(typeof changes[key]==="boolean")state[key]=changes[key];
      if(typeof changes.text==="string")state.text=changes.text;
      if(poseCurves.some(([key])=>key===changes.poseEasing))state.poseEasing=changes.poseEasing;
      if(typeof changes.windowPath==="string" && /^path\(evenodd,"[\dMHLVZ\s.\-]+"\)$/.test(changes.windowPath))state.windowPath=changes.windowPath;
      if(changes.windowHoles && typeof changes.windowHoles==="object"){
        state.windowHoles=Object.fromEntries(Object.entries(changes.windowHoles)
          .filter(([key,value])=>typeof value==="string" && /^[\dMLZ\s.\-]+$/.test(value)));
      }
      return state;
    });
  });
  const readings=readProgressPairs(data.readings,(rows,id)=>{
    const scene=readProgressScene(null,id);
    return readProgressPairs(rows,(values,layerId)=>{
      if(!scene.layers.some(l=>l.id===layerId))throw Error("存档正文无效");
      return readProgressPairs(values,progressText);
    });
  });
  if(!Array.isArray(data.fired) || !data.fired.every(value=>typeof value==="string"))throw Error("存档触发器无效");
  const scrollPages=readProgressPairs(data.scrollPages??[],(y,id)=>{
    readProgressScene(null,id);
    if(!Number.isFinite(y) || y<0)throw Error("存档阅读位置无效");
    return y;
  });
  const pausedPages=data.pausedPages??[];
  if(!Array.isArray(pausedPages) || pausedPages.some(id=>!project.scenes.some(scene=>scene.id===id)))throw Error("存档的暂停状态无效");
  return {current:data.current,vars:readProgressPairs(data.vars,progressText),scenes,readings,
    fired:new Set(data.fired),timers:[],scrollPages,pausedPages:new Set(pausedPages),physicalPages:readProgressPairs(data.physicalPages,readDepositGroups)};
}
$("save-progress").addEventListener("click",saveReadingProgress);
$("open-progress").addEventListener("click",()=>$("progress-file").click());
$("progress-file").addEventListener("change",async event=>{
  const input=event.target,file=input.files[0];
  input.value="";
  if(!file || !runtime)return;
  const activeSession=runtime;
  try{
    if(file.size>16000000)throw Error("存档文件过大");
    const data=JSON.parse(await file.text());
    if(runtime!==activeSession)return;
    const saved=readProgress(data);
    clearTimers();
    stopTextPhysics();
    editScene=data.start;
    runtime=saved;
    pointerTool.value=data.pointer==="brush"?"brush":"grab";
    enterScene(saved.current,{remember:false});
    reportPhysics("已恢复存档，可以继续投放和拨动。");
  }catch(error){reportPhysics(error.message||"无法读取存档。");}
});
