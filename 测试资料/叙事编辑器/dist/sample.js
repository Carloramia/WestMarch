const sceneDefaults = { width: 840, height: 690, windowHeight: 690, background: "#f0eee7", css: "" };
const layerDefaults = {
  x: 80, y: 100, w: 180, h: 70, rotate: 0, opacity: 1, hue: 0, tint: false, visible: true,
  pinned: false, crop: 0, stretchX: 1, stretchY: 1, text: "", src: "", color: "#27313a", size: 36, gap: 0,
  leading: 1.18, family: "serif", flow: "horizontal-tb", align: "left",
  shape: "rectangle", blend: "normal", wrap: "manual", duration: 200,
};
function sampleCollageImage() {
  const canvas = document.createElement("canvas");
  canvas.width = 520;
  canvas.height = 290;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#c9765c";
  ctx.beginPath();
  ctx.moveTo(30,72);
  ctx.lineTo(220,40);
  ctx.lineTo(240,221);
  ctx.lineTo(53,241);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#79aa98";
  ctx.beginPath();
  ctx.ellipse(386,145,102,95,0,0,2*Math.PI);
  ctx.fill();
  return canvas.toDataURL("image/png");
}
function readingSceneTemplate(id,name,branch = "") {
  const make = (id,name,type,properties) => ({...layerDefaults,id,name,type,...properties});
  const text = "这是第一段占位文字。点击这个读法，看看正文和背景会怎样变化。\n\n这是第二段占位文字。读完页边批注后，可以回到这里继续阅读。";
  const quote = "这个读法";
  return {...sceneDefaults,id,name,width:900,height:670,windowHeight:670,background:"#f3ede2",layers:[
    make("reading-paper","纸片底层","shape",{x:591,y:363,w:235,h:202,shape:"polygon",rotate:-13,color:"#adbbac",opacity:.69}),
    make("reading-cut","纸片上层","shape",{x:697,y:479,w:140,h:130,shape:"polygon",rotate:18,color:"#d08866",opacity:.87}),
    make("reading-label","样例标签","text",{x:72,y:60,w:330,h:35,size:15,family:"sans-serif",color:"#535c53",text:"互动阅读样例"}),
    make("reading-heading","样例标题","text",{x:69,y:96,w:510,h:70,size:45,color:"#28312e",text:"正文与页边"}),
    make("reading-body-layer","正文","text",{x:73,y:210,w:480,h:325,size:25,leading:1.95,wrap:"auto",color:"#28312e",text,
      anchors:[{id:"reading-main-anchor",start:text.indexOf(quote),quote,
        note:"这是一条占位批注。采用下面的读法，原词会散开并重新排好，右侧的两片纸也会换一个姿态。",
        choice:"采用另一种读法",replacement:"另一种读法",effect:"scatter",branch,
        poses:[{target:"reading-paper",x:24,y:38,rotate:24,hue:60,scale:.92},
          {target:"reading-cut",x:-24,y:-92,rotate:-38,hue:-35,scale:1.1}]}]}),
  ],rules:[]};
}

function readingContinuation(id="reading-next",name="后续页",back="story") {
  const text = "这是后续场景的占位文字。点击返回原页，可以再看一眼刚才采用的读法。";
  const quote = "返回原页";
  return {...sceneDefaults,id,name,width:900,height:670,windowHeight:670,background:"#f3ede2",
    layers:[{...layerDefaults,id:"following-body",name:"后续正文",type:"text",x:86,y:208,w:610,h:180,size:29,
      leading:1.9,wrap:"auto",text,anchors:[{id:"back-anchor",start:text.indexOf(quote),quote,
        note:"返回后，可以继续阅读，也可以检查刚才留下的文字和拼贴。",choice:"",replacement:"",effect:"none",branch:back,poses:[]}]}],rules:[]};
}

