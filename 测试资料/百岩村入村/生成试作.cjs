const fs=require("node:fs");
const vm=require("node:vm");
const path=require("node:path");
const folder=__dirname;
const write=(name,value)=>fs.writeFileSync(path.join(folder,name),typeof value==="string"?value:JSON.stringify(value,null,2)+"\n");
const beats=[
  {id:"gate",taskId:"approach",title:"村外见闸",durationSec:25,type:"到达地点",location:"蚂蚁巢外围／百岩村／风沙平原至裂隙口",action:"阅读到铁门升起，点击「穿过铁门」。",desc:"原稿先交代风沙平原与灰白山体。靠近裂隙后先听锁链、轮盘，再看三角铁门升起。",feedback:"从开阔但遮蔽的平原转入明确的入口。",camera:"试玩建议用句序保留先声后形。锁链声与开闸动画列为制作项。",complete:"铁门段落读完，进入裂隙页。",fail:"点击返回重读；保持同一扇门的描述。",intensity:1,emotion:3},
  {id:"pass",taskId:"approach",title:"穿过裂隙",durationSec:20,type:"到达地点",location:"蚂蚁巢外围／百岩村／门后狭道",action:"沿正文阅读，点击「继续向前」。",desc:"门后狭道曲折、阴暗。光线穿过风沙沿岩壁落下，路面只有微光。",feedback:"从风沙和金属声转入压缩、低照度的空间。",complete:"进入村景页。",fail:"回看可重读正文。",intensity:1,emotion:2},
  {id:"vista",taskId:"survey",title:"村景展开",durationSec:30,type:"到达地点",location:"蚂蚁巢外围／百岩村／天顶裂口与沙坡下",action:"读到坡顶灰影，决定继续上坡或先看村景。",desc:"天顶开口照亮斜坡，灰影在坡顶。远处见甲壳般屋顶与深坑火光，空气里有硝石和硫的气味。",feedback:"视线从坡顶的人落回村庄，建立委托所在方向。",complete:"上坡按钮始终可用。",fail:"略过批注仍可继续。",intensity:1,emotion:4},
  {id:"house",taskId:"survey",title:"观察下掘房屋",durationSec:20,type:"调查",optional:true,location:"蚂蚁巢外围／百岩村／布帘与甲壳屋顶",action:"点「甲壳般的屋顶」，打开页边记录。",desc:"屋内向下挖掘，低矮外壳是屋顶。厚重布帘看起来像某种生物风干的皮；屋内居民在切割肉块。",feedback:"重新理解入村时看到的建筑轮廓。",complete:"读后关闭或继续上坡。",fail:"批注随时可重开，不影响交接。",intensity:1,emotion:2},
  {id:"furnace",taskId:"survey",title:"观察深坑火光",durationSec:15,type:"调查",optional:true,location:"蚂蚁巢外围／百岩村／可望见深坑处",action:"点「深坑里的火光」，展开补充观察。",desc:"远处能看见熔炉火光穿过镂空土坑，并闻到硝石与硫。此处取现场可感的描写。",feedback:"由可见可闻信息建立冶炼场所印象。",complete:"可随时收起。",fail:"离页或关闭后无需重新触发主线。",intensity:1,emotion:2},
  {id:"brief",taskId:"handoff",title:"坡顶接受委托",durationSec:40,type:"对话",location:"蚂蚁巢外围／百岩村／沙坡顶（试作定位）",action:"阅读推斯特原稿台词；可点地图与黑罐了解交接物。",desc:"推斯特要求七个天时内送到，至少送到一半，按完整度追加报酬。他移交地图和黑罐，随后离开。",feedback:"知道接下来要护送什么任务，保留对「血税」具体命运的疑问。",camera:"原稿另一处写村口受托；本试作借用坡顶灰影完成揭示。",complete:"读到离场即结束入村测试。",fail:"回看可重读；试玩不生成可重复领取的道具。",npc:"推斯特",intensity:2,emotion:4}
];
const data={
 project:{title:"百岩村入村 · 整理与拆分",type:"Q9-1《血税》入村场景试作",location:"蚂蚁巢外围／百岩村",trigger:"玩家沿风沙平原接近岩缝与村门",scopeNote:"止于推斯特移交地图和黑罐后离场。附稿记载与试玩处理均待作者裁定，未写入正史。",timingNote:"节点时长仅用于试玩节奏对照，均为初估。",logline:"从风沙平原听见开门声，穿过暗道后看见地下村庄，最后在坡顶接到护送委托。",background:"原始依据为用户提供的 Q9-1血税.md 中「剧本」「百岩村」「推斯特」。准备段的六位少年、四箱精炼矿石和载具是后续信息。村庄经营推演另有用途。",theme:["先认地形，再认委托人","通过可感线索认识村庄"],characters:[{name:"推斯特",description:"收税与交接者。故乡、兵偶身份、其他委托目标只记录在作者侧。"}]},
 acts:[{id:1,name:"进门",synopsis:"风沙 → 铁门 → 暗道"},{id:2,name:"见村",synopsis:"天顶开口 → 沙坡灰影 → 村庄纵深"},{id:3,name:"交接",synopsis:"灰影身份揭示 → 委托 → 地图与黑罐 → 离场"}],
 tasks:[{id:"approach",act:1,title:"进入百岩村",objective:"穿过铁门与狭道",motivation:"找到村内汇合点",core:"阅读并推进，先声后形"},{id:"survey",act:2,title:"辨认村景与方向",objective:"认出沙坡与村庄轮廓",core:"主线可推进，观察批注可选"},{id:"handoff",act:3,title:"接下护送委托",objective:"知道时限和交接物",core:"对话阅读与道具说明"}],atoms:beats,
 decisions:[
 {id:"D1",priority:"高",title:"地名与交接位置",draft:"显示百岩村；试玩把委托放在坡顶。",need:"核对白岩村、百岩镇是否异称，村口受托与坡顶揭示是否需要拆开。",owner:"作者",effect:"决定场景名、推进页和灰影揭示节拍。"},
 {id:"D2",priority:"高",title:"兵偶数量与去留",draft:"试玩只呈现推斯特、地图与黑罐。",need:"原稿有两具随行、四具拱卫及留下一具等写法，裁定出场数量和交付对象。",owner:"作者",effect:"影响站位、交付状态与后续护送。"},
 {id:"D3",priority:"高",title:"两个势力的庇护口径",draft:"保留蚂蚁巢无驻防与红教团红布标记的原稿来源。",need:"确认二者是否并行、生效与失去庇护的时间，以及村口红布首次出现位置。",owner:"作者",effect:"影响村口所见和任务后果。"},
 {id:"D4",priority:"中",title:"推斯特造型与信息揭示",draft:"试玩保留沙哑声与灰影。",need:"统一暗红长袍／铁袍、面具无孔／可见眼睛等描写，以及玩家何时得知血税对象及用途。",owner:"作者",effect:"影响美术需求和悬念。"}
 ],
 executionPlan:{defaults:[["范围","只验证入村阅读，不接出村路线、护送或战斗。"],["原稿称谓","玩家正文统一显示百岩村。"],["观察","可选批注不锁主线；道具只做阅读提示。"]],acceptance:[["先声后形","读者能复述先听见什么、随后看见什么。"],["地形","读者可复述平原、门、暗道、沙坡、村景的顺序。"],["可选观察","不点房屋和深坑仍能上坡，点开后可回到原句。"],["交接","读者能复述七个天时、至少送到一半和两件交接物，同时还不知道少年的去处详情。"]]},
 completed:[{title:"入村范围与信息顺序",description:"已抽取三阶段、六节点；其中两处可选观察。",status:"已整理"}]
};
write("百岩村入村-拆解.json",data);
const editor="E:/A/个人/文字编辑模版/dist";
const ctx=vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(editor,"sample.js"),"utf8")+"\nthis.defaults={sceneDefaults,layerDefaults};",ctx);
const {sceneDefaults,layerDefaults}=ctx.defaults;
const pages=[
 {id:"gate",title:"村外 · 铁门",text:"穿过风沙弥漫的平原，灰白的岩山出现在前方。一道扭曲的裂隙嵌在山体里，入口两侧立着巨大的铁柱。\n\n还没看清门扉，铁黑锁链已铮铮作响。轮盘转动，三角形的铁门才缓缓升起。",next:"pass",nextLabel:"穿过铁门"},
 {id:"pass",title:"山腹 · 裂隙",text:"铁门背后是一条阴暗的路。裂隙曲折，高处透进来的光穿过风沙，沿破碎的岩壁落下。到了脚边，只剩一点微光。\n\n沿狭道往前走，岩壁顶端逐渐出现一道敞口。",next:"vista",nextLabel:"继续向前"},
 {id:"vista",title:"百岩村 · 沙坡下",text:"天顶裂口漏下的光混着风沙，洒在向上倾斜的沙地上。一个灰色人影站在坡顶。\n\n远处甲壳般的屋顶环环相扣，有人掀布而入。更深处，深坑里的火光从镂空土层透出来，空气里有硝石与硫的气味。",next:"brief",nextLabel:"走上沙坡",notes:[
  ["甲壳般的屋顶","屋子其实往下挖。布帘比看上去重，像是风干的皮。屋内多见老人和女人，有人用刀切肉。","left"],
  ["深坑里的火光","从坡下只能远望：火光穿过层层镂空的土坑，气味随着风飘过来。","right"]]},
 {id:"brief",title:"百岩村 · 坡顶交接",text:"坡顶的人是推斯特。他的声音沙哑得像被金属灼过。\n\n「你们来了。」\n「为教团护送血税，在七个天时之内到达。」\n「血税可以接受损失，但至少要送到一半。视完整度，会给你们额外的报酬，明白了吗。」\n「如果我死了，拿着这个去找祭长，他会给你们想要的。」\n\n他移交路线地图和黑罐，随后离开。",notes:[
  ["路线地图","原稿提到周边蚂蚁窝与铁雨。路标与路线顺序留待下一阶段确认。","left"],
  ["黑罐","一个狭窄的黑色玻璃罐。推斯特说，持有它就能控制兵偶。","right"]]}
];
const layer=(id,name,values)=>({...layerDefaults,id,name,type:"text",family:"FangSong",fallbackFamily:"SimSun",...values});
const scenes=pages.map((page,index)=>{
 const anchors=(page.notes??[]).map(([quote,note,noteSide],i)=>({
 id:"note-"+i,quote,start:page.text.indexOf(quote),note,noteLayout:"margin",noteSide,effect:"none",replacement:"",choice:"",branch:"",poses:[]
 }));
 const links=[[pages[index-1]?.id,"返回上一页",330],[page.next,page.nextLabel,680]].filter(([target])=>target);
 return {...sceneDefaults,id:page.id,name:page.title,width:1280,height:940,windowHeight:850,background:"#f5f0e5",
 layers:[layer("heading","标题",{x:330,y:70,w:620,h:55,text:page.title,size:40}),
 layer("body","正文",{x:330,y:158,w:620,h:615,text:page.text,size:22,leading:1.75,wrap:"auto",anchors}),
 ...links.map(([target,label,x])=>layer("to-"+target,label,{x,y:790,w:270,h:55,text:label,size:24,color:"#2b6658"}))],
 rules:links.map(([target])=>({event:"click",source:"to-"+target,actions:[{kind:"goto",target}]}))};
});
write("百岩村入村-阅读试场.json",{version:1,fonts:[],scenes});
