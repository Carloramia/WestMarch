// Run from any directory. Browser fixtures never connect to a live OBR room.
const {fork,execFileSync}=require('node:child_process')
const {once}=require('node:events')
const assert=require('node:assert/strict')
const cwd=__dirname
const logic=['six-cards','timing','stage-subtitle','round-summary','cinematic-title','cinematic-clash','cinematic-vitals','clash-art-v1','weather-art-v1','action-points','server','round','field','vitals','arbitration','physics','drill','monsters','prepare','captions','script-archive','boss','settlement','reaction','party-reaction','skills/waijing-script/scripts/compile','skills/waijing-script/scripts/unpack']
const ui=['deck-rail','timing-ui','immediate','cinematic-room','cinematic-prep','art-v1','point-room','boss-ui','settlement-ui','reaction-ui','party-reaction-ui','mixed-reaction','party-transfer','cloud-trial','story-tree','handoff','cloud','story','clue-ui','clues','cast-batches','script','workspace','monster-import','village-run','stage-board','encounter','narrow','panel-layout','flow','session','sequence','map-sync','round-ui','field-ui','atmosphere','vitals-ui','arena']
const fixtures={booth:['','SQUAD PASS'],multi:['multi','MULTI PASS'],learn:['team&learn','LESSON PASS']}
async function fixture(name){
 const [query,expected]=fixtures[name],learn=name==='learn'
 const {chromium}=require('playwright')
 const child=fork(learn?'learn-test.cjs':'booth-test.cjs',[],{cwd})
 let browser
 try{
  const [port]=await once(child,'message',{signal:AbortSignal.timeout(5000)})
  browser=await chromium.launch({channel:'msedge',args:['--autoplay-policy=no-user-gesture-required']})
  const p=await browser.newPage(),errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto('http://127.0.0.1:'+port+'/?'+query,{waitUntil:'domcontentloaded'})
  const result=p.locator(learn?'body>output':'#res')
  await result.filter({hasText:/PASS|FAIL|ERROR|^JS /}).waitFor({state:'attached',timeout:17000})
  assert.equal(await result.innerText(),expected)
  assert.deepEqual(errors,[])
  console.log(expected)
 }finally{child.kill();await browser?.close()}
}
async function verify(){
 const args=process.argv.slice(2)
 const all=[...logic,...ui,...Object.keys(fixtures)]
 const tests=!args.length?all:args[0]==='--logic'?logic:args
 for(const name of tests)assert(all.includes(name),'未知测试 '+name)
 const run=(...args)=>execFileSync(process.execPath,args,{cwd,stdio:'inherit',timeout:120000})
 run('build-room.cjs')
 run('--check','room.js')
 const failed=[]
 for(const name of tests){
  console.log('→ '+name)
  try{
   if(Object.hasOwn(fixtures,name))await fixture(name)
   else if(name==='cinematic-clash'||name==='round-summary'||name==='stage-subtitle')run(name+'-test.cjs',...(args[0]==='--logic'?[]:['--ui']))
   else if(name==='point-room'){run('action-points-test.cjs','--ui');run('point-room-test.cjs')}
   else run(name+'-test.cjs')
  }catch(e){failed.push(name);console.error(e.message)}
 }
 if(failed.length)throw Error('失败项目 '+failed.join(', '))
 console.log('PASS '+tests.length+' suites')
}
verify().catch(e=>{console.error(e.message);process.exitCode=1})
