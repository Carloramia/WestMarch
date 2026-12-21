const {chromium}=require('playwright'),{client}=require('./map-sync-test.cjs')
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
const file=path.resolve(process.env.VILLAGE_FILE||__dirname+'/examples/village.json')
const story=JSON.parse(fs.readFileSync(file,'utf8')),steps=story.scenes[0].plan.steps
async function test(){
 const browser=await chromium.launch({channel:'msedge'}),errors=[]
 const port=Number(process.env.VILLAGE_ASSET_PORT||0)
 const page=async()=>{const p=await browser.newPage({viewport:{width:1900,height:1070}});p.setDefaultTimeout(5000);return p}
 const gm=await page(),pc=await page()
 // Record the actual canvas text, independently of the metadata and report HTML.
 await pc.addInitScript(()=>{
  const draw=CanvasRenderingContext2D.prototype.fillText
  window.villageInk=new Set()
  CanvasRenderingContext2D.prototype.fillText=function(label,...args){
   if(typeof label==='string'&&/^(雾中守卫 #|主持人裁定 · |裁定胜出)/.test(label))villageInk.add(label)
   return draw.call(this,label,...args)
  }
 })
 const out=process.env.VILLAGE_OUT
 const shot=async(name,p=pc)=>{if(out)await p.screenshot({path:path.join(out,name+'.png')})}
 let l,r,d
 try{
  ;({left:l,right:r}=await client(gm,'GM',pc,errors,false,port,true))
  const player=await client(pc,'PLAYER',gm,errors,false,port,true)
  d=l.locator('#sheet')
  const click=(f,name)=>f.getByRole('button',{name,exact:true}).first().click()
  const view=async()=>pc.evaluate(()=>({show:sceneData()['cn.westmarch/show1'],pawns:snapshot().items.filter(it=>it.layer==='CHARACTER'&&it.visible!==false).map(it=>it.name),units:snapshot().state.units,log:snapshot().state.log}))
  const observe=async(i,n,fog)=>{
   await pc.waitForFunction(text=>sceneData()['cn.westmarch/show1']?.caption===text,steps[i].caption)
   const data=await view()
   assert.equal(data.show.layers[0],fog)
   assert.equal(data.pawns.length,2+n);assert.equal(data.units.length,2+n)
   assert.equal(await pc.locator('body>button:visible').count(),2+n)
   assert.equal(await player.left.locator('.unit').count(),2+n)
   assert(!JSON.stringify(data).includes('先确认甲方'))
   if(i===2)await pc.waitForFunction(()=>{
    const map=document.querySelector('#stage')?.contentWindow
    return [1,2].every(i=>map?.villageInk?.has('雾中守卫 #'+i))
   })
   console.log(i+1,data.show.caption,'fog',fog,'visible',data.pawns)
   if(out)await pc.waitForTimeout(310)
   await shot('玩家-'+(i+1))
  }
  await click(l,'配置');await click(l,'导入剧本')
  const pane=gm.locator('#action')
  for(const w of [260,280,300,320]){
   await pane.evaluate((el,w)=>el.style.width=w+'px',w)
   assert.deepEqual(await d.locator('.scriptInput').evaluate(el=>[el,...el.querySelectorAll('.scriptExamples,button')].filter(x=>x.clientWidth&&x.scrollWidth>x.clientWidth+2).map(x=>x.className)),[],w+'px 演练预览')
  }
  await pane.evaluate(el=>el.style.removeProperty('width'))
  if(process.env.VILLAGE_FILE)await d.locator('input[type=file]').setInputFiles(file)
  else await click(d,'预览雾村演练')
  await d.locator('.boothNotice').filter({hasText:'导入预览'}).waitFor()
  assert.equal((await view()).pawns.length,2)
  assert.equal(await player.left.getByText('预览雾村演练').count(),0)
  await click(d,'确认导入全剧')
  await d.locator('.boothNotice').filter({hasText:'已新增 1 场'}).waitFor()
  await click(d,'关闭');await click(l,'表现');await click(l,'调用怪物')
  await shot('主持-名单',gm)
  await click(d,'按步骤登场')
  await d.waitFor({state:'hidden'})
  assert.equal((await view()).units.length,2)
  await click(l,'开场检查')
  assert.match(await d.locator('.readyFlow').innerText(),/已安排逐个登场/)
  await click(d,'回到现场')
  await click(r,'开战');await click(r,'执行');await observe(0,0,90)
  await click(r,'试演');await click(r,'返回现场')
  assert.equal((await view()).pawns.length,2)
  await click(r,'执行');await observe(1,1,90)
  await r.locator('.cueBack').click()
  await r.locator('.cueNow').filter({hasText:'第一名守卫'}).waitFor()
  await click(r,'执行')
  await r.locator('.cueNow').filter({hasText:'第二名守卫'}).waitFor()
  assert.equal((await view()).pawns.length,3,'replaying a cue must not duplicate a token')
  await click(r,'执行');await observe(2,2,90)
  await click(r,'执行');await observe(3,2,90)
  const people=(await view()).units
  await l.locator('.routeSteps [data-step="1"]').click()
  const pick=id=>d.locator('.assignmentCard[data-id="'+id+'"]').click()
  await pick('A');await pick(people.find(u=>u.side).id)
  await d.getByRole('button',{name:/应用编排|应用并共享/}).first().click()
  await l.locator('#saveTeam').click()
  await click(l,'介入序列')
  await d.locator('.seqItem').first().waitFor()
  console.log('预演',await d.locator('.seqItem').first().innerText())
  await shot('主持-预演',gm)
  await click(d,'逐组确认')
  const quick=d.locator('.seqQuick')
  await quick.waitFor()
  assert.equal(await r.locator('.reviewDice .rollRead:visible').count(),0,'即时裁定不应与右栏骰池干涉重复出现')
  await shot('主持-裁定',gm)
  await click(quick,'甲胜');await click(quick,'确认本组')
  await pc.waitForFunction(()=>snapshot().state.log.length===1)
  const log=(await view()).log[0]
  console.log('战报',log.summary)
  assert.equal(log.win,0);assert.equal(log.dir,'both')
  await r.locator('.damage').fill('2')
  await r.locator('[data-op=applyHit]').click()
  await pc.waitForFunction(()=>snapshot().state.units.some(u=>u.side&&u.durability==='4/6'))
  await pc.waitForFunction(()=>{
   const action=document.querySelector('#action'),dock=document.querySelector('#dock'),stage=document.querySelector('#stage')
   const feed=stage?.contentDocument.querySelector('.wj-score-feed')
   if(!action||!dock||feed?.querySelector('mark')?.textContent!=='主持人裁定')return false
   const area=feed.getBoundingClientRect()
   return area.left>action.getBoundingClientRect().right&&area.right<dock.getBoundingClientRect().left&&
    [...feed.querySelectorAll('span>span')].every(n=>n.scrollWidth<=n.clientWidth)&&
    dock.contentWindow.villageInk?.has('主持人裁定 · 胜出')
  })
  await shot('玩家-战报')
  await click(r,'复核后播出')
  await r.locator('[data-op=confirmStep]').waitFor()
  assert.equal((await view()).show.layers[0],90)
  await r.locator('[data-op=confirmStep]').click()
  await observe(4,2,35)
  await click(r,'执行');await observe(5,2,0)
  assert.deepEqual((await view()).show.layers,[0,0,0,0])
  assert.equal((await view()).log.length,1)
  await r.locator('[data-op=end]').click()
  await r.locator('[data-op=beginBattle]').waitFor()
  assert.equal((await view()).pawns.length,4)
  assert.deepEqual(errors,[])
  console.log('PASS village GM and player')
 }catch(e){
   console.log(errors);if(!l)throw e;console.log((await l.locator('body').innerText({timeout:1500}).catch(()=>'' )).slice(0,370));console.log((await r.locator('body').innerText({timeout:1500}).catch(()=>'' )).slice(0,460))
   await shot('debug',gm);throw e
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
