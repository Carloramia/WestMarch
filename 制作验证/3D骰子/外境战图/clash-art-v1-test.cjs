// Run directly with Node. Use native canvas when available, otherwise trace the draw calls.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=name=>fs.readFileSync(path.join(__dirname,name+'.js'),'utf8')
let createCanvas
try{({createCanvas}=require('@napi-rs/canvas'))}catch(e){if(e.code!=='MODULE_NOT_FOUND')throw e}
function canvas(width=200,height=200){
 if(createCanvas)return createCanvas(width,height)
 const gradient=()=>({addColorStop(){}})
 const node={width,height,getContext:()=>context}
 const context=new Proxy({canvas:node,globalAlpha:1,createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]??(()=>{})})
 return node
}
const map=canvas(960,600),tray=canvas(900,230),quiet={matches:false}
const world=vm.createContext({
 document:{querySelector:()=>map,createElement:()=>canvas()},
 matchMedia:()=>quiet,roundedMesh:null,atmosphere(){},paintImpact(){},traceArt(){},
 recoilOffset:()=>[0,0]
})
const board=read('board'),stage=read('stage')
const script=[
 board.slice(0,board.indexOf('const W=')),
 board.slice(board.indexOf('function equation'),board.indexOf('function draw()')),
 read('booth').match(/function reviewedRoll\([\s\S]*?\n}/)[0],
 read('livery').match(/function banner\([\s\S]*?\n}/)[0],
 read('rigid'),read('clash-art-v1'),read('tray'),
 stage.slice(stage.indexOf('function drawEncounter'),stage.indexOf('function stageDemo')),
 'globalThis.skin=clashArtV1;globalThis.cache=surfaces'
].join('\n')
vm.runInContext(script,world)
let enabled=false,logs=[],calls=0,depth=0
const hook=(object,key,fn)=>{
 const original=object[key].bind(object)
 object[key]=(...args)=>{fn(...args);return original(...args)}
}
for(const node of [map,tray]){
 const ctx=node.getContext('2d')
 hook(ctx,'save',()=>depth++);hook(ctx,'restore',()=>depth--)
 hook(ctx,'fillText',str=>logs.push(String(str)))
}
hook(world.skin,'strike',()=>calls++)
const pools=[[1,6,4],[5,2,3]],labels=['甲','乙'],points=[{x:285,y:270},{x:650,y:270}]
const motion=[pools.flat().map((n,j)=>({n,i:+(j>=3),k:j%3,x:j>=3?684:216,y:95,z:0,axes:[[1,0,0],[0,1,0],[0,0,1]]}))]
function frame(t,{direct=null,override=null,broken=[-1,-1],preview=false}={}){
 const roll=Object.assign(world.reviewedRoll(pools,[1,0],broken,override),{labels,direct,motion})
 const scene={points,labels,roll,direct,preview,arts:[{label:'持握雷霆'},{label:'未知技能'}]}
 const before=JSON.stringify(scene)
 logs=[];calls=0
 const ctx=map.getContext('2d')
 ctx.clearRect(0,0,960,600)
 world.drawEncounter(ctx,scene,t,960,600)
 if(!preview)world.paintTray(tray.getContext('2d'),roll,t)
 assert.equal(depth,0);assert.equal(JSON.stringify(scene),before)
 return logs
}
const times=[250,1100,1160,1290,1429,1430,1492,1640,1679,1755,1760,1780,1812,1882,2190]
const baseline=times.map(t=>frame(t))
world.wjArtV1=()=>enabled
assert.deepEqual(times.map(t=>frame(t)),baseline)
enabled=true
for(quiet.matches of [false,true]){
 for(const [index,t] of times.entries()){
  assert.deepEqual(frame(t),baseline[index])
  assert.equal(calls,+(t>=1430&&t<1780))
 }
 assert.equal(frame(1600,{override:-1}).includes('裁定平局'),true)
 assert.equal(calls,0)
 assert.equal(frame(1750,{preview:true}).length,0)
 assert.equal(frame(1900,{direct:1,override:0}).some(s=>s.includes('裁定')),false)
 assert.equal(frame(1900,{override:1}).some(s=>s.includes('主持人裁定')),true)
 const broken=frame(1900,{broken:[-1,1]})
 assert.equal(broken.filter(s=>s.startsWith('原骰')&&s.includes('×2')).length,2)
 assert.equal(broken.includes('×2'),false)
}
assert.ok(world.cache.has(1)&&world.cache.has(101))
assert.notEqual(world.cache.get(1),world.cache.get(101))
console.log('B2 clash OK — '+(createCanvas?'native canvas':'draw trace'))
