// Two independent GM browsers and a player share only the simulated Owlbear scene.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {chromium}=require('playwright')
const {client}=require('./map-sync-test.cjs')
const {compile}=require('./skills/waijing-script/scripts/compile.cjs')
const make=()=>compile({标题:'主持人存档例',演出边界:'仅战斗',遭遇:[
 {标题:'来客',模式:'叙事',步骤:[{标题:'自报来意',公开字幕:'请说明来意。',提词:'只交给主持人'},{标题:'答复',公开字幕:'愿意吗？',等回应:true}]},
 {标题:'交战',模式:'战斗',步骤:[{标题:'开场',公开字幕:'交锋测试。'}]}
]}).script
async function run(file=make(),out){
 const browser=await chromium.launch({channel:'msedge'}),errors=[]
 let second
 const by=(x,n)=>x.getByRole('button',{name:n,exact:true}).first(),click=(x,n)=>by(x,n).click()
 const frames=[]
 try{
  second=await chromium.launch({channel:process.env.WJ_SECOND_BROWSER||'msedge'})
  const a=await browser.newPage({viewport:{width:1860,height:1090}}),b=await second.newPage({viewport:{width:1280,height:800}}),p=await browser.newPage()
  const fan=(gm)=>({evaluate:(fn,m)=>Promise.all([gm,p].map(page=>page.evaluate(fn,m)))})
  async function setup(page,peer){
   const {left:l,right:r}=await client(page,'GM',fan(peer),errors)
   page.setDefaultTimeout(12000)
   const d=l.locator('#sheet'),cloud=d.locator('.cloudDesk'),notice=cloud.locator('p')
   const open=async()=>{await click(l,'进度交接');await cloud.locator('summary').click()}
   const wait=text=>notice.filter({hasText:text}).waitFor()
   const code=cloud.locator('input')
   const card={l,r,d,cloud,code,wait,open};frames.push(card);return card
  }
  const A=await setup(a,b),B=await setup(b,a),player=await client(p,'PLAYER',a,errors)
  await click(A.l,'配置');await click(A.l,'导入剧本')
  await A.d.locator('input[type=file]').setInputFiles({name:'private.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(file))})
  await click(A.d,'确认导入全剧');await click(A.d,'关闭');await click(A.l,'表现')
  assert(await by(A.r,'开始演出').isHidden())
  assert(await by(A.r,'开战').isHidden())
  assert.equal(await p.evaluate(()=>Object.keys(sceneData()).filter(k=>k.includes('cloud1')).length),0)
  const shot=async(page,name)=>{if(out)await page.locator('#action').screenshot({path:path.join(out,name+'.png')})}
  await A.open();await click(A.cloud,'新建并自动保存')
  await A.wait(/已同步 · 第 1 版/)
  const code=await A.code.inputValue()
  assert(code.startsWith('WJ1.'))
  await B.open()
  const wrong=code.slice(0,-3)+(code.at(-3)==='b'?'c':'b')+code.slice(-2)
  await B.code.fill(wrong);await click(B.cloud,'连接并预览');await B.wait(/无法读取存档/)
  await B.code.fill(code);await click(B.cloud,'连接并预览');await B.wait(/只读跟随/)
  await B.d.locator('.handoffPreview h3').waitFor()
  await click(A.d,'关闭')
  const head=()=>a.evaluate(()=>Object.entries(sceneData()).find(([k])=>k.startsWith('cn.westmarch/cloud1/')&&k.split('/').length===3)?.[1])
  const first=await head()
  // Delay only the next cloud commit. The GM can open the desk mid-write.
  await a.evaluate(()=>{
   const original=window.onmessage
   window.onmessage=event=>{
    const m=event.data
    if(m?.id==='OBR_SCENE_SET_METADATA'&&Object.keys(m.data.update).some(k=>k.includes('/cloud1/')&&k.split('/').length===3)){
     window.onmessage=original
     window.resumeUpload=()=>original(event)
    }else original(event)
   }
  })
  await click(A.r,'推进提词')
  await a.waitForFunction(()=>!!window.resumeUpload)
  await A.open()
  assert.match(await A.cloud.locator('p').innerText(),/^正在同步/,'写入未确认时不能显示上一版已同步')
  await a.evaluate(()=>window.resumeUpload())
  await A.wait(/已同步 · 第 2 版/)
  await click(A.d,'关闭')
  await B.wait(/第 2 版/)
  assert((await head())!==first,'推进后版本应改变')
  await click(B.d,'确认接续')
  await B.d.locator('.boothNotice').filter({hasText:'云端进度已变化'}).waitFor()
  await click(B.cloud,'预览最新')
  await B.d.locator('.handoffSpot').filter({hasText:'待播 2'}).waitFor()
  const widths=[]
  for(const w of [260,280,300,320]){
   await b.locator('#action').evaluate((el,x)=>el.style.width=x+'px',w)
   const clips=await B.cloud.evaluate(e=>[e,...e.querySelectorAll('button,summary,p')].filter(x=>x.clientWidth&&x.scrollWidth>x.clientWidth+2).length)
   assert.equal(clips,0);widths.push(w)
  }
  await b.locator('#action').evaluate(el=>el.style.removeProperty('width'))
  await shot(b,'云端交接预览')
  await click(B.d,'确认接续')
  await B.d.waitFor({state:'hidden'})
  await B.r.locator('.cueNow').filter({hasText:file.scenes[0].plan.steps[1].title}).waitFor()
  const reloadB=async(canResume=true)=>{
   // Reset the fixture's floating frames with the extension, keeping the scene.
   await b.evaluate(()=>{
    for(const f of document.querySelectorAll('iframe:not(#action)'))f.remove()
    document.getElementById('action').contentWindow.location.reload()
   })
   await B.l.locator('#squad.split .unit').first().waitFor()
   await B.open();await B.wait(/已重新连接|只读跟随/)
   assert.equal(await by(B.cloud,'接管自动保存').isVisible(),canResume,'刷新后仅允许接管已核对的接续版本')
   assert(await by(B.cloud,'立即保存').isHidden(),'刷新不能自动启动写入')
  }
  await A.open()
  const beforeReload=await head()
  await reloadB()
  assert((await head())===beforeReload,'重新连接不应提交新版')
  await click(B.cloud,'接管自动保存');await B.wait(/已同步 · 第 3 版/)
  await A.wait(/另一端已有更新/)
  await shot(a,'云端接管保护')
  await click(B.d,'关闭')
  await click(B.r,'推进提词')
  await A.wait(/只读跟随 · 第 4 版/)
  await click(A.cloud,'预览最新')
  await A.d.locator('.handoffSpot').filter({hasText:file.scenes[0].plan.steps[1].hold?'待回应':'待播 3'}).waitFor()
  // A temporary loss of write permission must not silently lose our local progress.
  const stable=await head()
  await b.evaluate(()=>window.blockWrite=true)
  await click(B.r,file.scenes[0].plan.steps[1].hold?'结束等待':'推进提词')
  await B.open();await B.wait(/同步暂停/)
  assert((await head())===stable,'权限不足时应保留存档')
  await b.evaluate(()=>{window.blockWrite=false;window.sceneUnavailable=true})
  await click(B.cloud,'重试自动保存')
  await B.wait(/^请核对主持人权限和当前场景$/)
  assert((await head())===stable,'场景不可用时应保留存档')
  await b.evaluate(()=>window.sceneUnavailable=false)
  await click(B.cloud,'重试自动保存')
  await B.wait(/已同步 · 第 5 版/)
  await A.wait(/只读跟随 · 第 5 版/)
  await reloadB();await reloadB()
  const awaitingThird=!file.scenes[0].plan.steps[1].hold&&file.scenes[0].plan.steps[2]?.hold
  if(awaitingThird)await by(B.r,'结束等待').waitFor()
  await click(B.cloud,'接管自动保存')
  await B.wait(/已同步 · 第 6 版/)
  await A.wait(/只读跟随 · 第 6 版/)
  // The GM asks for a final save without having made any further edits.
  // A missing connection cannot count as proof of an up-to-date handoff.
  await click(B.cloud,'立即保存')
  await B.cloud.locator('button:disabled').first().waitFor({state:'detached'})
  await B.wait(/已同步 · 第 6 版/)
  await b.evaluate(()=>window.sceneUnavailable=true)
  await click(B.cloud,'立即保存')
  await B.cloud.locator('button:disabled').first().waitFor({state:'detached'})
  assert.match(await B.cloud.locator('p').innerText(),/同步暂停/,'断线时点立即保存不能报已同步')
  await b.evaluate(()=>window.sceneUnavailable=false)
  await click(B.cloud,'重试自动保存')
  await B.wait(/已同步 · 第 7 版/)
  await A.wait(/只读跟随 · 第 7 版/)
  // Clean hand-back. A confirms the updated copy once. B's old approval
  // must no longer grant a takeover after a new revision, even after reload.
  await click(B.cloud,'暂停自动保存')
  await click(A.cloud,'预览最新')
  const consent=A.d.locator('.handoffConsent input')
  if(await consent.count())await consent.check()
  await click(A.d,'确认接续');await A.d.waitFor({state:'hidden'})
  if(awaitingThird)await by(A.r,'结束等待').waitFor()
  await A.open();await click(A.cloud,'接管自动保存')
  await A.wait(/已同步 · 第 8 版/);await B.wait(/只读跟随 · 第 8 版/)
  await reloadB(false)
  await B.wait(/只读跟随 · 第 8 版/)
  const meta=await p.evaluate(()=>sceneData()),pub=JSON.stringify(meta)
  assert(!meta['cn.westmarch/show1'])
  for(const secret of [file.name,code,file.scenes[0].plan.steps[0].caption,'bossState','stagePolicy','westmarch/handoff-2'].filter(Boolean))assert(!pub.includes(secret))
  assert.equal(await player.left.locator('.cloudDesk').count(),0)
  const parts=Object.entries(meta).filter(([k])=>k.includes('cloud1/')&&meta[k])
  assert(parts.length>=2&&parts.every(([,s])=>typeof s==='string'&&s.length<=12000))
  assert.deepEqual(errors,[])
  if(out)fs.writeFileSync(path.join(out,'cloud.json'),JSON.stringify({widths,versions:8,sceneUnavailable:true,writeRecovery:true,refresh:true,packets:parts.length,stalePreviewBlocked:true,wrongCodeBlocked:true,private:true,errors},null,2))
  console.log('PASS scene cloud: opt-in, encrypted transfer, wrong code, live follow, stale preview, takeover, reverse sync, permission loss, retry, offline no-op save, repeated read-only refresh, return trip, stale takeover blocked, narrow panels, no stage')
 }catch(e){
  for(const f of frames)console.error((await f.cloud.locator('p').textContent({timeout:500}).catch(()=>'')),(await f.d.locator('.boothNotice').textContent({timeout:500}).catch(()=>'')))
  throw e
 }finally{await Promise.all([browser.close(),second?.close()])}
}
module.exports={run}
if(require.main===module)run(process.env.WJ_SCRIPT?require(process.env.WJ_SCRIPT):undefined,process.env.WJ_SCREEN).catch(e=>{console.error(e.message.slice(0,450));process.exitCode=1})
