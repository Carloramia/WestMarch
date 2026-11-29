const physicalPresets = {
  normal:["原位固定",0,0,0,"static"],
  splatter:["下落飞溅",.8,0,4,"round"],
  squish:["向中线挤压",.2,0,1,"squeeze"],
  bump:["轻推碰撞",0,0,1.5,"bump"],
  drift:["垂直漂移",.12,0,2,"drift"],
  shift:["向上错移",0,0,2,"up"],
  spin:["旋转上浮",0,0,2,"spin"],
  springy:["弹性横移",0,6,0,"bounce"],
  crunch:["向左压集",0,-5,0,"thin"],
  slantLeft:["左倾波面",0,-1.2,3,"left"],
  slantRight:["右倾波面",0,1.2,3,"right"],
  splitX:["上下分离",0,0,4,"splitX"],
  splitY:["左右反倾",0,0,3,"splitY"],
  cross:["上下交错碰撞",0,0,5,"cross"],
  crossPass:["交错穿行",0,0,5,"crossPass"],
  splitRL:["横向对冲",0,5,0,"splitRL"],
  blob:["局部体积膨胀",0,0,1,"blob"],
  bullet:["少数高速穿过",0,0,1,"bullet"],
  approach:["逼近出框",0,0,1,"approach"],
};
const physicalChoices = Object.entries(physicalPresets).map(([id,preset])=>[id,preset[0]+" · "+id]);
const physicsDefaults = {preset:"splatter",unit:"glyph",gravityMode:"preset",gravity:1,force:1,bounce:.34,friction:.14,air:.045,seed:21,
  duration:2200,finish:"return",pointer:"grab",hitbox:"preset",text:true,obstacle:true,bounds:true};
const physicsField = $("physics-bodies");
let physicsWorld;

