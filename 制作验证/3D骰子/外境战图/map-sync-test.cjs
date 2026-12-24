// Two isolated clients. Only the Owlbear host is simulated, including the room
// transport. Use the built action, dock, order popover and transparent stage.
const assert = require('node:assert/strict')
const path = require('node:path')
const { chromium } = require('playwright')

function host(role,crowded,partyOnly) {
 const key = 'cn.westmarch/formation2'
 const items = (crowded?[
  ['A','龙龙',1250,622,0],['C','什么',894,355,1],['E','天呐',987,686,2],['F','yy',760,680,1],
  ['D','Barbarian',668,520,3],['B','羊羊',1316,620,4],['G','oo',1340,495,5]
 ]:[
  ['A', '落选者', 724, 360, 0], ['C', '梦之侦探', 574, 558, 1],
  ['D', '执旗者', 1076, 360, 3], ['B', '守门人', 1226, 558, 4]
 ]).filter((_,i)=>!partyOnly||i<2).map(([id, name, x, y, tile]) => {
  const el = document.createElement('button')
  el.id = id
  el.style.cssText = 'left:'+x+'px;top:'+y+'px;background-position:'+tile%3*50+'% '+(tile>2?100:0)+'%;border-color:'+(tile>2?'#ec8561':'#ffd585')
  el.textContent = name
  el.onclick = () => select([id])
  document.body.append(el)
  return {id, name, type:'IMAGE', layer:'CHARACTER', position:{x,y}, visible:true, image:{url:crowded?'https://example.invalid/test.png':''},grid:{dpi:100,offset:{x:0,y:0}}}
 })
 const metadata = {[key]:{round:0, stamp:'initial', log:[], units:items.map(({id},i) => ({
  id, side:+(i>=(crowded?4:2)), target:'', fx:'', mod:0, skill:i<2?'长柄':'远程攻击',...(i<2?{pilot:'PLAYER'}:{})
 }))}}
 if(crowded){
  const data=metadata[key]
  data.round=12
  Object.assign(data.units.find(t=>t.id==='B'),{down:true,phase:'第二阶段',condition:'燃烧',fx:'受限'})
  data.log=[{ids:['A','B'],tot:[10,7],pools:[[5,5,1],[1,2,5]],mods:[0,0],summary:'龙龙 10 对 羊羊 7',win:0}]
  items.push({id:'old-result',type:'LABEL',metadata:{[key+'/result']:true}},{id:'keep',type:'LABEL',metadata:{}})
 }
 window.sceneData=()=>metadata
 window.snapshot=()=>({items,state:metadata[key]})
 window.localFX=[]
 window.addMap=()=>{
  window.mapMeta=()=>items.find(t=>t.id==='map').metadata
  items.push({type:'IMAGE',id:'map',metadata:{'rodeo.owlbear.weather/weather':{type:'CLOUD'}},name:'病村',layer:'MAP',visible:true,position:{x:0,y:0}})
  event('OBR_SCENE_ITEMS_EVENT_CHANGE',{items})
 }
 const action = document.createElement('iframe')
 action.id = 'action'
 action.width = 438
 action.height = 906
 const event = (id,data) => action.contentWindow.postMessage({id,data},location.origin)
 const select = selection => event('OBR_PLAYER_EVENT_CHANGE',{player:{role,selection}})
 const views = new Map()
 window.logs = {messages:[], writes:[], badges:[], vitals:[], arrow:null}
 window.select = select
 window.move = (id,x) => {
  const actor = items.find(t => t.id===id)
  actor.position.x = x
  document.getElementById(id).style.left = x+'px'
  event('OBR_SCENE_ITEMS_EVENT_CHANGE',{items})
 }
 window.deliver = ({id,data}) => {
  if(id==='OBR_SCENE_ITEMS_UPDATE_ITEMS')for(const patch of data.updates)Object.assign(items.find(t=>t.id===patch.id),patch)
  if(id==='OBR_SCENE_ITEMS_ADD_ITEMS')items.push(...data.items)
  if(id==='OBR_SCENE_ITEMS_DELETE_ITEMS')for(const uid of data.ids){
   const i=items.findIndex(t=>t.id===uid)
   if(i>=0){items.splice(i,1);document.getElementById(uid)?.remove()}
  }
  if(/^OBR_SCENE_ITEMS_(UPDATE|ADD|DELETE)_ITEMS$/.test(id)){
   for(const item of items.filter(t=>t.layer==='CHARACTER')){
    let el=document.getElementById(item.id)
    if(!el){
     el=document.createElement('button');el.id=item.id;el.textContent=item.name
     el.style.backgroundPosition=item.name.includes('乙')?'100% 100%':'50% 0'
     el.onclick=()=>select([item.id]);document.body.append(el)
    }
    el.hidden=item.visible===false
    el.style.left=item.position.x+'px';el.style.top=item.position.y+'px'
   }
   event('OBR_SCENE_ITEMS_EVENT_CHANGE',{items})
  }
  if(id==='OBR_BROADCAST_SEND_MESSAGE')event('OBR_BROADCAST_MESSAGE_'+data.channel,{data:data.data,connectionId:role==='GM'?'player-1':'gm-1'})
  if(id==='OBR_SCENE_SET_METADATA'){
   Object.assign(metadata,data.update)
   event('OBR_SCENE_METADATA_EVENT_CHANGE',{metadata})
  }
 }
 window.onmessage = ({data:m,source}) => {
  if(source!==action.contentWindow || !m?.nonce)return
  const d = m.data
  const data = {ready:true,width:innerWidth,height:innerHeight,role,dpi:100,id:role,metadata,items,selection:[]}
  if(m.id==='OBR_PLAYER_GET_ROLE'&&window.blockWrite)data.role='PLAYER'
  if(m.id==='OBR_SCENE_IS_READY'&&window.sceneUnavailable)data.ready=false
  data.connectionId=role==='GM'?'gm-1':'player-1'
  data.players=role==='GM'?[{id:'PLAYER',connectionId:'player-1',role:'PLAYER',name:'旅客'}]:[{id:'GM',connectionId:'gm-1',role:'GM',name:'主持人'}]
  if(m.id==='OBR_SCENE_LOCAL_ADD_ITEMS')localFX.push(...d.items)
  if(m.id==='OBR_SCENE_LOCAL_DELETE_ITEMS')window.localFX=localFX.filter(t=>!d.ids.includes(t.id))
  if(m.id.startsWith('OBR_SCENE_LOCAL_'))data.items = localFX
  if(/^OBR_SCENE_ITEMS_(UPDATE|ADD|DELETE)_ITEMS$/.test(m.id)){deliver(m);window.relay(m)}
  if(m.id==='OBR_SCENE_ITEMS_GET_ITEM_BOUNDS'){
   const token=items.find(t=>t.id===d.ids[0])
   if(token)data.bounds={width:64*(token.scale?.x||1),height:64*(token.scale?.y||1),center:token.position}
  }
  if(m.id==='OBR_VIEWPORT_TRANSFORM_POINT'||m.id==='OBR_VIEWPORT_INVERSE_TRANSFORM_POINT'){
   const {x=0,y=0,k=1}=window.camera||{}
   data.point=m.id==='OBR_VIEWPORT_TRANSFORM_POINT'?{x:d.point.x*k+x,y:d.point.y*k+y}:{x:(d.point.x-x)/k,y:(d.point.y-y)/k}
  }
  if(m.id==='OBR_PLAYER_SELECT')select(d.items)
  if(m.id==='OBR_PLAYER_DESELECT')select([])
  if(m.id==='OBR_ACTION_SET_WIDTH')action.width = d.width
  if(m.id==='OBR_ACTION_SET_HEIGHT')action.height = d.height
  if(m.id==='OBR_POPOVER_SET_WIDTH'){
   const pane=views.get(d.id)
   if(pane.id==='dock')pane.style.left=parseFloat(pane.style.left)+Number(pane.width)-d.width+'px'
   pane.width=d.width
  }
  if(m.id==='OBR_POPOVER_SET_HEIGHT')views.get(d.id).height = d.height
  if(m.id==='OBR_MODAL_OPEN'||m.id==='OBR_POPOVER_OPEN'){
   const frame = document.createElement('iframe')
   if(m.id==='OBR_MODAL_OPEN'){
    frame.id = d.url.includes('wmPoints=')?'points':'stage'
    frame.width = innerWidth
    frame.height = innerHeight
    const bc = new BroadcastChannel(d.id)
    frame.cleanup = () => bc.close()
    bc.onmessage = ({data:v}) => {
     if(v?.badges)logs.badges = v.badges
     if(v?.vitals)logs.vitals = v.vitals
     if(v===null || v?.points)logs.arrow = v
     if(v?.pools)logs.cast = v
    }
   }else{
    frame.id = d.url.includes('wmOrders')?'orders':d.url.includes('wmLeft')?'floatLeft':'dock'
    frame.width = d.width
    frame.height = d.height
    frame.style.left = d.anchorPosition.left - (d.transformOrigin.horizontal==='RIGHT'?d.width:0)+'px'
    frame.style.top = d.anchorPosition.top+'px'
   }
   frame.src = d.url
   views.set(d.id,frame)
   document.body.append(frame)
  }
  if(m.id==='OBR_MODAL_CLOSE'||m.id==='OBR_POPOVER_CLOSE'){
   const frame = views.get(d.id)
   frame?.cleanup?.()
   frame?.remove()
   views.delete(d.id)
  }
  if(m.id==='OBR_BROADCAST_SEND_MESSAGE'){
   if(d.channel==='cn.westmarch/clue-v1')(logs.privatePackets??=[]).push(d)
   logs.messages.push(d)
   window.relay(m)
  }
  if(m.id==='OBR_SCENE_SET_METADATA'){
   Object.assign(metadata,d.update)
   logs.writes.push(d.update[key])
   if(window.failCueAfterPhase&&d.update[key]?.units.some(u=>u.phase===window.failCueAfterPhase))window.blockWrite=true
   window.relay(m)
  }
  source.postMessage({id:m.id+'_RESPONSE'+m.nonce,data},location.origin)
 }
 action.onload = () => event('OBR_READY',{ref:'test',userId:role})
 action.src = '/index.html?obrref='+encodeURIComponent(btoa(location.origin+' test'))
 document.body.append(action)
}

