// Real transfer serializer and transport, with the OBR host replaced by a pair of isolated GM fixtures.
const {chromium}=require('playwright')
const {client}=require('./map-sync-test.cjs')
const assert=require('node:assert/strict')
async function run(){
 const browser=await chromium.launch({channel:'msedge'})
 const server=require('./server.cjs').createServer().listen(0,'127.0.0.1')
 await require('node:events').once(server,'listening')
 const errors=[]
 const a=await browser.newPage(),b=await browser.newPage()
 const click=(p,name)=>p.getByRole('button',{name,exact:true}).click()
 async function open(page,peer){
  const {left}=await client(page,'GM',peer,errors,false,server.address().port)
  await click(left,'进度交接')
  await left.locator('.cloudDesk summary').click()
  await click(left,'联机试存')
  const ui=left.locator('.cloudTrial')
  await ui.getByRole('button',{name:'发起试存'}).waitFor()
  assert.equal(await ui.evaluate(el=>getComputedStyle(el).display),'grid')
  for(const width of [260,280,300,320]){
   await page.locator('#action').evaluate((el,w)=>el.style.width=w+'px',width)
   const sizes=await left.locator('.handoffPanel').evaluate(el=>({
    title:parseFloat(getComputedStyle(el.querySelector('.handoffTop strong')).fontSize),
    overflow:[el,...el.querySelectorAll('.cloudTrial,.cloudDesk input,.cloudTrial button,.cloudTrial strong')].some(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+2)
   }))
   assert(sizes.title<=18&&sizes.title>=14&&!sizes.overflow,JSON.stringify({width,sizes}))
  }
  if(process.env.WJ_SCREEN&&page===a)await page.locator('#action').screenshot({path:require('node:path').join(process.env.WJ_SCREEN,'联机试存-320px.png')})
  return ui
 }
 try{
  const A=await open(a,b),B=await open(b,a)
  const read=(area,re)=>area.getByText(re).first().waitFor()
  const snapshot=pg=>pg.evaluate(()=>Object.entries(sceneData()).filter(([k,v])=>!k.includes('/rehearsal1/')||v!=null))
  const before=await snapshot(a)
  await click(A,'发起试存');await read(A,/已同步 · 第 1 版/)
  const code=await A.locator('input').inputValue()
  assert(code.startsWith('WJT.'))
  await B.locator('input').fill(code)
  await click(B,'读取试存');await read(B,/另一端.*第 1 场.*第 1 步/)
  await click(A,'推进试存一步');await read(B,/只读跟随 · 第 2 版/)
  await click(B,'确认试接');await read(B,/云端进度已变化/)
  await click(B,'预览最新');await read(B,/另一端.*第 1 场.*第 2 步/)
  await click(B,'确认试接');await read(B,/试接成功/)
  await click(B,'接管自动保存');await read(B,/已同步 · 第 3 版/)
  await click(B,'推进试存一步');await read(A,/只读跟随 · 第 4 版/)
  await click(A,'预览最新');await read(A,/另一端.*第 1 场.*第 3 步/)
  await click(B,'清理本次试存');await read(B,/已清理本次试存/)
  await read(A,/另一端已清理本次试存/)
  assert.equal(await A.locator('input').inputValue(),'')
  assert(await A.getByRole('button',{name:'发起试存'}).isVisible())
  assert(!await A.getByRole('button',{name:'确认试接'}).isVisible())
  assert.deepEqual(await snapshot(a),before)
  assert.deepEqual(errors,[])
  console.log('PASS isolated cloud trial: stale preview, transfer, takeover, reverse sync and cleanup')
 }catch(e){
  console.error(errors.slice(0,2),e.message.slice(0,290))
  for(const page of [a,b])console.error((await page.frameLocator('#action').locator('.cloudTrial').innerText({timeout:600}).catch(()=>'')).slice(0,280))
  process.exitCode=1
 }finally{server.close();await browser.close()}
}
run()