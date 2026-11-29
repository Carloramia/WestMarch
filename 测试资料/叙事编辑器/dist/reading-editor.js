const readingEditor = $("reading-editor");
const readingBody = $("reading-body");
const readingSettings = $("reading-settings");
const readingMessage = $("reading-status");
let drafting;

function relocateReadingAnchors(before,after,anchors) {
  if (before === after) return anchors;
  let head = 0, tail = 0;
  while (head < Math.min(before.length,after.length) && before[head] === after[head]) head++;
  while (tail < Math.min(before.length,after.length)-head &&
      before[before.length-1-tail] === after[after.length-1-tail]) tail++;
  return (anchors ?? []).map(anchor => {
    if (anchor.start < 0) return anchor;
    if (anchor.start+anchor.quote.length <= head) return anchor;
    const moved = anchor.start + after.length-before.length;
    if (anchor.start >= before.length-tail && after.slice(moved,moved+anchor.quote.length) === anchor.quote) {
      return {...anchor,start:moved};
    }
    const match = after.indexOf(anchor.quote);
    return {...anchor,start:match >= 0 && after.indexOf(anchor.quote,match+1) < 0 ? match : -1};
  });
}

function activeDraftAnchor() {
  return drafting.anchors.find(anchor => anchor.id === drafting.selected);
}

function showReadingEditor(layer) {
  if (layer?.type !== "text") return;
  drafting = {layer,scene:viewScene(),text:layer.text,anchors:structuredClone(layer.anchors ?? []),
    selected:layer.anchors?.[0]?.id};
  readingBody.value = drafting.text;
  readingMessage.textContent = "";
  renderReadingEditor();
  readingEditor.showModal();
  readingBody.focus();
  const anchor = activeDraftAnchor();
  if (anchor?.start >= 0) readingBody.setSelectionRange(anchor.start,anchor.start+anchor.quote.length);
}

function renderDraftAnchors() {
  $("reading-anchor-list").innerHTML = drafting.anchors.map(anchor =>
    '<button type="button" data-reading-select="'+h(anchor.id)+'" class="'+(anchor.id === drafting.selected ? "active" : "")+'">'+
    h(anchor.quote)+(findReadingAnchor(drafting.text,anchor) < 0 ? " · 需重新选词" : "")+"</button>").join("");
}

function renderReadingEditor() {
  renderDraftAnchors();
  const anchor = activeDraftAnchor();
  if (!anchor) {
    readingSettings.innerHTML = '<p class="muted">选中一段文字并添加批注后，就能编辑批注和阅读反馈。</p>';
    return;
  }
  const prop = (label,key,options) => field(label,key,anchor[key],{...options,scope:"note"});
  const poses = [["","选择拼贴图层"],...drafting.scene.layers.filter(l => ["image","shape"].includes(l.type)).map(l => [l.id,l.name])];
  const otherTexts = [["","选择正文或标题"],...drafting.scene.layers.filter(l => l.id!==drafting.layer.id && ["text","symbol"].includes(l.type)).map(l=>[l.id,l.name])];
  const rewrites=(anchor.rewrites ?? []).map((item,i)=>'<div class="reading-pose">'+
    field("改写图层 "+(i+1),"target",item.target,{scope:"rewrite:"+i,list:otherTexts})+
    field("改写后的文字","text",item.text,{scope:"rewrite:"+i,type:"textarea"})+
    '<button type="button" data-reading-remove-rewrite="'+i+'">移除这条改写</button></div>').join("");
  const drafts = anchor.poses.map((pose,i) => {
    const poseProp = (label,key,options) => field(label,key,pose[key],{...options,scope:"pose:"+i});
    const num = (label,key,min,max,step = 1) => poseProp(label,key,{type:"number",min,max,step});
    return '<section class="reading-pose">'+poseProp("拼贴图层 "+(i+1),"target",{list:poses})+
      grid(num("水平位移（像素）","x",-2000,2000),num("垂直位移（像素）","y",-2000,2000),num("旋转 °","rotate",-360,360),
        num("色相偏移 °","hue",-360,360),num("缩放倍数","scale",.2,3,"any"))+
      '<button type="button" class="primary" data-reading-pose-preview="'+i+'">在画布上预演和拖动</button>'+
      '<button type="button" data-reading-remove-pose="'+i+'">移除这片反馈</button></section>';
  }).join("");
  readingSettings.innerHTML =
    '<h3>2. 给「'+h(anchor.quote)+'」写批注</h3>'+
    prop("页边批注","note",{type:"textarea"})+
    '<details class="reading-options"'+(anchor.replacement || anchor.branch || drafts ? " open" : "")+'>'+
    '<summary>3. 添加另一种读法、拼贴反馈或跳转（可选）</summary><div class="reading-option-fields">'+
    prop("换成什么文字","replacement")+
    grid(prop("选择按钮文字","choice"),prop("文字动效","effect",{list:readingEffects}))+
    (anchor.effect === "physical" ? grid(prop("文字物理预设","physicsPreset",{list:[["","使用正文图层设置"],...physicalChoices]}),
      prop("拼贴响应时机","poseOn",{list:[["","采用读法时"],...drafting.scene.layers.filter(l=>["shape","image","hotspot"].includes(l.type)).map(l=>[l.id,"碰到 "+l.name])] })) : "")+
    prop("从哪片拼贴挖孔","windowTarget",{list:[["","保留原底图"],...poses.slice(1)]})+
    prop("采用后涂黑普通文字","blackout",{type:"checkbox"})+rewrites+
    '<button type="button" id="reading-add-rewrite">联动改写另一层文字</button>'+
    '<p class="muted">采用新读法时，选中的拼贴按下方参数改变姿态。</p>'+drafts+
    '<button type="button" id="reading-add-pose">添加一片拼贴反馈</button>'+
    prop("后续场景","branch",{list:[["","留在本页"],...project.scenes.map(scene => [scene.id,scene.name])]})+
    '</div></details><div class="actions"><button type="button" id="reading-rebind">用当前选区替换锚点</button>'+
    '<button type="button" id="reading-delete-anchor">删除这条批注</button></div>';
}

