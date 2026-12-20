// Exercise actual host frame messages, including a previously saved 520 / 200 pair.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {client}=require('./map-sync-test.cjs')
async function test(){
 const browser=await chromium.launch({channel:'msedge'}),errors=[]
 try{
  const page=()=>browser.newPage({viewport:{width:2560,height:1282}})
  const gm=await page(),pc=await page()
  await gm.addInitScript(()=>{
   if(window!==top)return
   localStorage.setItem('wm/panel/gm/width/left','520')
   localStorage.setItem('wm/panel/gm/width/right','200')
   localStorage.setItem('wm/panel/appearance',JSON.stringify({theme:'black-chapter'}))
  })
  const [{left,right}]=await Promise.all([client(gm,'GM',pc,errors,true),client(pc,'PLAYER',gm,errors,true)])
  gm.setDefaultTimeout(12000)
  const pair=(left,right)=>gm.waitForFunction(([l,r])=>{
   const dock=document.querySelector('#dock')
   return +document.querySelector('#action').width===l&&dock&&+dock.width===r&&dock.getBoundingClientRect().right<=innerWidth
  },[left,right]).catch(async e=>{
   console.error('expected',left,right,'actual',await gm.evaluate(()=>[innerWidth, ...Array.from(document.querySelectorAll('iframe'),f=>[f.id,f.width,f.height,f.offsetLeft]),Object.keys(localStorage).filter(k=>k.startsWith('wm/panel/width')).map(k=>[k,localStorage[k]])]))
   throw e
  })
  const equalHeight=()=>gm.waitForFunction(()=>{
   const dock=document.querySelector('#dock')
   return dock&&document.querySelector('#action').clientHeight===dock.clientHeight
  })
  const shot=async(id,name)=>{
   if(process.env.WJ_SCREEN)await gm.locator('#'+id).screenshot({path:require('node:path').join(process.env.WJ_SCREEN,name+'.png')})
  }
  const balance=async frame=>{
   await frame.locator('.panelRail summary').click()
   await frame.getByRole('button',{name:'双栏归位'}).click()
  }
  await pc.waitForFunction(()=>+document.querySelector('#action').width===360&&+document.querySelector('#dock')?.width===360)
  await pair(480,480)
  await right.locator('.wj-clash-entry').first().waitFor()
  const table=await gm.evaluate(()=>snapshot())
  const rows=left.locator('.gmActions button')
  assert.equal(await rows.evaluateAll(nodes=>new Set(nodes.map(n=>n.offsetTop)).size),2)
  assert.equal(await left.locator('.camp').first().evaluate(el=>getComputedStyle(el).maxHeight),'none')
  // The real action may be shorter than the requested height.
  await gm.locator('#action').evaluate(el=>el.style.maxHeight='1082px')
  await gm.waitForFunction(()=>document.querySelector('#dock').height==='1082')
  await shot('action','调度台');await shot('dock','演出席')
  await gm.locator('#action').evaluate(el=>el.style.removeProperty('max-height'))
  await equalHeight()
  const start=await gm.locator('#dock').boundingBox()
  assert.equal(start.y,(await gm.locator('#action').boundingBox()).y)
  const a=left.locator('.roomGutter'),b=right.locator('.roomGutter')
  await a.press('Shift+ArrowRight');await b.press('Shift+ArrowRight')
  await pair(520,440)
  await gm.setViewportSize({width:1920,height:1024})
  await pair(450,381);await equalHeight()
  await gm.setViewportSize({width:2560,height:1282})
  await pair(520,440)
  await left.locator('.railHome').click()
  await pair(480,440)
  await a.press('Shift+ArrowRight')
  await right.getByRole('button',{name:'放大面板'}).click()
  await pair(520,462)
  await balance(right);await pair(480,480)
  await right.locator('.wj-clash-entry').first().waitFor()
  await equalHeight()
  for(const frame of [left,right]){
   assert.equal(await frame.locator('.railZoom button').nth(1).textContent(),'100%')
   assert(await frame.locator('body').evaluate(el=>el.scrollHeight<=innerHeight+1))
  }
  await b.press('Shift+ArrowRight');await pair(480,440)
  await balance(left);await pair(480,480)
  await left.getByRole('button',{name:'合并',exact:true}).click()
  await gm.locator('#dock').waitFor({state:'detached'})
  await left.locator('.inspector').waitFor()
  await gm.setViewportSize({width:1280,height:800})
  await gm.waitForFunction(()=>document.querySelector('#action').width==='352'&&!document.querySelector('#dock'))
  await gm.setViewportSize({width:2560,height:1282})
  await balance(left);await pair(480,480)
  await left.locator('#squad.split').waitFor()
  await left.locator('.panelRail strong').evaluate(el=>{
   for(const [name,x] of [['pointerdown',30],['pointerup',230]])
    el.dispatchEvent(new PointerEvent(name,{bubbles:true,button:0,pointerId:1,screenX:x,screenY:60}))
  })
  await gm.frameLocator('#floatLeft').locator('#squad .unit').first().waitFor()
  await left.locator('.returnPin').click()
  await gm.locator('#floatLeft').waitFor({state:'detached'})
  await pair(480,480)
  await gm.setViewportSize({width:1280,height:760})
  await pair(352,352);await equalHeight()
  await gm.waitForFunction(()=>document.querySelector('#dock').getBoundingClientRect().right===innerWidth-70)
  const last=right.locator('.reports .wj-clash-entry').last()
  await last.evaluate(el=>el.scrollIntoView({block:'end'}))
  assert(await last.evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight-10))
  await shot('dock','末条战报')
  await gm.setViewportSize({width:900,height:750})
  await gm.locator('#dock').waitFor({state:'detached'})
  await left.locator('.inspector').waitFor()
  await gm.setViewportSize({width:1600,height:1028})
  await pair(392,392);await right.locator('.wj-clash-entry').first().waitFor()
  assert.deepEqual(await gm.evaluate(()=>snapshot()),table)
  assert.deepEqual(errors,[])
  console.log('PASS legacy sizing, height clamp, independent zoom and resize, both resets, window adaptation and final report')
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
