// Run without the SDK, a browser or a live room.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path')
const src=name=>fs.readFileSync(path.join(__dirname,name+'.js'),'utf8')
const {roundTools,validateArchive,actionExchange}=Function(src('round')+'\n'+src('archive')+'\n'+src('proposals')+'\nreturn {roundTools,validateArchive,actionExchange}')()
const turns=roundTools()
const units=['A','B'].map((id,side)=>({id,side,mod:0,fx:'',target:''}))
const old={units,round:0,log:[],name:'old'}
const stored=save=>validateArchive({gm:true,format:'westmarch/3.5',notes:{},songs:[],slots:[],book:{saves:[save]}},true)
assert.equal(stored(old).book.saves.length,1)
assert.deepEqual(turns.archive(old),[])
const extra={id:'repeat',kind:'交锋',move:'远程攻击',motif:'素描',target:'B'}
const repeated={...units[0],extra:[extra]}
assert(turns.matched(repeated,extra))
assert(!turns.matched(repeated,{...extra,target:'C'}))
assert.equal(stored({...old,units:[repeated,units[1]]}).book.saves[0].units[0].extra[0].target,'B')
assert.equal(turns.summary(old,[repeated],()=>'',[]).idle.length,0)
assert.equal(turns.controller(units[0],old),'')
const state=structuredClone(old)
const actor=state.units[0]
actor.pilot='first'
actor.delegate={round:1,id:'guest'}
assert.equal(turns.controller(actor,state),'guest')
assert.equal(turns.controller(actor,{round:1}),'first')
const log={ids:['A','B'],names:['甲','乙'],tot:[8,11],win:1,record:'a',estimate:[{damage:'3'},null]}
const archived=turns.archive({...state,log:[log],round:1})
const later=Array.from({length:16},(_,i)=>({...archived[0],round:i+2,record:'r'+i,hits:[{damage:'0',down:false},null]}))
const past=turns.archive({log:[],past:archived.concat(later)})
assert.deepEqual(past.map(l=>l.record),['a',...later.slice(-12).map(l=>l.record)])
const required=Buffer.byteLength(JSON.stringify({past:archived}))
const reduced=turns.fit({past},required)
assert.deepEqual(reduced.past.map(l=>l.record),['a'])
assert.throws(()=>turns.fit({past},required-1),/待裁定/)
assert.equal(turns.pending({...log,hits:[{damage:'',down:true},null]}),0)
assert.equal(turns.pending(later[0]),-1)
assert.equal(stored({...state,past}).book.saves[0].past[0].names[0],'甲')
assert.throws(()=>stored({...state,past:[{ids:[]}]}),/存档/)
async function checkSender(){
 let receive
 const responses=[]
 const obr={party:{onChange(){},getPlayers:async()=>['first','guest'].map(id=>({id,connectionId:id+'1',role:'PLAYER'}))},
  broadcast:{onMessage:(c,cb)=>receive=cb,sendMessage:async(c,v)=>responses.push(v)}}
 const ctx={host:true,stamp:'s',state,valid:()=>true,token:()=>true,check:()=>''}
 const queue=actionExchange({obr,context:()=>ctx,tools:turns,channel:'test',note:assert.fail,update(){}})
 const proposal={actor:'A',kind:'交锋',move:'远程',target:'B',user:'guest'}
 const send=async(from,changes={})=>{
  receive({connectionId:from+'1',data:{id:'1',type:'proposal',actor:'A',reset:'',stamp:'s',round:1,proposal,...changes}})
  await new Promise(done=>setImmediate(done))
  return responses.at(-1).status
 }
 assert.equal(await send('first'),'returned')
 assert.equal(await send('guest',{stamp:'old'}),'returned')
 assert.equal(await send('guest',{reset:'different'}),'expired')
 assert.equal(await send('guest',{round:0}),'expired')
 assert.equal(queue.inbox.length,0)
 assert.equal(await send('guest'),'pending')
 assert.equal(queue.inbox[0].user,'guest')
 actor.extra=[structuredClone(extra)]
 const second={...proposal,slot:'repeat',aim:''}
 assert.equal(await send('guest',{id:'2',proposal:second}),'pending')
 assert.equal(queue.inbox.length,2)
 assert.equal(await send('guest',{id:'2',type:'withdraw'}),'withdrawn')
 assert.deepEqual(queue.inbox.map(x=>x.id),['1'])
 assert.equal(await send('guest',{id:'3',proposal:{...second,aim:'gone'}}),'returned')
 assert.equal(queue.inbox.length,1)
 console.log('PASS old saves, delegation, archives, pending retention, sender identity and stale turns')
}
checkSender().catch(e=>{console.error(e);process.exitCode=1})

for(const [type,n] of [['nth',2],['tie',1],['gap',2],['low',7]]){
 const test=(rule,tot=[7,7])=>turns.shouldPause({type,n,...rule},2,tot,['A','B'],id=>id==='@spawn:1'?'B':id)
 assert(test({actor:'legacy-nonparticipant'}))
 assert(test({only:'A'}))
 assert(test({only:'@spawn:1'}))
 assert(!test({only:'C'}))
 if(type!=='nth')assert(!test({only:'A'},[15,12]))
}
assert(turns.shouldPause({type:'gap',n:2,only:'B'},1,[4,6],['A','B'],x=>x))
assert(!turns.shouldPause({type:'actor',actor:'gone'},1,[4,6],['A','B'],()=>''))
console.log('PASS optional participant filter, legacy pause fields, missing spawn and exact threshold')

assert.deepEqual(turns.pendingSides({win:0,estimate:[{damage:'1'},{damage:'8'}]}),[1,0])
assert.deepEqual(turns.pendingSides({win:0,estimate:[{damage:'1'},{damage:'8'}],hits:[null,{damage:'8'}]}),[0])