function syncReadingBody() {
  drafting.anchors = relocateReadingAnchors(drafting.text,readingBody.value,drafting.anchors);
  drafting.text = readingBody.value;
}

function selectReadingText(rebind = false) {
  syncReadingBody();
  const raw = readingBody.value.slice(readingBody.selectionStart,readingBody.selectionEnd);
  const quote = raw.trim();
  const start = readingBody.selectionStart+raw.length-raw.trimStart().length;
  if (!quote || quote.includes("\n") || [...readingSegmenter.segment(quote)].length > 80) {
    readingMessage.textContent = "请先在正文里选中同一行的词或短句（最多 80 个字素）。";
    readingBody.focus();
    return;
  }
  const current = rebind ? activeDraftAnchor() : null;
  const overlap = drafting.anchors.find(a => a !== current && a.start >= 0 &&
    start < a.start+a.quote.length && start+quote.length > a.start);
  if (overlap) {
    drafting.selected = overlap.id;
    renderReadingEditor();
    readingMessage.textContent = "这个选区已有关联批注。";
    return;
  }
  const anchor = current ?? {id:uid(),note:"",choice:"",replacement:"",effect:"scatter",branch:"",poses:[]};
  Object.assign(anchor,{start,quote});
  if (!current) drafting.anchors.push(anchor);
  drafting.selected = anchor.id;
  renderReadingEditor();
  readingMessage.textContent = "已选中「"+quote+"」。";
  readingSettings.querySelector('[data-prop="note"]').focus();
}

