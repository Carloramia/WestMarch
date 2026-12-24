const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path')
const source=path.join(__dirname,'round-summary.js')
const summary=Function(fs.readFileSync(source,'utf8')+'\nreturn wjRoundSummary')()
const first={
 record:'r1',ids:['A','B'],names:['落选者','守门人'],win:0,arts:[{fullMove:'私密技能'}],summary:'私密技能',
 hits:[null,{damage:'5',applied:2,down:true}],estimate:[null,{damage:'5'}]
}
const second={record:'r2',ids:['A','C'],names:['落选者','守门人'],direct:0,win:1,estimate:[{damage:'4'},null]}
const third={record:'r3',ids:['A','C'],names:['落选者','守门人'],win:1,override:1,hits:[{damage:'1.5',down:false},null]}
const state={round:7,units:[],past:[first],log:[first,second,third]}
const m=summary(state)
assert.equal(m.groups,3);assert.equal(m.applied,2);assert.equal(m.downs,1);assert.equal(m.pending,1)
assert.equal(m.recorded,1.5)
assert.deepEqual(m.units,[
 {name:'落选者',wins:1,losses:1,inflicted:2,suffered:0,down:false},
 {name:'守门人 · 1',wins:0,losses:1,inflicted:0,suffered:2,down:true},
 {name:'守门人 · 2',wins:1,losses:0,inflicted:0,suffered:0,down:false}
])
assert.equal(m.direct,1);assert.equal(m.rows[1].direct,true);assert.equal(m.rows[2].ruled,true)
assert(!JSON.stringify(m).includes('私密技能'))
assert(!JSON.stringify(m).includes('"damage"'))
assert.equal(summary(state,undefined,{trial:true}),null)
assert.equal(summary({...state,log:[]}),null)
assert.equal(summary({...state,log:[{...first,replay:true},{...first,trial:true},{...first,round:6}]}),null)
assert.equal(summary({...state,log:[{...first,record:null},{...first,record:null}]}).groups,2)
const amended={...first,hits:[null,{damage:'0',applied:0,down:false}]}
const corrected=summary({...state,log:[...state.log,first,amended]})
assert.equal(corrected.applied,0);assert.equal(corrected.groups,3);assert.equal(corrected.downs,0)
const deferred=summary({...state,log:[{...first,hits:[null,{damage:'',down:true}]}]})
assert.equal(deferred.pending,1);assert.equal(deferred.downs,1)
const settled=summary({...state,log:[first,{...second,hits:[{damage:'4',applied:4,down:false},null]},third]})
assert.equal(settled.applied,6);assert.equal(settled.pending,0)
assert.equal(settled.units.reduce((n,a)=>n+a.suffered,0),settled.applied)
assert.equal(settled.units.reduce((n,a)=>n+a.inflicted,0),settled.applied)
console.log('PASS per-round totals, overkill, deferred, report only, duplicate names, corrections, private data, trials and replay')

async function browser(){
 const {chromium}=require('playwright')
 const b=await chromium.launch({channel:'msedge'})
 try{
  const page=await b.newPage()
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  await page.route('**/*',route=>route.abort())
  await page.setContent('<html data-wj-theme="black-chapter" data-theme="night"><body class="arenaMode"><section class="practiceMap"><header></header><div class="parquet"></div><footer><span>点棋子选招</span><button>结算交锋</button></footer></section><aside class="inspector wj-popover" style="position:fixed;left:0;top:0;width:260px"><div class="dockTitle"></div></aside></body></html>')
  await page.addStyleTag({path:path.join(__dirname,'style.css')})
  await page.addScriptTag({path:source})
  await page.evaluate(data=>{
   window.mapReceipt=wjRoundPanel(document.querySelector('.practiceMap'),'map')
   mapReceipt(data)
   wjRoundPanel(document.querySelector('.inspector'),'dock')(data)
  },m)
  const map=page.locator('.practiceMap .roundStats'),dock=page.locator('.inspector .roundStats')
  const toggle=map.locator('summary'),body=map.locator('.roundStatsBody')
  assert.match(await toggle.innerText(),/实扣 2.+击倒 1.+待裁 1/)
  const go=page.locator('footer button')
  for(const width of [1660,1060,980,390,320]){
   await page.setViewportSize({width,height:760})
   if(width<1000)await page.locator('.inspector').evaluate(n=>n.hidden=true)
   const before=await go.boundingBox(),bounds=await toggle.boundingBox()
   assert(before.x+before.width<=width&&before.y+before.height<=760)
   assert(bounds.x+bounds.width<=before.x&&bounds.height<65)
   await toggle.click()
   assert.equal(await map.locator('.roundStatsUnit').count(),3)
   assert.equal(await map.locator('.roundStatsHit').count(),3)
   const box=await body.boundingBox()
   assert(box.y>0&&box.y+box.height<=bounds.y+1&&box.x>=0&&box.x+box.width<=width,JSON.stringify({width,box,bounds}))
   assert.deepEqual(before,await go.boundingBox())
   assert(await body.evaluate(n=>n.querySelector('table').clientWidth>n.clientWidth*.8))
   assert(await body.evaluate(n=>n.querySelector('.roundStatsList').offsetTop>=n.querySelector('table').offsetHeight))
   assert(await map.evaluate(n=>[n,...n.querySelectorAll('summary,table,.roundStatsBody')].every(x=>x.scrollWidth<=x.clientWidth+1)))
   if(process.env.WJ_RECAP_CAPTURE)await page.screenshot({path:path.join(process.env.WJ_RECAP_CAPTURE,'summary-'+width+'.png')})
   await toggle.press('Escape')
   assert(!await body.isVisible())
  }
  await page.evaluate(data=>mapReceipt(data),settled)
  assert.match(await toggle.innerText(),/实扣 6.+待裁 0/)
  await page.evaluate(data=>mapReceipt({...data,busy:true}),settled)
  assert(!await map.isVisible())
  await page.evaluate(data=>mapReceipt(data),settled)
  for(const cls of ['pointBoard','orderWindow','mapPause']){
   await page.locator('.parquet').evaluate((n,cls)=>{const layer=document.createElement('div');layer.className=cls;n.append(layer)},cls)
   assert(!await map.isVisible())
   assert(await page.locator('footer>span').isVisible())
   await page.locator('.parquet').evaluate(n=>n.replaceChildren())
   assert(await map.isVisible())
  }
  await page.evaluate(()=>mapReceipt(null))
  assert(!await map.isVisible())
  assert(await page.locator('footer>span').isVisible())
  await page.locator('.inspector').evaluate(n=>n.hidden=false)
  for(const theme of ['paper','black-chapter','obsidian']){
   await page.evaluate(t=>document.documentElement.dataset.wjTheme=t,theme)
   await dock.locator('summary').click()
   assert(await dock.locator('.roundStatsBody').isVisible())
   if(theme==='paper')assert.equal(await dock.locator('.roundStatsDue').evaluate(n=>getComputedStyle(n).color),'rgb(138, 36, 30)')
   assert(await dock.evaluate(n=>n.scrollWidth<=n.clientWidth+1&&n.querySelector('table').clientWidth<=n.clientWidth))
   await dock.locator('summary').click()
  }
  assert.deepEqual(errors,[])
  console.log('PASS summary display, collapse, updated totals, 320–1660px courts, 260px inspector, three themes')
 }finally{await b.close()}
}
if(process.argv.includes('--ui'))browser().catch(err=>{console.error(err);process.exitCode=1})
