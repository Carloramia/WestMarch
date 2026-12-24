'use strict'
// Real UI, isolated GM/player clients; only the Owlbear host and map are simulated.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {chromium}=require('playwright')
const {client}=require('./map-sync-test.cjs')
const {compile}=require('./skills/waijing-script/scripts/compile.cjs')
const fixture=()=>compile(require('./skills/waijing-script/assets/units.json')).script

async function run(script=fixture(),output){
 const index=script.scenes.findIndex(s=>s.route?.mode==='battle'&&s.rows?.length)
 assert(index>=0,'需要带投放名单的战斗场次')
 const scene=script.scenes[index]
 const templates=scene.rows.flatMap(r=>Array(r.count||1).fill(scene.monsters.find(m=>m.name===r.name)))
 const browser=await chromium.launch({channel:'msedge'}),errors=[]
 try{
  const opts={viewport:{width:1850,height:1080}},gm=await browser.newPage(opts),pc=await browser.newPage(opts)
  const g=await client(gm,'GM',pc,errors),p=await client(pc,'PLAYER',gm,errors)
  gm.setDefaultTimeout(12000);pc.setDefaultTimeout(12000)
  const {left:l,right:r}=g,d=l.locator('#sheet'),panel=d.locator('.reactionRoster'),offer=r.locator('.reactionOffer')
  const button=(frame,name)=>frame.getByRole('button',{name,exact:true}).first()
  const click=(frame,name)=>button(frame,name).click()
  const close=()=>click(d,'关闭')
  const shot=async(name,id='#action')=>{if(output)await gm.locator(id).screenshot({path:path.join(output,name+'.png')})}
  const row=id=>panel.locator('.reactionUnit[data-id="'+id+'"]')
  const read=()=>l.locator('body').evaluate(()=>{
   const book=JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.startsWith('wm:campaign/')&&k.split('/').length===3)))
   return book.reactions||[]
  })
  const budget=async id=>(await read()).find(u=>u.id===id)
  const report={scene:index+1,players:2,monsters:2+templates.length,templateRules:templates.filter(m=>m.reaction).length,
   widths:{},rounds:[],errors}
  async function widths(frame,where,key){
   const f=gm.locator(frame)
   report.widths[key]=[]
   for(const w of [260,280,300,320]){
    await f.evaluate((el,w)=>el.style.width=w+'px',w)
    const clipped=await where.evaluate(p=>[p,...p.querySelectorAll('button,.reactionUnit,.reactionEditor')].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+2).map(el=>el.className+' '+el.textContent.slice(0,45)))
    assert.deepEqual(clipped,[],key+' '+w+'px 溢出 '+clipped.join(','))
    report.widths[key].push(w)
    if(w===260&&output){
     const anchor=frame==='#action'?row('A'):where
     await anchor.evaluate(el=>el.scrollIntoView({block:'center'}))
     await shot(key+'-260px',frame)
    }
   }
   await f.evaluate(el=>el.style.removeProperty('width'))
  }
  async function assign(actions,extra){
   await l.locator('.routeSteps [data-step="1"]').click()
   const pick=id=>d.locator('.assignmentCard[data-id="'+id+'"]').click()
   for(const [a,b] of actions){await pick(a);await pick(b)}
   if(extra){await click(d,'＋追加动作');await pick(extra[0]);await pick(extra[1])}
   await d.getByRole('button',{name:/应用编排|应用并共享/}).first().click()
   await l.locator('#saveTeam').click()
   await pc.waitForFunction(({actions,extra})=>{
    const u=id=>snapshot().state.units.find(u=>u.id===id)
    return actions.every(([a,b])=>u(a)?.target===b)&&(!extra||u(extra[0])?.extra?.[0].target===extra[1])
   },{actions,extra})
  }
  const play=async()=>{await l.locator('.routeSteps [data-step="2"]').click();const speed=d.getByLabel('落选者 第1槽速度')
   if(await speed.count()){await speed.fill('9');await speed.press('Tab')}
   const pair=l.getByLabel('相遇判定');if(await pair.count())await pair.first().selectOption('duel');const policy=l.getByText('按预约复核',{exact:true});await (await policy.count()?policy:l.locator('.seqRun .primary')).click()}
  async function finish(round,count){
   await pc.waitForFunction(([round,count])=>snapshot().state.round===round&&snapshot().state.log.length===count,[round,count],{timeout:30000})
   await button(l,'反应点').click()
   await panel.waitFor()
   const log=await pc.evaluate(()=>snapshot().state.log)
   report.rounds.push(log.map(h=>({names:h.names,dir:h.dir,reply:h.arts.findIndex(a=>a?.label==='接招')})))
   return log
  }
  async function confirm(){
   // Make this deterministic even if the reviewed dice tied.
   if((await r.locator('.reviewDice .rollRead').first().innerText()).includes('同点')){
    await click(r,'取骰与加值 →');await click(r,'胜负裁定 →');await click(r,'甲胜')
    await r.locator('.rollRead').filter({hasText:'主持人裁定'}).first().waitFor()
   }
   await click(r,'确认结算')
  }
  try{
   if(output)fs.mkdirSync(output,{recursive:true})
   await click(l,'配置');await click(l,'导入剧本')
   await d.locator('input[type=file]').setInputFiles({name:'private.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(script))})
   await d.locator('.scriptList button').nth(index).click()
   await click(d,'确认导入全剧')
   await d.locator('.boothNotice').filter({hasText:'已新增'}).waitFor()
   await close();await click(l,'表现');await click(l,'调用怪物')
   await click(d,'预览地图落点');await d.getByText(/落点已固定/).waitFor()
   assert.equal((await read()).length,0,'预览不得写入反应名册')
   await click(d,'投放到地图 · 加入乙方')
   await d.waitFor({state:'hidden'})
   const count=templates.length+4
   await l.locator('.unit').nth(count-1).waitFor()
   await l.locator('#saveTeam').click()
   await pc.waitForFunction(n=>snapshot().state.units.length===n,count)
   const spawned=await gm.evaluate(()=>snapshot().state.units.slice(4).map(u=>u.id))
   const actor=spawned[0]
   assert.equal((await read()).length,report.templateRules)
   for(const [i,id] of spawned.entries()){
    const entry=await budget(id),rule=templates[i].reaction
    if(rule)assert.deepEqual({base:entry.base,mode:entry.mode,large:entry.large},rule)
    else assert(!entry)
   }
   // Align both ranks so ordinary melee counterattacks are legal.
   for(const page of [gm,pc])await page.evaluate(()=>{for(const u of snapshot().state.units)move(u.id,u.side?1080:720)})
   await click(l,'反应点')
   await panel.getByLabel('接招模式').first().selectOption('auto')
   await panel.locator('.reactionSide').selectOption('0')
   await click(panel,'启用全队')
   assert.equal((await read()).length,report.templateRules+2)
   assert(!(await budget('B')))
   await panel.locator('.reactionSide').selectOption('all')
   await click(panel,'启用全队')
   assert.equal((await read()).length,count)
   for(const [i,id] of spawned.entries()){
    const rule=templates[i].reaction,entry=await budget(id)
    if(rule)assert.deepEqual({base:entry.base,mode:entry.mode,large:entry.large},rule,'批量启用须保留模板个性化配置')
    if(rule?.large)assert(await button(row(id),'消耗').isDisabled())
   }
   await click(row(actor),'消耗')
   assert.equal((await budget(actor)).spent,1)
   assert(await button(row(actor),'消耗').isDisabled())
   for(const u of await read())if(u.id!==actor)assert.equal(u.spent,0)
   await click(row(actor),'返还')
   assert.equal((await budget(actor)).returned,1)
   assert(await button(row(actor),'返还').isDisabled())
   await click(row('C'),'下轮禁用')
   assert.equal((await budget('C')).banNext,true)
   await click(row('A'),'设置')
   await row('A').locator('.reactionEditor').waitFor()
   await widths('#action',panel,'名册')
   await shot('全队反应点')
   await close()
   const saved=await read()
   await gm.evaluate(()=>{
    for(const f of document.querySelectorAll('iframe:not(#action)'))f.remove()
    document.getElementById('action').contentWindow.location.reload()
   })
   await l.locator('.unit').nth(count-1).waitFor()
   await click(l,'反应点')
   assert.deepEqual(await read(),saved)
   await close()
   report.refresh=true
   // Keep participants alive while this multi-round fixture exercises the reaction budget.
   const snapshotWithHP=await gm.evaluate(()=>{
    const s=structuredClone(snapshot().state)
    s.stamp=crypto.randomUUID()
    s.units.forEach(u=>u.durability='200/200')
    return {id:'OBR_SCENE_SET_METADATA',data:{update:{'cn.westmarch/formation2':s}}}
   })
   for(const page of [gm,pc])await page.evaluate(msg=>deliver(msg),snapshotWithHP)

   // Same round: a deployed monster and a player both respond. Mutual attacks
   // need no reaction. A repeat attack against the first target exhausts it.
   await assign([['A',actor],['D','A'],['C','B'],['B','C']],['A',actor])
   await play()
   const log=await finish(1,4)
   const hits=(a,b)=>log.filter(h=>h.ids.join()===a+','+b)
   assert.deepEqual(hits('A',actor).map(h=>h.dir),['both','a'])
   assert.equal(hits('A',actor)[0].arts[1].label,'接招')
   assert.equal(hits('A','D')[0].dir,'both')
   assert.equal(hits('A','D')[0].arts[0].label,'接招')
   assert.equal(hits('C','B')[0].dir,'both')
   assert(!hits('C','B')[0].arts.some(a=>a?.label==='接招'))
   for(const u of await read()){
    assert.equal(u.spent+u.responded+u.returned,0)
    assert.equal(u.banned,u.id==='C')
    assert.equal(u.banNext,false)
   }
   assert(await button(row('C'),'消耗').isDisabled())
   await shot('回合补充与禁用')
   await click(row('D'),'消耗')
   const before=await read()
   await close()

   // Automatic response may be declined, and an interrupted review must
   // change neither the public round nor a private balance.
   // C is temporarily banned. The optional large template is always barred.
   // Both must stay one-way, including after undo and replaying the round.
   const giant=spawned.find((_,i)=>templates[i].reaction?.large)
   const second=[['A',actor],['D','C']]
   if(giant)second.push(['C',giant])
   function checkBlocked(hits){
    const direction=(a,b)=>hits.find(h=>h.ids[0]===a&&h.ids[1]===b)?.dir
    assert.equal(direction('C','D'),'b')
    if(giant)assert.equal(direction('C',giant),'a')
   }
   await assign(second)
   await click(l,'介入序列');await click(d,'下组复核')
   await play()
   await button(offer,'保留反应点').waitFor()
   await widths('#dock',offer,'自动接招')
   await click(r,'中断本组')
   await button(l,'反应点').click()
   assert.deepEqual(await read(),before)
   assert.equal(await pc.evaluate(()=>snapshot().state.round),1)
   await close()
   await click(l,'介入序列');await click(d,'下组复核')
   await play()
   await click(offer,'保留反应点')
   await button(offer,'消耗 1 点接招').waitFor()
   await shot('主持人临时保留','#dock')
   await confirm()
   const passed=await finish(2,second.length)
   assert.equal(passed[0].dir,'a')
   checkBlocked(passed)
   assert.equal((await budget('D')).spent,0)
   assert.equal((await budget('C')).banned,false)
   await close()
   report.interrupt=true

   // A full round undo must restore the exact roster, including a manual
   // deduction on an unrelated unit and a temporary restriction.
   await click(l,'找工具')
   await d.locator('.toolGrid button').filter({hasText:'恢复上一轮前的编排'}).click()
   await click(d,'确认恢复')
   await pc.waitForFunction(()=>snapshot().state.round===1)
   await click(l,'反应点')
   assert.deepEqual(await read(),before)
   report.undo=true
   await click(row(actor),'设置')
   const form=row(actor).locator('.reactionEditor')
   await form.getByLabel('接招模式').selectOption('manual')
   await form.getByLabel('基础反应点').fill('2')
   await click(form,'保存设置')
   assert.equal((await budget(actor)).mode,'manual')
   assert.equal((await budget(actor)).base,2)
   await close()

   // Manual mode asks without an explicit review appointment.
   await play()
   await button(offer,'消耗 1 点接招').waitFor()
   await click(offer,'消耗 1 点接招')
   await button(offer,'保留反应点').waitFor()
   await shot('手动接招复核','#dock')
   await confirm()
   const manual=await finish(2,second.length)
   checkBlocked(manual)
   assert.equal(manual[0].dir,'both')
   assert.equal(manual[0].arts[1].label,'接招')
   assert.equal((await budget(actor)).spent,0)
   await click(row(actor),'停用')
   assert(!(await budget(actor)))
   await click(panel,'停用全队')
   assert.deepEqual(await read(),[])
   await close()

   // Validate the whole GM wire history, not just the latest player screen.
   const capture=()=>JSON.stringify([logs.messages,logs.writes,sceneData(),logs.cast,snapshot().items])
   for(const page of [gm,pc]){
    const data=await page.evaluate(capture)
    for(const secret of ['"reactions"','"reaction"','reactionOffer','banNext','responded','反应点','"bossState"'])
     assert(!data.includes(secret),'公开数据泄露 '+secret)
   }
   assert.equal(await pc.evaluate(()=>logs.writes.length),0)
   assert.equal(await button(p.left,'反应点').count(),0)
   assert.equal(await p.left.locator('.reactionRoster').count(),0)
   report.privacy=true
   assert.deepEqual(errors,[])
   if(output)fs.writeFileSync(path.join(output,'party-reaction.json'),JSON.stringify(report,null,2))
   console.log('PASS party template deployment, independent player and monster budgets, manual and automatic responses, exhaustion, mutual attack, replenishment, abort, undo, reload, narrow and private',report.scene,count)
   return report
  }catch(e){
   console.log('dialog',(await d.innerText().catch(()=>'-')).slice(0,550),'left',(await l.locator('body').innerText().catch(()=>'-')).slice(0,380),'right',(await r.locator('body').innerText().catch(()=>'-')).slice(-480),errors.slice(0,2))
   throw e
  }
 }finally{await browser.close()}
}
module.exports={run}
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1})
