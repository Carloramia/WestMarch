// Deterministic coverage of empty scenes and partial failures. No room I/O.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {randomUUID}=require('node:crypto')
const cache=new Map()
const storage={getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)}
const five=new Function('localStorage','crypto',fs.readFileSync(__dirname+'/vitals.js','utf8')+'\n'+fs.readFileSync(__dirname+'/drill.js','utf8')+'\nreturn fiveAside')(storage,{randomUUID})
function buildLabel(){
 const t={type:'LABEL',visible:true},b={build:()=>t}
 for(const k of ['fontSize','padding','fillColor','backgroundColor','backgroundOpacity','id','position','layer','name','plainText','metadata'])b[k]=v=>{t[k]=v;return b}
 return b
}
async function run(){
 let data=[],state={units:[],round:0,log:[]},role='GM',fail=false
 const items={
  getItems:async()=>structuredClone(data),
  addItems:async add=>data.push(...structuredClone(add)),
  deleteItems:async ids=>{data=data.filter(t=>!ids.includes(t.id))},
  updateItems:async(list,fn)=>{const ids=list.map(t=>t.id);fn(data.filter(t=>ids.includes(t.id)))}
 }
 const obr={player:{getRole:async()=>role},scene:{items,grid:{getDpi:()=>150},getMetadata:()=>({key:state})},
  viewport:{getWidth:()=>2450,getHeight:()=>1336,inverseTransformPoint:({x,y})=>({x:2*x-500,y:2*y-340})}}
 const reset=restore=>five({obr,state,buildLabel,key:'key',uid:'mock',restore,guard:()=>true,
  commit:async next=>{if(fail)throw Error('offline');state=structuredClone(next)}})
 role='PLAYER'
 await assert.rejects(reset(false),/仅主持人/)
 assert.equal(data.length,0)
 role='GM'
 await reset(false)
 assert.equal(data.length,10)
 assert(data.every(t=>t.type==='LABEL'&&t.layer==='CHARACTER'))
 const names=new Set(data.map(t=>t.plainText))
 assert.equal(names.size,10)
 const left=data.slice(0,5),right=data.slice(5)
 for(let i=0;i<5;i++){
  assert.equal(left[i].position.y,right[i].position.y)
  assert.equal(left[i].position.x+right[i].position.x,3900)
 }
 await reset(false)
 assert.equal(data.length,10)
 await reset(true)
 assert.equal(data.length,0)
 assert.equal(cache.size,0)
 const start=[{id:'pc',type:'IMAGE',layer:'CHARACTER',position:{x:0,y:0},visible:true},
  {id:'other',type:'IMAGE',layer:'CHARACTER',position:{x:100,y:80},visible:true},
  {id:'locked',type:'IMAGE',layer:'CHARACTER',position:{x:35,y:5},locked:true},
  {id:'tree',type:'IMAGE',layer:'PROP',position:{x:12,y:35}}]
 data=structuredClone(start)
 state={units:['pc','locked','tree'].map((id,side)=>({id,side:side%2,down:true,phase:'boss',skill:'风暴',mod:2})),round:12,log:[]}
 state.units[0].durability='1/4｜0/2'
 fail=true
 await assert.rejects(reset(false),/offline/)
 assert.deepEqual(data,start)
 assert.equal(state.round,12)
 fail=false
 await reset(false)
 assert.equal(state.units[0].skill,'风暴')
 assert.equal(state.units[0].durability,'4/4｜2/2')
 assert(state.units.slice(1).every(u=>u.durability==='24/24'))
 assert.equal(state.units[0].mod,2)
 assert(state.units.every(u=>!u.down&&!u.phase))
 assert.deepEqual(data.slice(1,4),start.slice(1))
 const ten=structuredClone(data)
 fail=true
 await assert.rejects(reset(true),/offline/)
 assert.deepEqual(data,ten)
 fail=false
 await reset(true)
 assert.deepEqual(data,start)
 assert.equal(state.units[0].durability,'1/4｜0/2')
 assert.equal(state.round,12)
 console.log('PASS blank 5v5, camera transform, access, locked and unrelated items, reset/restore network rollback')
}
run().catch(e=>{console.error(e);process.exitCode=1})
