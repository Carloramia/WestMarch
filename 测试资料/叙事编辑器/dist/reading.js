const readingEffects = [["scatter","散开后重组"],["fall","下坠后重组"],["none","直接替换"],["physical","物理落字并保留"]];
const readingSegmenter = new Intl.Segmenter("zh",{granularity:"grapheme"});
const annotation = $("annotation");
const noteCard = $("annotation-card");
const noteLine = $("annotation-line");
const particles = $("reading-particles");
let openNote;

function findReadingAnchor(text, anchor) {
  if (Number.isInteger(anchor.start) && anchor.start >= 0 && anchor.quote &&
      text.slice(anchor.start,anchor.start+anchor.quote.length) === anchor.quote) return anchor.start;
  return -1;
}

function readingChoices(layerId, create = false) {
  if (!runtime) return;
  let scene = runtime.readings.get(runtime.current);
  if (!scene && create) {
    scene = new Map();
    runtime.readings.set(runtime.current,scene);
  }
  let choices = scene?.get(layerId);
  if (!choices && create) {
    choices = new Map();
    scene.set(layerId,choices);
  }
  return choices;
}

function renderReadingLayer(content, layer, text, blackout = false) {
  const choices = readingChoices(layer.id);
  const anchors = (layer.anchors ?? []).filter(anchor => findReadingAnchor(text,anchor) >= 0)
    .sort((a,b) => a.start-b.start);
  const key = JSON.stringify([Boolean(runtime),text,blackout,anchors.map(anchor => [anchor.id,anchor.start,anchor.quote,choices?.get(anchor.id)])]);
  if (content.readingKey === key) return;
  content.readingKey = key;
  const output = document.createDocumentFragment();
  const appendText = value => {
    if (!blackout || !value.trim()) { output.append(value); return; }
    const redaction=document.createElement("span");
    redaction.className="reading-blackout";
    redaction.textContent=value;
    output.append(redaction);
  };
  let index = 0;
  for (const anchor of anchors) {
    if (anchor.start < index) continue;
    appendText(text.slice(index,anchor.start));
    const mark = document.createElement(runtime ? "button" : "span");
    mark.className = "reading-anchor";
    mark.dataset.anchor = anchor.id;
    mark.textContent = choices?.get(anchor.id) ?? anchor.quote;
    if (runtime) {
      mark.type = "button";
      mark.setAttribute("aria-expanded","false");
      mark.setAttribute("aria-controls","annotation-card");
      mark.addEventListener("click", event => {
        event.stopPropagation();
        showReadingNote(layer,anchor,mark);
      });
    }
    output.append(mark);
    index = anchor.start+anchor.quote.length;
  }
  appendText(text.slice(index));
  content.replaceChildren(output);
}

function resetReadingNote() {
  stopNotePhysics();
  openNote?.mark.setAttribute("aria-expanded","false");
  openNote = undefined;
  annotation.hidden = true;
  particles.replaceChildren();
  noteCard.style.removeProperty("opacity");
}

function stagePoint(x,y) {
  const bounds = stage.getBoundingClientRect();
  return {x:(x-bounds.left)/scale,y:(y-bounds.top)/scale};
}

function positionReadingNote() {
  if (!openNote || annotation.hidden || !openNote.mark.isConnected) return;
  const rect = openNote.mark.getClientRects()[0];
  if (!rect) return;
  const scene = viewScene();
  const from = stagePoint(rect.left+rect.width/2,rect.bottom);
  const left = stagePoint(rect.left,rect.top);
  const right = stagePoint(rect.right,rect.top);
  const width = noteCard.offsetWidth;
  const height = noteCard.offsetHeight;
  let x = right.x+34, y = left.y-18;
  const bodyBounds = openNote.mark.closest(".object").getBoundingClientRect();
  const marginRight = stagePoint(bodyBounds.right,rect.top).x+26;
  const marginLeft = stagePoint(bodyBounds.left,rect.top).x-width-26;
  if (marginRight+width+14 <= scene.width) x = marginRight;
  else if (marginLeft >= 14) x = marginLeft;
  if (scene.width-x-width < 18) {
    if (left.x-width >= 42) x = left.x-width-26;
    else { x = from.x-40; y = from.y+20; }
  }
  x = clamp(x,14,Math.max(14,scene.width-width-14));
  y = clamp(y,14,Math.max(14,scene.height-height-14));
  noteCard.style.left = x+"px";
  noteCard.style.top = y+"px";
  const tx = clamp(from.x,x,x+width), ty = clamp(from.y,y,y+height);
  const dx = tx-from.x, dy = ty-from.y;
  Object.assign(noteLine.style,{
    left:from.x+"px",top:from.y+"px",width:Math.hypot(dx,dy)+"px",
    transform:"rotate("+Math.atan2(dy,dx)+"rad)",
  });
}

