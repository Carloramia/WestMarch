// Two separate browser contexts exercise the released action, inspector and stage.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {client}=require('./map-sync-test.cjs')
async function test(){
 const browser=await chromium.launch({channel:'msedge',headless:true}),errors=[]
 try{
  const opts={viewport:{width:1900,height:985}}
  const gm=await browser.newPage(opts),player=await browser.newPage(opts)
  const g=await client(gm,'GM',player,errors),p=await client(player,'PLAYER',gm,errors)
  const stat=s=>g.right.locator('.ruling '+s)
  const shot=async(page,name)=>{if(process.env.HUD_SCREEN)await page.screenshot({path:process.env.HUD_SCREEN+'-'+name+'.png'})}
  const expect=async(id,n)=>Promise.all([gm,player].map(page=>page.waitForFunction(([id,n])=>logs.vitals.find(b=>b.id===id)?.hp?.value===n,[id,n])))
  await player.waitForFunction(()=>logs.vitals.length===4)
  assert((await player.evaluate(()=>logs.vitals.every(v=>v.hp===null))))
  for(const page of [gm,player]){
   await page.evaluate(()=>move('C',652))
   await page.waitForFunction(()=>logs.vitals.some(v=>v.id==='C'&&v.x===652))
  }
  assert(await p.right.locator('.ruling').isHidden())
  if(!await stat('.subject').isVisible())await g.right.locator('button[data-index="4"]').click()
  await stat('.subject').selectOption('A')
  await stat('.barPresets').selectOption('24/24')
  await stat('.hpMinus').click()
  await stat('.hpMinus').click()
  await stat('.hpPlus').click()
  assert.equal(await stat('.durability').inputValue(),'23/24')
  await stat('.toggleMarks').click()
  await stat('.markChoices button').filter({hasText:'护盾'}).click()
  await stat('.markChoices button').filter({hasText:'隐秘'}).click()
  await stat('.markChoices button').filter({hasText:'隐秘'}).click()
  assert.equal(await stat('.condition').inputValue(),'护盾')
  assert.equal(await gm.evaluate(()=>logs.writes.length),0)
  await stat('[data-op=status]').click()
  await expect('A',23)
  await player.waitForFunction(()=>logs.vitals.find(v=>v.id==='A')?.marks[0]?.key==='护盾')
  for(const [id,raw,condition,total] of [['C','3｜1｜0','隐秘、潮湿',4],['B','3 / 6','受限',3],['D','3/4｜2/4','燃烧×2、流血',5]]){
   await stat('.subject').selectOption(id)
   await stat('.durability').fill(raw)
   await stat('.condition').fill(condition)
   await stat('[data-op=status]').click()
   await expect(id,total)
  }
  await stat('.toggleMarks').click()
  await gm.waitForTimeout(180)
  await shot(gm,'gm')
  await player.locator('#D').click()
  await p.right.locator('.inspect').filter({hasText:'燃烧×2'}).waitFor()
  await player.waitForFunction(()=>logs.badges.length===4&&logs.vitals.some(v=>v.selected&&v.id==='D'))
  const d=await player.evaluate(()=>logs.vitals.find(v=>v.id==='D'))
  assert.equal(d.marks[0].stack,'2')
  assert.equal(d.hp.total,8)
  await shot(player,'inspect')
  await player.evaluate(()=>select([]))
  await player.waitForFunction(()=>!logs.badges.length&&!logs.vitals.some(v=>v.selected))
  // Check the rendered pixels below the name, including both red HP and blue shield.
  await player.waitForFunction(()=>{
   const c=document.querySelector('#stage').contentDocument.querySelector('body>canvas').getContext('2d')
   const pixels=c.getImageData(671,423,106,50).data
   let blood=0,shield=0
   for(let i=0;i<pixels.length;i+=4){
    if(pixels[i]>170&&pixels[i+1]<120)blood++
    if(pixels[i]<145&&pixels[i+1]>180&&pixels[i+2]>160)shield++
   }
   return blood>80&&shield>10
  })
  await player.evaluate(()=>{move('A',852);window.camera={k:1.25,x:-70,y:30}})
  await player.waitForFunction(()=>logs.vitals.some(v=>v.id==='A'&&v.x===995&&v.y===480&&v.rx===40))
  assert.equal(await gm.evaluate(()=>logs.vitals.find(b=>b.id==='A').x),724)
  await player.evaluate(()=>deliver({id:'OBR_SCENE_ITEMS_UPDATE_ITEMS',data:{updates:[{id:'A',scale:{x:1.5,y:1.5}}]}}))
  await player.waitForFunction(()=>logs.vitals.some(v=>v.id==='A'&&v.ry===60))
  await player.evaluate(()=>deliver({id:'OBR_SCENE_ITEMS_UPDATE_ITEMS',data:{updates:[{id:'A',visible:false}]}}))
  await player.waitForFunction(()=>logs.vitals.length===3&&!logs.vitals.some(v=>v.id==='A'))
  assert.equal(await player.evaluate(()=>logs.writes.length),0)
  assert.equal(await gm.evaluate(()=>logs.writes.length),4)
  assert.deepEqual(errors,[])
  console.log('PASS HP + icons, draft before publish, two clients, visible pixels, selection, pan/zoom, resize, hidden pawn, no player writes')
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