function seededPhysics(seed) {
  let state = Math.trunc(number(seed,21)) >>> 0;
  return () => { state = (Math.imul(state,1664525)+1013904223) >>> 0; return state/4294967296; };
}
function physicsConfig(layer, overrides) {
  const preset=overrides?.preset ?? layer?.physics?.preset ?? physicsDefaults.preset;
  const config = {...physicsDefaults,text:preset!=="crossPass",bounce:preset==="springy"?.88:physicsDefaults.bounce,...layer?.physics,...overrides};
  config.preset = Object.hasOwn(physicalPresets,config.preset) ? config.preset : "splatter";
  return config;
}
function textRuns(element, unit) {
  const walker = document.createTreeWalker(element,NodeFilter.SHOW_TEXT);
  const runs = [];
  const range = document.createRange();
  const segmenter = unit === "word" ? new Intl.Segmenter("zh",{granularity:"word"}) : readingSegmenter;
  for (let node=walker.nextNode();node;node=walker.nextNode()) {
    if (!node.data.trim()) continue;
    const style = getComputedStyle(node.parentElement);
    const parts = unit === "paragraph" ? [{segment:node.data,index:0}] : segmenter.segment(node.data);
    for (const part of parts) {
      if (!part.segment.trim()) continue;
      range.setStart(node,part.index);
      range.setEnd(node,part.index+part.segment.length);
      const rect = range.getBoundingClientRect();
      if (!rect.width || !rect.height) continue;
      const {x,y} = stagePoint(rect.left,rect.top);
      runs.push({text:part.segment,x,y,w:rect.width/scale,h:rect.height/scale,style: {
        fontFamily:style.fontFamily,fontSize:style.fontSize,fontWeight:style.fontWeight,color:style.color,writingMode:style.writingMode
      }});
    }
  }
  if (unit !== "paragraph" || runs.length < 2) return runs;
  const x = Math.min(...runs.map(run=>run.x)), y = Math.min(...runs.map(run=>run.y));
  const right = Math.max(...runs.map(run=>run.x+run.w)), bottom = Math.max(...runs.map(run=>run.y+run.h));
  return [{...runs[0],text:element.textContent,x,y,w:right-x,h:bottom-y}];
}
function physicsObstacles() {
  const scene = viewScene();
  const targets = new Set(scene.rules.filter(rule=>rule.event==="collide" && rule.other).map(rule=>rule.other));
  for (const layer of scene.layers) for (const anchor of layer.anchors??[]) if (anchor.poseOn) targets.add(anchor.poseOn);
  return scene.layers.filter(layer=>layer.solid || (["hotspot","shape","image"].includes(layer.type) && targets.has(layer.id)));
}
function updatePhysicsObstacles(world) {
  if (!runtime) return;
  const { Bodies, Composite, Body } = Matter;
  for (const base of physicsObstacles()) {
    const layer = visibleLayer(base);
    const el=elements.get(layer.id);
    const existing = world.obstacles.get(layer.id);
    if (!layer.visible || !el) {
      if(existing)Composite.remove(world.engine.world,existing.body);
      world.obstacles.delete(layer.id);
      continue;
    }
    const rect=el.getBoundingClientRect();
    const {x:centerX,y:centerY}=stagePoint(rect.left+rect.width/2,rect.top+rect.height/2);
    const matrix=new DOMMatrixReadOnly(getComputedStyle(el).transform);
    const angle=Math.atan2(matrix.b,matrix.a);
    const width=Math.max(8,Math.round(layer.w*Math.hypot(matrix.a,matrix.b)*2)/2);
    const height=Math.max(8,Math.round(layer.h*Math.hypot(matrix.c,matrix.d)*2)/2);
    const signature=[width,height,layer.shape].join("/");
    const update=(body,dx,dy)=>{
      const x=centerX+dx*Math.cos(angle)-dy*Math.sin(angle),y=centerY+dx*Math.sin(angle)+dy*Math.cos(angle);
      if (body.position.x!==x || body.position.y!==y) Body.setPosition(body,{x,y});
      if (body.angle!==angle) Body.setAngle(body,angle);
    };
    if (existing?.signature === signature) { update(existing.body,existing.dx,existing.dy); continue; }
    if(existing)Composite.remove(world.engine.world,existing.body);
    const options = {isStatic:true,isSensor:layer.type==="hotspot",collisionFilter:{category:4,mask:1},
      plugin:{storyLayer:layer.id}};
    let body, dx=0, dy=0;
    if (layer.type === "shape" && layer.shape === "ellipse") {
      body = Bodies.circle(centerX,centerY,width/2,options);
      Body.scale(body,1,height/width);
    } else if (layer.collisionOutline?.length >= 3 || (layer.type === "shape" && layer.shape === "polygon")) {
      const vertices=layer.collisionOutline?.map(point=>({x:point.x*width,y:point.y*height})) ??
        [[.09,.03],[.95,.11],[1,.83],[.17,.99],[0,.65]].map(([x,y])=>({x:x*width,y:y*height}));
      const hull=Matter.Vertices.hull(vertices);
      if(hull.length>=3){
        const centroid=Matter.Vertices.centre(hull);
        body=Bodies.fromVertices(centerX-width/2+centroid.x,centerY-height/2+centroid.y,[hull],options);
        dx=centroid.x-width/2;
        dy=centroid.y-height/2;
      }
      body??=Bodies.rectangle(centerX,centerY,width,height,options);
    } else body = Bodies.rectangle(centerX,centerY,width,height,options);
    update(body,dx,dy);
    Composite.add(world.engine.world,body);
    world.obstacles.set(layer.id,{body,signature,dx,dy});
  }
}

