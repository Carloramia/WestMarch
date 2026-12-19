// Two independent GM devices, each paired with its own player in an isolated map fixture.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {chromium}=require('playwright')
const {client}=require('./map-sync-test.cjs')
const {compile}=require('./skills/waijing-script/scripts/compile.cjs')
const {script:sample}=compile(require('./skills/waijing-script/assets/branching.json'))
sample.scenes[1].boss={name:'占位首领',rules:[{name:'占位规约',when:'always',condition:'any',effect:'armor',amount:1}]}
sample.scenes[0].plan.steps.push({title:'承接',actor:'',caption:'占位承接。'})
const click=(f,name)=>f.getByRole('button',{name,exact:true}).first().click()
const send=(file,doc)=>file.setInputFiles({name:'transfer.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(doc))})
async function device(browser,errors){
 const contexts=await Promise.all([0,1].map(()=>browser.newContext({viewport:{width:1720,height:1040}})))
 const [gm,pc]=await Promise.all(contexts.map(c=>c.newPage()))
 const {left:l,right:r}=await client(gm,'GM',pc,errors)
 const player=await client(pc,'PLAYER',gm,errors)
 gm.setDefaultTimeout(15000);pc.setDefaultTimeout(15000)
 const d=l.locator('#sheet'),act=n=>click(d,n),open=()=>click(l,'进度交接'),file=d.locator('.handoffDrop input')
 const status=async regex=>{
  try{await d.locator('.boothNotice').filter({hasText:regex}).waitFor()}
  catch{throw Error('等待 '+regex+'，实际 '+await d.locator('.boothNotice').innerText())}
 }
 const load=async script=>{
  await click(l,'配置');await click(l,'导入剧本');await send(d.locator('input[type=file]'),script)
  await act('确认导入全剧');await act('关闭');await click(l,'表现')
 }
 const shot=async(name,target=d)=>{if(process.env.WJ_SCREEN)await target.screenshot({animations:'disabled',timeout:25000,path:process.env.WJ_SCREEN+'/交接'+name+'.png'})}
 const take=async()=>{
  const [download]=await Promise.all([gm.waitForEvent('download'),act('导出交接包')])
  assert.match(download.suggestedFilename(),/^WestMarch-Handoff-/)
  const data=JSON.parse(fs.readFileSync(await download.path(),'utf8'))
  await download.delete()
  return data
 }
 const book=()=>l.locator('body').evaluate(()=>{
  const k=Object.keys(localStorage).find(k=>k.startsWith('wm:campaign/')&&k.split('/').length===3)
  return k?JSON.parse(localStorage.getItem(k)):null
 })
 const waitCap=caption=>pc.waitForFunction(c=>sceneData()['cn.westmarch/show1']?.caption===c,caption)
 return {gm,pc,l,r,d,open,load,file,act,book,take,shot,status,waitCap,player}
}
async function main(){
 const browser=await chromium.launch({channel:'msedge'}),errors=[]
 try{
  const a=await device(browser,errors),b=await device(browser,errors)
  assert.equal(await b.player.left.getByText('进度交接',{exact:true}).count(),0)
  const before=await b.pc.evaluate(()=>[snapshot(),sceneData(),logs.messages])
  const switchTo=async(device,i)=>{
   await click(device.l,'场次目录')
   await device.d.locator('.scriptList button').nth(i).click()
   await device.act('选定此场')
   await device.d.waitFor({state:'hidden'})
  }
  await a.load(sample)
  await click(a.l,'剧情走向')
  await a.d.locator('.storyChoices select').first().selectOption('甲')
  await a.act('只保存记录')
  await switchTo(a,1)
  await click(a.r,'开战')
  await click(a.r,'复核后播出');await click(a.r,'确认播出');await a.waitCap('占位交锋。')
  await click(a.l,'首领台');await a.act('下一回合');await a.act('关闭')
  assert.equal((await a.book()).encounters[1].bossState.round,2)
  await switchTo(a,0)
  await click(a.r,'回到叙事')
  await a.r.locator('[data-op=playStep]').click();await a.waitCap('占位对白甲。')
  await a.r.locator('[data-op=playStep]').click();await a.waitCap('选择甲路还是乙路？')
  await a.open()
  const file=await a.take()
  assert.equal(file.positions[0].index,1)
  assert.equal(file.positions[1].index,1)
  assert.equal(file.positions[1].bossState.round,2)
  assert.equal(file.waiting,'选择甲路还是乙路？')
  assert.deepEqual(file.facts,[{key:'路线',value:'甲'}])
  assert(file.history.length>=2)
  assert.equal(file.script.scenes[1].boss.name,'占位首领')
  assert(!JSON.stringify(file).includes('cn.westmarch/formation'))
  await b.open()
  for(const [edit,expected] of [
   [f=>f.active=-1,/场次/],[f=>f.positions[0].index=99,/超出/],
   [f=>f.facts[0].value='无效',/变量/],[f=>f.waiting='前句',/台词/],
   [f=>f.positions[1].bossState={round:-1},/Boss/],[f=>f.history[0].name={},/历史/]
  ]){
   const bad=structuredClone(file);edit(bad)
   await send(b.file,bad);await b.status(expected)
   assert.equal(await b.book(),null)
  }
  await send(b.file,file);await b.act('取消导入')
  assert.equal(await b.book(),null)
  await send(b.file,file);await b.status(/预览完成/)
  for(const w of [260,280,300,320]){
   await b.gm.evaluate(w=>document.querySelector('#action').style.width=w+'px',w)
   const clips=await b.d.locator('.handoffPanel').evaluate(x=>[x,...x.querySelectorAll('button')].filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.className))
   assert.deepEqual(clips,[],w+' px')
  }
  await b.gm.evaluate(()=>document.querySelector('#action').style.width='438px')
  await b.shot('预览')
  await b.act('确认接续')
  await b.r.locator('.storyStatus').filter({hasText:/本机交接/}).waitFor()
  await b.shot('等待',b.gm.locator('#dock'))
  await b.gm.locator('#action').evaluate(f=>f.contentWindow.location.reload())
  await b.l.locator('#squad.split .unit').first().waitFor()
  const restored=await b.book()
  assert.equal(restored.scriptBooks[0].facts[0].value,'甲')
  assert.equal(restored.encounters[1].boss.name,'占位首领')
  assert.equal(restored.encounters[1].bossState.round,2)
  await b.open();const again=await b.take();await b.act('关闭')
  assert.deepEqual(again.positions,file.positions)
  assert.equal(again.waiting,file.waiting)
  assert.equal(again.history.length,file.history.length)
  assert.equal(await b.l.getByRole('button',{name:'配置',exact:true}).isDisabled(),true)
  assert.equal(again.script.scenes[0].plan.steps[1].memo,file.script.scenes[0].plan.steps[1].memo)
  // Only the GM's last dock is live in the refresh fixture.
  const right=b.gm.locator('#dock').last().contentFrame()
  await click(right,'结束等待')
  await right.locator('.cueNow').filter({hasText:'承接'}).waitFor()
  assert.deepEqual(await b.pc.evaluate(()=>[snapshot(),sceneData(),logs.messages]),before)
  await b.open();const moved=await b.take()
  assert.equal(moved.waiting,null);assert.equal(moved.positions[0].index,2)
  await send(b.file,file);await b.status(/同名剧本/);await b.act('取消导入');await b.act('关闭')
  await click(right,'开始演出')
  await right.locator('[data-op=playStep]').click();await b.waitCap('占位承接。')
  assert(!JSON.stringify(await b.pc.evaluate(()=>sceneData())).includes('根据回应'))
  const src=process.env.WJ_SCRIPT
  if(src){
   await Promise.all(browser.contexts().map(ctx=>ctx.close()))
   const c=await device(browser,errors),d=await device(browser,errors)
   const real=JSON.parse(fs.readFileSync(src,'utf8'))
   await c.load(real)
   const bossIndex=real.scenes.findIndex(s=>s.boss)
   if(bossIndex>=0){
    await switchTo(c,bossIndex)
    await click(c.l,'首领台');await c.act('下一回合');await c.act('关闭')
    await switchTo(c,0)
   }
   await click(c.r,'开始演出')
   const start=real.scenes[0].plan.steps
   for(const step of start){
    await c.r.locator('[data-op=playStep]').click()
    if(step.flagged)await click(c.r,'确认播出')
    await c.waitCap(step.caption)
    if(step.hold)break
   }
   await c.open();const data=await c.take()
   assert.equal(data.waiting,start.find(s=>s.hold).caption)
   await d.open();await send(d.file,data);await d.status(/预览完成/)
   await d.shot('病村');await d.act('确认接续')
   const imported=await d.book()
   assert.equal(imported.encounters.length,real.scenes.length)
   if(bossIndex>=0){
    assert.deepEqual(imported.encounters[bossIndex].boss,real.scenes[bossIndex].boss)
    assert.deepEqual(imported.encounters[bossIndex].bossState,(await c.book()).encounters[bossIndex].bossState)
   }
   await d.r.locator('.storyStatus').filter({hasText:'本机交接'}).waitFor()
   await d.shot('病村待答',d.gm.locator('#dock'))
   console.log('真实剧本',data.positions.length+' 场',data.positions[0].index+1+' 步',bossIndex+1,'首领规则',imported.encounters[bossIndex]?.boss?.rules.length,'回合',imported.encounters[bossIndex]?.bossState?.round)
   assert.equal(await d.gm.evaluate(()=>logs.writes.length),0)
  }
  assert.deepEqual(errors,[])
  console.log('PASS private handoff, wrong file rejection, two GM contexts, wait, history, facts, retained next step and no publication')
 }catch(e){console.error(errors.slice(-2));throw e}finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
