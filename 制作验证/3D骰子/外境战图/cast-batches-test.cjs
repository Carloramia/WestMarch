// Local GM and player only. Refresh the GM action frame without replacing the map.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {client}=require('./map-sync-test.cjs')
const {compile}=require('./skills/waijing-script/scripts/compile.cjs')
const batchKey='cn.westmarch/formation2/batch'
async function test(){
 const browser=await chromium.launch({channel:'msedge'}),errors=[]
 const gm=await browser.newPage({viewport:{width:1650,height:980}}),player=await browser.newPage({viewport:{width:1650,height:980}})
 try{
  const {left:l}=await client(gm,'GM',player,errors)
  const p=await client(player,'PLAYER',gm,errors)
  const click=(f,name)=>f.getByRole('button',{name,exact:true}).first().click()
  const dlg=l.locator('#sheet'),status=dlg.locator('.boothNotice')
  const act=name=>click(dlg,name),open=()=>click(l,'投放批次')
  const wait=async pattern=>{try{await status.filter({hasText:pattern}).waitFor()}catch(e){throw Error('等待 '+pattern+'，实际为 '+await status.innerText())}}
  const {script}=compile({标题:'私密剧本',遭遇:[
   {标题:'场甲私密标题',名单:[{名称:'卫士',数量:12,耐久:'3/3'}],步骤:[{标题:'询问',主角:'卫士#1',公开字幕:'占位甲'}]},
   {标题:'场乙私密标题',名单:[{名称:'卫士',数量:1,耐久:'6/6'}],步骤:[{标题:'下一幕',公开字幕:'占位乙'}]}
  ]})
  const originals=await gm.evaluate(()=>snapshot().items)
  await click(l,'配置');await click(l,'导入剧本')
  await dlg.locator('input[type=file]').setInputFiles({name:'private.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(script))})
  await act('确认导入全剧');await act('关闭');await click(l,'表现')
  assert.equal(await p.left.getByText('投放批次',{exact:true}).count(),0)
  const deploy=async()=>{
   await click(l,'调用怪物');await act('投放到地图 · 加入乙方');await dlg.waitFor({state:'hidden'})
  }
  const publish=async n=>{
   await l.locator('#saveTeam').evaluate(b=>b.click())
   await player.waitForFunction(n=>snapshot().state.units.length===n,n)
  }
  const check=async (count,visible)=>{
   for(const page of [gm,player]){
    await page.waitForFunction(({count,visible,k})=>snapshot().state.units.length===count&&
     snapshot().items.filter(p=>p.metadata?.[k]&&p.visible!==false).length===visible,{count,visible,k:batchKey})
    const map=await page.evaluate(()=>snapshot())
    assert.deepEqual(map.items.slice(0,4),originals)
    assert(!JSON.stringify(map).includes('私密'))
   }
  }
  await deploy()
  const guards=await gm.evaluate(()=>snapshot().items.slice(4))
  assert.equal(guards.length,12)
  assert(guards[0].metadata[batchKey])
  assert(guards.every(p=>p.metadata[batchKey]===guards[0].metadata[batchKey]))
  await open();await act('暂藏本批');await wait(/先核对并发布编队/)
  for(const w of [260,280,300,320]){
   await gm.evaluate(w=>document.querySelector('#action').style.width=w+'px',w)
   const clips=await dlg.locator('.castBatches').evaluate(x=>[x,...x.querySelectorAll('button,div')].filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.className))
   assert.deepEqual(clips,[],w+' px')
  }
  await gm.evaluate(()=>document.querySelector('#action').style.width='438px')
  await check(4,12);await act('关闭')
  await publish(16);await check(16,12)
  await open()
  await gm.evaluate(()=>window.blockWrite=true)
  await act('暂藏本批');await wait(/主持人/)
  await gm.evaluate(()=>window.blockWrite=false)
  await check(16,12)
  // Simulate permission loss after the map write, before publishing the new formation.
  await gm.evaluate(()=>window.addEventListener('message',function failOnce(e){
   if(e.data?.id==='OBR_SCENE_ITEMS_UPDATE_ITEMS'){
    window.blockWrite=true;window.removeEventListener('message',failOnce)
   }
  }))
  await act('暂藏本批');await wait(/仅主持人可以发布/)
  await gm.evaluate(()=>window.blockWrite=false)
  await check(16,12)
  await act('暂藏本批');await wait(/已暂藏 12/);await check(4,0)
  await act('关闭')
  await gm.locator('#action').evaluate(f=>f.contentWindow.location.reload())
  await l.locator('#squad.split .unit').first().waitFor()
  await open();await act('恢复本批');await wait(/已恢复 12/);await check(16,12)
  const restored=await player.evaluate(()=>snapshot())
  assert.equal(restored.state.units[4].durability,'3/3')
  assert.deepEqual(restored.items.slice(4).map(p=>[p.id,p.position]),guards.map(p=>[p.id,p.position]))
  await act('关闭')
  await click(l,'场次目录');await dlg.locator('.scriptList button').nth(1).click();await act('选定此场')
  await deploy();await publish(17)
  const last=await gm.evaluate(()=>snapshot().items.at(-1))
  assert.notEqual(last.metadata[batchKey],guards[0].metadata[batchKey])
  await open()
  const old=dlg.locator('.castBatches>div').filter({hasText:'场甲私密标题'})
  await click(old,'暂藏本批');await wait(/已暂藏 12/)
  await check(5,1);assert.deepEqual(await player.evaluate(()=>snapshot().items.at(-1)),last)
  await click(old,'恢复本批');await wait(/已恢复 12/);await check(17,13)
  await act('关闭')
  await click(l,'场次目录');await dlg.locator('.scriptList button').first().click()
  const toggle=dlg.getByLabel(/换场前暂藏原场投放/)
  assert(!await toggle.isChecked());await toggle.check()
  await act('选定此场');await dlg.waitFor({state:'hidden'});await check(16,12)
  const after=await player.evaluate(()=>snapshot())
  assert.equal(after.items.at(-1).visible,false)
  assert(!after.state.units.some(u=>u.id===last.id))
  assert.deepEqual(errors,[])
  console.log('PASS batch visibility, map identity, roster, unpublished changes, map rollback, GM refresh, unrelated units and opt-in scene switch')
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
