'use strict'
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {compile}=require('./skills/waijing-script/scripts/compile.cjs')
const {unpack}=require('./skills/waijing-script/scripts/unpack.cjs')
const read=name=>readFileSync(__dirname+'/'+name+'.js','utf8')
const src=['skills/waijing-script/scripts/boss-schema','boss','vitals','monsters','encounter',
 'story','archive','script-desk','handoff'].map(read).join('\n')
const board=read('board').match(/function resolve\([\s\S]*?\n\}/)[0]
const {validBoss,newBossState,validBossState,bossValues,bossStep,bossFirstRoll,resolve,
 mergeScript,scriptSnapshot,portableEncounter,validateArchive,handoffSnapshot,unpackHandoff}=
 new Function('crypto',board+'\n'+src+'\nreturn {validBoss,newBossState,validBossState,bossValues,bossStep,bossFirstRoll,resolve,mergeScript,scriptSnapshot,portableEncounter,validateArchive,handoffSnapshot,unpackHandoff}')(require('node:crypto'))

// Independent synthetic mechanics, deterministic faces and the real board scoring function.
const fixture=(...rules)=>({name:'占位机制',rules:rules.map(([when,effect,amount,condition='any'],i)=>
 ({name:'占位规则'+i,when,effect,amount,condition}))})
const faces=(...values)=>sides=>{
 const face=values.shift()
 assert(face>=1&&face<=sides)
 return face
}
const step=(boss,state,type,size)=>bossStep(boss,state,{type,size})
const stat=fixture(['always','armor',2],['always','resist',0.25],['round','attacks',1],
 ['round','perPlayers',3],['clash','power',1,'rival'],['clash','diePower',-1,'wound'],
 ['always','ignoreWound',1,'ritual'],['clash','d4',1,'risk'],['after','perThree',2,'blade'])
const start={...newBossState(4),rival:true,blade:true,risk:true}
assert(validBoss(stat)&&validBossState(stat,start))
const stats=bossValues(stat,start)
assert.equal(stats.armor,2)
assert.equal(stats.resist,0.25)
assert.equal(stats.attacks,3)
assert.equal(stats.mod,-1)
assert.equal(bossValues(stat,{...start,players:3}).attacks,2)
assert.equal(bossValues(stat,{...start,ritual:true}).mod,1)
assert.equal(bossValues(stat,{...start,risk:false}).d4,0)
const rolled=bossStep(stat,start,{type:'roll'},faces(6,3,3,4))
const values=bossValues(stat,rolled)
assert.equal(values.threes,2)
assert.equal(values.flat,5)
assert.equal(values.perDie,-1)
assert.equal(values.score,13)
assert.deepEqual(start.pool,[])
const finished=step(stat,rolled,'finish')
assert(!finished.rival&&!finished.risk&&!finished.pool.length)
assert.throws(()=>step(stat,finished,'finish'),/先掷/)

const base=resolve({ids:[0,3],pools:[[1,1,2],[2,2,4]],mods:[1,-2]})
const before=structuredClone(base)
for(const side of [0,1]){
 const {roll,state}=bossFirstRoll(stat,start,side,base,faces(6,3,3,4))
 assert.deepEqual(roll.pools[side],[6,4,3])
 assert.equal(roll.tot[side],values.score+base.mods[side])
 assert.equal(roll.win,side)
 assert.deepEqual(roll.pools[1-side],base.pools[1-side])
 assert.equal(roll.tot[1-side],base.tot[1-side])
 assert.deepEqual(state.pool,rolled.pool)
 assert.doesNotMatch(JSON.stringify(roll),/占位|boss|history|rules/)
}
assert.deepEqual(base,before)
assert.throws(()=>bossFirstRoll(stat,{...start,d6:1},0,base,faces(4,1)),/至少三枚/)
assert.throws(()=>bossFirstRoll(stat,start,0,{...base,mods:[99,0]},faces(6,3,3,4)),/上限/)

const swap=fixture(['use','swap',2],['use','stopReaction',1],['always','reaction',3],['use','note',0])
swap.rules[3].note='占位主持人提醒'
const paid=step(swap,{...newBossState(),resource:3},'use')
assert.equal(paid.resource,1)
assert(paid.swap&&paid.nextBan&&!paid.ban)
assert(paid.history.some(t=>t.includes('占位主持人提醒')))
assert.equal(bossValues(swap,paid).d6,2)
assert.equal(bossValues(swap,paid).d4,2)
assert.throws(()=>step(swap,paid,'use'),/已经换骰/)
assert.throws(()=>step(swap,newBossState(),'use'),/不足/)
const spent=step(swap,bossStep(swap,paid,{type:'roll'},faces(5,2,4,1)),'finish')
assert(!spent.swap&&spent.nextBan)
const banned=step(swap,spent,'round')
assert(banned.ban&&!banned.nextBan&&banned.round===2)
assert.equal(bossValues(swap,banned).reaction,0)
assert.equal(bossValues(swap,step(swap,banned,'round')).reaction,3)

