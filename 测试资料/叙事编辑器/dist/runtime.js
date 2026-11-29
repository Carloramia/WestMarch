const $ = id => document.getElementById(id);
const stage = $("stage");
const viewport = $("viewport");
const objects = $("objects");
const workspace = $("workspace");
const inspector = $("inspector");
const uid = () => "id-" + Math.random().toString(36).slice(2,12);
const clamp = (num,min,max) => Math.min(max, Math.max(min, num));
const number = (value, fallback = 0) => Number.isFinite(Number(value)) ? Number(value) : fallback;
const kinds = {text:"文字",symbol:"符号",shape:"图块",image:"图片",hotspot:"热区"};
const events = {click:"点击",hover:"进入悬停",leave:"离开悬停",scroll:"滚动到",timer:"进入后延时",collide:"文字发生碰撞"};
const actions = {show:"显示",hide:"隐藏",toggle:"切换显隐",hue:"改变色相",move:"移到坐标",replace:"替换文字",order:"移到图层位置",set:"设置变量",goto:"跳转场景",startPhysics:"释放文字物理",restorePhysics:"恢复文字排版"};
const glyph = {text:"T",symbol:"◈",shape:"◩",image:"▧",hotspot:"⊞"};
const safeImage = src => typeof src === "string" && /^data:image\/(?:png|jpeg|webp|gif|avif|svg\+xml)(?:;[^,]*)?,/i.test(src);
const embeddedStory = $("embedded-project").textContent.trim();
let project = embeddedStory ? JSON.parse(embeddedStory) : sampleProject();
let editScene = project.scenes[0].id;
let selected = project.scenes[0].layers.at(-1)?.id;
let tab = "object";
let runtime = null;
let scale = 1;
const elements = new Map();
const viewScene = () => project.scenes.find(scene => scene.id === (runtime?.current ?? editScene));
const activeLayer = () => viewScene().layers.find(layer => layer.id === selected);
const storeScene = () => {
  if (!runtime.scenes.has(runtime.current)) runtime.scenes.set(runtime.current, new Map());
  return runtime.scenes.get(runtime.current);
};
const visibleLayer = layer => runtime ? {...layer, ...storeScene().get(layer.id)} : layer;
const say = message => { $("status").textContent = message; };