async function client(page,role,peer,errors,crowded=false,assetPort=0,partyOnly=false) {
 page.setDefaultTimeout(6000)
 page.on('pageerror',e => errors.push(role+' '+e.stack))
 await page.exposeFunction('relay',m => peer.evaluate(message => deliver(message),m))
 await page.route('**/*',async route => {
  const name = new URL(route.request().url()).pathname.slice(1)
  if(!name)return route.fulfill({contentType:'text/html',body:`<!doctype html><meta charset="utf-8">
   <style>
    body{margin:0;overflow:hidden;background:linear-gradient(#160d0738,#110b09a0),url(/station.png) center/cover;height:100vh}
    iframe{position:absolute;border:none;z-index:2}
    #action{top:56px;left:16px}#orders{z-index:3}#stage{pointer-events:none;inset:0;z-index:1}#points{inset:0;z-index:6}
    button{position:absolute;transform:translate(-50%,-50%);border:3px solid;border-radius:50%;width:64px;height:64px;
     background:url(/portraits.png);background-size:300% 200%;color:#fff;white-space:nowrap;line-height:166px;font:bold 15px/166px system-ui;
     text-shadow:1px 2px 3px black;box-shadow:0 3px 16px #000}
   </style><body><script>(${host.toString()})('${role}',${crowded},${partyOnly})</script>`})
  if(!['index.html','board.js','room.js','style.css','clues.css','cast-batches.css','story-tree.css','handoff.css','boss.css','station.png','portraits.png'].includes(name))return route.abort()
  if(assetPort)return route.fulfill({response:await route.fetch({url:'http://127.0.0.1:'+assetPort+'/'+name})})
  return route.fulfill({path:path.join(__dirname,name)})
 })
 await page.goto('http://localhost:5173/')
 const left = page.frameLocator('#action'), right = page.frameLocator('#dock'), pop = page.frameLocator('#orders')
 await left.locator('#squad.split .unit').first().waitFor()
 return {left,right,pop,button:name => pop.getByRole('button',{name}).first()}
}