const loss=fixture(['clash','d4',1],['after','loseHighest',1],['destroy','destroyPower',2],['break','loseDie',1])
const hurt=step(loss,bossStep(loss,newBossState(),{type:'roll'},faces(2,1,1,4)),'finish')
assert.equal(hurt.injury4,1)
assert.equal(hurt.injury6,0)
const broken=step(loss,hurt,'destroy',6)
assert.equal(broken.broken6,1)
assert.equal(bossValues(loss,broken).mod,4)
assert.throws(()=>step(loss,broken,'destroy',4),/没有可扣除/)
const lost=step(loss,broken,'break',6)
assert.equal(lost.lost6,1)
assert.equal(bossValues(loss,lost).mod,2)
const next=step(loss,lost,'round')
assert.equal(next.boost,0)
assert.equal(next.broken6,0)
assert.equal(bossValues(loss,next).d6,2)
assert.equal(bossValues(loss,next).d4,0)
const restored=step(loss,next,'restore')
assert.equal(bossValues(loss,restored).d4,1)
assert.equal(restored.lost6,1)
assert.equal(bossValues(loss,restored).d6,2)
const banOnly=fixture(['break','stopReaction',1])
const penalty=step(banOnly,newBossState(),'break',6)
assert(penalty.nextBan&&!penalty.lost6)

for(const patch of [{round:0},{unknown:1},{risk:1},{d6:1.5},{players:100},{players:0},{resource:-1},
 {history:Array(41).fill('')},{history:['字'.repeat(601)]},{pool:[[4,5]]},{pool:[[6,1]]},
 {pool:[[6,6],[6,3],[6,3],[6,4]]},{pool:[[6,6],[6,3],[6,3],[4,0]]}]){
 const invalid={...start,...patch}
 assert(!validBossState(stat,invalid))
 assert.throws(()=>step(stat,invalid,'round'))
}
assert.throws(()=>step(stat,start,'unknown'))
assert.throws(()=>bossStep(stat,start,{type:'roll'},()=>7))
assert.throws(()=>bossStep(stat,{...start,risk:false,d6:0},{type:'roll'}))

// Private scripts transfer rules, a handoff also transfers progress, and a single scene transfers neither.
const {script,encounters}=compile(require('./skills/waijing-script/assets/boss.json'))
const loaded=mergeScript(script,{},[])
const book=loaded.next,plan=book.encounters[0]
assert.deepEqual(plan.boss,script.scenes[0].boss)
assert.notEqual(plan.boss,script.scenes[0].boss)
plan.boss.rules[0].amount=0.75
plan.bossState={...newBossState(5),history:['占位进度']}
const file=scriptSnapshot(loaded.script,book,[])
assert.equal(file.scenes[0].boss.rules[0].amount,0.75)
assert.deepEqual(compile(unpack(file).draft).script.scenes[0].boss,plan.boss)
assert.doesNotMatch(JSON.stringify(file),/bossState|占位进度/)
const copy=mergeScript(file,book,[]).next.encounters.at(-1)
assert.deepEqual(copy.boss,plan.boss)
assert(!copy.bossState)
const single=portableEncounter(plan,book.packs[0],book.monsters)
assert.doesNotMatch(JSON.stringify([single,encounters]),/boss|占位首领|占位进度|人工提示|仅供主持人/i)
const invalid=structuredClone(file)
invalid.scenes[0].boss.rules[0].when='unknown'
assert.throws(()=>mergeScript(invalid,book,[]),/时机/)
assert.equal(book.encounters.length,1)
const archive={format:'westmarch/3.5',gm:true,book:structuredClone(book),notes:{},songs:[],slots:[]}
validateArchive(archive,true)
archive.book.encounters[0].bossState.players=0
assert.throws(()=>validateArchive(archive,true))
const stage={id:'',mode:'待机',atmosphere:'',music:'',count:0,round:1}
const transfer=handoffSnapshot({book,plan,motifs:[],cursor:()=>null,history:[],stage,waiting:null})
assert.deepEqual(unpackHandoff(transfer,{},[]).plan.bossState,plan.bossState)
transfer.positions[0].bossState.pool=[[4,9]]
assert.throws(()=>unpackHandoff(transfer,{},[]),/进度/)
console.log('PASS Boss pool and score, one-shot roll, swap, losses, rounds, state validation, private script, encounter and handoff')
