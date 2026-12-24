// GM + player, with the normal dock and scene transport on a simulated Owlbear host.
const {client}=require('./map-sync-test.cjs')
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
async function test(){
 const browser=await chromium.launch({channel:'msedge',headless:true})
 const errors=[],opts={viewport:{width:1860,height:1030}}
 const gm=await browser.newPage(opts),player=await browser.newPage({...opts,reducedMotion:'reduce'})
 const shot=async name=>{if(process.env.CINEMA_CAPTURE)await gm.screenshot({path:path.join(process.env.CINEMA_CAPTURE,'gm-'+name+'.png')})}
 try{
  for(const page of [gm,player]){
   await page.addInitScript(()=>{
    localStorage.setItem('wm/art/cinema','true')
    window.cinematicLabels=new Set()
    const draw=CanvasRenderingContext2D.prototype.fillText
    CanvasRenderingContext2D.prototype.fillText=function(text,...rest){
     window.top.cinematicLabels?.add(String(text))
     return draw.call(this,text,...rest)
    }
   })
  }
  const g=await client(gm,'GM',player,errors),p=await client(player,'PLAYER',gm,errors)
  gm.setDefaultTimeout(5200);player.setDefaultTimeout(5200)
  const q=s=>g.right.locator(s),item=s=>q('[data-cine="'+s+'"]'),cmd=s=>q('[data-op="'+s+'"]')
  const has=async(page,text)=>page.waitForFunction(t=>cinematicLabels.has(t),text,{timeout:5000})
  const show=()=>player.evaluate(()=>sceneData()['cn.westmarch/show1'])
  await q('button[data-index="0"]').click()
  await q('.cineTab').click()
  assert.equal(await p.right.locator('details.cinemaPrep').count(),0)
  await item('phaseTag').fill('Ⅱ · 雾落井底')
  await item('quote').fill('听，钟响了。')
  await item('stagePreset').selectOption('血盲')
  await item('bgmTrack').selectOption('cue-2')
  await item('tier').selectOption('3')
  await item('mode').selectOption('onLowHpOrExit')
  await item('line').fill('未选择的退场词')
  await item('mode').selectOption('phase')
  assert(await item('live').isDisabled())
  const before=await gm.evaluate(()=>logs.writes.length)
  await item('preview').click()
  await has(gm,'Ⅱ · 雾落井底')
  await gm.waitForTimeout(510);await shot('phase')
  assert.equal(await gm.evaluate(()=>logs.writes.length),before)
  assert.equal(await player.evaluate(()=>cinematicLabels.has('Ⅱ · 雾落井底')),false)
  await item('stop').click()
  await cmd('beginBattle').click()
  await item('live').click()
  await has(player,'Ⅱ · 雾落井底')
  const phase=await show()
  assert.equal(phase.preset,'血盲')
  assert.equal(phase.slot,2)
  assert.deepEqual(phase.cinema,{kind:'phase',phaseTag:'Ⅱ · 雾落井底',quote:'听，钟响了。',tension:3})
  assert.equal(JSON.stringify(phase).includes('未选择的退场词'),false)
  await item('mode').selectOption('onEnter')
  await item('actor').selectOption('D')
  await item('line').fill('请出示车票。')
  await item('live').click()
  await has(player,'请出示车票。')
  await gm.waitForTimeout(550);await shot('bark')
  const line=await show()
  assert.equal(line.actor,'D')
  assert.equal(line.cinema.speaker,'执旗者')
  assert.equal(line.cinema.kind,'line')
  assert.equal(line.preset,'血盲')
  assert.equal(JSON.stringify(line).includes('未选择的退场词'),false)
  await item('mode').selectOption('tension')
  await item('tier').selectOption('2');await item('live').click()
  await player.waitForFunction(()=>sceneData()['cn.westmarch/show1']?.cinema?.kind==='tension')
  assert.deepEqual((await show()).cinema,{kind:'tension',tension:2})
  await cmd('end').click()
  await player.waitForFunction(()=>!sceneData()['cn.westmarch/show1'])
  assert.equal(await item('live').isEnabled(),false)
  assert.equal(await player.evaluate(()=>logs.writes.length),0)
  assert.deepEqual(errors,[])
  console.log('PASS private preview, battle gating, phase + score, selective actor line, public tension, low motion, clean shutdown')
 }catch(e){
  await shot('failure')
  console.log(await gMessage())
  throw e
 }finally{await browser.close()}
 async function gMessage(){return Promise.all(gm.frames().map(f=>f.evaluate(()=>[document.querySelector('.onAir')?.textContent,document.querySelector('.cinemaPrepStatus')?.textContent]).catch(()=>[])))}
}
test().catch(e=>{console.error(e.stack.slice(0,1200));process.exitCode=1})
