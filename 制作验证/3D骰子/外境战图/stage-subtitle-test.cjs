const assert=require('node:assert/strict')
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path')
const reduced={matches:false}
const {sub,bus}=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'stage-subtitle.js'),'utf8')+
 '\n;({sub:wjSubtitle,bus:wjSubtitleBus})',{matchMedia:()=>reduced,setTimeout,clearTimeout})
const cue=sub.preset('shock','钟声……还没停？')
function drawing(){
 assert.deepEqual({...sub.clean({...cue,text:' 钟声\n 未停 ',secret:'discard'})},{...cue,text:'钟声 未停'})
 for(const item of [{text:' '},{text:'一'.repeat(81)},{ms:0},{ms:9001},{shake:101},{place:'sidebar'},
  {angle:-13},{angle:1.2},{style:'__proto__'},{style:['shock']},{text:42}])assert.equal(sub.clean({...cue,...item}),null)
 function frame(ms,c=cue){
  const strokes=[]
  const noop=()=>{}
  const ctx={save:noop,restore:noop,rotate:noop,translate:noop,scale:noop,beginPath:noop,rect:noop,
   clip:noop,fillRect:noop,measureText:()=>({width:64}),createLinearGradient:()=>({addColorStop:noop}),
   strokeText:(...a)=>strokes.push(a),fillText:noop}
  const active=sub.paint(ctx,900,460,c,ms,[{x:104,y:230,rx:32,ry:32}],{left:30,width:810})
  assert.equal(active,ms>=0&&ms<c.ms)
  return strokes
 }
 assert.deepEqual(frame(580),frame(580))
 assert.notDeepEqual(frame(580),frame(736))
 assert.deepEqual(frame(580,{...cue,shake:0}),frame(736,{...cue,shake:0}))
 assert.equal(frame(4200).length,0)
 assert.equal(frame(600,{...cue,text:'👁️'.repeat(12)}).length,12)
 assert.equal(frame(600,{...cue,text:'山'.repeat(80),angle:12}).length,80)
 reduced.matches=true
 assert.deepEqual(frame(0),frame(4100))
}
async function events(){
 let receive,current,packet,role='GM',now={host:true,show:null,allowed:true}
 const transport={broadcast:{onMessage:(key,f)=>receive=f,sendMessage:async(k,data)=>packet=data},
  player:{getRole:async()=>role},party:{getPlayers:async()=>[{connectionId:'a',role:'GM'},{connectionId:'b',role:'PLAYER'}]}}
 const control=bus(transport,{subtitle:s=>current=s},()=>now,()=>{})
 try{
  await assert.rejects(control.command('subtitlePlay',cue))
  await control.command('subtitlePreview',cue);assert.equal(packet,undefined)
  await control.command('subtitleStopPreview');assert.equal(current,null)
  now.show={id:'show',story:true};await assert.rejects(control.command('subtitlePlay',cue))
  now.show.story=false;role='PLAYER';await assert.rejects(control.command('subtitlePlay',cue))
  role='GM';await control.command('subtitlePlay',{...cue,draft:1})
  const first=packet
  assert(!('draft' in first.cue))
  await control.command('subtitlePreview',{...cue,text:'自用'});assert.equal(current.text,'自用')
  await control.command('subtitleStopPreview');assert.equal(current.text,cue.text)
  await control.command('subtitleStop');assert.equal(current,null)
  await receive({connectionId:'a',data:first});assert.equal(current,null)
  const sent={...first,start:packet.start+1}
  await receive({connectionId:'b',data:sent});assert.equal(current,null)
  await receive({connectionId:'a',data:{...sent,show:'old'}});assert.equal(current,null)
  await receive({connectionId:'a',data:{...sent,cue:{...cue,angle:35}}});assert.equal(current,null)
  await receive({connectionId:'a',data:sent});assert.equal(current.text,cue.text)
  const late=receive({connectionId:'a',data:{...sent,start:sent.start+1}})
  control.clear();await late;assert.equal(current,null)
 }finally{control.clear()}
}
async function ui(){
 const {client}=require('./map-sync-test.cjs')
 const browser=await require('playwright').chromium.launch({channel:'msedge',headless:true})
 const errors=[],opts={viewport:{width:1860,height:1030}}
 const gm=await browser.newPage(opts),player=await browser.newPage({...opts,reducedMotion:'reduce'})
 const capture=async(page,id)=>{if(process.env.SUBTITLE_CAPTURE)await page.screenshot({path:path.join(process.env.SUBTITLE_CAPTURE,'letter-'+id+'.png')})}
 try{
  for(const p of [gm,player])await p.addInitScript(()=>{
   window.letters={}
   if(!location.search.includes('wmStage'))return
   const draw=CanvasRenderingContext2D.prototype.strokeText
   CanvasRenderingContext2D.prototype.strokeText=function(text,x,y,...rest){
    if(text.length===1)(window.top.letters[text]??=[]).push([x,y])
    return draw.call(this,text,x,y,...rest)
   }
  })
  const g=await client(gm,'GM',player,errors),p=await client(player,'PLAYER',gm,errors)
  const q=s=>g.right.locator(s),item=id=>q('[data-subtitle="'+id+'"]'),cmd=id=>q('[data-op="'+id+'"]')
  const seen=(page,c)=>page.waitForFunction(k=>letters[k]?.length>3,c)
  const reset=page=>page.evaluate(()=>window.letters={})
  const absent=async(page,c)=>{await reset(page);await page.waitForTimeout(215);assert.equal(await page.evaluate(k=>!!letters[k],c),false)}
  const ready=()=>item('status').filter({hasNotText:'等待演出席'}).waitFor()
  const sent=()=>gm.evaluate(()=>logs.messages.filter(m=>m.channel==='cn.westmarch/stage-subtitle1'))
  await q('button[data-index="0"]').click()
  await q('.subtitleTab').click()
  assert.equal(await p.right.locator('[data-subtitle="text"]').count(),0)
  const dock=gm.locator('#dock'),original=await dock.evaluate(el=>el.width)
  for(const width of [260,320,420]){
   await dock.evaluate((el,w)=>el.width=w,width)
   await q('.subtitlePage').evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
   assert.deepEqual(await q('.subtitlePage').evaluate(panel=>[panel,...panel.querySelectorAll('button,output,small')].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+1).map(el=>el.className||el.textContent)),[],'字幕面板宽度 '+width)
  }
  await dock.evaluate((el,w)=>el.width=w,original)
  assert(await item('play').isDisabled());assert(await item('preview').isDisabled())
  const secret='鹤鸣于幽谷',line='雾散了……怎么还是看不见？'
  await item('text').fill(secret);await item('save').click()
  await q('.skyTab').click();await q('.subtitleTab').click()
  assert.equal(await item('text').inputValue(),secret)
  await item('preview').click();await seen(gm,'鹤');await absent(player,'鹤')
  assert.equal((await sent()).length,0)
  await item('stopPreview').click();await ready()
  await item('text').fill(line);await item('save').click()
  assert.equal(await item('clips').locator('option').count(),2)
  await q('[data-style="decree"]').click();await item('place').selectOption('upper')
  await item('replace').click();await item('yes').click()
  await item('example').click();assert.equal(await item('place').inputValue(),'wide')
  await item('load').click()
  assert.equal(await item('angle').inputValue(),'0');assert.equal(await item('place').inputValue(),'upper')
  await item('delete').click();await item('no').click();assert.equal(await item('clips').locator('option').count(),2)
  await item('delete').click();await item('yes').click();assert.equal(await item('clips').locator('option').count(),1)
  await item('example').click()
  await cmd('beginBattle').click()
  await player.waitForFunction(()=>!!sceneData()['cn.westmarch/show1'])
  await q('.skyTab').click();await q('.skyKinds button').first().click()
  await q('.frontMap').selectOption('@screen')
  await cmd('scene').click()
  await player.waitForFunction(()=>sceneData()['cn.westmarch/show1']?.front?.kind==='雨幕')
  await q('.subtitleTab').click()
  const stage=()=>player.evaluate(()=>JSON.stringify(sceneData()))
  const before=await stage()
  await item('play').click();await seen(player,'雾');await seen(gm,'雾')
  await gm.waitForTimeout(420);await capture(gm,'gm');await capture(player,'player')
  assert.equal(await stage(),before)
  const messages=await sent()
  assert.equal(messages.length,1);assert.equal(messages[0].data.cue.text,line)
  assert(!JSON.stringify(messages).includes(secret))
  assert.equal(await player.evaluate(()=>new Set(letters['雾'].map(x=>x.join())).size),1)
  assert(await gm.evaluate(()=>new Set(letters['雾'].map(x=>x.join())).size)>1)
  await item('load').click();await item('preview').click();await seen(gm,'鹤');await absent(player,'鹤')
  await item('stopPreview').click();await ready()
  await reset(gm);await seen(gm,'雾')
  await item('stop').click();await ready();await absent(player,'雾')
  assert.equal((await sent())[1].data.cue,null)
  await player.evaluate(data=>deliver({id:'OBR_BROADCAST_SEND_MESSAGE',data}),messages[0])
  await absent(player,'雾')
  await item('example').click()
  await item('ms').evaluate(e=>{e.value=1800;e.dispatchEvent(new Event('input'))})
  await item('play').click();await seen(player,'雾')
  await p.left.locator('#localWeather').click();await absent(player,'雾')
  await p.left.locator('#localWeather').click();await absent(player,'雾')
  await item('state').filter({hasText:'就绪'}).waitFor()
  await item('play').click();await seen(player,'雾')
  await cmd('end').click()
  await player.waitForFunction(()=>!sceneData()['cn.westmarch/show1'])
  await absent(player,'雾');assert(await item('play').isDisabled())
  assert.equal(await player.evaluate(()=>logs.writes.length),0)
  assert.deepEqual(errors,[])
  console.log('PASS dual stage, local archive CRUD, privacy, rain overlay, host preview, reduced motion, stop, late event, local hide, expiry, battle end')
 }catch(e){await capture(gm,'failure');console.log(errors.slice(0,2));throw e}
 finally{await browser.close()}
}
;(async()=>{
 drawing();await events()
 console.log('PASS subtitle validation, deterministic strokes, quiet mode, authorization, out-of-order delivery, preview restoration')
 if(process.argv.includes('--ui'))await ui()
})().catch(e=>{console.error(e);process.exitCode=1})