function fillReadingNote() {
  const {anchor,layer} = openNote;
  const changed = readingChoices(layer.id)?.has(anchor.id);
  $("annotation-close").disabled=false;
  noteCard.querySelector(".note-caption").textContent = changed ? "已采用读法" : "页边批注";
  $("annotation-text").textContent = anchor.note;
  const use = $("annotation-use");
  use.textContent = anchor.choice || "采用这条读法";
  use.hidden = changed || !anchor.replacement;
  use.disabled = false;
  $("annotation-drop").hidden=anchor.effect!=="physical" || !changed;
  const next = $("annotation-next");
  const destination = project.scenes.find(scene => scene.id === anchor.branch);
  next.hidden = !destination || (Boolean(anchor.replacement) && !changed);
  if (destination) next.textContent = "前往「"+destination.name+"」";
  positionReadingNote();
}

function showReadingNote(layer,anchor,mark) {
  if (!runtime) return;
  if (openNote?.mark === mark || openNote?.busy) return;
  openNote?.mark.setAttribute("aria-expanded","false");
  openNote = {layer,anchor,mark,busy:false};
  mark.setAttribute("aria-expanded","true");
  annotation.hidden = false;
  fillReadingNote();
  $("annotation-close").focus({preventScroll:true});
}

function closeReadingNote() {
  if (!openNote || openNote.busy) return;
  const mark = openNote.mark;
  resetReadingNote();
  mark.focus({preventScroll:true});
}

function paintReadingParticles(mark,effect,duration,assemble = false) {
  if (effect === "none" || matchMedia("(prefers-reduced-motion: reduce)").matches) return [];
  const text = mark.firstChild;
  if (!text || text.nodeType !== Node.TEXT_NODE) return [];
  const style = getComputedStyle(mark);
  const range = document.createRange();
  return [...readingSegmenter.segment(text.data)].slice(0,100).flatMap(({segment,index}, i) => {
    if (!segment.trim()) return [];
    range.setStart(text,index);
    range.setEnd(text,index+segment.length);
    const bounds = range.getBoundingClientRect();
    const point = stagePoint(bounds.left,bounds.top);
    const glyph = document.createElement("span");
    glyph.textContent = segment;
    Object.assign(glyph.style,{left:point.x+"px",top:point.y+"px",fontFamily:style.fontFamily,
      fontSize:style.fontSize,lineHeight:bounds.height/scale+"px",color:style.color});
    particles.append(glyph);
    const direction = i%2 ? -1 : 1;
    const x = direction*(effect === "fall" ? 7+i%7*4 : 32+i%7*9);
    const y = effect === "fall" ? 52+i%8*12 : (i%5-3)*19;
    const angle = direction*(15+i%5*9);
    const outgoing = [
      {transform:"translate(0,0) rotate(0deg)",opacity:1},
      {transform:"translate("+x+"px,"+y+"px) rotate("+angle+"deg)",opacity:.74,offset:.58},
      {transform:"translate("+x*1.2+"px,"+y*1.2+"px) rotate("+angle*1.3+"deg)",opacity:0},
    ];
    const incoming = [
      {transform:"translate("+x*.58+"px,"+y*.58+"px) rotate("+angle*.75+"deg)",opacity:0},
      {transform:"translate(0,0) rotate(0deg)",opacity:1},
    ];
    const animation = glyph.animate(assemble ? incoming : outgoing,
      {duration,delay:Math.min(i*(assemble ? 8 : 13),150),fill:"both",easing:"ease-in-out"});
    animation.finished.finally(() => glyph.remove()).catch(() => {});
    return [animation.finished.catch(() => {})];
  });
}

