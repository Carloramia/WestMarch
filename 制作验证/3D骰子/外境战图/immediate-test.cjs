// Two isolated SDK clients. Exercise the actual GM buttons and public receipts.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {client}=require('./map-sync-test.cjs')
async function run(){
 const browser=await chromium.launch({channel:'msedge',headless:true})
 const errors=[]
 try{
  const gm=await browser.newPage({viewport:{width:1920,height:1080}})
  const pc=await browser.newPage({viewport:{width:1920,height:1080}})
  const g=await client(gm,'GM',pc,errors),p=await client(pc,'PLAYER',gm,errors)
  const l=g.left,r=g.right,d=l.locator('#sheet'),step=l.locator('.routeSteps [data-step="2"]')
  const publish=async single=>{
   const seed=await gm.evaluate(single=>{
    const {units}=snapshot().state
    for(const u of units)Object.assign(u,{mod:0,target:'',move:'',kind:'',down:false,durability:'48/48'})
    const aim=(id,target,mod)=>Object.assign(units.find(u=>u.id===id),{target,mod,
     // Keep this damage/rollback fixture deterministic under the private clock.
     move:({A:'默认攻击【交锋】【速度+14】',C:'默认攻击【速度+7】'})[id]||'默认攻击',kind:'交锋'})
    aim('A','D',12);aim('D','A',-1)
    if(!single){
     aim('C','B',20);aim('B','A',0)
     units.find(u=>u.id==='B').durability='1/6'
    }
    return {id:'OBR_SCENE_SET_METADATA',data:{update:{'cn.westmarch/formation2':{units,round:0,stamp:crypto.randomUUID(),log:[]}}}}
   },single)
   for(const page of [gm,pc])await page.evaluate(seed=>deliver(seed),seed)
   await step.waitFor()
  }
  const start=async()=>{
   await step.click()
   await d.locator('.seqRun .primary').click()
   await pc.waitForFunction(()=>!!snapshot().state.cast)
  }
  const current=()=>pc.evaluate(()=>snapshot().state)
  const finish=()=>l.locator('#activity').filter({hasText:'结算完成'}).waitFor({state:'attached',timeout:10000})
  await publish(false)
  await start()
  assert.equal((await current()).units.find(u=>u.id==='D').durability,'48/48')
  await pc.waitForFunction(()=>snapshot().state.log.length===1&&!!snapshot().state.cast)
  const mid=await current(),first=mid.log[0],amount=first.tot[0]
  assert.equal(first.hits[1].applied,amount)
  assert.equal(first.hits[0].applied,1)
  assert.equal(first.estimate[0].floorPower,1)
  assert.equal(mid.units.find(u=>u.id==='A').durability,'47/48')
  assert.equal(mid.units.find(u=>u.id==='D').durability.split('/').map(Number)[0],48-amount)
  await finish()
  await pc.waitForFunction(()=>snapshot().state.log.length===2&&!snapshot().state.cast)
  const end=await current()
  assert(end.units.find(u=>u.id==='B').down)
  assert.equal(end.units.find(u=>u.id==='B').durability,'0/6')
  assert.equal(end.log[1].hits[1].applied,1)
  assert(+end.log[1].hits[1].damage>1)
  assert(!end.units.some(u=>u.target))
  for(const pane of [r,p.right]){
   const stats=pane.locator('.roundStats[data-surface=dock]')
   await stats.locator('summary').filter({hasText:'2 组'}).waitFor()
   assert.match(await stats.innerText(),new RegExp('实扣 '+(amount+2)+'\\s+击倒 1\\s+待裁 0'))
   await stats.locator('summary').click()
   assert.equal(await stats.locator('.roundStatsHit').count(),2)
   await stats.locator('summary').click()
  }
  await l.locator('#recap').evaluate(el=>el.click())
  await d.locator('.roundStats[open]').waitFor()
  assert.equal(await d.locator('.roundStatsUnit').count(),4)
  await d.locator('form button').first().click()
  await l.locator('#undoRound').evaluate(el=>el.click())
  await d.getByRole('button',{name:'确认恢复'}).click()
  await pc.waitForFunction(()=>snapshot().state.round===0)
  assert.equal((await current()).units.find(u=>u.id==='B').durability,'1/6')
  await p.right.locator('.roundStats').waitFor({state:'hidden'})
  await publish(true)
  await start()
  await l.locator('#hold').evaluate(el=>el.click())
  await d.locator('.seqHead').filter({hasText:'组后暂停'}).waitFor()
  const paused=await current()
  assert(!paused.log[0].hits)
  assert.equal(paused.units.find(u=>u.id==='D').durability,'48/48')
  await d.getByRole('button',{name:'裁定本击'}).click()
  const apply=r.locator('[data-op=applyHit]')
  await r.locator('.damage').fill('2')
  await apply.click()
  await pc.waitForFunction(()=>snapshot().state.log[0].hits?.[1]?.applied===2)
  await l.locator('#hold').evaluate(el=>el.click())
  await finish()
  assert.equal((await current()).units.find(u=>u.id==='D').durability,'46/48')
  assert.equal((await current()).log.length,1)
  assert.match(await p.right.locator('.roundStatsToggle').innerText(),/实扣 2\s+击倒 0\s+待裁 1/)
  assert.deepEqual(errors,[])
  console.log('PASS mirrored per-clash HP before next roll, overkill, KO cancels action, recap, undo, live pause, manual deduction once')
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
