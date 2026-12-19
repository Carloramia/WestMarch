// Real extension + Web Crypto in two isolated browser contexts. The OBR bridge
// stays in-process and map-sync-test intercepts every request.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {client}=require('./map-sync-test.cjs')
const {compile}=require('./skills/waijing-script/scripts/compile.cjs')
const channel='cn.westmarch/clue-v1'
const click=(f,name)=>f.getByRole('button',{name,exact:true}).first().click()
const packets=page=>page.evaluate(ch=>logs.messages.filter(m=>m.channel===ch).map(m=>m.data),channel)
const entries=page=>page.evaluate(()=>{
 const key=Object.keys(localStorage).find(k=>k.includes('/clue-book/'))
 return key?JSON.parse(localStorage.getItem(key)):[]
})

async function inspect(page,secrets){
 const leaked=await page.evaluate(terms=>{
  const publicData=JSON.stringify([window.shared,sceneData(),snapshot().items,logs.messages,logs.writes])
  return terms.some(term=>publicData.includes(term))
 },secrets.filter(Boolean))
 assert(!leaked,'Private content found in shared SDK traffic or scene state')
}

async function fit(page,dialog){
 const panel=page.locator('#action')
 for(const width of [260,280,320]){
  await panel.evaluate((node,n)=>node.style.width=n+'px',width)
  const clipped=await dialog.evaluate(d=>[...d.querySelectorAll('.clueDesk,.clueCheck,.clueActions,.clueBook,button,summary,p')]
   .filter(node=>node.clientWidth&&node.scrollWidth>node.clientWidth+2).map(node=>node.tagName))
  assert.deepEqual(clipped,[],width+'px')
 }
 await panel.evaluate(node=>node.style.removeProperty('width'))
}

async function run(script,scene=1,step=2,capture){
 const cue=script.scenes[scene-1].plan.steps[step-1],{clue}=cue
 assert(cue.hold&&clue?.text&&clue.title)
 const browser=await chromium.launch({channel:'msedge'}),errors=[]
 try{
  const opts={viewport:{width:1890,height:1140}}
  const gm=await browser.newPage(opts),player=await browser.newPage(opts)
  for(const page of [gm,player])await page.addInitScript(()=>{
   if(window.top!==window)return
   window.shared=[]
   window.addEventListener('message',({data:m})=>{
    if(/^OBR_(SCENE_SET_METADATA|SCENE_ITEMS_(ADD|UPDATE)_ITEMS|BROADCAST_SEND_MESSAGE)$/.test(m?.id))window.shared.push(m.data)
   })
  })
  const {left:l,right:r}=await client(gm,'GM',player,errors)
  const {left:p}=await client(player,'PLAYER',gm,errors)
  const d=l.locator('#sheet'),book=p.locator('#sheet')
  await click(l,'配置')
  await click(l,'导入剧本')
  await d.locator('input[type=file]').setInputFiles({
   name:'private.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(script))
  })
  await click(d,'确认导入全剧')
  await d.locator('.boothNotice').filter({hasText:'已新增'}).waitFor()
  await click(d,'关闭')
  await click(l,'表现')
  await click(l,'场次目录')
  await d.locator('.scriptList button').nth(scene-1).click()
  await click(d,'选定此场')
  await click(r,'开始演出')
  await r.locator('.cueBrowse').click()
  await r.locator('.cueSearch').fill(String(step))
  await r.locator('.cueSearch').press('Enter')
  await r.locator('[data-op=sendClue]').waitFor()
  await click(r,cue.flagged?'复核后播出':'执行')
  if(cue.flagged)await click(r,'确认播出')
  const waiting=r.locator('.cueMode').filter({hasText:'等待回应'})
  await waiting.waitFor()
  await click(r,'定向投递')
  assert(await d.locator('.clueTitle').inputValue()===clue.title)
  assert(await d.locator('.clueText').inputValue()===clue.text)
  assert.equal(await d.locator('.clueRecipient').inputValue(),'')
  await click(d,'核对收件人')
  await d.locator('.boothNotice').filter({hasText:'请先选择'}).waitFor()
  await d.locator('.clueRecipient').selectOption('player-1')
  await click(d,'核对收件人')
  await fit(gm,d)
  assert.deepEqual(await packets(gm),[])
  assert.deepEqual(await entries(player),[])
  await click(d,'确认私发')
  await d.locator('.boothNotice').filter({hasText:'已送达'}).waitFor({timeout:17000})
  assert(await waiting.isVisible(),'Delivery advanced the waiting step')
  const sent=await packets(gm),received=await packets(player)
  assert.deepEqual(sent.map(m=>m.type),['request','mail'])
  assert.deepEqual(received.map(m=>m.type),['key','ack'])
  const mail=sent[1]
  assert(mail.target==='player-1'&&mail.to==='PLAYER'&&mail.source==='gm-1')
  assert(mail.wrapped&&mail.body&&mail.iv&&received[1].proof)
  assert([...sent,...received].every(m=>m.id===mail.id))
  for(const page of [gm,player]){
   await inspect(page,[clue.title,clue.text,cue.memo])
   const history=await entries(page)
   assert.equal(history.length,1)
   assert(history[0].id===mail.id&&history[0].title===clue.title&&history[0].text===clue.text)
  }
  assert.equal((await entries(gm))[0].status,'已送达')
  assert(!(await p.locator('body').innerText()).includes(clue.text))
  await d.locator('.clueBook summary').click()
  if(capture)await capture('gm',gm.locator('#action'))
  // A fresh panel has no access to the previous session key or in-memory state.
  await player.evaluate(()=>{
   for(const frame of document.querySelectorAll('iframe:not(#action)'))frame.remove()
   document.getElementById('action').contentWindow.location.reload()
  })
  await click(p,'个人线索册')
  assert.equal(await book.locator('.clueRecipient').count(),0)
  assert.equal(await book.locator('.clueBook summary').count(),1)
  assert(!(await book.locator('.clueBook p').isVisible()))
  await book.locator('.clueBook summary').click()
  assert(await book.locator('.clueBook p').textContent()===clue.text)
  await fit(player,book)
  if(capture)await capture('player',player.locator('#action'))
  await click(book,'删除本机记录')
  await click(book,'确认删除')
  assert.deepEqual(await entries(player),[])
  assert.equal((await entries(gm)).length,1)
  for(const page of [gm,player])await inspect(page,[clue.title,clue.text,cue.memo])
  assert.deepEqual(errors,[])
  console.log('PASS encrypted cue delivery, privacy, waiting, reload, local deletion and narrow panels')
 }finally{await browser.close()}
}

module.exports={run}
if(require.main===module){
 const {script}=compile(require('./skills/waijing-script/assets/branching.json'))
 run(script).catch(e=>{console.error(e);process.exitCode=1})
}