function paintTextWindow(mark,target,key) {
  const panel=elements.get(target);
  if (!panel) return;
  const w=panel.offsetWidth,h=panel.offsetHeight;
  if (!w || !h) return;
  const bounds=panel.getBoundingClientRect(), center=stagePoint(bounds.x+bounds.width/2,bounds.y+bounds.height/2);
  const transform=new DOMMatrixReadOnly(getComputedStyle(panel).transform);
  const inverse=transform.inverse();
  const local=(x,y)=>{
    const point=stagePoint(x,y);
    const p=inverse.transformPoint(new DOMPoint(point.x-center.x,point.y-center.y));
    return (p.x+w/2).toFixed(2)+" "+(p.y+h/2).toFixed(2);
  };
  const r=mark.getBoundingClientRect(), gap=2*scale;
  const hole="M"+[local(r.left-gap,r.top-gap),local(r.right+gap,r.top-gap),local(r.right+gap,r.bottom+gap),
    local(r.left-gap,r.bottom+gap)].join(" L")+" Z";
  const state=storeScene();
  const update=state.get(target)??{};
  const holes={...update.windowHoles,[key]:hole};
  update.windowHoles=holes;
  update.windowPath='path(evenodd,"M0 0 H'+w+' V'+h+' H0 Z '+Object.values(holes).join(" ")+'")';
  state.set(target,update);
}
function applyReadingPoses(note) {
  if(note.posed)return;
  note.posed=true;
  const state=storeScene();
  for (const pose of note.anchor.poses ?? []) {
    const target=viewScene().layers.find(item=>item.id===pose.target);
    if(!target || !["shape","image"].includes(target.type))continue;
    const change=state.get(target.id)??{};
    const {x:scaleX,y:scaleY}=poseStretch(pose);
    Object.assign(change,{x:target.x+number(pose.x),y:target.y+number(pose.y),rotate:target.rotate+number(pose.rotate),
      hue:target.hue+number(pose.hue),poseScaleX:scaleX,poseScaleY:scaleY,poseDuration:poseDuration(pose),poseEasing:poseEasing(pose)});
    state.set(target.id,change);
  }
  drawObjects();
}
function applyDepositReaction(reaction) {
  const layer=viewScene().layers.find(item=>item.id===reaction.layer);
  const anchor=layer?.anchors?.find(item=>item.id===reaction.anchor);
  if(anchor)applyReadingPoses({layer,anchor});
}

async function applyReadingChoice() {
  const note = openNote;
  if (!runtime || !note || note.busy) return;
  const {layer,anchor,mark} = note;
  if (!anchor.replacement || readingChoices(layer.id)?.has(anchor.id)) return;
  note.busy = true;
  $("annotation-close").disabled=true;
  $("annotation-use").disabled = true;
  const usePhysics=anchor.effect==="physical";
  const motion = usePhysics ? [] : paintReadingParticles(mark,anchor.effect,415);
  if (motion.length) mark.classList.add("reading-dissolving");
  if (anchor.windowTarget) paintTextWindow(mark,anchor.windowTarget,layer.id+"/"+anchor.id);
  if (!usePhysics || !anchor.poseOn) applyReadingPoses(note);
  else drawObjects();
  if (usePhysics) depositReadingMark(layer,anchor,mark);
  await Promise.all(motion);
  if (openNote !== note || !runtime) return;
  const state=storeScene();
  if (anchor.blackout) state.set(layer.id,{...state.get(layer.id),blackout:true});
  for (const rewrite of anchor.rewrites ?? []) {
    if (rewrite.target && rewrite.target!==layer.id) state.set(rewrite.target,{...state.get(rewrite.target),text:rewrite.text});
  }
  readingChoices(layer.id,true).set(anchor.id,anchor.replacement);
  drawObjects();
  const fresh = [...elements.get(layer.id).querySelectorAll("[data-anchor]")].find(item => item.dataset.anchor === anchor.id);
  if (!fresh) { resetReadingNote(); return; }
  note.mark = fresh;
  const arrival = usePhysics ? [] : paintReadingParticles(fresh,anchor.effect,300,true);
  if (arrival.length) {
    fresh.classList.add("reading-dissolving");
    await Promise.all(arrival);
  }
  if (openNote !== note || !runtime) return;
  fresh.classList.remove("reading-dissolving");
  note.busy = false;
  fresh.setAttribute("aria-expanded","true");
  fillReadingNote();
  ($("annotation-next").hidden ? $("annotation-close") : $("annotation-next")).focus({preventScroll:true});
}

$("annotation-close").addEventListener("click",closeReadingNote);
$("annotation-use").addEventListener("click",applyReadingChoice);
$("annotation-drop").addEventListener("click",()=>{
  if(runtime && openNote && !openNote.busy) depositReadingMark(openNote.layer,openNote.anchor,openNote.mark);
});
$("annotation-next").addEventListener("click",() => {
  const branch = openNote?.anchor.branch;
  if (runtime && branch && !openNote.busy && project.scenes.some(scene => scene.id === branch)) {
    enterScene(branch);
    viewport.focus({preventScroll:true});
  }
});
document.addEventListener("keydown",event => {
  if (event.key === "Escape" && openNote) closeReadingNote();
});
document.fonts.addEventListener("loadingdone",positionReadingNote);