async function crowdedRoom(browser,errors){
 const opts={viewport:{width:2080,height:1130}}
 const gm=await browser.newPage(opts),player=await browser.newPage(opts)
 const p=await client(player,'PLAYER',gm,errors,true)
 const g=await client(gm,'GM',player,errors,true)
 const reset=g.left.locator('#resetFive'),restore=g.left.locator('#restoreFive')
 assert(await p.left.locator('#resetFive').isHidden())
 await gm.waitForFunction(()=>!snapshot().items.some(t=>t.id==='old-result'))
 const initial=await gm.evaluate(()=>snapshot())
 await gm.locator('#A').click()
 await g.button(/默认攻击/).click()
 await g.button(/Barbarian/).waitFor()
 assert(await g.button(/羊羊/).isDisabled())
 assert(await g.button(/Barbarian/).isEnabled())
 await g.left.locator('.routeHero strong').filter({hasText:'2 个可选目标'}).waitFor()
 await gm.waitForFunction(()=>logs.badges.length===7&&logs.badges.every(v=>!v.text.includes('胜')))
 if(process.env.DRILL_SCREEN)await gm.screenshot({path:process.env.DRILL_SCREEN+'-crowded.png'})
 await g.button(/Barbarian/).click()
 await g.right.locator('.inspect strong').filter({hasText:'Barbarian'}).waitFor()
 await gm.waitForFunction(()=>logs.arrow?.ids.join()==='A,D')
 await g.button(/换目标/).click()
 await g.button(/羊羊/).waitFor()
 await gm.evaluate(()=>{select([]);select(['D'])})
 await g.button(/确认攻击/).waitFor()
 assert(await g.button(/确认攻击/).isEnabled())
 await reset.click()
 await restore.waitFor()
 await player.waitForFunction(()=>snapshot().state.units.length===10)
 await p.left.locator('.unit').nth(9).waitFor()
 const first=await gm.evaluate(()=>snapshot())
 assert.equal(first.state.round,0)
 assert.equal(first.state.log.length,0)
 assert.equal(first.items.length,11)
 assert(first.items.some(it=>it.id==='keep'))
 assert(first.state.units.every(u=>!u.down&&!u.phase&&!u.target&&!u.condition&&!u.fx))
 for(const side of [0,1])assert.equal(first.state.units.filter(u=>u.side===side).length,5)
 assert.equal(await g.left.locator('.unit').filter({hasText:'前排'}).count(),6)
 await gm.locator('#A').click()
 await g.button(/默认攻击/).click()
 assert.equal(await g.pop.locator('.aimChoice:enabled').count(),5)
 if(process.env.DRILL_SCREEN){
  await gm.waitForTimeout(300);await gm.screenshot({path:process.env.DRILL_SCREEN+'-five.png'})
 }
  await g.right.locator('.phase').fill('测试变身')
  await g.right.locator('.down').check()
  await g.right.locator('[data-op=status]').click()
  await gm.waitForFunction(()=>snapshot().state.units.some(u=>u.down&&u.phase==='测试变身'))
 await gm.evaluate(()=>move('C',1000))
 await reset.click()
 await gm.waitForFunction(id=>snapshot().state.resetId!==id,first.state.resetId)
 const second=await gm.evaluate(()=>snapshot())
 assert.deepEqual(second.items,first.items)
 assert.deepEqual(second.state.units,first.state.units)
 // Reopen only the extension. The scene and the original GM browser storage survive.
 await gm.evaluate(()=>{
  for(const f of document.querySelectorAll('iframe:not(#action)'))f.remove()
  document.getElementById('action').contentWindow.location.reload()
 })
 await g.left.locator('.unit').nth(9).waitFor()
 await restore.click()
 await restore.waitFor({state:'hidden'})
 await player.waitForFunction(()=>snapshot().state.round===12&&snapshot().state.units.length===7)
 const back=await gm.evaluate(()=>snapshot())
 assert.deepEqual(back.items,initial.items)
 assert.deepEqual(back.state.units,initial.state.units)
 assert.deepEqual(back.state.log,initial.state.log)
 assert.equal(back.state.round,12)
 assert.deepEqual(errors,[])
 console.log('PASS overlapping tokens, legacy result cleanup, target picker, 7 → 10 → 10 → reload → 7, both clients')
}