function windowSceneTemplate(id,name,branch="") {
  const scene=readingSceneTemplate(id,name,branch);
  scene.freeDrop=true;
  const make=(id,name,properties)=>({...layerDefaults,id,name,type:"shape",...properties});
  const body=scene.layers.at(-1);
  const anchor=body.anchors[0];
  scene.layers[2].text="互动阅读模板";
  scene.layers[3].text="挖孔批注";
  anchor.note="这是占位批注。旧字落下来后会一直留在纸上，可以用鼠标推开或拖动。用顶部「落字互动」可以继续投放。";
  Object.assign(anchor,{effect:"physical",physicsPreset:"splatter",windowTarget:"window-paper",poseOn:"window-obstacle"});
  scene.layers.unshift(
    make("window-underlay","开窗下层",{x:70,y:180,w:535,h:170,color:"#dec88d",shape:"rectangle"}),
    make("window-paper","被挖孔的上层纸",{x:0,y:0,w:900,h:670,color:scene.background}),
  );
  scene.layers.push(
    make("window-obstacle","接住文字的纸条",{x:280,y:300,w:250,h:18,color:"#879c85",rotate:-4,solid:true}),
    {...layerDefaults,id:"window-hit",name:"碰撞反馈标记",type:"text",x:79,y:480,w:410,h:42,size:18,
      text:"占位标记 / 文字已碰到纸条",visible:false,color:"#406658"},
  );
  scene.rules.push({event:"collide",source:body.id,other:"window-obstacle",once:true,
    actions:[{kind:"show",target:"window-hit",value:""}]});
  return scene;
}

function presetReadingScene(kind,id,name) {
  if (kind==="window") return windowSceneTemplate(id,name);
  const scene=readingSceneTemplate(id,name);
  const body=scene.layers.at(-1);
  if (kind==="letter") {
    scene.layers[3].text="修订与定稿";
    body.anchors[0].note="占位批注。采用修改稿时，标题也会同步改写。";
    body.anchors[0].rewrites=[{target:"reading-heading",text:"已采用修改稿"}];
  } else {
    scene.layers[3].text="涂黑与留词";
    body.anchors[0].note="占位批注。保留下来的词仍可点击，其余正文会被涂黑。";
    body.anchors[0].blackout=true;
  }
  return scene;
}

