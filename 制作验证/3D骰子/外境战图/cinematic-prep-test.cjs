// Exercise a GM's private draft independently from the room transport.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {chromium}=require('playwright')
async function test(){
 const browser=await chromium.launch({channel:'msedge'})
 try{
  const p=await browser.newPage({acceptDownloads:true,viewport:{width:300,height:720}}),errors=[]
  p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(4000)
  await p.route('http://127.0.0.1/**',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><meta charset="UTF-8"><main></main>'}))
  await p.goto('http://127.0.0.1/')
  await p.addScriptTag({path:path.join(__dirname,'cinematic-prep.js')})
  await p.evaluate(()=>{
   window.mock={owner:'a',published:false,log:[],actors:[{id:'b',name:'执旗者'}]}
   window.prep=wjCinemaPrep(document.querySelector('main'),{
    storageKey:()=>mock.owner,
    presets:[{id:'v4',name:'血盲'}],tracks:[{id:0,name:'暮钟'}],actors:()=>mock.actors,
    canPublish:()=>mock.published,
    play:async(payload,preview)=>{mock.log.push({payload,preview});if(mock.error)throw Error('播放失败')},
    stop:()=>mock.log.push('stop')
   })
  })
  const q=name=>p.locator('[data-cine="'+name+'"]'),click=n=>q(n).click(),select=(k,v)=>q(k).selectOption(v)
  const log=()=>p.evaluate(()=>mock.log),status=()=>p.locator('.cinemaPrepStatus').textContent()
  const upload=async data=>q('file').setInputFiles({name:'show.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
  await p.locator('.cinemaPrep>summary').click()
  assert(await q('preview').isDisabled())
  await q('phaseTag').fill('第一幕')
  await select('tier','2');await select('stagePreset','v4');await select('bgmTrack','0')
  assert(await q('live').isDisabled())
  await click('preview')
  assert.deepEqual((await log())[0],{payload:{kind:'phase',phaseTag:'第一幕',quote:'',stagePreset:'v4',bgmTrack:'0',tension:2},preview:true})
  await click('stop');assert.equal((await log())[1],'stop')
  await click('add');await q('phaseTag').fill('第二幕')
  await click('remove');await click('no');assert.equal(await q('index').inputValue(),'1')
  await click('remove');await click('yes');assert.equal(await q('phaseTag').inputValue(),'第一幕')
  await p.locator('.cinemaPrepFile summary').click()
  await upload({encounter:'无效',phaseShifts:[false],bossThreeLines:{}})
  await p.waitForFunction(()=>document.querySelector('.cinemaPrepStatus').textContent.includes('格式'))
  assert.equal(await q('phaseTag').inputValue(),'第一幕')
  const raw={encounter:'<img onerror="bad">',memo:'private',tensionDefault:3,
   bossThreeLines:{unitName:'',onEnter:'封站',onHighDangerOrDefeat:'第二句',onLowHpOrExit:'第三句',memo:'private'},
   phaseShifts:[{phaseTag:'Ⅱ',quote:'公开短句',stagePreset:'blood-blind',bgmTrack:'缺失曲目',memo:'private'}]}
  await upload(raw);await click('no');assert.equal(await q('phaseTag').inputValue(),'第一幕')
  await upload(raw);await click('yes');assert.equal(await p.locator('img').count(),0)
  assert.equal(await q('stagePreset').inputValue(),'v4')
  assert(await q('preview').isDisabled())
  await select('bgmTrack','0')
  assert.equal((await log()).length,2)
  await p.evaluate(()=>{mock.published=true;prep.refresh()})
  await click('live')
  assert.deepEqual((await log())[2],{payload:{kind:'phase',phaseTag:'Ⅱ',quote:'公开短句',stagePreset:'v4',bgmTrack:'0',tension:3},preview:false})
  await select('mode','onEnter');await select('actor','b');await click('live')
  assert.deepEqual((await log())[3],{payload:{kind:'line',speaker:'执旗者',quote:'封站',actor:'b',tension:3},preview:false})
  await p.evaluate(()=>{mock.actors=[];prep.refresh()})
  assert(await q('live').isDisabled())
  await select('actor','');await select('mode','onLowHpOrExit')
  await q('line').fill('尾句');await q('unitName').fill('甲');await click('preview')
  assert.deepEqual((await log())[4],{payload:{kind:'line',speaker:'甲',quote:'尾句',actor:'',tension:3},preview:true})
  await select('mode','tension');await click('live')
  assert.deepEqual((await log())[5],{payload:{kind:'tension',tension:3},preview:false})
  const dl=p.waitForEvent('download');await click('export')
  const blob=JSON.parse(fs.readFileSync(await (await dl).path(),'utf8'))
  assert(!JSON.stringify(blob).includes('private'))
  assert.equal(blob.bossThreeLines.onLowHpOrExit,'尾句')
  assert.equal(blob.phaseShifts[0].bgmTrack,'0')
  await p.evaluate(()=>prep.clear())
  assert(await p.locator('.cinemaPrep').evaluate(e=>e.inert&&![...e.querySelectorAll('input')].some(i=>i.value)))
  for(const key of ['index','actor','stagePreset','bgmTrack'])assert.equal(await q(key).locator('option').count(),0)
  await p.evaluate(()=>{mock.owner='b';prep.refresh()})
  await p.locator('.cinemaPrep>summary').click()
  await p.locator('.cinemaPrepFile summary').click()
  assert.equal(await q('phaseTag').inputValue(),'')
  await p.evaluate(()=>{mock.owner='a';prep.refresh();mock.error=true})
  assert.equal(await q('phaseTag').inputValue(),'Ⅱ')
  await click('preview');assert.match(await status(),/播放失败/);assert(await q('preview').isEnabled())
  await click('blank');await click('yes')
  assert.equal(await q('phaseTag').inputValue(),'')
  assert.deepEqual(errors,[])
  console.log('PASS cinematic GM editor, owner isolation, local save, import/export, missing references, cancel, private field omission, error recovery')
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
