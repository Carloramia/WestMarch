const fs=require('node:fs'),P=require('node:path')
const kit=P.resolve(__dirname,'../WestMarch-RC3-Gemini-ArtKit')
const read=f=>fs.readFileSync(P.join(__dirname,f),'utf8')
const project=f=>fs.readFileSync(f,'utf8')
const write=(p,d)=>{fs.mkdirSync(P.dirname(P.join(kit,p)),{recursive:true});fs.writeFileSync(P.join(kit,p),d)}
const data=require('./tasks.cjs'),sample=require('./sample.cjs')
const {tasks,marks,nav}=data
const script=['const data='+JSON.stringify(data),'const example='+JSON.stringify(sample),'const background="data:image/png;base64,'+fs.readFileSync('station.png').toString('base64')+'"','const clamp=x=>Math.max(0,Math.min(1,x))',project('livery.js'),project('village.js').split('function villageDesk(')[0],project('atmosphere.js').split('// SkSL')[0],project('atmosphere.js').split('function impactGlyph(').map((s,i)=>i?'function impactGlyph('+s:'').join(''),project('vitals.js').slice(project('vitals.js').indexOf('const statusEmblems='),project('vitals.js').indexOf('function vitalFeedback(')),read('lab.js')].join('\n')
write('03_返件试映台.html',read('lab.html').replace('/*INCLUDE*/',()=>script))
if(process.argv.includes('--delivery-v1')){
 const payload=JSON.parse(read('../返件-v1/wm-art-1.json'))
 const init='const wjDelivery='+JSON.stringify(payload).replace(/</g,'\\u003c')+'\n'
 const html=read('lab.html').replace('/*INCLUDE*/',()=>init+script)
  .replace('外境 · 返件试映台','外境 · 刻纹 v1 对照').replace('RC3　·　仅本机','刻纹 v1　·　离线对照')
  .replace('载入示例前请导出你的稿件。','重载刻纹或载入示例前请导出你的稿件。')
 const output=P.resolve(__dirname,'../返件-v1/试演')
 fs.mkdirSync(output,{recursive:true})
 fs.writeFileSync(P.join(output,'04_刻纹试映.html'),html)
 require('./preview-v1.cjs')
}
write('04_返件模板/示例_试映用_非正式稿.json',JSON.stringify(sample,null,2))
const icons=tasks.filter(t=>['ST','NV'].includes(t.lab)).map(t=>({id:t.id,path:(t.lab==='NV'?nav:marks)[+t.id.slice(2)-1].path}))
write('04_返件模板/原始22枚图标路径.json',JSON.stringify({format:'wm-art-1',items:icons},null,2))
const headers=['批次','编号','名称','类型','范围','定位','时间','源码入口','关联场景','制作方向（建议）','检查项','返件','试映类别','源键']
const csv=rows=>'\ufeff'+rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')
write('01_特效与界面工单.csv',csv([headers,...tasks.map(t=>Object.values(t))]))
write('01_特效与界面工单.json',JSON.stringify(tasks,null,2))
write('04_返件模板/回件登记.csv',csv([['编号','名称','批次','交付文件','作者及使用授权','可编辑源稿','变更点','已测状态','待复核'],...tasks.filter(t=>t.scope.startsWith('内置')).map(t=>[t.id,t.name,t.batch,'','','','','未测',''])]))
for(const f of ['交锋与骰子替换说明','舞台与天气替换说明','界面与棋子替换说明'])write('02_分项制作说明/'+f+'.md',read('../02_分项制作说明/'+f+'.md'))
for(const batch of ['B1','B2','B3','B4']){
 const list=tasks.filter(t=>t.batch===batch)
 const note={B1:'先做 TR02 和 IM02 的余音试样，交一份可导入的 JSON，再按相同规格完成其余四套。',B2:'用独立 Canvas 绘制补丁和可编辑矢量交付。不改变掷骰、伤害和判定，不在试映 JSON 中创建 CL 项。',B3:'先交 16 个原子层的试样，再用 8 个 MX 组合核对。MX 不应返独立图层。对照天气着色器与本地 Canvas，两路分别说明。',B4:'22 枚图标用单路径 JSON 交付，另交棋子与面板的局部补丁。PL 和 UI 不进入试映 JSON。'}[batch]
 write('02_分项制作说明/'+batch+'_可直接发送.md','# '+batch+'　/　'+({B1:'招式起手与命中',B2:'交锋与骰子',B3:'病村、天气与气氛',B4:'棋子、状态与面板'})[batch]+'\n\n请为《外境战图》3.25.0 RC3 实际制作原创替换件。'+note+' 遵循总委托与试映格式。每次返回完整可保存的单个文件，篇幅有限时按批次继续，不得以描述代替返件。\n\n'+list.map(t=>'## '+t.id+'　'+t.name+'\n\n'+t.design+'。'+t.check+'。\n\n- '+t.anchor+'　·　'+t.clock+'\n- '+t.source+'　·　'+t.refs+'\n- 交付 '+t.delivery+'\n').join('\n'))
}
console.log(tasks.length+' items, '+icons.length+' icons')
