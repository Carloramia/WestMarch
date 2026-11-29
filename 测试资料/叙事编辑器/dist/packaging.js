function downloadReadingFile(content,type,name) {
  const url=URL.createObjectURL(new Blob([content],{type}));
  const link=document.createElement("a");
  link.href=url;link.download=name;link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function readingBundle() {
  const reached=new Set();
  const visit=id=>{
    const scene=project.scenes.find(scene=>scene.id===id);
    if(!scene || reached.has(id))return;
    reached.add(id);
    for(const layer of scene.layers)for(const anchor of layer.anchors??[])if(anchor.branch)visit(anchor.branch);
    for(const rule of scene.rules)for(const action of rule.actions)if(action.kind==="goto")visit(action.target);
  };
  visit(editScene);
  const first=project.scenes.find(scene=>scene.id===editScene);
  return {version:1,fonts:project.fonts,scenes:[first,...project.scenes.filter(scene=>scene!==first && reached.has(scene.id))]};
}
function fileStem(scene) {
  return scene.name.replace(/[\\/:*?"<>|\u0000-\u001f]/g,"_").trim().slice(0,75) || "外境";
}
$("export-template").addEventListener("click",()=>{
  const bundle=readingBundle();
  downloadReadingFile(JSON.stringify({templateVersion:1,project:bundle},null,2),"application/json",
    fileStem(bundle.scenes[0])+".template.json");
  $("package-menu").open=false;say("模板已导出，附带可跳转到的场景、图片和字体。");
});
$("import-template").addEventListener("click",()=>$("template-file").click());
onFile("template-file",async file=>{
  const envelope=JSON.parse(await file.text());
  if(envelope?.templateVersion!==1 || !validProject(envelope.project))throw Error("无法读取该场景模板");
  const bundle=envelope.project;
  const sceneIds=new Map(bundle.scenes.map(scene=>[scene.id,uid()]));
  const fontNames=new Map();
  for(const font of bundle.fonts){
    const existing=project.fonts.find(item=>item.src===font.src);
    if(existing){fontNames.set(font.family,existing.family);continue;}
    let family=font.family, index=2;
    while(project.fonts.some(item=>item.family===family))family=font.family+" "+index++;
    project.fonts.push({...font,family});fontNames.set(font.family,family);
  }
  for(const scene of bundle.scenes){
    const layers=scene.layers.map(layer=>({...layerDefaults,...layer,family:fontNames.get(layer.family)??layer.family,
      anchors:layer.anchors?.map(anchor=>({...anchor,branch:sceneIds.get(anchor.branch)??""}))}));
    const rules=scene.rules.map(rule=>({...rule,actions:rule.actions.filter(action=>action.kind!=="goto"||sceneIds.has(action.target))
      .map(action=>action.kind==="goto"?{...action,target:sceneIds.get(action.target)}:action)}));
    let name=scene.name,index=2;
    while(project.scenes.some(item=>item.name===name))name=scene.name+" "+index++;
    project.scenes.push({...sceneDefaults,...scene,id:sceneIds.get(scene.id),name,layers,rules});
  }
  $("package-menu").open=false;
  selectScene(sceneIds.get(bundle.scenes[0].id));
  say("已把模板作为新场景导入当前项目。");
});
$("export-player").addEventListener("click",()=>{
  const bundle=readingBundle();
  const projectText=JSON.stringify(bundle).replace(/</g,"\\u003c");
  const shell=window.portablePlayerSource;
  if(!shell){say("离线播放器资源尚未构建。");return;}
  const payload='<script id="embedded-project" type="application/json">'+projectText+'</script>';
  const html=shell.replace('<script id="embedded-project" type="application/json"></script>',()=>payload)
    .replace("<title>外境 · 叙事试场</title>",()=>"<title>"+h(bundle.scenes[0].name)+"</title>");
  downloadReadingFile(html,"text/html;charset=utf-8",fileStem(bundle.scenes[0])+".html");
  $("package-menu").open=false;say("离线作品已导出，双击 HTML 即可阅读。");
});
function importBuiltInReading(kind) {
  const names={window:"挖孔批注",letter:"修订书信",blackout:"涂黑留词"};
  const index=project.scenes.filter(scene=>scene.name.startsWith(names[kind]+" ")).length+1;
  const scene=presetReadingScene(kind,uid(),names[kind]+" "+index);
  project.scenes.push(scene);
  tab="object";selectScene(scene.id);selectLayer("reading-body-layer");
  $("package-menu").open=false;
  showReadingEditor(activeLayer());
}
$("add-window-scene").addEventListener("click",()=>importBuiltInReading("window"));
$("add-letter-scene").addEventListener("click",()=>importBuiltInReading("letter"));
$("add-blackout-scene").addEventListener("click",()=>importBuiltInReading("blackout"));
$("physics-preset-file").addEventListener("change",async event=>{
  const input=event.target,file=input.files[0],layer=activeLayer();
  input.value="";
  if(!file||!layer)return;
  try {
    const data=JSON.parse(await file.text());
    if(data.type!=="waijing-physics" || !data.config || !Object.hasOwn(physicalPresets,data.config.preset))throw Error();
    const config=physicsConfig(layer);
    for(const [key,value] of Object.entries(data.config)) {
      if(Object.hasOwn(physicsDefaults,key) && typeof value===typeof physicsDefaults[key])config[key]=value;
    }
    layer.physics=config;
    renderInspector();
    say("物理预设已载入当前文字层。");
  } catch {say("无法读取该物理预设。");}
});
