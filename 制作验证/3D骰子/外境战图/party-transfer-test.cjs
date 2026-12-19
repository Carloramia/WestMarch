'use strict'
// Three browser contexts share the same mock map. No live host or player data.
const assert=require('node:assert/strict'),fs=require('node:fs')
const {chromium}=require('playwright')
const {client}=require('./map-sync-test.cjs')
const {compile}=require('./skills/waijing-script/scripts/compile.cjs')
const button=(f,name)=>f.getByRole('button',{name,exact:true}).first()
const click=(f,name)=>button(f,name).click()
const upload=(input,file)=>input.setInputFiles({name:'transfer.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(file))})
const readRows=async doc=>(await doc.book())?.reactions||[]
const byId=rows=>Object.fromEntries(rows.map(x=>[x.id,x]))
const roster=(d,id)=>d.locator('.reactionUnit[data-id="'+id+'"]')

async function device(gm,other,player,errors){
 const relay={evaluate:(fn,data)=>Promise.all([other,player].map(page=>page.evaluate(fn,data)))}
 const {left:l,right:r}=await client(gm,'GM',relay,errors)
 gm.setDefaultTimeout(12000)
 const d=l.locator('#sheet'),cloud=d.locator('.cloudDesk'),act=n=>click(d,n)
 const status=text=>d.locator('.boothNotice').filter({hasText:text}).waitFor()
 const waitCloud=text=>cloud.locator('p').filter({hasText:text}).waitFor()
 const open=()=>click(l,'进度交接')
 const openCloud=async()=>{await open();await cloud.locator('summary').click()}
 const load=async file=>{
  await click(l,'配置');await click(l,'导入剧本')
  await upload(d.locator('input[type=file]'),file)
  await act('确认导入全剧');await act('关闭');await click(l,'表现')
 }
 const edit=async work=>{
  await click(l,'反应点')
  await work((id,label)=>click(roster(d,id),label))
  await act('关闭')
 }
 const exportFile=async()=>{
  await open()
  const [dl]=await Promise.all([gm.waitForEvent('download'),act('导出交接包')])
  const data=JSON.parse(fs.readFileSync(await dl.path(),'utf8'))
  await dl.delete();await act('关闭')
  return data
 }
 const send=file=>upload(d.locator('.handoffDrop input'),file)
 const book=()=>l.locator('body').evaluate(()=>{
  const key=Object.keys(localStorage).find(k=>k.startsWith('wm:campaign/')&&k.split('/').length===3)
  return key?JSON.parse(localStorage.getItem(key)):null
 })
 const batches=()=>l.locator('body').evaluate(()=>{
  const key=Object.keys(localStorage).find(k=>k.includes('/cast-batches/'))
  return key?JSON.parse(localStorage.getItem(key)):[]
 })
 const budget=d.locator('.handoffReactions input'),cast=d.locator('.handoffCast input')
 const consent=d.locator('.handoffConsent input')
 const accept=async()=>{await act('确认接续');await d.waitFor({state:'hidden'})}
 return {gm,l,r,d,act,open,openCloud,load,edit,exportFile,send,book,batches,budget,cast,consent,status,cloud,waitCloud,accept}
}

async function run(){
 const browser=await chromium.launch({channel:'msedge'}),errors=[]
 const script=compile(require('./skills/waijing-script/assets/units.json')).script
 let phase='setup',a,b
 try{
  const page=()=>browser.newPage({viewport:{width:1860,height:1090}})
  const gmA=await page(),gmB=await page(),pc=await page()
  a=await device(gmA,gmB,pc,errors);b=await device(gmB,gmA,pc,errors)
  const player=await client(pc,'PLAYER',gmA,errors)
  await a.load(script);await b.load(script)
  // B's independent manual adjustment on D must survive all imports. Only
  // A's local row on B overlaps a row sent from the source device.
  await b.edit(async set=>{
   await set('D','启用');await set('D','消耗')
   await set('A','启用');await set('A','下轮禁用')
  })
  const local=await readRows(b)
  assert.equal(byId(local).D.spent,1)
  phase='spawn and export'
  await click(a.l,'调用怪物');await a.act('投放到地图 · 加入乙方')
  await a.d.waitFor({state:'hidden'})
  const draft=await a.exportFile()
  assert(!draft.source.reactions)
  assert.equal(draft.source.heldReactions,4)
  await a.l.locator('#saveTeam').click()
  await pc.waitForFunction(()=>snapshot().state.units.length===8)
  await b.l.locator('.unit').nth(7).waitFor()
  const table=await pc.evaluate(()=>snapshot())
  const [first,second,scout,giant]=table.state.units.slice(4).map(u=>u.id)
  await a.edit(async set=>{
   await set(first,'消耗');await set(second,'下轮禁用')
   await set(scout,'消耗');await set(scout,'消耗');await set(scout,'返还')
   await set('A','启用');await set('A','消耗')
  })
  const file=await a.exportFile(),src=byId(file.source.reactions)
  assert.deepEqual(src,byId(await readRows(a)))
  assert.equal(file.source.batches.length,1)
  assert.equal(Object.keys(src).length,5)
  assert.equal(src[first].spent,1);assert.equal(src[second].spent,0)
  assert(src[second].banNext&&src[giant].large)
  assert.equal(src[scout].spent,1);assert.equal(src[scout].returned,1)
  assert.equal(src.A.spent,1)
  const merged={...byId(local),...src}
  const originalMap=await pc.evaluate(()=>[snapshot(),sceneData(),logs.messages])

  phase='reject inconsistent transfers'
  await b.open()
  const duplicate=structuredClone(file)
  duplicate.source.reactions.push(structuredClone(src[first]))
  await b.send(duplicate);await b.status(/棋子编号重复/)
  assert.equal(await b.budget.count(),0)
  assert.equal(await button(b.d,'确认接续').count(),0)
  for(const [key,value,warning] of [['room','another-room',/房间不同/],['stamp','another-version',/版本不同/]]){
   const changed=structuredClone(file);changed.source[key]=value
   await b.send(changed)
   await b.d.locator('.handoffCompare').filter({hasText:warning}).waitFor()
   assert.equal(await b.budget.count(),0);assert.equal(await b.cast.count(),0)
   await b.act('取消导入')
  }
  phase='unchecked transfer'
  await b.send(file);await b.budget.waitFor()
  assert.match(await b.d.locator('.handoffReactions').innerText(),/更新本机 1 枚/)
  assert(!await b.budget.isChecked());assert(!await b.cast.isChecked())
  await b.accept()
  assert.deepEqual(await readRows(b),local)
  assert.deepEqual(await b.batches(),[])

  phase='stale confirmation'
  await b.open();await b.send(file);await b.consent.waitFor()
  assert(await button(b.d,'确认接续').isDisabled())
  await b.consent.check();await b.cast.check();await b.budget.check()
  const original=await b.book()
  // Simulate an unseen change between preview and confirmation. A matching
  // display name cannot substitute for the original piece ID.
  for(const field of ['stamp','id','drill']){
   const change=async reset=>gmB.evaluate(({field,first,reset,stamp})=>{
    const table=snapshot()
    if(field==='drill')table.state.drill=reset?'':'new-drill'
    else if(field==='stamp')table.state.stamp=reset?stamp:'new-version'
    else table.items.find(i=>i.id===(reset?'lookalike':first)).id=reset?first:'lookalike'
   },{field,first,reset,stamp:file.source.stamp})
   await change(false)
   await b.act('确认接续');await b.status(field==='drill'?/演练中.*反应点/:/已变化.*反应点/)
   await change(true)
   assert.deepEqual(await b.book(),original)
   assert.deepEqual(await b.batches(),[])
  }
  phase='adopt reactions and batch'
  await b.accept()
  assert.deepEqual(byId(await readRows(b)),merged)
  const [adopted]=await b.batches()
  assert.equal(adopted.id,file.source.batches[0].id)
  assert.deepEqual(adopted.parts.map(p=>p.id),file.source.batches[0].actors)
  assert.deepEqual(await pc.evaluate(()=>[snapshot(),sceneData(),logs.messages]),originalMap)
  assert.equal(await gmB.evaluate(()=>logs.writes.length),0)
  await b.open();await b.send(file);await b.budget.waitFor()
  assert(!await b.budget.isChecked())
  assert.equal(await b.cast.count(),0)
  await b.d.locator('.handoffCompare').filter({hasText:'本机已有归属'}).waitFor()
  await b.act('取消导入');await b.act('关闭')

  phase='hide and restore'
  await click(b.l,'投放批次');await b.act('暂藏本批');await b.status(/已暂藏/)
  await pc.waitForFunction(()=>snapshot().state.units.length===4)
  assert.deepEqual(byId(await readRows(b)),merged)
  await b.act('恢复本批');await b.status(/已恢复/)
  await pc.waitForFunction(()=>snapshot().state.units.length===8)
  assert.deepEqual(await pc.evaluate(()=>snapshot().state.units.map(u=>u.id)),table.state.units.map(u=>u.id))
  assert.deepEqual(byId(await readRows(b)),merged)
  await b.act('关闭')
  await a.l.locator('.unit').nth(7).waitFor()

  phase='drill isolation'
  // The drill reuses player A's token. No journal, recovery point or transfer
  // may treat its temporary allowance as a replacement for the original.
  const recovery=()=>a.l.locator('body').evaluate(()=>{
   const key=Object.keys(localStorage).find(k=>k.endsWith('/handoff/last'))
   return JSON.parse(localStorage.getItem(key))
  })
  const normal=await a.exportFile()
  assert.deepEqual(byId(normal.source.reactions),src)
  await a.l.locator('#resetFive').click()
  await pc.waitForFunction(()=>snapshot().state.drill&&snapshot().state.units.length===10)
  await b.l.locator('#restoreFive').waitFor()
  await a.edit(async set=>{await set('A','启用');await set('A','下轮禁用')})
  const training=await a.exportFile()
  assert(!training.source.reactions&&!training.source.heldReactions&&!training.source.stamp)
  assert.deepEqual(training.source.batches,[])
  assert.deepEqual(await recovery(),normal)
  assert.deepEqual(byId(await readRows(a)),src)
  // An older producer may have exported formal budgets using the drill stamp.
  const mixed=structuredClone(normal)
  mixed.source.stamp=await pc.evaluate(()=>snapshot().state.stamp)
  mixed.source.reactions=[src.A]
  mixed.source.batches=[]
  await b.open();await b.send(mixed)
  await b.d.locator('.handoffWarn').filter({hasText:'演练中不接续反应点'}).waitFor()
  assert.equal(await b.budget.count(),0)
  await b.act('取消导入');await b.act('关闭')
  assert.deepEqual(byId(await readRows(b)),merged)
  await a.l.locator('#restoreFive').click()
  await pc.waitForFunction(()=>!snapshot().state.drill&&snapshot().state.units.length===8)
  await b.l.locator('#restoreFive').waitFor({state:'hidden'})
  assert.deepEqual(byId((await a.exportFile()).source.reactions),src)

  phase='live preview'
  await a.openCloud()
  await click(a.cloud,'新建并自动保存');await a.waitCloud(/已同步 · 第 1 版/)
  const code=await a.cloud.locator('input').inputValue()
  assert(code.startsWith('WJ1.'))
  await b.openCloud();await b.cloud.locator('input').fill(code)
  await click(b.cloud,'连接并预览');await b.waitCloud(/只读跟随/)
  await b.budget.waitFor()
  assert(!await b.budget.isChecked());await b.budget.check()
  if(await b.consent.count())await b.consent.check()
  await a.act('关闭')
  await a.edit(async set=>{await set(second,'消耗')})
  await b.waitCloud(/第 2 版/)
  await b.act('确认接续');await b.status(/云端进度已变化/)
  assert.deepEqual(byId(await readRows(b)),merged)
  phase='live takeover'
  await click(b.cloud,'预览最新')
  await b.budget.waitFor()
  assert(!await b.budget.isChecked());await b.budget.check()
  if(await b.consent.count())await b.consent.check()
  await b.accept()
  const live={...byId(local),...byId(await readRows(a))}
  assert.equal(live[second].spent,1)
  assert.deepEqual(byId(await readRows(b)),live)
  await a.openCloud();await b.openCloud()
  await click(b.cloud,'接管自动保存');await b.waitCloud(/已同步 · 第 3 版/)
  // A following metadata notification can replace the conflict notice with
  // the read-only revision before the next browser task runs.
  await a.waitCloud(/另一端已有更新|只读跟随 · 第 3 版/)
  await b.act('关闭')
  await b.edit(async set=>{await set(first,'返还')})
  await a.waitCloud(/只读跟随 · 第 4 版/)
  await click(a.cloud,'预览最新');await a.budget.waitFor()
  assert(!await a.budget.isChecked())
  await a.budget.check()
  if(await a.consent.count())await a.consent.check()
  await a.accept()
  const back=byId(await readRows(a))
  assert.deepEqual(back,byId(await readRows(b)))
  assert.equal(back[first].spent,0)
  assert.equal(back[first].returned,1)
  assert.equal(back.D.spent,1)

  phase='autosave during drill'
  const packets=()=>pc.evaluate(()=>Object.entries(sceneData()).filter(([k])=>k.includes('/cloud1/')))
  const stable=await packets()
  assert(stable.length>0)
  await b.l.locator('#resetFive').click()
  await pc.waitForFunction(()=>snapshot().state.drill&&snapshot().state.units.length===10)
  await b.openCloud()
  await b.waitCloud(/演练中.*保留正式云档/)
  assert.deepEqual(await packets(),stable)
  await b.act('关闭')
  await b.l.locator('#restoreFive').click()
  await pc.waitForFunction(()=>!snapshot().state.drill&&snapshot().state.units.length===8)
  await b.openCloud()
  await b.waitCloud(/已同步 · 第 5 版/)
  assert.notDeepEqual(await packets(),stable)
  assert.deepEqual(byId(await readRows(b)),back)

  phase='player privacy'
  assert.equal(await player.left.locator('.handoffReactions,.reactionRoster,.cloudDesk').count(),0)
  assert.equal(await pc.evaluate(()=>logs.writes.length),0)
  const publicData=await pc.evaluate(()=>JSON.stringify([sceneData(),snapshot(),logs.messages]))
  for(const secret of [code,script.name,'"reactions"','"reaction"','banNext','returned','responded','反应点','westmarch/handoff-2'])
   assert(!publicData.includes(secret),'公开资料包含主持人反应记录')
  assert.deepEqual(errors,[])
  console.log('PASS party transfer: unchecked, overlap, room/version changes, duplicate and replaced IDs, same-map adoption, batch restoration, drill isolation, cloud revisions 1-5, reverse refund and privacy')
 }catch(e){
  console.error('Failed at',phase,errors.slice(0,2))
  for(const f of [a,b].filter(Boolean)){
   for(const n of [f.d.locator('.boothNotice'),f.cloud.locator('p')])console.error(await n.first().textContent({timeout:500}).catch(()=>''))
  }
  throw e
 }finally{await browser.close()}
}
module.exports={run}
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1})
