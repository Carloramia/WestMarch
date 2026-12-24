// Isolated GM and player. Exercise the real editor, map, review and public HP bar.
const {chromium}=require('playwright')
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {client}=require('./map-sync-test.cjs')
const {compile}=require('./skills/waijing-script/scripts/compile.cjs')

function fixture(){
 const draft=structuredClone(require('./skills/waijing-script/assets/boss.json'))
 const spec=draft.遭遇[0].Boss
 const rules=spec.规则
 function add(名称,时机,条件,效果,数值){
  if(!rules.some(r=>r.效果===效果))rules.push({名称,时机,条件,效果,数值})
 }
 add('试验护甲','常驻','无条件','护甲',2)
 add('试验抗性','常驻','无条件','抗性',0.2)
 add('试验追击','每回合','祭典强化','按人数加攻',2)
 add('试验增益','每回合','祭典强化','忽略旧伤',1)
 add('试验骰池','拼点前','无条件','额外d4',2)
 rules.find(r=>r.效果==='按人数加攻').条件='祭典强化'
 return compile(draft).script
}

async function run(script=fixture(),output,fast=false){
 const index=script.scenes.findIndex(s=>s.boss),scene=script.scenes[index],spec=scene.boss
 const policy={damage:'apply',base:'power',order:'resist',resistance:'reduction',rounding:'round',extras:'repeat',review:!fast}
 const sum=effect=>spec.rules.filter(r=>r.effect===effect&&['any','ritual'].includes(r.condition)).reduce((n,r)=>n+r.amount,0)
 const armor=sum('armor'),ratio=+(1-sum('resist')).toFixed(4)
 assert(armor>0&&ratio>0&&ratio<1)
 const browser=await chromium.launch({channel:'msedge'}),errors=[]
 try{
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
   return {policy:s.boss.settlement,state:s.bossState}
  })
  const report={actor:scene.rows[0].name,policy,armor,ratio,initialHP:200,attacks:[],widths:[],errors}
  await click(l,'配置');await click(l,'导入剧本')
  await d.locator('input[type=file]').setInputFiles({name:'private.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(script))})
  await d.locator('.scriptList button').nth(index).click()
  await click(d,'确认导入全剧')
  await d.locator('.boothNotice').filter({hasText:'已新增'}).waitFor()
  await click(d,'关闭');await click(l,'首领机制')
  const summary=panel.locator('summary').filter({hasText:'自动结算'}).first()
  if(!await summary.evaluate(node=>node.parentElement.open))await summary.click()
  for(const [k,label] of Object.entries({damage:'伤害',base:'伤害基数',order:'顺序',resistance:'抗性含义',rounding:'取整',extras:'额外攻击'})){
   await panel.getByLabel(label,{exact:true}).selectOption(policy[k])
  }
  await panel.getByLabel('逐次复核',{exact:true}).setChecked(policy.review)
  await shot('自动结算配置','#action')
  await click(panel,'保存机制')
  assert.deepEqual((await read()).policy,policy)
  await click(d,'关闭');await click(l,'表现')
  await click(l,'调用怪物')
  await click(d,'预览地图落点');await d.getByText(/落点已固定/).waitFor()
  await click(d,'投放到地图 · 加入乙方')
  await d.waitFor({state:'hidden'})
  await l.locator('.unit').nth(4).waitFor()
  await l.locator('#saveTeam').click()
  await pc.waitForFunction(()=>snapshot().state.units.length===5)
  const actor=await gm.evaluate(()=>snapshot().state.units.at(-1).id)
  assert(await gm.evaluate(([id,name])=>snapshot().items.some(p=>p.id===id&&p.name.includes(name)),[actor,scene.rows[0].name]))
  const expectHP=(id,hp)=>Promise.all([gm,pc].map(page=>page.waitForFunction(([id,hp])=>logs.vitals.find(v=>v.id===id)?.hp?.value===hp,[id,hp])))
  const status=r.locator('.ruling')
  if(!await status.locator('.subject').isVisible())await r.locator('button[data-index="4"]').click()
  for(const id of ['A',actor]){
   await status.locator('.subject').selectOption(id)
   await status.locator('.durability').fill('200/200')
   await status.locator('[data-op=status]').click()
   await expectHP(id,report.initialHP)
  }

  async function reserve(){
   await click(l,'首领台')
   const count=panel.getByLabel('玩家单位')
   await count.fill('5');await count.press('Tab')
   await panel.getByLabel('祭典强化').check()
   assert.match(await panel.locator('.bossStats').innerText(),/\+3/)
   const select=panel.getByLabel('指定首领棋子')
   if(!await select.isVisible())await panel.getByText('接入地图拼点',{exact:true}).click()
   const sample=panel.locator('summary').filter({hasText:'受击试算'})
   await sample.click()
   const sim=panel.getByLabel('来袭威力')
   await sim.fill('11')
   assert((await sample.locator('..').innerText()).includes('预计受伤 '+Math.max(0,Math.round(11*ratio-armor))))
   await sample.click()
   await select.selectOption(actor)
   await panel.getByLabel('限定对手').selectOption('A')
   assert.equal(await panel.locator('.bossMissing').innerText(),'')
   if(!fast)await shot('首领预约','#action')
   await click(panel,'预约本轮结算')
   await d.locator('.boothNotice').filter({hasText:'已预约'}).waitFor()
   await click(d,'关闭')
   return (await read()).state
  }
  async function start(from,to){
   await gm.evaluate(id=>{select([]);select([id])},from)
   await g.button(/默认攻击/).click()
   await gm.evaluate(id=>select([id]),to)
   await g.button(/确认攻击/).click()
   await l.locator('.unit[data-id="'+from+'"] .targetText').filter({hasText:to==='A'?'落选者':scene.rows[0].name}).waitFor()
   await l.locator('#saveTeam').click()
   await pc.waitForFunction(([a,b])=>snapshot().state.units.find(u=>u.id===a)?.target===b,[from,to])
   await l.locator('.routeSteps [data-step="2"]').click();await l.locator(fast?'.seqRun .primary':'.seqRun button:has-text("按预约复核")').click()
   if(!fast)await verdict.waitFor()
  }
  async function confirm(round,count){
   await click(r,'确认结算')
   await pc.waitForFunction(([round,count])=>snapshot().state.round===round&&snapshot().state.log.length===count,[round,count])
   return pc.evaluate(()=>snapshot().state.log.at(-1))
  }
  async function damage(){
   const m=(await verdict.locator('b').innerText()).match(/受伤 (\d+)/)
   assert(m,'本击须给出预估伤害')
   return +m[1]
  }
  assert.equal(await p.left.getByRole('button',{name:'首领台'}).count(),0)
  if(fast){
   // Simulate loss of write access between the second cast and its HP commit.
   await gm.evaluate(()=>{
    const push=logs.writes.push
    logs.writes.push=function(value){
     if(value?.cast&&value.log.length===1)window.blockWrite=true
     return push.call(this,value)
    }
   })
   await reserve()
   await start(actor,'A')
   await gm.waitForFunction(()=>window.blockWrite)
   await l.getByText(/结算中断 · 仅主持人可以发布/).first().waitFor({state:'attached'})
   const first=await pc.evaluate(()=>snapshot().state.log)
   assert.equal(first.length,1)
   const hp=200-Number(first[0].hits[0].damage)
   await expectHP('A',hp)
   assert.equal((await read()).state.history.filter(t=>t.includes('正式拼点')).length,1)
   await gm.evaluate(()=>{window.blockWrite=false;delete logs.writes.push})
   await l.locator('#saveTeam').click()
   await pc.waitForFunction(()=>snapshot().state.cast==null)
   assert.equal(await pc.evaluate(()=>snapshot().state.log.length),1)
   await expectHP('A',hp)
   if(!await status.locator('.subject').isVisible())await r.locator('button[data-index="4"]').click()
   await status.locator('.subject').selectOption('A')
   await status.locator('.durability').fill('1/200')
   await status.locator('[data-op=status]').click()
   await expectHP('A',1)
   await reserve()
   await start(actor,'A')
   await pc.waitForFunction(()=>snapshot().state.units.find(u=>u.id==='A').down)
   await button(l,'首领台').waitFor()
   assert(!await verdict.count())
   const end=await pc.evaluate(()=>snapshot().state)
   assert.equal(end.log.length,1)
   assert.equal(end.units.find(x=>x.id==='A').durability,'0/200')
   assert(!end.units.some(u=>u.target==='A'||u.extra?.some(a=>a.target==='A')))
   assert.deepEqual(errors,[])
   if(output)fs.writeFileSync(path.join(output,'recovery.json'),JSON.stringify({hp,committed:first.length,ko:end.log.length,down:end.log[0].hits[0].down,review:false,errors},null,2))
   console.log('PASS unattended chain, interruption during second write, retained hit count and KO cancellation')
   return
  }
  await reserve()
  await start(actor,'A')
  let hp=report.initialHP
  for(let i=0;i<4;i++){
   await verdict.waitFor()
   const n=await damage()
   if(i===0){
    assert(await pc.evaluate(()=>!logs.cast))
    for(const w of [260,280,300,320]){
     await gm.locator('#dock').evaluate((f,w)=>f.style.width=w+'px',w)
     const clipped=await verdict.evaluate(p=>[p,...p.querySelectorAll('button')].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2).map(el=>el.textContent))
     assert.deepEqual(clipped,[])
     report.widths.push(w)
    }
    await gm.locator('#dock').evaluate(f=>f.style.removeProperty('width'))
    await click(verdict,'伤害 +1')
    await verdict.locator('small').filter({hasText:'手改'}).waitFor()
    assert.equal(await damage(),n+1)
    await shot('首领手动改伤')
   }
   const hit=await confirm(1,i+1),delta=i===0?1:0
   assert.equal(hit.dir,'b');assert.equal(hit.win,1)
   assert.equal(n,hit.tot[1]);assert.equal(+hit.hits[0].damage,n+delta)
   hp-=n+delta;await expectHP('A',hp)
   report.attacks.push({power:n,delta,damage:n+delta,hp})
  }
  await button(l,'首领台').waitFor()
  assert.equal(await gm.evaluate(()=>snapshot().state.log.length),4)
  await expectHP(actor,report.initialHP)
  await shot('首领追加战报','#action')
  await click(l,'进度交接')
  const [dl]=await Promise.all([gm.waitForEvent('download'),click(d,'导出交接包')])
  const handoff=JSON.parse(fs.readFileSync(await dl.path(),'utf8'))
  assert.equal(handoff.format,'westmarch/handoff-2')
  assert.deepEqual(handoff.positions[index].bossState,(await read()).state)
  assert.deepEqual(handoff.script.scenes[index].boss.settlement,policy)
  if(output)fs.writeFileSync(path.join(output,'首领交接.json'),JSON.stringify(handoff,null,2))
  await dl.delete()
  await click(d,'关闭')

  const prior=await reserve()
  await start('A',actor)
  const preview=await damage()
  await click(verdict,'忽略护甲');await verdict.locator('[data-value="pierce"][aria-pressed=true]').waitFor()
  await click(verdict,'忽略抗性');await verdict.locator('[data-value="ignore"][aria-pressed=true]').waitFor()
  const power=await damage()
  await click(verdict,'重置本击')
  await verdict.locator('[data-value="ignore"][aria-pressed=false]').waitFor()
  const reduced=Math.max(0,Math.round(power*ratio-armor))
  assert.equal(preview,reduced);assert.equal(await damage(),reduced)
  await shot('首领防护复核')
  const incoming=await confirm(2,1)
  await button(l,'首领台').waitFor()
  assert.equal(incoming.dir,'a');assert.equal(incoming.win,0)
  assert.equal(incoming.tot[0],power);assert.equal(+incoming.hits[1].damage,reduced)
  assert.equal(await gm.evaluate(()=>snapshot().state.log.length),1)
  await expectHP(actor,report.initialHP-reduced)
  const after=(await read()).state
  for(const k of ['injury4','injury6','broken4','broken6','lost4','lost6','resource','pool'])assert.deepEqual(after[k],prior[k])
  report.defense={power,damage:reduced,hp:report.initialHP-reduced}

  // Stop the extra attacks and rewind the entire turn, including the GM-only counters.
  const beforeUndo=await reserve()
  await start(actor,'A')
  await click(verdict,'取消后续追加')
  await verdict.locator('[data-value="stop"][aria-pressed=true]').waitFor()
  const one=await confirm(3,1)
  await button(l,'首领台').waitFor()
  assert.equal(await gm.evaluate(()=>snapshot().state.log.length),1)
  await expectHP('A',hp-Number(one.hits[0].damage))
  assert.notDeepEqual((await read()).state,beforeUndo)
  await click(l,'找工具')
  await d.locator('.toolGrid button').filter({hasText:'恢复上一轮前的编排'}).click()
  await click(d,'确认恢复')
  await pc.waitForFunction(()=>snapshot().state.round===2)
  await expectHP('A',hp)
  assert.deepEqual((await read()).state,beforeUndo)
  report.cancelled={count:1,damage:+one.hits[0].damage,rewindHP:hp,bossRestored:true}

  // The rewind restores the original order. Defer this hit and adjudicate it later.
  await reserve()
  await l.locator('.routeSteps [data-step="2"]').click();await l.locator(fast?'.seqRun .primary':'.seqRun button:has-text("按预约复核")').click()
  await click(verdict,'仅本击待裁')
  await verdict.locator('[data-value="defer"][aria-pressed=true]').waitFor()
  await click(verdict,'取消后续追加')
  await verdict.locator('[data-value="stop"][aria-pressed=true]').waitFor()
  await shot('首领暂缓扣血')
  const deferred=await confirm(3,1)
  await button(l,'首领台').waitFor()
  assert(!deferred.hits?.[0]);assert.equal(+deferred.estimate[0].damage,deferred.tot[1])
  await expectHP('A',hp)
  if(!await status.locator('.subject').isVisible())await r.locator('button[data-index="4"]').click()
  await status.locator('.pendingHits').selectOption(deferred.record)
  assert.equal(await status.locator('.subject').inputValue(),'A')
  await status.locator('.damage').fill('1')
  await status.locator('[data-op=applyHit]').click()
  await expectHP('A',hp-1)
  assert.equal(await pc.evaluate(()=>snapshot().state.log[0].hits[0].damage),'1')
  assert(await status.locator('[data-op=applyHit]').isDisabled())
  report.deferred={estimate:+deferred.estimate[0].damage,adjudicated:1,hp:hp-1}
  const publicData=await pc.evaluate(()=>JSON.stringify([logs.messages,sceneData(),logs.cast,logs.writes]))
  for(const secret of ['bossState',spec.rules[0].name,spec.notes,'bossVerdict','settlement'].filter(Boolean))assert(!publicData.includes(secret),'泄露私密规则 '+secret)
  assert.equal(await pc.evaluate(()=>logs.writes.length),0)
  assert.deepEqual(errors,[])
  if(output)fs.writeFileSync(path.join(output,'settlement.json'),JSON.stringify(report,null,2))
  console.log('PASS GM settlement, extra attacks, per-hit edit, defense, mirrored HP, cancel, turn rollback, deferred hit and private state')
  return report
 }finally{await browser.close()}
}
module.exports={run}
if(require.main===module)run().then(()=>run(undefined,null,true)).catch(e=>{console.error(e);process.exitCode=1})
