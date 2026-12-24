'use strict'
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const {client}=require('./map-sync-test.cjs')
async function test(){
 const browser=await chromium.launch({channel:'msedge'}),errors=[]
 try{
  const gm=await browser.newPage({viewport:{width:1850,height:1040}}),pc=await browser.newPage({viewport:{width:1850,height:1040}})
  const [{left:l},{left:other}]=await Promise.all([client(gm,'GM',pc,errors),client(pc,'PLAYER',gm,errors)])
  for(const p of [gm,pc])await p.evaluate(()=>{
   const s=structuredClone(snapshot().state)
   s.stamp='clock-fixture'
   for(const [id,target] of [['A','D'],['D','A']]){
    Object.assign(s.units.find(u=>u.id===id),{target,move:'默认攻击【交锋】',kind:'交锋',mod:9,durability:'1/1'})
   }
   deliver({id:'OBR_SCENE_SET_METADATA',data:{update:{'cn.westmarch/formation2':s}}})
  })
  const d=l.locator('#sheet'),rows=d.locator('.seqItem')
  await l.locator('#settle').click()
  await rows.first().waitFor()
  assert.equal(await rows.count(),1)
  assert.equal(await other.locator('.seqClock,.seqEntry').count(),0)
  const speed=who=>d.getByLabel(who+' 第1槽速度')
  async function set(who,n){
   await speed(who).fill(String(n));await speed(who).press('Tab')
  }
  await set('落选者',3);await set('执旗者',6)
  await d.getByLabel('相遇判定').selectOption('split')
  assert.equal(await rows.count(),2)
  assert.match(await rows.first().innerText(),/06 · 各自出手/)
  await set('落选者',6)
  assert.match(await rows.first().innerText(),/同速并行/)
  const first=await rows.first().locator('.seqClock input').getAttribute('aria-label')
  await rows.first().getByText('同速延后').click()
  assert.notEqual(await rows.first().locator('.seqClock input').getAttribute('aria-label'),first)
  assert.equal(await gm.evaluate(()=>snapshot().state.log.length),0)
  await d.getByText('确认全部执行',{exact:true}).click()
  await pc.waitForFunction(()=>snapshot().state.log.length===2&&snapshot().state.units.filter(u=>u.down).length===2,null,{timeout:15000})
  const state=await pc.evaluate(()=>snapshot().state)
  assert.deepEqual(state.log.map(r=>r.dir),first.startsWith('执旗者')?['a','b']:['b','a'])
  assert(!JSON.stringify(state).includes('"clock"'))
  assert.deepEqual(errors,[])
  console.log('PASS GM preview, split, speed, tie reorder, simultaneous KO, automatic execution, player privacy')
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