readingBody.addEventListener("input",() => {
  syncReadingBody();
  renderDraftAnchors();
});
$("reading-add-anchor").addEventListener("click",() => selectReadingText());
$("reading-cancel").addEventListener("click",() => readingEditor.close());
$("reading-anchor-list").addEventListener("click",event => {
  const button = event.target.closest("[data-reading-select]");
  if (!button) return;
  drafting.selected = button.dataset.readingSelect;
  renderReadingEditor();
  const anchor = activeDraftAnchor();
  if (anchor.start >= 0) {
    readingBody.focus();
    readingBody.setSelectionRange(anchor.start,anchor.start+anchor.quote.length);
  }
});
readingSettings.addEventListener("input",event => {
  const input = event.target;
  const {prop,scope} = input.dataset;
  if (!prop) return;
  const anchor = activeDraftAnchor();
  const [group,index]=scope.split(":");
  const data = group === "note" ? anchor : (group === "rewrite" ? anchor.rewrites : anchor.poses)[Number(index)];
  if (input.type === "number" && input.value === "") return;
  data[prop] = readValue(input);
  if (prop==="effect") renderReadingEditor();
});
readingSettings.addEventListener("click",event => {
  const button = event.target.closest("button");
  if (!button) return;
  const anchor = activeDraftAnchor();
  if (button.dataset.readingPosePreview!==undefined) return openPoseEditor(Number(button.dataset.readingPosePreview));
  if (button.id === "reading-rebind") return selectReadingText(true);
  if (button.id === "reading-delete-anchor") {
    drafting.anchors = drafting.anchors.filter(a => a !== anchor);
    drafting.selected = drafting.anchors[0]?.id;
    readingMessage.textContent = "已移除这条批注。";
  }
  if (button.id === "reading-add-pose") {
    const visuals = drafting.scene.layers.filter(l => ["image","shape"].includes(l.type));
    if (!visuals.length) {
      readingMessage.textContent = "先在场景里添加图块或导入图片，再给它设置反馈。";
      return;
    }
    const available = visuals.find(layer => !anchor.poses.some(pose => pose.target === layer.id));
    if (!available) {
      readingMessage.textContent = "本场景的拼贴图层已经全部添加。";
      return;
    }
    anchor.poses.push({target:available.id,x:24,y:-12,rotate:12,hue:25,scale:1});
    readingMessage.textContent = "已为「"+available.name+"」添加一组可试玩的反馈。";
  }
  if (button.dataset.readingRemovePose !== undefined) anchor.poses.splice(Number(button.dataset.readingRemovePose),1);
  if (button.id==="reading-add-rewrite") {
    anchor.rewrites??=[];
    anchor.rewrites.push({target:"",text:""});
  }
  if (button.dataset.readingRemoveRewrite!==undefined) anchor.rewrites.splice(Number(button.dataset.readingRemoveRewrite),1);
  renderReadingEditor();
});

$("reading-form").addEventListener("submit",event => {
  event.preventDefault();
  syncReadingBody();
  let endOfPrevious = 0;
  for (const anchor of [...drafting.anchors].sort((a,b) => a.start-b.start)) {
    let error = "";
    const targets = anchor.poses.map(pose => pose.target).filter(Boolean);
    if (findReadingAnchor(drafting.text,anchor) < 0) error = "正文已变动，请为「"+anchor.quote+"」重新选择词句，或删除其批注。";
    else if (anchor.start < endOfPrevious) error = "选中的词句与另一条批注重叠，请重新选择。";
    else if (!anchor.note.trim()) error = "请补写「"+anchor.quote+"」的批注。";
    else if ((targets.length || anchor.windowTarget || anchor.blackout || anchor.rewrites?.some(item=>item.target)) && !anchor.replacement.trim()) error = "请填写新读法，采用它时才会触发阅读反馈。";
    else if (new Set(targets).size !== targets.length) error = "同一条批注中的拼贴反馈需要选择不同图层。";
    if (error) {
      drafting.selected = anchor.id;
      renderReadingEditor();
      readingMessage.textContent = error;
      return;
    }
    endOfPrevious = anchor.start+anchor.quote.length;
  }
  drafting.layer.text = drafting.text;
  drafting.layer.anchors = drafting.anchors.map(anchor => ({...anchor,note:anchor.note.trim(),
    replacement:anchor.replacement.trim(),poses:anchor.poses.filter(pose => pose.target)}));
  readingEditor.close();
  mountStage();
  renderEditor();
  say("已保存正文与批注");
  if (event.submitter?.value === "play") beginPlay();
});

$("add-reading-scene").addEventListener("click",() => {
  const count = project.scenes.filter(scene => scene.name.startsWith("阅读场景 ")).length + 1;
  const base = readingSceneTemplate(uid(),"阅读场景 "+count);
  base.layers = base.layers.filter(layer => ["reading-paper","reading-cut","reading-body-layer"].includes(layer.id));
  Object.assign(base.layers.at(-1),{text:"",anchors:[],y:136});
  project.scenes.push(base);
  tab = "object";
  selectScene(base.id);
  showReadingEditor(activeLayer());
});

function validReadingAnchors(anchors) {
  if (anchors === undefined) return true;
  return Array.isArray(anchors) && new Set(anchors.map(a => a?.id)).size === anchors.length && anchors.every(anchor =>
    anchor && Number.isInteger(anchor.start) &&
    ["id","quote","note","choice","replacement","effect","branch"].every(key => typeof anchor[key] === "string") &&
    (anchor.rewrites === undefined || Array.isArray(anchor.rewrites) && anchor.rewrites.every(item => item && typeof item.target === "string" && typeof item.text === "string")) &&
    Array.isArray(anchor.poses) && anchor.poses.every(pose => pose && typeof pose.target === "string" &&
      ["x","y","rotate","hue","scale"].every(key => Number.isFinite(pose[key]))));
}
