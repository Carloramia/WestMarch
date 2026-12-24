// Offline tests for the public timing packet, per-viewer watermark and optional preview.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(path.join(__dirname,f+'.js'),'utf8')
const quiet={matches:false}
let enabled=true
const {actionPairs,publicActions,pointReadout,fx}=Function('wjCinemaOn','globalThis',
 read('action-points')+'\n'+read('cinematic-clash')+
 '\nreturn {actionPairs,publicActions,pointReadout,fx:wjClashCinema}')(()=>enabled,{matchMedia:()=>quiet})
const move='【高危】【风暴】雷击 · 破甲'
const actor={id:'A',side:0,target:'N',aim:'two',kind:'拦截',move:'护卫'}
const other={id:'B',side:0}
const npc={id:'N',side:1,target:'A',kind:'交锋',move:'默认攻击',extra:[{id:'two',aim:'',target:'B',kind:'交锋',move}]}
const units=[actor,other,npc]
const original=structuredClone(units)
const rows=actionPairs(units,()=>true)
const clash=rows.find(p=>p.intercept),single=rows.find(p=>!p.intercept)
assert.deepEqual(clash.points,['','two'])
assert.equal(fx.prepare(single,0),undefined)
const beat=fx.prepare(clash,0)
assert.deepEqual(beat,{danger:2,saved:true})
assert.deepEqual(fx.prepare(clash,1),{danger:2})
assert.deepEqual(fx.prepare(clash,-1),{danger:2})
assert.deepEqual(fx.prepare({...clash,intercept:false},0),{danger:2})
assert.deepEqual(units,original)
assert.equal(fx.extra(beat),660)
assert.equal(fx.extra(fx.prepare(clash,1)),260)
assert.equal(fx.extra(undefined),0)
assert.equal(fx.extra({danger:'oops',saved:true}),0)
for(const [raw,logical] of [[0,0],[1320,1320],[1500,1320],[1580,1320],[1689,1429],[1690,1430],[2340,2080],[2739,2080],[2740,2080],[2850,2190]])assert.equal(fx.clock(raw,beat),logical)
const cast={ids:['A','N'],arts:[{label:'护卫',motif:'余音'},{label:move,motif:'雷霆'}],beat,dir:'both'}
const data={units,cast,log:[]}
const safe=publicActions(data)
assert(!JSON.stringify(safe).includes('雷击'))
assert.deepEqual(safe.cast.beat,beat)
assert.equal(fx.title(safe.cast),'')
assert.equal(fx.title(cast),'雷击')
for(const [policy,expected] of [[{},''],[{tags:['高危']},''],[{tags:['风暴']},'雷击'],[{seen:[JSON.stringify([npc.id,move])]},'雷击']]){
 const access=pointReadout(data,actor.id,{[actor.id]:policy}).cast
 const arts=safe.cast.arts.map((a,i)=>({...a,...access[i]}))
 assert.equal(fx.title({...safe.cast,arts}),expected)
}
assert.equal(fx.title({...cast,dir:'a'}),'')
assert.equal(fx.title({...cast,direct:1}),'')
assert.equal(fx.title({arts:[{label:'未知技能',fullMove:move}]}),'')
assert.equal(fx.title({arts:[{label:'默认攻击'}]}),'')
let depth=0,gradients=0,ink=[]
const c=new Proxy({save(){depth++},restore(){depth--},fillText:s=>ink.push(s),
 createRadialGradient(){gradients++;return {addColorStop(){}}}},{get:(o,k)=>o[k]??(()=>{})})
function paint(scene,t){
 ink=[];gradients=0
 fx.paint(c,{...scene,points:[{x:210,y:300},{x:750,y:300}]},960,600,fx.clock(t,scene.beat),t)
 assert.equal(depth,0)
 return ink
}
assert.deepEqual(paint(cast,1400),['雷击'])
assert.equal(gradients,1)
assert.deepEqual(paint(safe.cast,1400),[])
assert.equal(fx.badge(safe.cast,0,1320),'')
assert.equal(fx.badge(safe.cast,1,1320),'高危')
assert.equal(fx.badge({...cast,roll:{win:0}},0,2080),'拦截成功')
assert.deepEqual(paint({...cast,preview:true},1400),[])
quiet.matches=true
assert.equal(fx.extra(fx.prepare(clash,0)),0)
assert.equal(fx.clock(1690,beat),1430) // follow a remote GM's clock without animated overlay
paint(cast,1400);assert.equal(gradients,0)
enabled=false
assert.equal(fx.prepare(clash,0),undefined)
assert.deepEqual(paint(cast,1400),[])
assert.equal(fx.clock(1690,beat),1430)
console.log('PASS cinematic timing, numbered interception, hidden skills, tag and insight, static and off')
if(process.argv.includes('--ui'))preview().catch(e=>{console.error(e);process.exitCode=1})
async function preview(){
 const browser=await require('playwright').chromium.launch({channel:'msedge'})
 try{
  const page=await browser.newPage({viewport:{width:1370,height:820},reducedMotion:'no-preference'})
  page.setDefaultTimeout(4800)
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.addInitScript(()=>{
   const raw=CanvasRenderingContext2D.prototype.fillText
   window.labels=[]
   CanvasRenderingContext2D.prototype.fillText=function(...args){window.labels.push(String(args[0]));return raw.apply(this,args)}
  })
  await page.goto(require('node:url').pathToFileURL(path.join(__dirname,'index.html')).href+'?stage&art=v1&cinema=1&frame=1200')
  for(const [name,label,snapshot] of [['高危前摇','高危','pre'],['拦截结果','拦截成功','post'],['未知高危','高危','hidden']]){
   await page.getByRole('button',{name,exact:true}).click()
   await page.evaluate(()=>{labels=[]})
   await page.waitForFunction(word=>labels.includes(word),label)
   if(name==='未知高危')assert.deepEqual(await page.evaluate(()=>labels.filter(n=>/持握雷霆|临时仪轨/.test(n))),[])
   if(process.env.CINE_CAPTURE)await page.screenshot({path:path.join(process.env.CINE_CAPTURE,'clash-'+snapshot+'.png')})
  }
  assert.deepEqual(errors,[])
  console.log('PASS cinema demo, pre-impact, protection and neutral unknown frames')
 }finally{await browser.close()}
}
