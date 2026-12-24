const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const {pathToFileURL}=require('node:url')
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8')
const {actionPairs,consumePoints,publicActions,pointIntel,pointReadout,partyDefender}=Function(read('action-points.js')+'\n'+read('reactions.js')+'\nreturn {actionPairs,consumePoints,publicActions,pointIntel,pointReadout,partyDefender}')()
const vault=Function(read('action-points.js')+';return actionVault')()
const local={getItem(k){return this[k]||null},setItem(k,v){this[k]=v},removeItem(k){delete this[k]}}
const first=vault('room/GM',local),other=vault('other/GM',local)
for(let i=0;i<15;i++){first.stage({stamp:String(i)});first.commit(String(i))}
assert.equal(Object.keys(local).filter(k=>k.startsWith('wm:')).length,12)
first.stage({stamp:'fail'});first.abort('fail')
assert.equal(first.read('fail'),undefined)
assert.equal(first.read('14').stamp,'14');assert.equal(other.read('14'),undefined)
assert.throws(()=>vault('room',{setItem(){throw Error()}}).stage({stamp:'test'}),/未发布/)
const layout=Function('location',read('point-board.js')+';return layoutPoints')({search:''})
const stack=Array.from({length:10},()=>({x:4,y:10}))
const placed=layout(stack,380,580)
assert.equal(new Set(placed.map(p=>p.x+','+p.y)).size,10)
assert(placed.every(p=>p.x>=16&&p.y>=32)&&stack.every(p=>p.x===4&&p.y===10))
const route=Function('location',read('point-board.js')+';return pointRoutes')({search:''})
const key=(unit,slot='')=>JSON.stringify([unit,slot])
const dots=[
 {unit:'A',slot:'',side:0,n:1,x:194,y:122,anchor:{x:194,y:202}},
 {unit:'B',slot:'',side:0,n:1,x:100,y:319,anchor:{x:100,y:399}},
 {unit:'NPC',slot:'',side:1,n:1,count:2,x:579,y:122,anchor:{x:607,y:202},to:key('A')},
 {unit:'NPC',slot:'second',side:1,n:2,count:2,x:635,y:100,anchor:{x:607,y:202},to:key('B'),danger:true}
]
const initial=route(dots,802,784)
assert.equal(initial.length,2)
assert(initial[1].samples.every(p=>Math.hypot(p.x-579,p.y-122)>22),'second attack clears first pip')
assert(initial[1].samples.every(p=>Math.abs(p.x-194)>55||p.y<230||p.y>285),'second attack clears name and health')
Object.assign(dots[0],{to:key('NPC','second'),paired:true})
Object.assign(dots[3],{to:key('A'),paired:true})
const linked=route(dots,802,784)
assert.equal(linked.length,3)
const lanes=linked.map(l=>l.samples[15].y).sort((x,y)=>x-y)
assert(lanes[1]-lanes[0]>16&&lanes[2]-lanes[1]>16,'single arrow and both directions of clash must be legible')
const move='【高危】【风暴】雷击 · 破甲'
const make=(id,side,target='',move='')=>({id,side,target,move,kind:target?'交锋':'',mod:0,fx:'',motif:'素描'})
const a=make('demo0',0),b=make('demo1',0),n=make('demo3',1,a.id,'默认攻击')
n.skill=move;n.aim=''
n.extra=[{id:'second',target:b.id,aim:'',kind:'交锋',move,motif:'雷霆'}]
const units=[a,b,n],state={units,stamp:'points',round:0,log:[]}
const pairs=()=>actionPairs(units,()=>true)
const roster=units.map(u=>({id:u.id,spent:0}))
const reactions=()=>pairs().map(p=>partyDefender(p,roster)?.row.id).filter(Boolean)
assert.deepEqual(reactions(),[a.id,b.id])
Object.assign(a,{target:n.id,aim:'second',kind:'拦截',move:'默认攻击'})
assert.deepEqual(pairs().find(p=>p.intercept).points,['','second'])
assert.equal(n.target,a.id);assert.equal(n.extra[0].target,b.id)
assert.deepEqual(reactions(),[a.id])
a.aim='';a.kind='交锋'
assert.deepEqual(reactions(),[b.id])
a.target='';delete a.aim
assert.deepEqual(reactions(),[a.id,b.id]);assert(roster.every(r=>r.spent===0))
Object.assign(a,{target:n.id,aim:'second',kind:'拦截'})
const copy=structuredClone(units)
consumePoints(actionPairs(copy,()=>true).find(p=>p.intercept))
assert.equal(copy[2].target,a.id);assert.equal(copy[2].extra.length,0)
a.target='';a.kind='';delete a.aim
const art={label:move,motif:'雷霆'}
const safe=publicActions({...state,log:[{summary:'敌〈'+move+'〉',arts:[art]}],cast:{arts:[art]}})
assert(!JSON.stringify(safe).includes('雷击'))
assert.deepEqual([safe.units[2],safe.units[2].extra[0]].map(a=>!!a.danger),[false,true])
const view=info=>pointIntel(units,a.id,{[a.id]:info})[2].moves[1]
assert.equal(view({}),'');assert.equal(view({tags:['高危']}),'')
assert.equal(view({tags:['风暴']}),move)
assert.equal(view({seen:[JSON.stringify([n.id,move])]}),move)
const movePair={ids:[a.id,n.id],arts:[{label:'持握雷霆',motif:'电弧'},art],record:'one'}
const round={units,cast:movePair,log:[movePair]}
for(const [policy,visible] of [[{},false],[{tags:['高危']},false],[{tags:['风暴']},true],[{seen:[JSON.stringify([n.id,move])]},true]]){
 const read=pointReadout(round,a.id,{[a.id]:policy})
 for(const pair of [read.cast,read.log[0][1]]){
  assert.equal(pair[0].label,'持握雷霆')
  assert.equal(pair[1]?.label,visible?move:undefined)
 }
}
assert(!JSON.stringify(publicActions(round)).includes('雷击'))
console.log('PASS endpoints, retarget, withdraw, reaction eligibility, consumption, danger, three observers and public redaction')
// Deterministic replay of crowded plans. Every declared slot must be consumed
// once, even when its target acted earlier or both units have multiple attacks.
let seed=325
const rand=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed%n}
for(let pass=0;pass<1000;pass++){
 const actors=Array.from({length:10},(_,i)=>({...make(String(i),i%2),extra:Array.from({length:rand(3)},(_,j)=>({id:'s'+j}))}))
 const slots=u=>[u,...u.extra]
 let count=0
 for(const u of actors)for(const act of slots(u)){
  const foe=actors[2*rand(5)+1-u.side],i=rand(slots(foe).length)
  Object.assign(act,{target:foe.id,aim:i?foe.extra[i-1].id:'',kind:rand(2)?'交锋':'拦截',move})
  count++
 }
 const plan=actionPairs(actors,()=>true)
 assert.equal(plan.reduce((n,p)=>n+(p.dir==='both'?2:1),0),count)
 for(const pair of plan.reverse())consumePoints(pair)
 assert(actors.every(u=>!u.target&&!u.extra.length))
}
console.log('PASS 1000 seeded 5v5 plans, reverse resolution, slot conservation and vault isolation')
async function ui(){
 const browser=await require('playwright').chromium.launch({channel:'msedge'})
 try{
  const p=await browser.newPage({viewport:{width:1600,height:900}})
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept())
  p.setDefaultTimeout(3200)
  await p.addInitScript(data=>localStorage.setItem('cn.westmarch/arena',JSON.stringify(data)),state)
  await p.goto(pathToFileURL(path.join(__dirname,'index.html')).href+'?team&arena')
  const map=p.locator('.parquet .mapPoints')
  const geometry=locator=>locator.locator('g[data-from]').evaluateAll(edges=>edges.map(e=>[
   e.dataset.from,e.dataset.to,e.dataset.paired,e.querySelector('path').getAttribute('d')
  ]))
  await map.locator('g[data-from]').first().waitFor()
  const original=await geometry(map)
  assert.equal(original.length,2)
  assert.equal(await map.locator('[data-pin][data-danger=true]').count(),1)
  assert.equal(await map.locator('[data-pin][data-danger=true] text').first().textContent(),'2')
  await p.locator('.pointTrigger').click()
  const ally=p.locator('.actionPip[data-side="0"]').first(),enemy=p.locator('.actionPip[data-side="1"]')
  assert.equal(await enemy.count(),2)
  await map.locator('g[data-from]').first().waitFor({state:'detached'})
  const editor=p.locator('.parquet .pointBoard')
  assert.deepEqual(await geometry(editor),original,'planning and editing share action endpoints and paths')
  const danger=enemy.nth(1)
  assert.match(await danger.getAttribute('title'),/高危/)
  assert.doesNotMatch(await enemy.first().getAttribute('title'),/高危/)
  const firstBox=await enemy.first().boundingBox(),secondBox=await danger.boundingBox()
  assert(secondBox.x-firstBox.x-firstBox.width>=28)
  if(process.env.POINT_SCREEN)await p.screenshot({path:process.env.POINT_SCREEN})
  await ally.dragTo(danger)
  await p.getByRole('button',{name:'确认拦截'}).click()
  await p.locator('.actionPip.danger.paired').waitFor()
  assert.equal(await p.locator('.actionPip.paired').count(),2)
  assert.equal(await p.locator('.pointBoard g[data-paired="true"]').count(),2)
  assert.equal(await p.locator('.pointBoard g[data-paired="false"]').getAttribute('data-from'),key(n.id))
  const paired=await geometry(editor)
  await p.getByRole('button',{name:'返回地图',exact:true}).click()
  await map.locator('[data-paired=true]').first().waitFor()
  assert.deepEqual(await geometry(map),paired,'second interception survives leaving the editor')
  await p.locator('.pointTrigger').click()
  await enemy.first().waitFor()
  await ally.dragTo(enemy.first())
  await p.locator('.actionPip.danger:not(.paired)').waitFor()
  assert.equal(await p.locator('.actionPip.paired').count(),2)
  await ally.click({button:'right'})
  await p.locator('.actionPip.paired').first().waitFor({state:'detached'})
  assert.equal(await p.locator('.pointBoard path').count(),4)
  await p.getByRole('button',{name:'返回地图',exact:true}).click()
  await map.locator('[data-paired=false]').first().waitFor()
  assert.deepEqual(await geometry(map),original,'withdrawal restores the original two directions')
  await p.locator('#resetFive').click()
  await p.locator('#restoreFive').waitFor()
  await p.locator('.pointTrigger').click()
  const team=i=>p.locator('.actionPip[data-side="'+i+'"]')
  for(let i=0;i<5;i++)await team(0).nth(i).dragTo(team(1).nth(4-i))
  await team(1).nth(3).hover()
  const faded=()=>p.locator('.pointBoard g[data-from]').evaluateAll(els=>els.filter(el=>getComputedStyle(el).opacity==='0.25').length)
  assert.equal(await faded(),4)
  await p.mouse.move(2,5)
  assert.equal(await faded(),0)
  assert.deepEqual(errors,[])
  console.log('PASS browser drag second, rewire first and withdraw')
 }finally{await browser.close()}
}
if(process.argv.includes('--ui'))ui().catch(e=>{console.error(e);process.exitCode=1})
