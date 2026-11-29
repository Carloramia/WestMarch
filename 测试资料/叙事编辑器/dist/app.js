const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g,char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]);
const h = escapeHtml;
const entries = Object.entries;
function choices(options, current) {
  return options.map(([value,label]) => '<option value="' + h(value) + '"' + (String(value) === String(current) ? ' selected' : '') + '>' + h(label) + '</option>').join("");
}
function field(label, key, value, options = {}) {
  const {type = "text", list, min, max, step, scope = "layer"} = options;
  const attr = ' data-prop="' + key + '" data-scope="' + scope + '" aria-label="' + h(label) + '"';
  let input;
  if (list) input = "<select" + attr + ">" + choices(list,value) + "</select>";
  else if (type === "textarea") input = "<textarea" + attr + ">" + h(value) + "</textarea>";
  else {
    input = '<input' + attr + ' type="' + type + '" value="' + h(value) + '"' +
      (type === "checkbox" && value ? " checked" : "") +
      (min === undefined ? "" : ' min="' + min + '"') + (max === undefined ? "" : ' max="' + max + '"') +
      (step === undefined ? "" : ' step="' + step + '"') + ">";
  }
  return '<label class="field' + (type === "checkbox" ? " check" : "") + '">' +
    (type === "checkbox" ? input + h(label) : h(label) + input) + "</label>";
}
const numeric = (label,key,layer,min,max,step = 1) => field(label,key,layer[key],{type:"number",min,max,step});
const check = (label,key,layer) => field(label,key,layer[key],{type:"checkbox"});
function button(label, command) {
  return '<button data-command="' + command + '">' + label + '</button>';
}
function group(...parts) { return '<section class="group">' + parts.join("") + '</section>'; }
function grid(...parts) { return '<div class="grid">' + parts.join("") + '</div>'; }
function toolsRow(...parts) { return '<div class="actions">' + parts.join("") + '</div>'; }
function renderChrome() {
  const scene = viewScene();
  $("library").hidden = Boolean(runtime);
  $("properties").hidden = Boolean(runtime);
  $("mode").textContent = runtime ? "返回编辑" : "进入试玩";
  $("restart").hidden = !runtime;
  $("package-menu").hidden = Boolean(runtime);
  $("mode").hidden = Boolean(embeddedStory);
  $("release-text").hidden = !runtime || Boolean(embeddedStory);
  $("restore-text").hidden = !runtime || Boolean(embeddedStory);
  enableWorldTools();
  $("save-project").hidden = Boolean(runtime);
  $("import-project").hidden = Boolean(runtime);
  $("stage-mode").textContent = runtime ? "试玩画布" : "编辑画布";
  $("scene-readout").textContent = scene.name;
  const hints = {
    story:"点正文里带下划线的词，再在批注里采用另一种读法。",
    "reading-next":"点正文里的「返回原页」，检查读法和拼贴是否保留。",
    "window-example":"点击正文开启批注。用顶部「落字互动」继续投放、拨动或保存进度。",
    layout:"点击 ◈，比较字符重排前后的构图。",
    overlay:"向下滚动，观察叠写。点击 ⊕ 切换遮盖。",
    collage:"悬停或点击左侧图块，再打开下方的分支入口。",
    branch:"点击 ◁，返回并检查图块状态。",
  };
  const hasReading = scene.layers.some(layer => layer.anchors?.length);
  $("stage-help").textContent = runtime ? hints[scene.id] ?? (hasReading ? "点击正文中带下划线的词查看批注。" : "") :
    (hasReading ? "选中正文，点右侧「编辑正文与批注」。" : "拖动图层；在「交互」中编辑触发规则。");
}
function renderLists() {
  const scene = viewScene();
  $("scenes").innerHTML = project.scenes.map(s =>
    '<button data-scene="' + h(s.id) + '" class="' + (s.id === editScene ? "active" : "") + '"><span>' + h(s.name) + "</span></button>").join("");
  $("layers").innerHTML = [...scene.layers].reverse().map(layer =>
    '<button data-select="' + h(layer.id) + '" class="' + (layer.id === selected ? "active" : "") +
    '"><span class="glyph" aria-hidden="true">' + glyph[layer.type] + '</span><span>' + h(layer.name) +
    (layer.visible ? "" : " · 隐藏") + "</span></button>").join("");
  $("layer-count").textContent = scene.layers.length + " 层";
}
function selectLayer(id) {
  selected = id;
  renderLists();
  renderInspector();
  updateSelection();
}
function selectScene(id) {
  if (!project.scenes.some(scene => scene.id === id)) return;
  editScene = id;
  selected = viewScene().layers.at(-1)?.id;
  mountStage();
  renderEditor();
}
function objectFields(layer) {
  if (!layer) return '<p class="muted">选中或新建一个图层。</p>';
  const layout = group(field("图层名","name",layer.name),grid(
    numeric("位置 X","x",layer,-8000,8000),numeric("位置 Y","y",layer,-8000,12000),
    numeric("宽","w",layer,8,8000),numeric("高","h",layer,8,12000),
    numeric("旋转°","rotate",layer,-3600,3600),numeric("透明度","opacity",layer,0,1,.05),
    numeric("裁切 %","crop",layer,0,49),numeric("过渡 ms","duration",layer,0,10000,10),
    check("初始可见","visible",layer),check("固定在视口","pinned",layer)
  ),toolsRow(button("上移","up"),button("下移","down"),button("复制","duplicate"),button("删除","delete")));
  if (layer.type === "text" || layer.type === "symbol") {
    const fonts = [["serif","衬线"],["sans-serif","无衬线"],["monospace","等宽"], ...project.fonts.map(font => [font.family,font.family])];
    const reading = layer.type === "text" ? '<section class="group reading-entry">'+button("编辑正文与批注","edit-reading")+
      '<p class="muted">在正文中选词，添加页边批注、另一种读法或拼贴反馈。</p></section>' : "";
    return reading + layout + group(
      field("字符","text",layer.text,{type:"textarea"}),
      grid(field("字体","family",layer.family,{list:fonts}),field("颜色","color",layer.color,{type:"color"}),
        numeric("字号","size",layer,4,400),numeric("字距","gap",layer,-50,120),
        numeric("横向拉伸","stretchX",layer,.1,8,.05),numeric("纵向拉伸","stretchY",layer,.1,8,.05),
        numeric("行高","leading",layer,.3,5,.05),field("方向","flow",layer.flow,{list:[["horizontal-tb","横排"],["vertical-rl","竖排"]]}),
        field("对齐","align",layer.align,{list:[["left","起始"],["center","居中"],["right","末尾"]]}),
        field("换行","wrap",layer.wrap,{list:[["manual","手工断行"],["auto","自动换行"]]})),
      toolsRow(button("按行拆分","split-line"),button("按词拆分","split-word"),button("按字拆分","split-char"),button("导入字体","font"))
    );
  }
  if (layer.type === "shape" || layer.type === "image") {
    const hue = field("色相°","hue",layer.hue,{type:"range",min:-180,max:180,step:1});
    return layout + group(hue,grid(numeric("色相数值","hue",layer,-360,360),
      field(layer.type === "image" ? "着色颜色" : "填充颜色","color",layer.color,{type:"color"}),
      field("混合模式","blend",layer.blend,{list:[["normal","正常"],["multiply","正片叠底"],["screen","滤色"],["overlay","叠加"],["difference","差值"]]}),
      layer.type === "shape" ? field("形状","shape",layer.shape,{list:[["rectangle","矩形"],["ellipse","椭圆"],["polygon","剪纸形"]]}) : check("剪影着色","tint",layer)),
      layer.type === "image" ? toolsRow(button("圈选拆层","cut-image")) : "");
  }
  return layout;
}
function readRuleField(label,key,value,ruleIndex,{list,type="text",actionIndex} = {}) {
  const scope = actionIndex === undefined ? "rule:" + ruleIndex : "action:" + ruleIndex + ":" + actionIndex;
  return field(label,key,value,{list,type,scope});
}
function ruleFields(scene) {
  const layers = [["","选择图层"],...scene.layers.map(layer => [layer.id,layer.name])];
  const scenes = [["","选择场景"],...project.scenes.map(item => [item.id,item.name])];
  const texts = layers.filter(([id])=>!id || scene.layers.some(layer=>layer.id===id && ["text","symbol"].includes(layer.type)));
  const cards = scene.rules.map((rule,i) => {
    const prop = (label,key,options) => readRuleField(label,key,rule[key],i,options);
    const effect = (action,j) => {
      const val = (label,key,options = {}) => readRuleField(label,key,action[key],i,{...options,actionIndex:j});
      const target = action.kind === "restorePhysics" ? "" : action.kind === "set" ? val("变量名","target") :
        val(action.kind === "goto" ? "目标场景" : "目标图层","target",{list:action.kind === "goto" ? scenes : action.kind === "startPhysics" ? texts : layers});
      const extra = {
        hue: () => val("色相°","value",{type:"number"}),
        order: () => val("从底往上（0 起）","value",{type:"number"}),
        move: () => grid(val("X","x",{type:"number"}),val("Y","y",{type:"number"})),
        replace: () => val("替换为","value",{type:"textarea"}),
        set: () => val("设置值","value"),
        startPhysics: () => val("效果预设","value",{list:[["","使用目标图层设置"],...physicalChoices]}),
      }[action.kind];
      return '<div class="rule-action">' + val("动作","kind",{list:entries(actions)}) + target + (extra?.() ?? "") +
        toolsRow(button("删除动作","remove-action:" + i + ":" + j)) + "</div>";
    };
    const source = ["scroll","timer"].includes(rule.event) ?
      prop(rule.event === "scroll" ? "滚动进度 %（0–100）" : "延时 ms","at",{type:"number"}) : prop("触发图层","source",{list:rule.event === "collide" ? [...texts,["@drop","读者投放的文字"]] : layers});
    const other = rule.event === "collide" ? prop("撞到什么","other",{list:[["","任意碰撞对象"],["@bounds","页面边界"],["@drop","读者投放的文字"],...layers.slice(1)]}) : "";
    return '<details class="rule" data-rule="' + i + '"><summary>' + h(events[rule.event]) +
      (rule.source && !["scroll","timer"].includes(rule.event) ? " · " + h(scene.layers.find(l => l.id === rule.source)?.name ?? "") : "") +
      " · " + rule.actions.length + ' 个动作</summary><div class="rule-body">' + prop("触发方式","event",{list:entries(events)}) +
      source + other + grid(prop("条件变量（可空）","condition"),prop("等于","equals")) + prop("每次试玩仅触发一次","once",{type:"checkbox"}) +
      rule.actions.map(effect).join("") +
      toolsRow(button("添加动作","add-action:" + i),button("删除规则","remove-rule:" + i)) + "</div></details>";
  });
  return group(toolsRow(button("新增规则","add-rule")), ...cards);
}
function physicalFields(layer) {
  if (!layer) return '<p class="muted">先选中文字、符号或拼贴图层。</p>';
  if (!["text","symbol"].includes(layer.type)) return group(
    check(layer.type === "hotspot" ? "用作文字碰撞感应区" : "让文字撞到这层", "solid", layer),
    '<p class="muted">勾选后，可在「交互」中绑定碰撞规则。热区触发规则时允许文字穿过。</p>');
  const config=physicsConfig(layer);
  const prop=(label,key,options)=>field(label,key,config[key],{...options,scope:"physics"});
  const num=(label,key,min,max,step=1)=>prop(label,key,{type:"number",min,max,step});
  const check=(label,key)=>prop(label,key,{type:"checkbox"});
  return group(prop("效果预设","preset",{list:physicalChoices}),prop("施加到","unit",{list:[["glyph","逐字"],["word","词语"],["paragraph","整段"]]}),
    toolsRow(button("试玩此层物理","preview-physics"),button("导出预设","export-physics"),button("导入预设","import-physics")),
    '<details class="group"><summary>自定义物理与交互</summary>'+grid(
      prop("重力来源","gravityMode",{list:[["preset","按预设乘以下方值"],["custom","使用下方重力值"]]}),
      num("重力值","gravity",-4,4,.1),num("力度","force",0,6,.1),num("回弹","bounce",0,1,.01),
      num("摩擦","friction",0,1,.01),num("空气阻力","air",0,1,.005),num("随机种子","seed",0,4294967295),
      num("持续毫秒","duration",0,60000,50),prop("结束后","finish",{list:[["return","自动归位（时长为 0 时手动恢复）"],["hold","保留当前运动"]]}),
      prop("指针操作","pointer",{list:[["grab","拖拽"],["push","推开"],["none","关闭"]]}),
      prop("文字碰撞轮廓","hitbox",{list:[["preset","随预设"],["rect","文字边框"],["circle","圆形"]]}),
      check("与文字碰撞","text"),check("与拼贴／感应区碰撞","obstacle"),check("与页面边界碰撞","bounds"))+'</details>');
}
function renderInspector() {
  const open = [...inspector.querySelectorAll("details[open]")].map(el => el.dataset.rule);
  const scene = viewScene();
  document.querySelectorAll("[data-tab]").forEach(el => el.classList.toggle("active",el.dataset.tab === tab));
  if (tab === "rules") inspector.innerHTML = ruleFields(scene);
  if (tab === "object") inspector.innerHTML = objectFields(activeLayer());
  if (tab === "physics") inspector.innerHTML = physicalFields(activeLayer());
  if (tab === "scene") {
    const prop = (label,key,options) => field(label,key,scene[key],{...options,scope:"scene"});
    inspector.innerHTML = group(prop("场景名","name"),grid(
      prop("画布宽","width",{type:"number",min:240,max:3000}),
      prop("画布高","height",{type:"number",min:240,max:8000}),
      prop("试玩视口高","windowHeight",{type:"number",min:180,max:3000}),
      prop("背景","background",{type:"color"})),
      prop("导出作品后也允许读者投放文字", "freeDrop", {type:"checkbox"}),
      prop("场景 CSS","css",{type:"textarea"}),toolsRow(button("删除场景","delete-scene"))
    );
  }
  open.forEach(i => { const card = inspector.querySelector('[data-rule="' + i + '"]'); if (card) card.open = true; });
}
function renderEditor() {
  renderChrome();
  renderLists();
  renderInspector();
}
function readValue(input) {
  if (input.type === "checkbox") return input.checked;
  if (["number","range"].includes(input.type)) return clamp(number(input.value),
    input.min !== "" ? number(input.min) : -12000,input.max !== "" ? number(input.max) : 12000);
  return input.value;
}
function updateField(input) {
  const {prop,scope} = input.dataset;
  if (!prop || !scope) return;
  const scene = viewScene();
  const value = readValue(input);
  if (scope === "layer") {
    const layer = activeLayer();
    if (!layer) return;
    if (prop === "text" && layer.anchors?.length) layer.anchors = relocateReadingAnchors(layer.text,value,layer.anchors);
    layer[prop] = value;
    drawLayer(layer,scene.layers.indexOf(layer));
    if (prop === "hue") {
      inspector.querySelectorAll('[data-prop="hue"]').forEach(el => { if (el !== input) el.value = value; });
    }
    if (prop === "visible" || prop === "name") renderLists();
    moveable.updateRect();
  } else if (scope === "physics") {
    const layer=activeLayer();
    if (layer) layer.physics={...layer.physics,[prop]:value};
  } else if (scope === "scene") {
    scene[prop] = value;
    stage.style.backgroundColor = scene.background;
    layoutStage();
    applyCss();
    renderChrome();
    renderLists();
  } else {
    const [level,ruleIndex,index] = scope.split(":");
    const rule = scene.rules[ruleIndex];
    const record = level === "rule" ? rule : rule.actions[index];
    record[prop] = value;
    if (prop === "event" || prop === "kind") {
      if (prop === "kind") Object.assign(record,{target:"",value:"",x:0,y:0});
      renderInspector();
    }
  }
}
inspector.addEventListener("change", event => updateField(event.target));
inspector.addEventListener("input", event => {
  if (event.target.type === "range") updateField(event.target);
});

