const {chromium}=require('playwright'),fs=require('fs'),P=require('path'),{pathToFileURL}=require('url')
const home=P.resolve(__dirname,'../WestMarch-RC3-Gemini-ArtKit'),snapshot=P.resolve(__dirname,'../WestMarch-3.25.0-RC3-Gemini')
const {tasks}=require('./tasks.cjs'),db=new Map(tasks.map(t=>[t.id,t]))
const refs=JSON.parse(fs.readFileSync(P.join(snapshot,'04_images/index.json')))
const img=(src)=>pathToFileURL(src).href
const pages=[],escaped=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;')
const page=(batch,title,content,note)=>pages.push('<section><header><b>外 境　 /　 美 术 制 作</b><span>'+batch+'</span><em>RC3　·　现状参照</em></header><h1>'+title+'</h1>'+content+'<footer><span>'+note+'</span><b>'+String(pages.length+1).padStart(2,'0')+'</b></footer></section>')
const css=`@page{size:1440px 1030px;margin:0}*{box-sizing:border-box}body{margin:0;color:#e9e4dc;background:#111315;font:22px/1.6 "Microsoft YaHei",sans-serif;-webkit-print-color-adjust:exact}section{position:relative;width:1440px;height:1030px;break-after:page;background:radial-gradient(ellipse at 80% 0,#31261e,#141518 65%);padding:35px 57px;overflow:hidden}section:last-child{break-after:auto}header,footer{display:flex;gap:34px;align-items:center;font-size:18px;letter-spacing:1px;color:#c1c2be}header{border-bottom:1px solid #52463a;padding-bottom:10px}header em{margin-left:auto;font-style:normal}b,h1{color:#f6ce89}h1{margin:9px 0 12px;font:700 35px/1.45 SimSun}footer{position:absolute;bottom:18px;left:57px;right:57px;padding-top:10px;border-top:1px solid #52463a;font-size:17px}footer b{margin-left:auto}figure{margin:0;border:1px solid #4c4135;max-width:100%;background:#0f1115}img{width:100%;display:block;object-fit:contain}.grid{display:grid;gap:12px;grid-template-columns:repeat(2,1fr)}.grid img{height:345px}.grid.six{grid-template-columns:repeat(3,1fr)}.grid.six img{height:255px}.grid.twelve{grid-template-columns:repeat(3,1fr)}.grid.twelve img{height:143px}figcaption{background:#222327;padding:4px 16px;font:18px/1.6 "Microsoft YaHei";color:#f0dfc0}.main img{height:786px}.cover{padding-top:110px}.cover h2{font:700 70px/1.15 SimSun;margin:25px 0}.cover p{max-width:1080px;font-size:26px;color:#d6d4cf}.cover hr{width:87px;margin:42px 0;background:#d59861;height:4px;border:none}.list{display:grid;grid-template-columns:145px 310px 1fr;align-items:start;gap:0 10px;border-bottom:1px solid #473f39;padding:12px 0;font-size:20px}.list span{color:#cfcac5} .note{font-size:22px;color:#d4d1cb}`
function figure(src,caption){return '<figure><img src="'+src+'"><figcaption>'+escaped(caption)+'</figcaption></figure>'}
function ref(code,note,batch='对照'){
 const r=refs.find(d=>d.code===code)
 page(batch+'　 /　 '+code,r.title,'<div class="main"><img src="'+img(P.join(snapshot,r.file))+'"></div>',note)
}
function list(batch,title,sub){
 const rows=tasks.filter(sub)
 page(batch,title,rows.map(t=>'<div class="list"><b>'+t.id+'</b><strong>'+t.name+'</strong><span>'+t.design+'。'+t.check+'。</span></div>').join(''),'编号与 01 工作清单对应。保留原本的事件、时钟和数据来源。')
}
;(async()=>{
const b=await chromium.launch({channel:'msedge'})
try{
 const lab=await b.newPage({reducedMotion:'reduce'})
 await lab.goto(img(P.join(home,'03_返件试映台.html')))
 await lab.evaluate(()=>backdrop.decode())
 const out=P.join(home,'05_现版效果分帧');fs.mkdirSync(out,{recursive:true})
 async function render(id,t,safe=true){
  const shot=await lab.evaluate(([id,t,safe])=>{
   byId('safe').checked=safe;clock=t;draw(byId('before').getContext('2d'),db.get(id),false)
   return byId('before').toDataURL('image/jpeg',.92).split(',')[1]
  },[id,t,safe])
  const target=P.join(out,id+'_'+String(t).padStart(4,'0')+'.jpg')
  fs.writeFileSync(target,Buffer.from(shot,'base64'))
  return img(target)
 }
 page('WEST MARCH　 /　 3.25.0','外境战图　·　制作委托',`<div class="cover"><small>ART DIRECTION　 /　 MOTION & INTERACTION</small><h2>让每一击都有来处。</h2><p>冷暗石板、蚀刻旧铜、车站票据与祭仪纹样。先让人辨认谁要出手，再用一次短促的冲击交代结果。请交付原创、可编辑、可替换的文件。</p><hr><p>73 项制作　 /　 8 组复用核对　 /　 5 项外部联动和留白</p><p>先交余音的两件小样，再按批次铺开。效果编号与返件格式见随附工单。</p></div>`,'这里的画面均为 RC3 现状与函数隔离试映。它们不代表 Gemini 已经制作或验收。')
 ref('R13','收起双栏后，骰子和角色附近的小范围变化承担主要演出。所有姓名、技能与数字均为动态信息。','整体方向')
 ref('A01','暗石板与旧铜星盘是常态底图。棋子保留原位，画面给当前交锋让路。','整体方向')
 for(const n of [2,1,3,4,5]){
  const tr='TR0'+n,im='IM0'+n,a=db.get(tr),d=db.get(im)
  const frames=[]
  for(const [key,at] of [[tr,830],[tr,1460],[im,1550],[im,1920]])frames.push(figure(await render(key,at),key+'　/　'+at+' ms　·　'+(key===tr?'施术侧':'命中侧')))
  page('B1　 /　 现版函数分层取样',a.key+'　·　起手与命中','<div class="grid">'+frames.join('')+'</div>','建议　'+a.design+'。'+d.design+'。')
 }
 list('B2','交锋　/　节奏、原骰与视线',t=>t.batch==='B2'&&+t.id.slice(2)<=5)
 list('B2','交锋　/　改判、胜负与战报',t=>t.batch==='B2'&&+t.id.slice(2)>5)
 for(const [code,desc] of Object.entries({T07:'光刃低于骰盘。',T09:'败方骰子原地碎裂。碎片消散后才显出原骰。',T10:'胜负横幅与演示工具条留有净空。',R14:'两组战果同时可见，乘客本轮一胜一负。',W08:'较低的 5 点因主持人裁定胜过 10 点。原骰不可重绘成匹配结果的假数字。'}))ref(code,desc,'B2')
 for(const [prefix,title,ids] of [['VL','病村　/　单层 85 强度',[1,2,3,4]],['WX','天气　/　屏幕绘制分支',[1,2,3,4,5,6]],['TH','交锋气氛　/　不随意改为常驻天气',[1,2,3,4,5,6]],['MX','场景配方　/　病村四层联调',[1,2,3,4,5]],['MX','场景配方　/　天气联动',[6,7,8]]]){
   let cards=[]
   for(const n of ids){const key=prefix+'0'+n;cards.push(figure(await render(key,prefix==='TH'?980:2500),key+'　·　'+db.get(key).name))}
   page('B3　 /　 现版函数取样',title,'<div class="grid '+(ids.length>4?'six':'')+'">'+cards.join('')+'</div>','示意棋子只用于对照读数，画面取自离线函数。贴图着色器和第三方联动需另验。')
 }
 for(const prefix of ['ST','NV']){
  const cards=[]
  for(const t of tasks.filter(t=>t.lab===prefix))cards.push(figure(await render(t.id,0),t.id+'　'+t.name))
  page('B4　 /　 轮廓校样',prefix==='ST'?'十二种状态　/　16 × 16 单路径':'十个导航图标　/　24 × 24 单路径','<div class="grid twelve">'+cards.join('')+'</div>','缩放查看各级尺寸。状态外框与层数、导航文字由宿主负责。')
 }
 for(const [code,note] of Object.entries({R05:'同一技能没有解锁前，仅在其对应行动点提示高危。',R07:'同标签解锁后出现明确信息。',A18:'红色第一击仍在，青色双弧只接第二击。',A09:'五对五逆序出手。不要把交叉画成判定节点。',A13:'980 × 760 下保留底栏可用高度。',A10:'检查浅色主题文字、主操作与地图边缘。',S02:'舞台预览不替换实际地图。',S10:'保持主持人发布边界和当前步骤信息。',W07:'同一时刻仅一个主裁定编辑区。',W09:'火焰、姓名、血量和改判提示都能读到。'}))ref(code,note,'B4')
 const html='<!doctype html><meta charset=utf-8><style>'+css+'</style>'+pages.join('')
 const path=P.join(__dirname,'book.html')
 fs.writeFileSync(path,html)
 const p=await b.newPage({viewport:{width:1440,height:1030}})
 await p.goto(img(path))
 const errors=await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()));return [...document.querySelectorAll('section')].map((s,i)=>{let f=s.querySelector('footer');return f.previousElementSibling.getBoundingClientRect().bottom>f.getBoundingClientRect().top-4||f.scrollWidth>f.clientWidth?i+1:0}).filter(Boolean)})
 console.log(pages.length+' pages, overflow',errors)
 if(errors.length)throw Error('Overflow')
 for(const i of [0,3,20])await p.locator('section').nth(i).screenshot({path:P.join(__dirname,'proof'+i+'.png')})
 await p.pdf({path:P.join(home,'00_美术制作图册.pdf'),preferCSSPageSize:true,printBackground:true,tagged:true})
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