function layoutStage() {
  const scene = viewScene();
  const available = Math.max(150, viewport.clientWidth - 42);
  scale = Math.min(1, available / scene.width);
  const surface = $("surface");
  surface.style.width = scene.width * scale + "px";
  surface.style.height = scene.height * scale + "px";
  viewport.style.maxHeight = runtime ? Math.min(viewport.parentElement.clientHeight - 76, scene.windowHeight * scale + 53) + "px" : "";
  $("stage-panel").style.gridTemplateRows = runtime ? "40px minmax(0, max-content) 36px" : "";
  stage.style.width = scene.width + "px";
  stage.style.height = scene.height + "px";
  stage.style.transform = "scale(" + scale + ")";
  $("size-readout").textContent = scene.width + " × " + scene.height + " · " + Math.round(100 * scale) + "%";
  placePinned();
  moveable.updateRect();
  positionReadingNote();
}
function placePinned() {
  const scene = viewScene();
  for (const layer of scene.layers) {
    const el = elements.get(layer.id);
    if (el && layer.pinned) {
      const properties = visibleLayer(layer);
      el.style.top = properties.y + viewport.scrollTop / scale + "px";
    }
  }
}
function createElement(layer, sceneId) {
  const el = document.createElement("div");
  el.className = "object";
  el.dataset.layer = layer.id;
  el.dataset.type = layer.type;
  el.append(Object.assign(document.createElement("span"), {className:"object-content"}));
  const options = active => {
    const hasRule = type => viewScene().rules.some(rule => rule.source === layer.id && rule.event === type);
    el.classList.toggle("actionable", active && ["click","hover","leave"].some(hasRule));
    if (active && hasRule("click")) {
      el.tabIndex = 0;
      el.setAttribute("role", "button");
      el.setAttribute("aria-label", layer.name);
    } else {
      el.removeAttribute("tabindex");
      el.removeAttribute("role");
      el.removeAttribute("aria-label");
    }
  };
  options(Boolean(runtime));
  let pointerDrag;
  el.addEventListener("pointerdown", event => {
    if (runtime || event.button !== 0 || !event.isPrimary) return;
    if (selected !== layer.id) selectLayer(layer.id);
    pointerDrag = {id:event.pointerId, clientX:event.clientX, clientY:event.clientY,x:layer.x,y:layer.y};
    el.setPointerCapture(event.pointerId);
  });
  el.addEventListener("pointermove", event => {
    if (pointerDrag?.id !== event.pointerId) return;
    layer.x = Math.round(pointerDrag.x + (event.clientX - pointerDrag.clientX) / scale);
    layer.y = Math.round(pointerDrag.y + (event.clientY - pointerDrag.clientY) / scale);
    drawLayer(layer, viewScene().layers.indexOf(layer));
    moveable.updateRect();
  });
  el.addEventListener("lostpointercapture", () => {
    pointerDrag = null;
    if (tab === "object" && !runtime) renderInspector();
  });
  el.addEventListener("click", event => {
    if (runtime && runtime.current === sceneId) {
      event.stopPropagation();
      fire("click", layer.id);
    }
  });
  el.addEventListener("keydown", event => {
    if (runtime && event.target === el && el.classList.contains("actionable") && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      fire("click", layer.id);
    }
  });
  el.addEventListener("pointerenter", () => { if (runtime?.current === sceneId) fire("hover", layer.id); });
  el.addEventListener("pointerleave", () => { if (runtime?.current === sceneId) fire("leave", layer.id); });
  return el;
}
function drawLayer(layer, index) {
  const l = visibleLayer(layer);
  const el = elements.get(layer.id);
  if (!el) return;
  const content = el.firstElementChild;
  const isText = l.type === "text" || l.type === "symbol";
  const isVisual = l.type === "shape" || l.type === "image";
  const polygon = l.shape === "polygon" && l.type === "shape";
  const crop = clamp(number(l.crop),0,49);
  const animate = runtime && el.style.width !== "";
  const duration = l.poseDuration ?? l.duration;
  Object.assign(el.style, {
    left: l.x + "px", top: l.y + (l.pinned ? viewport.scrollTop / scale : 0) + "px",
    width: l.w + "px", height: l.h + "px", transform: "rotate(" + l.rotate + "deg)" +
      (l.poseScaleX ? " scale(" + (l.poseScaleX===l.poseScaleY ? l.poseScaleX : l.poseScaleX+","+l.poseScaleY) + ")" : ""),
    opacity: runtime ? (l.visible ? l.opacity : 0) : (l.visible ? l.opacity : l.opacity * .3),
    visibility: runtime && !l.visible ? "hidden" : "visible",
    zIndex: String(l.order ?? index),
    transition: animate ? "opacity " + duration + "ms, left " + duration + "ms, transform " + duration + "ms, visibility 0s " + (l.visible ? 0 : duration) + "ms" + (l.pinned ? "" : ", top " + duration + "ms") : "",
    transitionTimingFunction: l.poseEasing || "",
    clipPath: l.windowPath || "",
    mixBlendMode: l.blend,
  });
  Object.assign(content.style, {
    color: l.color,
    backgroundColor: l.type === "shape" || (l.type === "image" && l.tint) ? l.color : "",
    filter: isVisual ? "hue-rotate(" + l.hue + "deg)" : "",
    transition: animate ? "filter " + duration + "ms " + (l.poseEasing || "ease") : "",
    clipPath: polygon ? "polygon(9% 3%, 95% 11%, 100% 83%, 17% 99%, 0 65%)" : "",
    overflow: crop ? "hidden" : "",
    borderRadius: l.shape === "ellipse" && l.type === "shape" ? "50%" : "",
    fontSize: l.size + "px", fontFamily: l.family || "serif",
    lineHeight: String(l.leading), letterSpacing: l.gap + "px", textAlign: l.align,
    writingMode: l.flow, whiteSpace: l.wrap === "auto" ? "pre-wrap" : "pre",
    transform: isText ? "scale(" + l.stretchX + "," + l.stretchY + ")" : "",
    transformOrigin: "top left",
  });
  if (crop) {
    content.style.maskImage = "linear-gradient(#000,#000)";
    content.style.maskSize = (100 - crop * 2) + "% " + (100 - crop * 2) + "%";
    content.style.maskPosition = "center";
    content.style.maskRepeat = "no-repeat";
  } else {
    content.style.maskImage = "";
  }
  if (l.type === "image" && safeImage(l.src)) {
    if (l.tint) {
      content.replaceChildren();
      content.style.maskImage = "url(" + JSON.stringify(l.src) + ")";
      content.style.maskSize = (100 - crop * 2) + "% " + (100 - crop * 2) + "%";
      content.style.maskPosition = "center";
      content.style.maskRepeat = "no-repeat";
    } else {
      let img = content.firstElementChild;
      if (!img) {
        img = new Image();
        img.alt = "";
        img.draggable = false;
        content.append(img);
      }
      if (img.getAttribute("src") !== l.src) img.src = l.src;
    }
  } else if (isText) {
    renderReadingLayer(content,layer,l.text,l.blackout);
  }
}
function drawObjects() {
  const scene = viewScene();
  scene.layers.forEach(drawLayer);
}
function applyCss() {
  const rules = project.fonts.map(font => "@font-face{font-family:" + JSON.stringify(font.family) +
    ";src:url(" + JSON.stringify(font.src) + ")}").join("\n");
  const sheet = $("custom-style");
  sheet.textContent = rules;
  try {
    if (viewScene().css.trim()) sheet.sheet.insertRule("@scope (#stage) {" + viewScene().css + "}", sheet.sheet.cssRules.length);
  } catch {
    say("场景 CSS 语法有误");
  }
}
function mountStage() {
  const scene = viewScene();
  stopTextPhysics();
  resetReadingNote();
  moveable.target = null;
  elements.clear();
  objects.replaceChildren();
  viewport.scrollTop = 0;
  stage.style.backgroundColor = scene.background;
  scene.layers.forEach(layer => {
    const el = createElement(layer, scene.id);
    elements.set(layer.id, el);
    objects.append(el);
  });
  applyCss();
  drawObjects();
  layoutStage();
  updateSelection();
}
function fire(event, source, onlyIndex, other) {
  if (!runtime) return;
  const scene = viewScene();
  const state = storeScene();
  const record = runtime.fired;
  const scrollable = viewport.scrollHeight - viewport.clientHeight;
  const progress = scrollable > 0 ? viewport.scrollTop * 100 / scrollable : 0;
  let changed = false;
  for (const [index,rule] of scene.rules.entries()) {
    if (rule.event !== event || (onlyIndex !== undefined && onlyIndex !== index)) continue;
    if (["click","hover","leave","collide"].includes(event) && rule.source !== source) continue;
    if (event === "collide" && rule.other && rule.other !== other) continue;
    if (event === "scroll" && (progress < number(rule.at) || (progress === 0 && scrollable === 0))) continue;
    if (rule.condition && runtime.vars.get(rule.condition) !== String(rule.equals ?? "")) continue;
    const key = scene.id + "/" + index;
    if (rule.once && record.has(key)) continue;
    record.add(key);
    for (const action of rule.actions) {
      const {kind,target,value} = action;
      if (kind === "startPhysics") { startTextPhysics(target,value ? {preset:value} : {}); continue; }
      if (kind === "restorePhysics") { restorePageText(); continue; }
      if (kind === "set" && target) {
        runtime.vars.set(target,String(value));
        continue;
      }
      if (kind === "goto" && project.scenes.some(s => s.id === target)) {
        enterScene(target);
        return;
      }
      const layer = scene.layers.find(l => l.id === target);
      if (!layer) continue;
      const update = state.get(target) ?? {};
      if (kind === "show") update.visible = true;
      if (kind === "hide") update.visible = false;
      if (kind === "toggle") update.visible = !(update.visible ?? layer.visible);
      if (kind === "hue") update.hue = number(value);
      if (kind === "move") Object.assign(update,{x:number(action.x),y:number(action.y)});
      if (kind === "replace") update.text = String(value);
      if (kind === "order") update.order = clamp(number(value),0,scene.layers.length - 1);
      state.set(target,update);
      changed = true;
    }
  }
  if (changed) drawObjects();
}
function clearTimers() {
  runtime?.timers.forEach(clearTimeout);
  if (runtime) runtime.timers.length = 0;
}
function enterScene(id,{remember=true}={}) {
  if(remember)rememberPhysicalPage();
  clearTimers();
  runtime.current = id;
  mountStage();
  restorePhysicalPage();
  renderChrome();
  viewScene().rules.forEach((rule,index) => {
    if (rule.event === "timer") runtime.timers.push(setTimeout(() => fire("timer",null,index), clamp(number(rule.at),0,600000)));
  });
}
function beginPlay() {
  clearTimers();
  stopTextPhysics();
  runtime = {current:editScene,vars:new Map(),scenes:new Map(),readings:new Map(),fired:new Set(),timers:[],physicalPages:new Map(),scrollPages:new Map(),pausedPages:new Set()};
  workspace.className = "workspace playing";
  enterScene(editScene,{remember:false});
  viewport.focus({preventScroll:true});
}
function stopPlay() {
  clearTimers();
  runtime = null;
  workspace.className = "workspace editing";
  mountStage();
  renderEditor();
  $("mode").focus();
}
viewport.addEventListener("scroll", () => {
  placePinned();
  if (runtime) {
    fire("scroll");
    positionReadingNote();
  }
});
const moveable = new Moveable(stage, { target:null, resizable:true, rotatable:true, origin:false, zoom:.9, hideDefaultLines:false });
let gesture;
function handleGestureStart() {
  const layer = activeLayer();
  if (layer) gesture = {x:layer.x,y:layer.y,rotate:layer.rotate};
}
moveable.on("resizeStart", handleGestureStart).on("rotateStart",handleGestureStart);
function moveLayer(changes) {
  const layer = activeLayer();
  if (!layer || !gesture) return;
  Object.assign(layer,changes);
  drawLayer(layer, viewScene().layers.indexOf(layer));
}
function moveObject(event) {
  const [dx,dy] = event.beforeDist;
  return {x:Math.round(gesture.x + dx),y:Math.round(gesture.y + dy)};
}
function finishGesture() {
  gesture = null;
  if (tab === "object") renderInspector();
  moveable.updateRect();
}
moveable.on("resize", e => { if (gesture) moveLayer({...moveObject(e.drag),w:Math.max(8,Math.round(e.width)),h:Math.max(8,Math.round(e.height))}); })
  .on("rotate", e => { if (gesture) moveLayer({rotate:Math.round(gesture.rotate + e.beforeDist)}); })
  .on("resizeEnd",finishGesture).on("rotateEnd",finishGesture);
function updateSelection() {
  moveable.target = runtime ? null : elements.get(selected) ?? null;
  moveable.updateRect();
}