function sampleProject() {
  const layer = (id, name, type, values) => ({ ...layerDefaults, id, name, type, ...values });
  const action = (kind, target, value, extra = {}) => ({kind, target, value, ...extra});
  const glyphs = (prefix, name, values, offset = 0) => values.map(([text,x,y,size,rotate=0],i) =>
    layer(prefix+i, name + " " + (i+1), "text", {text,x,y:y+offset,size,rotate,w:160,h:66,gap:2}));
  return { version: 1, fonts: [], scenes: [
    readingSceneTemplate("story","互动阅读样例","reading-next"),
    readingContinuation(),
    windowSceneTemplate("window-example","挖孔批注样例","window-follow"),
    readingContinuation("window-follow","落字续页","window-example"),
    { ...sceneDefaults, id:"layout", name:"A · 散排 / 重组", layers:[
      layer("deco-a","图块 A","shape",{x:560,y:144,w:176,h:372,color:"#b7bdb5",rotate:-13,shape:"polygon",opacity:.55}),
      layer("deco-b","图块 B","shape",{x:107,y:356,w:218,h:214,color:"#c4b5a3",rotate:13,shape:"ellipse",opacity:.47}),
      layer("guide","标记 A","text",{text:"A  /  01",x:65,y:48,size:15,w:170,family:"monospace",gap:4}),
      ...glyphs("letter","字符",[["A",397,68,29],["B",390,111,35],["C  D",366,159,35],["E   F",351,215,40],["G      H",323,272,40,-3],["I        J",294,334,48,2],["K          L",251,402,54],["M       N",184,475,67,-5],["O   P",499,475,67,4],["Q  R",129,554,56,-2],["S  T",558,551,57,3]]),
      layer("switch","符号 A","symbol",{text:"◈",x:696,y:541,w:57,h:64,size:48,color:"#a54235"}),
      layer("alt","替代字符","text",{text:"α  β  γ",x:328,y:560,w:240,h:70,size:43,color:"#a54235",visible:false}),
    ], rules:[{event:"click",source:"switch", once:false,actions:[
      action("move","letter6","",{x:196,y:412}),action("move","letter8","",{x:561,y:449}),action("toggle","alt",""),
    ]}]},
    { ...sceneDefaults, id:"overlay",name:"B · 叠写 / 遮盖",height:1390,windowHeight:660, layers:[
      layer("part-b","图块 A","shape",{x:138,y:120,w:570,h:461,color:"#a3b2a9",shape:"polygon",rotate:5}),
      layer("part-ba","图块 B","shape",{x:247,y:238,w:375,h:315,color:"#c1a994",shape:"ellipse",rotate:-8}),
      layer("symbol-repeat","字符底层","text",{text:"X X X\nX X X\nX X X",x:275,y:222,w:338,h:300,size:65,gap:12,opacity:.72}),
      layer("over-1","叠写 A","text",{text:"× × × ×\n× × × ×\n× × × ×",x:244,y:181,w:460,h:390,size:78,rotate:-13,visible:false}),
      layer("over-2","叠写 B","text",{text:"██ ██\n██ ██\n██ ██",x:233,y:190,w:320,h:330,size:67,rotate:5,visible:false,opacity:.82}),
      layer("over-3","叠写 C","text",{text:"██\n██\n██",x:505,y:221,w:160,h:330,size:67,rotate:-4,visible:false,opacity:.82}),
      layer("anchor","标记 B","symbol",{text:"⊕",x:687,y:74,w:85,h:83,size:62,color:"#a54235",pinned:true}),
      layer("tail","字符尾部","text",{text:"B  /  02",x:70,y:1250,w:210,h:50,size:19,family:"monospace",gap:5}),
      layer("timed","延时符号","symbol",{text:"· · ·",x:65,y:51,w:120,h:44,size:25,visible:false,pinned:true}),
    ], rules:[
      {event:"scroll",at:15,once:true,actions:[action("show","over-1","")]},
      {event:"scroll",at:42,once:true,actions:[action("show","over-2",""),action("show","over-3","")]},
      {event:"timer",at:700,once:true,actions:[action("show","timed","")]},
      {event:"click",source:"anchor",once:false,actions:[action("toggle","over-2","")]},
    ]},
    { ...sceneDefaults,id:"collage",name:"C · 拼贴 / 分支",layers:[
      layer("c1","图块 A","shape",{x:135,y:218,w:330,h:269,color:"#d37458",shape:"polygon",rotate:-9}),
      layer("c2","图块 B","shape",{x:351,y:196,w:318,h:262,color:"#85b8a4",shape:"ellipse",rotate:12,opacity:.85}),
      layer("c3","图块 C","shape",{x:440,y:328,w:208,h:178,color:"#d7a05f",shape:"polygon",rotate:39,opacity:.85}),
      layer("c-label","标记 C","text",{text:"C  /  03",x:65,y:48,w:176,h:60,size:15,gap:4,family:"monospace"}),
      layer("c-hover","悬停反馈","symbol",{text:"○",x:213,y:246,w:80,h:75,size:55,visible:false}),
      layer("gate","分支入口","symbol",{text:"▷ B",x:344,y:545,w:175,h:68,size:45,color:"#a54235",visible:false}),
    ],rules:[
      {event:"hover",source:"c1",once:false,actions:[action("show","c-hover","")]},
      {event:"leave",source:"c1",once:false,actions:[action("hide","c-hover","")]},
      {event:"click",source:"c1",once:false,actions:[action("hue","c1",150),action("set","branch","open"),action("show","gate","")]},
      {event:"click",source:"gate",condition:"branch",equals:"open",once:false,actions:[action("goto","branch","")]},
    ]},
    { ...sceneDefaults,id:"branch",name:"D · 返回测试",layers:[
      layer("branch-symbol","标记 D","symbol",{text:"B  /  ◁",x:300,y:279,w:290,h:132,size:70}),
    ],rules:[{event:"click",source:"branch-symbol",once:false,actions:[action("goto","collage","")]}]},
    { ...sceneDefaults,id:"image-cut",name:"E · 图片拆层",layers:[
      layer("cut-sample","占位合成图","image",{src:sampleCollageImage(),x:160,y:190,w:520,h:290}),
    ],rules:[]},
  ]};
}
