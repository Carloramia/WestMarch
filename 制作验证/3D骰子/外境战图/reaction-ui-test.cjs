'use strict'
// Isolated GM and player, with an actual deployed boss and multiple attacks in a single round.
const {chromium}=require('playwright')
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {client}=require('./map-sync-test.cjs')
const {compile}=require('./skills/waijing-script/scripts/compile.cjs')
const fixture=()=>compile(require('./skills/waijing-script/assets/reaction.json')).script

async function run(script=fixture(),output,scenario){
 const index=script.scenes.findIndex(s=>s.boss),scene=script.scenes[index]
 const browser=await chromium.launch({channel:'msedge'}),errors=[]
 const opts={viewport:{width:1850,height:1080}},gm=await browser.newPage(opts),pc=await browser.newPage(opts)
 const g=await client(gm,'GM',pc,errors),p=await client(pc,'PLAYER',gm,errors)
 gm.setDefaultTimeout(12000);pc.setDefaultTimeout(12000)
 const {left:l,right:r}=g,d=l.locator('#sheet'),panel=d.locator('.bossPanel'),verdict=r.locator('.bossVerdict')
 const button=(frame,name)=>frame.getByRole('button',{name,exact:true}).first()
 const click=(frame,name)=>button(frame,name).click()
 const shot=async(name,id='#dock')=>{if(output)await gm.locator(id).screenshot({path:path.join(output,name+'.png')})}
 const read=()=>l.locator('body').evaluate(()=>{
  const book=JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.startsWith('wm:campaign/')&&k.split('/').length===3)))
  const s=book.encounters.find(s=>s.id===book.encounterId)
  return {policy:s.boss.reaction,state:s.bossState,reactions:book.reactions||[]}
 })
 const report={boss:scene.rows[0].name,widths:[],round:[],errors}
 try{
  await click(l,'配置');await click(l,'导入剧本')
  await d.locator('input[type=file]').setInputFiles({name:'private.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(script))})
  await d.locator('.scriptList button').nth(index).click()
  await click(d,'确认导入全剧')
  await d.locator('.boothNotice').filter({hasText:'已新增'}).waitFor()
  await click(d,'关闭');await click(l,'首领机制')
  await panel.getByText('反应点',{exact:true}).first().click()
  assert(await panel.getByLabel('启用反应点').isChecked())
  const base=panel.getByLabel('基础反应点')
  await base.fill('-1')
  await click(panel,'保存机制');await d.locator('.boothNotice').filter({hasText:'整数'}).waitFor()
  await base.fill('1')
  await panel.getByLabel('大型及以上').check()
  assert(await base.isDisabled())
  await panel.getByLabel('大型及以上').uncheck()
  await panel.getByLabel('来袭接招').selectOption('auto')
  await shot('反应点配置','#action')
  await click(panel,'保存机制')
  assert.deepEqual((await read()).policy,{base:1,mode:'auto',large:false})
  await click(d,'关闭');await click(l,'表现')
  await click(l,'调用怪物')
  await click(d,'预览地图落点');await d.getByText(/落点已固定/).waitFor()
  await click(d,'投放到地图 · 加入乙方')
  await d.waitFor({state:'hidden'})
  await l.locator('.unit').nth(4).waitFor()
  await l.locator('#saveTeam').click()
  await pc.waitForFunction(()=>snapshot().state.units.length===5)
  const actor=await gm.evaluate(()=>snapshot().state.units.at(-1).id)
  assert.equal(await p.left.getByRole('button',{name:'首领台'}).count(),0)
  const status=r.locator('.ruling')
  if(!await status.locator('.subject').isVisible())await r.locator('button[data-index="4"]').click()
  for(const id of ['A',actor]){
   await status.locator('.subject').selectOption(id)
   await status.locator('.durability').fill('200/200')
   await status.locator('[data-op=status]').click()
   await pc.waitForFunction(id=>snapshot().state.units.find(u=>u.id===id).durability==='200/200',id)
  }
  const meter=panel.locator('.bossReactionInfo')
  async function reserve(check=false){
   await click(l,'首领台')
   if(await panel.getByLabel('祭典强化').count())await panel.getByLabel('祭典强化').check()
   if(check){
    assert.match(await meter.innerText(),/2 \/ 2/)
    await click(panel,'手动消耗');assert.match(await meter.innerText(),/1 \/ 2/)
    await click(panel,'手动消耗');assert(await button(panel,'手动消耗').isDisabled())
    await click(panel,'返还一点');assert.match(await meter.innerText(),/1 \/ 2/)
    await click(panel,'撤回一步');assert.match(await meter.innerText(),/0 \/ 2/)
    await click(panel,'返还一点');await click(panel,'返还一点')
    assert(await button(panel,'返还一点').isDisabled())
    await shot('反应点主持人管理','#action')
   }
   await panel.getByLabel('指定首领棋子').selectOption(actor)
   await panel.getByLabel('限定对手').selectOption('A')
   await click(panel,'预约本轮结算')
   await d.locator('.boothNotice').filter({hasText:'已预约'}).waitFor()
   await click(d,'关闭')
   return (await read()).state
  }
  async function assign(attackers,extras=0){
   await l.locator('.routeSteps [data-step="1"]').click()
   const pick=id=>d.locator('.assignmentCard[data-id="'+id+'"]').click()
   for(const id of attackers){await pick(id);await pick(id==='A'?actor:'A')}
   for(let i=0;i<extras;i++){await click(d,'＋追加动作');await pick('A');await pick(actor)}
   await d.getByRole('button',{name:/应用编排|应用并共享/}).first().click()
   await l.locator('#saveTeam').click()
   await pc.waitForFunction(n=>(snapshot().state.units.find(u=>u.id==='A').extra||[]).length===n,extras)
  }
  async function play(){await l.locator('.routeSteps [data-step="2"]').click();
   if(scenario){
    const speed=d.locator('.seqClock input:not([aria-label^="落选者"])').first()
    if(await speed.count()){await speed.fill('9');await speed.press('Tab')}
   }
   const pair=l.getByLabel('相遇判定')
   if(await pair.count())await pair.first().selectOption('duel')
   const policy=l.getByText('按预约复核',{exact:true})
   await (await policy.count()?policy:l.locator('.seqRun .primary')).click()
   await verdict.waitFor()}
  async function confirm(round,count){
   // If the original toss ties, explicitly rule it to avoid a variable number of clicks.
   if((await r.locator('.reviewDice .rollRead').first().innerText()).includes('同点')){
    await click(r,'取骰与加值 →');await click(r,'胜负裁定 →');await click(r,'甲胜')
    await r.locator('.rollRead').filter({hasText:'主持人裁定'}).first().waitFor()
   }
   await click(r,'确认结算')
   await pc.waitForFunction(([round,count])=>snapshot().state.round===round&&snapshot().state.log.length===count,[round,count])
   return pc.evaluate(()=>snapshot().state.log.at(-1))
  }
  // Reuse the same two private browser contexts and deployment flow in the
  // mixed-budgets and drill regression, without changing the legacy scenario.
  if(scenario)return await scenario({gm,pc,g,p,l,r,d,panel,verdict,button,click,shot,read,report,reserve,assign,play,confirm,actor,output})
  const prior=await reserve(true)
  await assign(['A'],3)
  await play()
  const offer=verdict.locator('.reactionOffer')
  await button(offer,'保留反应点').waitFor()
  for(const w of [260,280,300,320]){
   for(const id of ['#action','#dock'])await gm.locator(id).evaluate((f,w)=>f.style.width=w+'px',w)
   const clipped=await offer.evaluate(p=>[p,...p.querySelectorAll('button')].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2).map(el=>el.textContent))
   assert.deepEqual(clipped,[]);report.widths.push(w)
  }
  for(const id of ['#action','#dock'])await gm.locator(id).evaluate(f=>f.style.removeProperty('width'))
  await shot('反应点自动接招')
  await click(r,'中断本组')
  await button(l,'首领台').waitFor()
  assert.deepEqual((await read()).state,prior)
  assert.equal(await pc.evaluate(()=>snapshot().state.round),0)
  await reserve()
  await play()
  for(const [i,n] of [2,1,1,0].entries()){
   await offer.filter({hasText:'反应点 '+n+' / 2'}).waitFor()
   if(i===1){
    await click(offer,'保留反应点');await button(offer,'消耗 1 点接招').waitFor()
    await shot('反应点保留')
    await click(r,'取骰与加值 →')
    await click(r.locator('.reviewDice'),'+')
    await r.locator('.reviewDice .rollRead').filter({hasText:'甲加值'}).waitFor()
    await click(r,'恢复原骰')
    await click(offer,'保留反应点')
    await button(offer,'消耗 1 点接招').waitFor()
   }
   if(i===3){
    await offer.filter({hasText:'反应点不足'}).waitFor()
    await shot('反应点耗尽')
   }
   const hit=await confirm(1,i+1)
   assert.equal(hit.dir,i%2===0?'both':'a')
   if(hit.dir==='both')assert.equal(hit.arts[1].label,'接招')
   report.round.push({available:n,dir:hit.dir,tot:hit.tot})
  }
  await button(l,'首领台').waitFor()
  const round2=(await read()).state
  assert.equal(round2.round,2)
  assert.match(round2.history[0],/上轮接招 2 次/)
  assert(!round2.reaction)
  report.refill=round2.history[0]
  assert.equal(await pc.evaluate(()=>snapshot().state.log.length),4)
  await reserve()
  await assign(['A',actor])
  await play()
  assert(!await offer.count())
  if(await button(verdict,'取消后续追加').count())await click(verdict,'取消后续追加')
  const hit=await confirm(2,1)
  assert.equal(hit.dir,'both')
  await button(l,'首领台').waitFor()
  assert.match((await read()).state.history[0],/上轮接招 0 次/)
  report.mutual=(await read()).state.history[0]
  await click(l,'找工具')
  await d.locator('.toolGrid button').filter({hasText:'恢复上一轮前的编排'}).click()
  await click(d,'确认恢复')
  await pc.waitForFunction(()=>snapshot().state.round===1)
  assert.deepEqual((await read()).state,round2)
  report.undo=true
  // A GM's between-round intervention must travel with the encounter, including on another device.
  await click(l,'首领台')
  await click(panel,'手动消耗')
  assert.match(await meter.innerText(),/1 \/ 2/)
  await click(d,'关闭')
  const spent=(await read()).state
  assert.equal(spent.reaction.spent,1)
  await click(l,'进度交接')
  const [download]=await Promise.all([gm.waitForEvent('download'),click(d,'导出交接包')])
  const transfer=JSON.parse(fs.readFileSync(await download.path(),'utf8'))
  await download.delete()
  assert.deepEqual(transfer.positions[index].bossState,spent)
  assert.equal(transfer.script.stagePolicy,script.stagePolicy)
  if(output)fs.writeFileSync(path.join(output,'路德反应点交接.json'),JSON.stringify(transfer,null,2))
  report.transfer=true
  await click(d,'关闭')
  const publicData=await pc.evaluate(()=>JSON.stringify([logs.messages,sceneData(),logs.cast,logs.writes]))
  for(const secret of ['bossState',scene.boss.rules[0].name,scene.boss.notes,'bossVerdict','reaction','反应点'].filter(Boolean))assert(!publicData.includes(secret),'泄露私密规则 '+secret)
  assert.equal(await pc.evaluate(()=>logs.writes.length),0)
  assert.deepEqual(errors,[])
  if(output)fs.writeFileSync(path.join(output,'reaction.json'),JSON.stringify(report,null,2))
  console.log('PASS multi-hit reaction budget, automatic reply, manual pass, abort, exhaustion, mutual clash, replenishment, undo, narrow and GM privacy')
 }catch(e){
  console.log('dialog',(await d.innerText().catch(()=>'-')).slice(0,310),'left',(await l.locator('body').innerText().catch(()=>'-')).slice(0,260),'right',(await r.locator('body').innerText().catch(()=>'-')).slice(-400),errors.slice(0,2))
  throw e
 }finally{await browser.close()}
}
module.exports={run}
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1})
