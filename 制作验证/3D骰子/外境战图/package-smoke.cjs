// Run against an extracted internal package on an ephemeral loopback port.
const {resolve}=require('node:path')
const {once}=require('node:events')
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
async function smoke(){
 const root=resolve(process.argv[2])
 const server=require(resolve(root,'server.cjs')).createServer().listen(0,'127.0.0.1')
 let browser
 try{
  await once(server,'listening')
  const origin='http://127.0.0.1:'+server.address().port
  const manifest=await (await fetch(origin+'/manifest.json')).json()
  assert.equal(manifest.manifest_version,1)
  for(const name of ['server.cjs','package-smoke.cjs','archive.js','licenses/来源.md','存档.json','SHA256SUMS.txt']){
   assert.equal((await fetch(origin+'/'+name)).status,404,name)
  }
  browser=await chromium.launch({channel:'msedge'})
  const page=await browser.newPage({viewport:{width:1366,height:768}})
  const errors=[]
  page.setDefaultTimeout(6000)
  page.on('pageerror',err=>errors.push(err.message))
  page.on('response',res=>{if(res.status()>=400)errors.push(res.url())})
  await page.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort())
  await page.goto(origin+manifest.action.popover+'?team&arena')
  await page.locator('.pointTrigger').click()
  const points=page.locator('.pointBoard .actionPip')
  await points.first().waitFor()
  assert.equal(await points.count(),6)
  await points.first().focus()
  await page.keyboard.press('Enter')
  await page.locator('.pointTools select').selectOption({label:'远程攻击'})
  await points.nth(3).focus()
  await page.keyboard.press('Enter')
  await page.locator('.pointBoard svg path').first().waitFor()
  await page.keyboard.press('Delete')
  await page.locator('.pointBoard svg path').first().waitFor({state:'detached'})
  await page.getByRole('button',{name:'返回地图'}).click()
  await page.locator('.pointBoard').waitFor({state:'detached'})
  assert.deepEqual(errors,[])
  console.log('PASS internal archive',manifest.version,'loopback, asset boundary, keyboard targeting, withdrawal and exit')
 }finally{await browser?.close();server.close()}
}
smoke().catch(err=>{console.error(err);process.exitCode=1})