function getPhysicsWorld() {
  if (physicsWorld) return physicsWorld;
  const scene = viewScene();
  const {Engine,Bodies,Composite,Events} = Matter;
  const engine = Engine.create({gravity:{x:0,y:0},enableSleeping:true});
  const walls = {isStatic:true,collisionFilter:{category:2,mask:1},plugin:{storyLayer:"@bounds"}};
  const w=scene.width,h=scene.height;
  Composite.add(engine.world,[Bodies.rectangle(w/2,-20,w+80,40,walls),Bodies.rectangle(w/2,h+20,w+80,40,walls),
    Bodies.rectangle(-20,h/2,40,h+80,walls),Bodies.rectangle(w+20,h/2,40,h+80,walls)]);
  const world = {engine,groups:new Map(),obstacles:new Map(),pending:[],last:performance.now(),accumulator:0,time:0,steps:0,frame:0};
  physicsWorld = world;
  Events.on(engine,"collisionStart",({pairs})=>{
    for (const {bodyA,bodyB} of pairs) {
      for (const [source,other] of [[bodyA,bodyB],[bodyB,bodyA]]) {
        const id = source.plugin?.storyText;
        const target = other.plugin?.storyLayer ?? other.plugin?.storyText;
        const batch=source.plugin?.storyBatch;
        if (id && target && (id!==target || batch!==other.plugin?.storyBatch)) world.pending.push([id,target,batch]);
      }
    }
  });
  updatePhysicsObstacles(world);
  world.frame = requestAnimationFrame(now=>tickPhysics(world,now));
  return world;
}
function finishPhysicsGroup(world,key) {
  const group = world.groups.get(key);
  if (!group) return;
  for (const item of group.items) {
    item.releasePointer();
    Matter.Composite.remove(world.engine.world,item.body);
    item.element.remove();
  }
  group.source?.classList.remove("physics-original");
  world.groups.delete(key);
  group.resolve();
  renderPhysicsControls();
}
function stopTextPhysics() {
  if (!physicsWorld) return;
  const world = physicsWorld;
  physicsWorld = undefined;
  cancelAnimationFrame(world.frame);
  for (const key of world.groups.keys()) finishPhysicsGroup(world,key);
  Matter.Composite.clear(world.engine.world,false);
  Matter.Engine.clear(world.engine);
}
function tickPhysics(world,now) {
  if (physicsWorld !== world || !runtime) return;
  updatePhysicsObstacles(world);
  const step=1000/60;
  const paused=isPhysicsPaused();
  if (paused) {
    world.accumulator=world.steps ? step : 0;
    if(world.steps) world.steps--;
  } else world.accumulator+=Math.min(50,now-world.last);
  world.last = now;
  while (world.accumulator >= step-0.1) {
    for (const group of world.groups.values()) for (const {body} of group.items) {
      if (!body.isStatic && !body.isSleeping) body.force.y += body.mass * group.gravity * .001;
    }
    Matter.Engine.update(world.engine,step);
    world.time+=step;
    world.accumulator-=step;
  }
  const collisionPairs = new Map(world.pending.splice(0).map(pair=>[JSON.stringify(pair),pair]));
  for (const [source,target,batch] of collisionPairs.values()) {
    const group=world.groups.get(batch);
    if (group?.reaction && !group.reacted && group.reaction.target===target) {
      group.reacted=true;
      applyDepositReaction(group.reaction);
    }
    fire("collide",source,undefined,target);
    if (physicsWorld !== world) return;
  }
  for (const [key,group] of world.groups) {
    if (group.until && world.time >= group.until) { finishPhysicsGroup(world,key); continue; }
    for (const item of group.items) drawPhysicalItem(item,group,world.time);
  }
  if (world.groups.size) world.frame = requestAnimationFrame(time=>tickPhysics(world,time));
  else stopTextPhysics();
}
function drawPhysicalItem({element,body,w,h},group,now) {
  const progress=group.mode==="approach" && !group.detached ? clamp((now-group.start)/1550,0,1):0;
  element.style.transform="translate("+(body.position.x-w/2)+"px,"+(body.position.y-h/2)+"px) rotate("+body.angle+"rad) scale("+(1+progress*5)+")";
  if(progress)element.style.opacity=String(1-progress);
}
function physicsVelocity(mode,run,index,count,scene,random) {
  const t=random()-.5, sx=run.x<scene.width/2?-1:1, sy=run.y<scene.height/2?-1:1;
  const row=(run.y/scene.height-.5)*9, column=(run.x/scene.width-.5)*9;
  switch (mode) {
    case "static": return [0,0,0];
    case "round": return [t*4,1+random()*4,t*.14];
    case "bump": return [t*2,(random()-.5)*2,t*.12];
    case "squeeze": return [-sx*(2+random()*3),-sy*(2+random()*3),t*.1];
    case "drift": return [t*.6,1+index/count*1.8,0];
    case "up": return [t*.55,-1-index/count*3,0];
    case "spin": return [t,-2+random(),t*.43];
    case "bounce": return [5+random()*4,t*4,t*.12];
    case "thin": return [-5-random()*3,t*2,0];
    case "left": return [-.8,-row+column+t,0];
    case "right": return [.8,-row-column+t,0];
    case "splitX": return [t,sy*(4+random()*2),0];
    case "splitY": return [sx,-row+sx*column+t,0];
    case "splitRL": return [-sy*(4+random()*3),t,0];
    case "cross":
    case "crossPass": return [t,-sy*(2+Math.abs(column)+random()*4),0];
    case "blob": return [t*.7,random()*.9,0];
    case "bullet": return index === Math.floor(count/3) ? [10,8,.2] : [t,0,0];
    default: return [t*.8,-1,0];
  }
}
function bindPhysicalPointer(element,body,config,key) {
  let pointer, moved=false, origin, grab, grabWorld;
  const release=()=>{
    if(grab)Matter.Composite.remove(grabWorld.engine.world,grab);
    grab=undefined;
    grabWorld=undefined;
    pointer=undefined;
  };
  element.addEventListener("pointerdown",event=>{
    if (armedDeposit || isPhysicsPaused() || config.pointer === "none" || !event.isPrimary || event.button !== 0 || body.isStatic) return;
    event.preventDefault();
    pointer=event.pointerId;
    origin=stagePoint(event.clientX,event.clientY);
    moved=false;
    Matter.Sleeping.set(body,false);
    if(config.pointer==="grab" && physicsWorld){
      grabWorld=physicsWorld;
      grab=Matter.Constraint.create({pointA:{...origin},bodyB:body,
        pointB:{x:origin.x-body.position.x,y:origin.y-body.position.y},length:0,stiffness:.48,damping:.24});
      Matter.Composite.add(grabWorld.engine.world,grab);
    }
    element.setPointerCapture(pointer);
  });
  element.addEventListener("pointermove",event=>{
    if (event.pointerId !== pointer) return;
    const point=stagePoint(event.clientX,event.clientY);
    moved ||= Math.hypot(point.x-origin.x,point.y-origin.y)>4;
    if(grab){Object.assign(grab.pointA,point);return;}
    const dx=point.x-body.position.x,dy=point.y-body.position.y;
    const power=config.pointer==="push"?.26:.42;
    if (moved) Matter.Body.setVelocity(body,{x:clamp(dx*power,-24,24),y:clamp(dy*power,-24,24)});
  });
  element.addEventListener("pointerup",event=>{
    if (event.pointerId !== pointer) return;
    release();
    if (!moved && config.pointer === "push") Matter.Body.applyForce(body,body.position,{x:body.mass*.01,y:-body.mass*.018});
    else if (!moved) fire("click",key);
  });
  element.addEventListener("lostpointercapture",release);
  return release;
}
function startTextPhysics(key,overrides={},sourceElement,asGroup=key) {
  if (!runtime) return Promise.resolve();
  const layer = visibleLayer(viewScene().layers.find(item=>item.id===key) ?? {id:key});
  const element = sourceElement ?? elements.get(key)?.firstElementChild;
  if (!element || layer.visible===false || (!sourceElement && !["text","symbol"].includes(layer.type))) return Promise.resolve();
  const config=physicsConfig(layer,overrides);
  if (physicsWorld?.groups.has(asGroup)) finishPhysicsGroup(physicsWorld,asGroup);
  const runs=textRuns(element,config.unit);
  const lineHeight=getComputedStyle(element).lineHeight;
  for(const run of runs)run.style.lineHeight=config.unit==="paragraph"?lineHeight:run.h+"px";
  return insertPhysicsGroup(key,asGroup,config,runs,{source:element,persistent:config.finish==="hold" && !sourceElement});
}
function insertPhysicsGroup(key,asGroup,config,runs,options={}) {
  const [label,gravity,,,mode]=physicalPresets[config.preset];
  if (!runs.length) return Promise.resolve();
  const count=[...(physicsWorld?.groups.values()??[])].reduce((total,g)=>total+g.items.length,0);
  if (count+runs.length>1600 || runs.length>1200) {
    reportPhysics(label+"超过本页物体上限。请改用按词、减少投放，或先收起一部分文字。");
    return Promise.resolve();
  }
  const world=getPhysicsWorld();
  const random=seededPhysics(config.seed);
  const {Bodies,Body,Composite}=Matter;
  const items=runs.map((run,index)=>{
    const {x,y,w,h}=run;
    const small=config.hitbox==="preset" && (mode==="thin" || mode==="crossPass" || (mode==="bullet" && index!==Math.floor(runs.length/3)));
    const options={isStatic:mode==="static",friction:clamp(number(config.friction,.14),0,1),
      frictionAir:clamp(number(config.air,.045),0,1),restitution:clamp(number(config.bounce,.34),0,1),
      collisionFilter:{category:1,mask:(config.text?1:0)|(config.bounds?2:0)|(config.obstacle?4:0)},
      plugin:{storyText:key,storyBatch:asGroup}};
    const centerX=x+w/2,centerY=y+h/2;
    const circle=config.hitbox==="circle" || (config.hitbox==="preset" && (["round","bump"].includes(mode) ||
      (mode==="blob" && index===Math.floor(runs.length/3))));
    const body=circle ?
      Bodies.circle(centerX,centerY,Math.max(3,w*(mode==="blob"?1.2:.46)),options) :
      Bodies.rectangle(centerX,centerY,Math.max(2,w*(small?.2:.9)),Math.max(2,h*(small?.35:.82)),options);
    const [vx,vy,spin]=physicsVelocity(mode,run,index,runs.length,viewScene(),random);
    const force=clamp(number(config.force,1),0,6);
    if (!body.isStatic) {
      const saved=run.state;
      if(saved){Body.setPosition(body,{x:saved.x,y:saved.y});Body.setAngle(body,saved.angle);}
      Body.setVelocity(body,saved?{x:saved.vx,y:saved.vy}:{x:vx*force,y:vy*force});
      Body.setAngularVelocity(body,saved?.spin??spin*force);
      if(saved?.sleep)Matter.Sleeping.set(body,true);
    }
    const glyph=document.createElement("span");
    glyph.textContent=run.text;
    glyph.dataset.physicsLayer=key;
    Object.assign(glyph.style,run.style,{width:w+"px",height:h+"px",
      transform:"translate("+x+"px,"+y+"px)",whiteSpace:config.unit==="paragraph"?"pre-wrap":"pre"});
    if (config.pointer!=="none" && !body.isStatic) glyph.className="grabbable";
    const releasePointer=bindPhysicalPointer(glyph,body,config,key);
    physicsField.append(glyph);
    Composite.add(world.engine.world,body);
    return {body,element:glyph,w,h,run,releasePointer};
  });
  options.source?.classList.add("physics-original");
  const start=world.time, duration=clamp(number(config.duration,2200),0,60000);
  const accel=clamp(number(config.gravity,1),-4,4)*(config.gravityMode==="custom"?1:gravity);
  const group={key,config,items,gravity:accel,mode,start,source:options.source,persistent:options.persistent,
    detached:options.detached,reaction:options.reaction,reacted:options.reacted,until:config.finish==="return" && duration?start+duration:0};
  for(const item of items)drawPhysicalItem(item,group,start);
  return new Promise(resolve=>{
    world.groups.set(asGroup,{...group,resolve});
    renderPhysicsControls();
  });
}
function releasePageText() {
  const layers=viewScene().layers.filter(layer=>["text","symbol"].includes(layer.type));
  for (const layer of layers) startTextPhysics(layer.id,{finish:"hold"});
  if (openNote && !annotation.hidden) startTextPhysics(openNote.layer.id,{finish:"hold"},$("annotation-text"),"@annotation");
}
function stopNotePhysics(){if(physicsWorld)finishPhysicsGroup(physicsWorld,"@annotation");}
