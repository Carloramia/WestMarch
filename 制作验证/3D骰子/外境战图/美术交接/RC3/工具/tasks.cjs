const fs=require('node:fs'),P=require('node:path')
const root=process.cwd()
const tasks=[]
const add=(batch,id,name,kind,scope,anchor,clock,source,refs,design,check,delivery,lab='',key='')=>tasks.push({batch,id,name,kind,scope,anchor,clock,source,refs,design,check,delivery,lab,key})
const sprite='JSON 图层或透明序列＋源稿',proc='绘制函数补丁＋静帧',svg='透明 SVG＋原尺寸预览',css='局部样式或 SVG＋状态对照'
const motifs=[
 ['雷霆','远处的蓝白分叉电痕，先短后贯通','沿纵轴落下暖白断电，再扩两道扁环','R13 T07 V03'],
 ['余音','三道不同相位的细声环，内缘像留声机刻槽','半圈声纹由紧到疏消散，让中央很快留白','V03'],
 ['烛火','暖芯短焰沿施术者上侧逆流，细灰留在外缘','大火舌只起一次，随后只留少量暗红余芯','V03'],
 ['墨迹','低饱和墨滴围绕棋子，在暗地面保留紫灰亮边','受击点向外泼开并迅速干裂，不能像遮罩糊满地图','V03'],
 ['蝶翼','颗粒成对翻面，淡金透出纸翼的折痕','粉白双翼短促张开，散成少量窄纸片','V03']
]
motifs.forEach(([key,a,b,refs],i)=>{
 for(const [pre,label,anchor,clock,fn,brief] of [['TR','起手',i?'施术者外环':'施术者到目标的轴线','250–1780 ms','livery.js / traceArt',a],['IM','命中','受击棋子中心，人物下层','1430 ms 起，局部 0–820 ms','atmosphere.js / paintImpact、impactGlyph',b]]){
 add('B1',pre+'0'+(i+1),key+' · '+label,'技能','内置',anchor,clock,fn,refs,brief,'不盖点数、姓名及血条，素描和未知状态不借用此母题',sprite,pre,key)
 }
})
for(const [id,name,at,t,fn,ref,brief,check,ret] of [
 ['CL01','交锋斩线','胜方向败方','1430–1680 ms','stage.js / drawEncounter','T07 V03','分叉笔触在刃尖收束，暗描边托起一根亮线','落在骰盘下面，不能横切数字',proc],
 ['CL02','中央撞击','双方中点','1430–1780 ms','stage.js / drawEncounter','T09 V03','一次不对称铜屑迸射，一道短刻痕收尾','平局无胜方爆裂，近距离让开对比框',sprite],
 ['CL03','旗帜受击','本地旗帜','1430–1850 ms 反冲','atmosphere.js / recoilOffset、livery.js / banner','T09 R13','布角后折，盾缘震颤，用局部动作交代受力','棋子位置不写回，保留减少动态效果分支',proc],
 ['CL04','地图碎骰','败方三骰各自原位','1492–1812 ms','stage.js / drawEncounter','A06 T09 V03','沿矿纹分裂，先大片后粉尘','原骰从 1812 ms 开始淡入，碎片不压字',proc],
 ['CL05','右栏碎骰','随身簿及演出席骰池','1430–1755 ms','tray.js / paintTray','W08 R14','同一断面纹理缩成较克制的近景碎片','1760 ms 后才出原骰，各宽度无叠字',proc],
 ['CL06','计分与取高','骰面边框及算式','按原事件时间','stage.js / drawEncounter、tray.js / paintTray','T04 T07 A06','保留骰以细金属框聚焦，弃骰暗化，破坏标记独立','不可把未保留误画成被销毁，点数保持实时文字',proc],
 ['CL07','结算与原骰','底部安全区、骰卡内','地图结算横幅 1640 ms 起','stage.js / drawEncounter','T10 T11 A07','小幅盖印入场，稳住胜负和算式','对比符号、原骰和演示工具条完整露出',proc],
 ['CL08','主持人裁定章','战果浮条、骰盘、战报','改判结果在场期间常驻','stage.js、tray.js、guide.js、dock.js','W08 W09 W10','暗朱蜡印配浅金刻边，印章与数字分隔','较小点数胜出仍能辨认，单向命中不得伪装成改判',css],
 ['CL09','骰面材质','D6 投影表面','全程','tray.js / mineral、rigid.js / jewel、mesh.js','A06 R13 T01 V01','暖铜与冷铁两套细矿纹，高反射集中在棱线','六面数字清楚，角度、物理、点数均不改',proc],
 ['CL10','多组战果浮条','左右面板间净空','播报与回看','stage.js / scoreArea、style.css / wj-feed-in','R14 W09','细暗底、弱入场、胜负与裁定各有独立轮廓','可同时读两组与双方姓名，不能改变排序或折叠策略',css]
])add('B2',id,name,'交锋','内置',at,t,fn,ref,brief,check,ret)
const weather=['雨幕','落雪','灰烬','花潮','尘风','云影']
const weatherNotes=['雨丝疏密分层，亮头暗尾','大小两类柔边雪粒与少量近景晶点','由橙红向灰黑熄灭的碎屑','轻薄的红色花片正反翻转','贴地短沙线与低明度断尘','宽而慢的半透明云斑，边缘破碎']
weather.forEach((key,i)=>add('B3','WX0'+(i+1),key,'天气','内置双端','屏幕或贴图局部坐标','持续，风速与密度独立','atmosphere.js / paintFront、frontShader','S04 S09 S10',weatherNotes[i],'角度、风速、密度、地图限制分别验证，密度为 0 时全透明','Canvas 与 SkSL 两份实现建议，JSON 可先试样','WX',key))
const village=['雾','干花','余火','血色']
village.forEach((key,i)=>add('B3','VL0'+(i+1),key,'病村持续层','内置',i===3?'画面边缘':'画面空间','循环，图层强度 0–100','village.js / paintVillage','F01 F02 F03 F04 W08 V04',['低处冷雾破口，避免底边变白墙','枯萎纸瓣与深色细叶脉','疏落的火星上浮，尾迹很短','四角极暗的锈红渗痕，中心留白'][i],'叠加四层后仍能读名牌与状态，0 强度明确停景',sprite,'VL',key))
const preset=['村口 · 暮霭','干花笔记','五界分株礼','血盲','祭典之后']
preset.forEach((key,i)=>add('B3','MX0'+(i+1),key,'病村配方','复用验收','四层组合','持续','village.js / villagePresets','F01 F02 F03 F04 V04','用四个新版图层重放已有比例，比较辨识度','不改动预设值，不重复制作一张整屏视频','四层联调截图','MX',key))
const theme=['常夜','婚礼','聚巢','余烬','月夜','干花']
theme.forEach((key,i)=>add('B3','TH0'+(i+1),key,'交锋气氛','内置','全屏最底层','约 0–2220 ms','livery.js / atmosphere','V03 R13',['深蓝黑边缘，中央保留地图','惨白纸屑穿过微暖的暗角','冷黑细小蚁形流向边缘','暗红残火缓慢上扬','冷蓝月晕与银屑','赭色枯瓣与暗棕渐层'][i],'保留暗角渐入淡出；与常驻病村效果分别提交',sprite,'TH',key))
for(const [i,key] of ['火矢','雷震','焰爆'].entries())add('REF','EX0'+(i+1),key,'Embers','外部联动',i?'目标点':'起点至目标',i?'1450 ms':'1200 ms','atmosphere.js / emberPacket','S05','仅记录联动，不改对方包。若另做原创本地替代，独立命名','外部素材无权替换，不取得联网可用结论','联动说明，无需返件')
add('REF','EX04','官方 Weather','天气联动','外部联动','授权地图范围','持续','atmosphere.js / localClimate、skyConfig','S04','保持参数联动；不重绘第三方代码','屏幕效果与地图联动不可混称','联动说明，无需返件')
add('REF','EX05','素描与未知技能','权限保护','保留空白','无技能专属效果','全程','action-points.js / publicActions、livery.js / traceArt','R05 R07','保留通用表现，不添加能反推技能身份的专属纹理','高危标记独立，未授权玩家看不到母题','不返专属素材')
const marks=[...fs.readFileSync('vitals.js','utf8').matchAll(/^ '([^']+)':\['(#[\da-fA-F]{6})','(M[^']+)'\]/gm)].map(m=>({name:m[1],color:m[2],path:m[3]}))
if(marks.length!==12)throw Error('status count')
marks.forEach(({name:key,color},i)=>add('B4','ST'+('0'+(i+1)).slice(-2),key,'状态纹章','内置','棋子下方图标框','状态存在时常驻','vitals.js / statusEmblems、paintMark','S13 A08','单色剪影，保留语义色 '+color+'；'+['上扬缺口火舌','下坠血滴与负形切口','双重向下折线','两段互扣的铁链','窄颈瓶与液面','偏心带尾星形','不规则裂盾','实盾中留十字负形','两道水纹','眼形中的暗空瞳孔','盾身双分区','斜叉与明确底线'][i],'16×16 视窗，单路径偶奇填充，缩小可辨。框与层数由程序另画','Path2D 路径 JSON＋可编辑矢量','ST',key))
for(const [id,name,src,refs,at,brief,guard] of [
 ['PL01','行动点与编号','point-board.js / layoutPoints','A16 A18 R11','棋子头顶','外环表现可操作，编号使用动态文字','保持命中区、点号及错层位置'],
 ['PL02','单向未接攻击','point-board.js / pointRoutes','A18 R11 V02','有向曲线','朱红实体箭头与深墨底线','第一击仍指向原目标，曲线交叉无判定含义'],
 ['PL03','已成对与拦截','point-board.js / pointRoutes','A18 A19 R11 V02','独立双轨','冷青双弧，箭头有可辨方向','不与单向线路共用路径，不盖行动号'],
 ['PL04','拖线与待确认','point-board.js / pointBoard','R09 R11 V02','起点至目标','临时虚线与待审空心箭头','放手、改线、撤回都有明确终态'],
 ['PL05','高危与未知','point-board.js / pointBoard','R05 R07','对应点外侧','缺角危险旗，配可读文字','只标被明确标注的那一击'],
 ['PL06','悬停聚焦','point-board.js、style.css','A09 A09-hover','关联端点','当前线路提亮，其他线退后','维持 25% 非关联线强度并支持键盘'],
 ['PL07','选中与合法目标','stage.js / drawOrderBadges、map-orders.js','A02 A03 R03','棋子环与菜单','分段金环和可用性轮廓','不可重叠名称与数值，不引入走格提示'],
 ['PL08','双阵营头像旗','livery.js / banner、vitals.js / enemyPlates','R13 W04','头像外圈与下缘','冷铁铜嵌、暗红旗与墨边，明确两侧阵营','姓名、阵营和编号不可烘焙到贴图'],
 ['PL09','分段耐久与反馈','vitals.js / drawVitals、vitalFeedback','A08 W08 W09','名牌下方','完整、耗损、预伤、记伤、恢复和倒地分别可辨','不增减耐久，不把预伤做成已扣'],
 ['PL10','登场聚焦与字幕','director.js / stageTitle','S10 S11 W04','目标环及顶部安全区','四段细弧定位，字幕用暗底与细铜线','不覆盖战果。仅战斗内，私人提词不可见'],
 ['UI01','调度台与乘客席','style.css、dock.js','A01 R02 R15','两侧面板','按身份区别主操作，一屏一个主按钮','保留聚焦收栏、窄窗抽屉、键盘可达和可缩放'],
 ['UI02','标签共鸣与洞察提示','squad.js / playerTools、style.css','R02 R05 R07','乘客席','弱高亮提示角色与点号，归属清晰','提示与真实情报权限同步，不能提前出现'],
 ['UI03','舞台素材库与预览','stage-editor.js、stage-board.js','S02 S09 S10 S11','主持人舞台区','预览使用与战图同源的低亮底稿','本机与发布严格分离，保留未保存提醒'],
 ['UI04','宣纸与暗色主题','style.css','A01 A10 A11','各主题控件','统一结构、边距与明度层级，宣纸用墨褐字','正文及提示逐色实测，目标 4.5 比 1 或更高'],
 ['UI05','战报和多组摘要','guide.js / clashReportRow、dock.js','R14 R15 W08','右栏与左栏','一胜一负并列，裁定章和未对拼横线留足位置','分组摘要与最后一组骰盘不混淆，预伤和实伤分开']
])add('B4',id,name,id.startsWith('PL')?'战图交互':'界面','内置',at,'依原状态切换',src,refs,brief,guard,css)
const nav=Array.from(fs.readFileSync('guide.js','utf8').split(' const paths={')[1].split(' }')[0].matchAll(/^ (\w+):'(M[^']+)'/gm),m=>({name:m[1],path:m[2]}))
if(nav.length!==10)throw Error('nav count')
nav.forEach(({name:key},i)=>add('B4','NV'+('0'+(i+1)).slice(-2),['编队','交锋','骰池','舞台','音乐','战报','战况','工具','场次','查看'][i]+' · '+key,'导航图标','内置','24×24 视窗','沿原按钮状态','guide.js / stationIcon','A01 R01 S02','同一套单线刻印，轮廓先于细节','单路径无填充，24px 与小尺寸都要辨识，保留文字与焦点','SVG path 单路径＋图标板','NV',key))
const combos=[['村口细雨',0,0,104,36,44],['祭场花潮',2,3,308,59,48],['余烬逆风',4,2,254,42,64]]
combos.forEach(([key,a,b,angle,wind,density],i)=>add('B3','MX0'+(6+i),key,'混合联调','复用验收','四层＋天气','持续','booth.js / 快捷组合','S04 S09',preset[a]+' ＋ '+weather[b]+'，角度 '+angle+'°，风速 '+wind+'，密度 '+density,'保持强度，不合并天气和持续层','组合预览','MX',key))
tasks.sort((a,b)=>a.batch.localeCompare(b.batch)||a.id.localeCompare(b.id))
module.exports={tasks,marks,nav,weather,village,preset,theme,combos}