function addScene() {
  const category = { ...sceneDefaults, id:uid(), name:"场景 " + (project.scenes.length + 1),layers:[],rules:[] };
  project.scenes.push(category);
  tab = "scene";
  selectScene(category.id);
}
function addLayer(type, overrides = {}) {
  const scene = viewScene();
  const defaults = {
    text:{text:"A B C"},symbol:{text:"◈",w:95,size:52},shape:{w:180,h:140,color:"#b6a891"},
    image:{w:200,h:144},hotspot:{w:100,h:100},
  };
  const layer = {...layerDefaults,...defaults[type],id:uid(),type,name:kinds[type] + " " + (scene.layers.length + 1),...overrides};
  scene.layers.push(layer);
  selected = layer.id;
  tab = "object";
  mountStage();
  renderEditor();
  return layer;
}
function splitLayer(layer, how) {
  if (layer.anchors?.length) { say("这段正文有批注。需要独立字符时，请用未绑定批注的文字图层。"); return; }
  const scene = viewScene();
  const trimmed = layer.text.trim();
  const split = {
    line: () => trimmed.split(/\r?\n/).filter(Boolean),
    word: () => [...new Intl.Segmenter("zh",{granularity:"word"}).segment(trimmed)].map(piece => piece.segment).filter(piece => piece.trim()),
    char: () => [...new Intl.Segmenter("zh",{granularity:"grapheme"}).segment(trimmed)].map(piece => piece.segment).filter(piece => piece.trim()),
  };
  const pieces = split[how]();
  if (pieces.length < 2) { say("当前字符无法继续拆分"); return; }
  if (pieces.length > 300) { say("单次拆分最多 300 个片段"); return; }
  const index = scene.layers.indexOf(layer);
  const children = pieces.map((text,i) => ({
    ...layer,id:i ? uid() : layer.id,name:layer.name + " · " + (i+1),text,
    x:layer.x + (how === "line" ? 0 : (i%5) * layer.size * 2),
    y:layer.y + (how === "line" ? i : Math.floor(i/5)) * Math.ceil(layer.size*layer.leading),
    w:how === "line" ? layer.w : Math.max(layer.size*2,text.length*layer.size),
    h:Math.ceil(layer.size*layer.leading),
  }));
  scene.layers.splice(index,1,...children);
  mountStage();
  renderEditor();
  say("拆分为 " + children.length + " 个图层");
}
function changeOrder(layer, offset) {
  const layers = viewScene().layers;
  const from = layers.indexOf(layer);
  const to = clamp(from + offset,0,layers.length-1);
  layers.splice(from,1);
  layers.splice(to,0,layer);
  drawObjects();
  renderLists();
  updateSelection();
}
function command(value) {
  const [kind,ruleIndex,index] = value.split(":");
  const layer = activeLayer();
  const scene = viewScene();
  const rule = scene.rules[ruleIndex];
  if (kind === "font") { $("font-file").click(); return; }
  if (kind === "add-rule") {
    scene.rules.push({event:"click",source:selected ?? "",at:50,once:false,actions:[]});
  }
  if (kind === "remove-rule") scene.rules.splice(ruleIndex,1);
  if (kind === "add-action") rule.actions.push({kind:"show",target:selected ?? "",value:""});
  if (kind === "remove-action") rule.actions.splice(index,1);
  if (kind.endsWith("rule") || kind.endsWith("action")) {
    renderInspector();
    if (kind === "add-rule") inspector.querySelector(".rule:last-child").open = true;
    return;
  }
  if (kind === "delete-scene") {
    if (project.scenes.length < 2) { say("至少保留一个场景"); return; }
    if (!confirm("删除「" + scene.name + "」？")) return;
    project.scenes = project.scenes.filter(item => item !== scene);
    for (const item of project.scenes) for (const entry of item.rules) {
      entry.actions = entry.actions.filter(action => !(action.kind === "goto" && action.target === scene.id));
    }
    for (const item of project.scenes) for (const body of item.layers) {
      if (body.anchors?.some(anchor => anchor.branch === scene.id)) {
        body.anchors = body.anchors.map(anchor => anchor.branch === scene.id ? {...anchor,branch:""} : anchor);
      }
    }
    selectScene(project.scenes[0].id);
    return;
  }
  if (!layer) return;
  if (kind === "preview-physics") { beginPlay(); startTextPhysics(layer.id); return; }
  if (kind === "import-physics") { $("physics-preset-file").click(); return; }
  if (kind === "export-physics") {
    downloadReadingFile(JSON.stringify({type:"waijing-physics",config:physicsConfig(layer)},null,2),"application/json","文字物理.preset.json");
    say("当前图层的物理预设已导出。");return;
  }
  if (kind === "edit-reading") return showReadingEditor(layer);
  if (kind === "cut-image") return openImageCut(layer);
  if (kind.startsWith("split-")) return splitLayer(layer,kind.slice(6));
  if (kind === "up" || kind === "down") return changeOrder(layer,kind === "up" ? 1 : -1);
  if (kind === "duplicate") {
    const copy = {...layer,id:uid(),name:layer.name + " 副本",x:layer.x+20,y:layer.y+20};
    if (layer.anchors) copy.anchors = structuredClone(layer.anchors);
    scene.layers.splice(scene.layers.indexOf(layer)+1,0,copy);
    selected = copy.id;
  }
  if (kind === "delete") {
    scene.layers = scene.layers.filter(item => item !== layer);
    scene.rules = scene.rules.filter(entry => entry.source !== layer.id || ["scroll","timer"].includes(entry.event));
    for (const entry of scene.rules) entry.actions = entry.actions.filter(action =>
      ["goto","set"].includes(action.kind) || action.target !== layer.id);
    for (const body of scene.layers) {
      if (body.anchors?.some(anchor => anchor.poses.some(pose => pose.target === layer.id))) {
        body.anchors = body.anchors.map(anchor => ({...anchor,poses:anchor.poses.filter(pose => pose.target !== layer.id)}));
      }
    }
    selected = scene.layers.at(-1)?.id;
  }
  mountStage();
  renderEditor();
}
function readAsset(file) {
  return new Promise((resolve,reject) => {
    const reader = new FileReader();
    reader.addEventListener("load",() => resolve(reader.result));
    reader.addEventListener("error",() => reject(reader.error));
    reader.readAsDataURL(file);
  });
}
function validProject(data) {
  if (data?.version !== 1 || !Array.isArray(data.scenes) || !data.scenes.length || !Array.isArray(data.fonts)) return false;
  const ids = items => items.every(item => item && typeof item.id === "string") && new Set(items.map(item => item.id)).size === items.length;
  return ids(data.scenes) && data.scenes.every(scene => typeof scene.name === "string" &&
    Number.isFinite(scene.width) && scene.width > 0 && Number.isFinite(scene.height) && scene.height > 0 &&
    Array.isArray(scene.layers) && ids(scene.layers) && scene.layers.every(l => Object.hasOwn(kinds,l.type) &&
      typeof l.name === "string" && validReadingAnchors(l.anchors) && (l.type !== "image" || safeImage(l.src)) &&
      (l.collisionOutline === undefined || (Array.isArray(l.collisionOutline) && l.collisionOutline.every(p=>p && Number.isFinite(p.x) && Number.isFinite(p.y))))) && Array.isArray(scene.rules) &&
    scene.rules.every(rule => rule && Object.hasOwn(events,rule.event) && Array.isArray(rule.actions) &&
      rule.actions.every(action => action && Object.hasOwn(actions,action.kind)))) &&
    data.fonts.every(font => font && typeof font.family === "string" && typeof font.src === "string" &&
      /^data:[a-z0-9.+/-]+;base64,[a-z0-9+/=]+$/i.test(font.src));
}
function saveProject() {
  const url = URL.createObjectURL(new Blob([JSON.stringify(project,null,2)],{type:"application/json"}));
  const a = document.createElement("a");
  a.href = url;
  a.download = "waijing-prototype.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url),1000);
  say("项目已导出");
}
function onFile(id, callback) {
  const input = $(id);
  input.addEventListener("change",async () => {
    const file = input.files[0];
    input.value = "";
    if (!file) return;
    try { await callback(file); }
    catch (error) { say(error.message || "文件无法读取"); }
  });
}
onFile("project-file",async file => {
  const data = JSON.parse(await file.text());
  if (!validProject(data)) throw Error("无法识别该项目文件");
  project = data;
  for (const scene of project.scenes) {
    for (const [key,value] of entries(sceneDefaults)) scene[key] ??= value;
    scene.layers = scene.layers.map(layer => ({...layerDefaults,...layer}));
  }
  selectScene(project.scenes[0].id);
  say("项目已打开");
});
onFile("asset-file",async file => {
  const src = await readAsset(file);
  if (!safeImage(src)) throw Error("图片格式不受支持");
  const image = new Image();
  image.src = src;
  await image.decode();
  const ratio = Math.min(1,320/Math.max(image.naturalWidth,image.naturalHeight));
  addLayer("image",{name:file.name,src,w:Math.max(8,Math.round(image.naturalWidth*ratio)),h:Math.max(8,Math.round(image.naturalHeight*ratio))});
});
onFile("font-file",async file => {
  if (!/\.(woff2?|ttf|otf)$/i.test(file.name)) throw Error("字体格式不受支持");
  const src = await readAsset(file);
  const name = "项目字体 " + (project.fonts.length+1);
  const face = new FontFace(name,'url(' + JSON.stringify(src) + ')');
  await face.load();
  project.fonts.push({family:name,src});
  const layer = activeLayer();
  if (layer && ["symbol","text"].includes(layer.type)) layer.family = name;
  applyCss();
  drawObjects();
  renderInspector();
  say("字体已导入");
});
document.addEventListener("click", event => {
  const target = event.target.closest("button");
  if (!target) return;
  const data = target.dataset;
  if (data.scene) selectScene(data.scene);
  if (data.select) selectLayer(data.select);
  if (data.tab) { tab = data.tab; renderInspector(); }
  if (data.command) command(data.command);
  if (data.add === "image") $("asset-file").click();
  else if (data.add) addLayer(data.add);
});
$("mode").addEventListener("click",() => { say(""); if (runtime) stopPlay(); else beginPlay(); });
$("restart").addEventListener("click",() => { say("试玩状态已重置"); beginPlay(); });
$("add-scene").addEventListener("click",addScene);
$("import-project").addEventListener("click",() => $("project-file").click());
$("save-project").addEventListener("click",saveProject);
$("release-text").addEventListener("click",releasePageText);
$("restore-text").addEventListener("click",restorePageText);
workspace.classList.add("editing");
if (embeddedStory) {
  document.body.classList.add("exported-story");
  beginPlay();
} else {
  mountStage();
  renderEditor();
}
new ResizeObserver(layoutStage).observe(viewport);