async function main() {
 const browser = await chromium.launch({channel:'msedge',headless:true})
 const errors = []
 try{
  if(process.env.DRILL_ONLY)return await crowdedRoom(browser,errors)
  const opts = {viewport:{width:1800,height:1030}}
  const gm = await browser.newPage(opts), player = await browser.newPage(opts)
  const g = await client(gm,'GM',player,errors), p = await client(player,'PLAYER',gm,errors)
  await p.left.locator('#pickSelf').click()
  await p.left.locator('#sheet button').filter({hasText:'落选者'}).click()
  await player.locator('#B').click()
  await p.pop.getByText(/仅查看/).waitFor()
  assert.equal(await p.button(/攻击/).count(),0)
  await p.right.locator('.inspect strong').filter({hasText:'守门人'}).waitFor()
  await p.left.locator('.unit.mapSelected[data-id="B"]').waitFor()
  await player.evaluate(() => select(['A','C']))
  await player.locator('#orders').waitFor({state:'detached'})
  await p.right.locator('.inspect strong').filter({hasText:'未选中'}).waitFor()
  assert.equal(await p.left.locator('.unit.mapSelected').count(),0)
  await player.locator('#A').click()
  await p.button(/默认攻击/).waitFor()
  await p.right.getByRole('combobox',{name:'我的角色'}).selectOption('C')
  await p.pop.getByText(/仅查看/).waitFor()
  assert.equal(await p.button(/默认攻击/).count(),0)
  await p.right.getByRole('combobox',{name:'我的角色'}).selectOption('A')
  await p.button(/^防御/).click()
  await p.button(/提交给主持人/).waitFor()
  assert.equal(await player.evaluate(() => logs.messages.length),0)
  await p.button(/重选招式/).click()
  await p.button(/默认攻击/).click()
  await player.waitForFunction(() => logs.badges.find(x=>x.id==='B')?.valid===true && logs.badges.find(x=>x.id==='D')?.valid)
  await player.locator('#B').click()
  const submit = p.button(/提交给主持人/)
  await submit.waitFor()
  assert(await submit.isEnabled())
  await player.evaluate(() => move('B',930))
  await p.right.locator('.inspect pre').filter({hasText:'前排'}).waitFor()
  await p.left.locator('.unit[data-id="B"]').filter({hasText:'前排'}).waitFor()
  await player.waitForFunction(() => logs.badges.some(x=>x.id==='B' && x.valid && x.x===930))
  assert(await submit.isEnabled())
  await player.waitForFunction(() => logs.arrow?.preview && logs.arrow.ids.join()==='A,B' && logs.arrow.points[1].x===930)
  await player.evaluate(() => move('B',1226))
  await p.right.locator('.inspect pre').filter({hasText:'后排'}).waitFor()
  await player.waitForFunction(() => logs.arrow?.preview && logs.arrow.points[1].x===1226)
  assert(await submit.isEnabled())
  // Rank changes preserve the selected target and use the current room stamp.
  await gm.locator('#B').click()
  await g.button(/^阵线/).click()
  await g.button(/^前排$/).click()
  await g.button(/✓ 前排/).waitFor()
  await g.left.locator('#saveTeam').click()
  await p.right.locator('.inspect pre').filter({hasText:'前排'}).waitFor()
  await player.waitForFunction(() => logs.arrow?.ids.join()==='A,B' && Date.now()-logs.arrow.start>300)
  assert(await submit.isEnabled())
  await g.button(/^自动$/).click()
  await g.button(/✓ 自动/).waitFor()
  await g.left.locator('#saveTeam').click()
  await p.right.locator('.inspect pre').filter({hasText:'后排'}).waitFor()
  await player.waitForFunction(() => logs.arrow?.preview && logs.arrow.ids.join()==='A,B')
  assert(await submit.isEnabled())
  await g.button(/关闭地图指令/).click()
  const before = await gm.evaluate(() => logs.writes)
  assert.equal(before.length,2)
  assert(before.every(write => write.units.every(u => !u.target)))
  await p.button(/换目标/).click()
  await player.locator('#D').click()
  await player.locator('#B').click()
  await player.waitForFunction(() => logs.arrow?.preview && logs.arrow.ids.join()==='A,B' && Date.now()-logs.arrow.start>400)
  await player.waitForFunction(() => document.querySelector('#orders').offsetHeight < 200)
  await p.right.locator('.inspect strong').filter({hasText:'守门人'}).waitFor()
  await player.waitForFunction(() => {
   const canvas = document.querySelector('#stage')?.contentDocument.querySelector('body>canvas')
   return canvas?.getContext('2d').getImageData(712,292,32,28).data.some(v=>v)
  })
  assert.deepEqual(await player.evaluate(() => [logs.messages.length,logs.writes.length]),[0,0])
  if(process.env.MAP_PREVIEW){
   await player.waitForTimeout(420)
   await player.screenshot({path:process.env.MAP_PREVIEW})
  }
  await submit.click()
  await g.left.locator('#inbox').filter({hasText:'1'}).click()
  const message = await player.evaluate(() => logs.messages[0])
  assert.equal(message.options.destination,'REMOTE')
  assert.equal(message.data.proposal.actor,'A')
  assert.equal(message.data.proposal.target,'B')
  assert.equal(message.data.stamp,before.at(-1).stamp)
  assert.equal(await gm.evaluate(() => logs.writes.length),before.length)
  await g.left.getByRole('button',{name:'采纳',exact:true}).click()
  await g.left.locator('.unit[data-id="A"] .targetText').filter({hasText:'守门人'}).waitFor()
  assert.equal(await gm.evaluate(() => logs.writes.length),before.length)
  await g.left.locator('#saveTeam').click()
  await p.left.locator('.unit[data-id="A"] .targetText').filter({hasText:'守门人'}).waitFor()
  assert.deepEqual(await player.evaluate(() => [logs.messages.length,logs.writes.length]),[1,0])
  assert.equal(await gm.evaluate(() => logs.writes.at(-1).units[0].target),'B')
  await g.left.locator('.routeSteps [data-step="2"]').click();await g.left.locator('.seqRun .primary').click()
  await player.waitForFunction(() => logs.cast?.pools && logs.cast.ids.join()==='A,B')
  await p.left.locator('#squad.watchClash').waitFor({state:'attached'})
  const cast = await player.evaluate(() => logs.cast)
  assert.deepEqual(cast.points,[{x:724,y:360},{x:1226,y:558}])
  assert.equal(await player.locator('#orders').count(),0)
  await gm.waitForFunction(() => logs.writes.at(-1)?.log.length===1)
  const result = await gm.evaluate(() => logs.writes.at(-1))
  assert.deepEqual(cast.pools,result.log[0].pools)
  assert.equal(result.step,'attack')
  assert(result.units.every(u=>!u.target))
  await p.right.locator('.reports').filter({hasText:'单向命中'}).waitFor()
  assert.equal(await player.evaluate(() => logs.writes.length),0)
  assert.deepEqual(errors,[])
  console.log('PASS player inspection, both panels, moving targets, published ranks, proposal, GM approval, shared dice and report')
  await crowdedRoom(browser,errors)
 }catch(e){
  if(errors.length)console.error(errors)
  throw e
 }finally{await browser.close()}
}
module.exports={client}
if(require.main===module)main().catch(e => {console.error(e); process.exitCode=1})
