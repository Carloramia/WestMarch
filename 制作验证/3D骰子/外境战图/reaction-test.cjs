'use strict'
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {compile}=require('./skills/waijing-script/scripts/compile.cjs')
const read=name=>readFileSync(__dirname+'/'+name+'.js','utf8')
const src=['skills/waijing-script/scripts/boss-schema','boss','settlement','vitals','monsters','encounter',
 'story','archive','script-desk','handoff'].map(read).join('\n')
const {newBossState,validBossState,bossStep,reactionPool,reactionOpportunity,bossAuto,bossFollowCount,mergeScript,handoffSnapshot,unpackHandoff}=
 new Function('crypto',src+'\nreturn {newBossState,validBossState,bossStep,reactionPool,reactionOpportunity,bossAuto,bossFollowCount,mergeScript,handoffSnapshot,unpackHandoff}')(require('node:crypto'))
const {script}=compile(require('./skills/waijing-script/assets/reaction.json'))
const b=script.scenes[0].boss
const legacy=structuredClone(b)
delete legacy.reaction
const s=newBossState()
const event=(state,type,more={})=>bossStep(b,state,{type,...more},()=>3)
const pool=state=>reactionPool(b,state)
assert(!bossAuto(legacy)&&bossAuto(b))
assert.equal(reactionPool(legacy,s),null)
assert.deepEqual(bossFollowCount(b,s,0),{requested:0,count:0})
assert.equal(pool(s).left,2)
const spent=event(s,'spend')
assert.equal(pool(spent).left,1)
assert.equal(pool(s).left,2)
const first=event(spent,'roll'),reroll=event(spent,'roll')
assert.equal(pool(first).left,1)
assert.equal(pool(event(first,'finish')).left,1)
const paid=event(reroll,'finish',{reacted:true})
assert.equal(pool(paid).left,0)
assert.equal(pool(paid).responded,1)
assert.throws(()=>event(paid,'spend'),/不足/)
assert.throws(()=>event(event(paid,'roll'),'finish',{reacted:true}),/不足/)
assert.throws(()=>event(s,'refund'),/没有/)
assert.equal(pool(event(paid,'refund')).left,1)
const stop=event(paid,'break',{size:6}),banned=event(stop,'round',{automatic:true})
assert.equal(pool(banned).left,0)
assert(banned.history[0].includes('上轮接招 1 次'))
assert.throws(()=>event(banned,'spend'),/禁用/)
assert.equal(pool(event(banned,'round')).left,2)
assert(reactionOpportunity(b,s).selected)
for(const [patch,extra] of [[{ban:true},{}],[{d6:2},{}],[{risk:true},{}],[{swap:true},{}],[{},{reach:'后排无法近战'}],[{},{down:true}]])
 assert(!reactionOpportunity(b,{...s,...patch},extra).selected)
assert.equal(reactionOpportunity({...b,reaction:{...b.reaction,mode:'manual'}},s).selected,false)
assert.equal(reactionPool({...b,reaction:{...b.reaction,large:true}},s).max,0)
const conditional=structuredClone(b)
conditional.rules[0].condition='ritual'
assert.equal(reactionPool(conditional,spent).left,0)
assert.equal(reactionPool(conditional,{...spent,ritual:true}).left,1)
assert(!validBossState(legacy,spent))
for(const reaction of [null,{},[],{...spent.reaction,spent:-1},{...spent.reaction,spent:0.3},{...spent.reaction,other:0},{...spent.reaction,responded:8}]){
 assert(!validBossState(b,{...s,reaction}))
}
const merged=mergeScript(script,{},[]),book=merged.next,plan=book.encounters[0]
plan.bossState=paid
const stage={id:'',mode:'待机',atmosphere:'',music:'',count:0,round:1}
const file=handoffSnapshot({book,plan,motifs:[],cursor:()=>null,history:[],stage,waiting:null})
assert.deepEqual(unpackHandoff(file,{},[]).plan.bossState,paid)
file.positions[0].bossState.reaction.spent=-1
assert.throws(()=>unpackHandoff(file,{},[]),/进度/)
console.log('PASS reaction budget, charge-once, manual spending, conditional bonus, large, KO, ban, automatic refill, legacy and private handoff')
