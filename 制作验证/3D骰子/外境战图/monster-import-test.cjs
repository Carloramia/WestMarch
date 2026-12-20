// GM imports templates, a saved team and a portable encounter through the same file input.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {client}=require('./map-sync-test.cjs')
async function test(){
 const browser=await chromium.launch({channel:'msedge'}),errors=[]
 try{
  const page=()=>browser.newPage({viewport:{width:1920,height:1130}})
  const gm=await page(),player=await page()
  gm.setDefaultTimeout(5500)
  const {left:l}=await client(gm,'GM',player,errors)
  await client(player,'PLAYER',gm,errors)
  const before=await player.evaluate(()=>JSON.stringify([snapshot(),sceneData(),logs.messages]))
  const d=l.locator('#sheet'),click=name=>l.getByRole('button',{name,exact:true}).first().click()
  const read=async data=>{
   await d.locator('input[type=file]').setInputFiles({name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
   await d.locator('.boothNotice').filter({hasText:/已读取/}).waitFor()
  }
  const count=async n=>assert.equal(await d.locator('.packPreview span').count(),n)
  const reopen=async()=>{await click('关闭');await click('遭遇名单')}
  const sample=[{name:'守卫',mod:1},{name:'哨兵',mod:2}]
  await click('配置');await click('导入怪物')
  await read(sample);await click('确认导入')
  await count(0)
  await click('本批 2 种各加 1 枚');await count(2)
  await click('撤销名单修改');await count(0)
  await reopen();await count(0)
  assert.match(await l.locator('.gmActions').innerText(),/库中 2 种/)
  await click('库中 2 种各加 1 枚');await count(2)
  await click('关闭');await click('导入怪物')
  // Re-import after a previous build stored only the templates. All names already exist.
  const team={monsters:sample,shape:'file',rows:[{name:'哨兵',count:2},{name:'守卫',count:3}]}
  await read(team)
  assert.match(await d.locator('.importPlan').innerText(),/纵队 · 哨兵 × 2、守卫 × 3/)
  await click('导入并保存名单');await count(5)
  assert.equal(await d.locator('select').last().inputValue(),'file')
  await reopen();await count(5)
  assert.match(await l.locator('.prepSummary').innerText(),/名单 5 枚/)
  await click('关闭');await click('导入怪物')
  await d.locator('textarea').fill('名称,加值,数量\n哨兵,4,2')
  await d.locator('select').selectOption('copy')
  assert.match(await d.locator('.importPlan').innerText(),/哨兵 \(2\) × 2/)
  await click('导入并查看名单草稿');await count(2)
  await click('撤销名单修改');await count(5)
  await reopen();await count(5)
  await click('关闭');await click('导入怪物')
  const standalone={format:'westmarch/encounter-1',plan:{name:'夜间岗哨',steps:[]},monsters:sample,profiles:[],shape:'rank',rows:[{name:'守卫',count:3}]}
  await read(standalone)
  assert.match(await d.locator('.importPlan').innerText(),/横队 · 守卫 × 3/)
  for(const w of [260,280,300,320]){
   await gm.locator('#action').evaluate((f,w)=>f.style.width=w+'px',w)
   assert.deepEqual(await d.evaluate(el=>[el,...el.querySelectorAll('#sheetBody,button,.importPlan,.importPreview')].filter(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+2).map(n=>n.className)),[])
  }
  await click('导入为新遭遇');await count(3)
  assert.equal(await d.locator('select').last().inputValue(),'rank')
  await reopen();await count(3)
  assert.match(await l.locator('.prepSummary').innerText(),/夜间岗哨/)
  await click('关闭');await click('表现');await click('调用怪物');await count(3)
  assert.equal(await player.evaluate(()=>JSON.stringify([snapshot(),sceneData(),logs.messages])),before)
  await click('关闭')
  await l.locator('#resetFive').click()
  await player.waitForFunction(()=>snapshot().state.drill)
  await click('调用怪物')
  await d.locator('.packLock').waitFor()
  assert.equal(await d.locator('.packActions .deployNow:visible').first().isDisabled(),true)
  await click('增加 守卫')
  await click('还原现场并返回名单')
  await player.waitForFunction(()=>!snapshot().state.drill)
  await d.locator('.boothNotice').filter({hasText:'已还原现场'}).waitFor()
  assert.equal(await d.locator('.packLock').count(),0)
  await count(4)
  assert.equal(await player.evaluate(()=>snapshot().state.units.length),4)
  assert.equal(await d.locator('.packActions .deployNow:visible').first().isDisabled(),false)
  assert.deepEqual(errors,[])
  console.log('PASS monster import: existing templates, quick team, saved counts, conflict copy, draft rollback, encounter, 260–320px, player privacy and 5v5 restore without losing draft')
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
