'use strict'
// Budget state is separate from public units. Review, rerolls and previews only
// query partyOpportunity. A single accepted cast commits one immutable row.
const assert=require('node:assert/strict')
const read=name=>require('node:fs').readFileSync(__dirname+'/'+name+'.js','utf8')
const src=['skills/waijing-script/scripts/boss-schema','reactions','monsters','boss','settlement'].map(read).join('\n')
const {newReactionUnit,validReactionRoster,partyOpportunity,changeReaction,partyDefender,withSpawnReactions}=
 new Function(src+'\nreturn {newReactionUnit,validReactionRoster,partyOpportunity,changeReaction,partyDefender,withSpawnReactions}')()
const a={id:'A'},b={id:'B'},pair={a,b,dir:'a'}
const player=newReactionUnit('A'),npc=newReactionUnit('B',{mode:'auto',base:2,large:false})
const roster=[player,npc]
assert.equal(validReactionRoster(roster),true)
assert.equal(validReactionRoster([]),true)
for(const row of [null,false,0,{},[],{...player,id:' '},{...player,id:'\tbase'},{...player,base:-1},{...player,base:100},
 {...player,mode:'never'},{...player,large:0},{...player,banned:1},{...player,banNext:'yes'},{...player,returned:-1},
 {...player,spent:.5},{...player,responded:1},{...player,returned:10000},{...player,target:'private'}]){
 assert.equal(validReactionRoster([row]),false,JSON.stringify(row))
}
assert(!validReactionRoster([player,player]))
assert(!validReactionRoster({}))
assert.throws(()=>newReactionUnit('X',{...player}))
assert.equal(partyDefender(pair),undefined)
assert.equal(partyDefender(pair,roster).row,npc)
assert.equal(partyDefender(pair,roster).side,1)
assert.equal(partyDefender({...pair,dir:'b'},roster).row,player)
assert.equal(partyDefender({...pair,dir:'b'},roster).side,0)
assert.equal(partyDefender({...pair,dir:'both'},roster),undefined)
assert.equal(partyDefender(pair,roster,'B'),undefined,'reserved boss must not spend a second pool')
assert.equal(partyDefender(pair,roster,'A').row,npc,'boss attacks are still eligible for normal counters')
assert.equal(partyOpportunity(player).selected,false)
assert.equal(partyOpportunity(npc).selected,true)
assert.equal(partyOpportunity(npc,{down:true}).selected,false)
assert.equal(partyOpportunity(npc,{reach:'阻挡'}).blocked,'阻挡')
for(const ownRank of ['前排','后排'])for(const attackerRank of ['前排','后排']){
 const ctx={ownRank,attackerRank}
 assert.deepEqual(partyOpportunity(npc,ctx),partyOpportunity(npc))
 assert.deepEqual(partyOpportunity(player,ctx),partyOpportunity(player))
 const flags={selfFront:ownRank==='前排',selfBack:ownRank==='后排',attackerFront:attackerRank==='前排',attackerBack:attackerRank==='后排'}
 for(const [when,matched] of Object.entries(flags)){
  const guard=newReactionUnit('B',{mode:'auto',base:2,large:false,rules:[{when,then:'keep',bonus:0}]})
  const p=partyOpportunity(guard,ctx)
  assert.equal(p.selected,!matched)
  assert.equal(p.blocked,'')
  assert.equal(p.left,2)
 }
}
assert.equal(partyOpportunity({...npc,large:true}).max,0)
assert.equal(partyOpportunity({...npc,base:0}).selected,false)
assert.equal(partyOpportunity({...npc,banned:true}).selected,false)
assert.throws(()=>changeReaction({...npc,large:true},'respond'))
assert.throws(()=>changeReaction({...npc,banned:true},'spend'))
assert.throws(()=>changeReaction(npc,'refund'))
const hit=changeReaction(npc,'respond')
assert.equal(hit.spent,1)
assert.equal(hit.responded,1)
assert.equal(npc.spent,0)
for(let i=0;i<100;i++)assert.equal(partyOpportunity(hit).left,1)
const drained=changeReaction(hit,'spend')
assert.equal(partyOpportunity(drained).left,0)
assert.equal(drained.responded,1)
assert.throws(()=>changeReaction(drained,'respond'))
const restored=changeReaction(drained,'refund')
assert.equal(restored.returned,1)
assert.equal(partyOpportunity(restored).left,1)
const next=changeReaction(restored,'next')
assert.equal(partyOpportunity(next).left,1)
const banned=changeReaction(next,'round')
assert.deepEqual(banned,{...npc,banned:true})
assert.deepEqual(changeReaction(banned,'ban'),npc)
assert.deepEqual(changeReaction(banned,'round'),npc)
const book={reactions:[player]},config={mode:'auto',base:2,large:false}
assert.equal(withSpawnReactions(book,[{}],[b]),book)
assert.deepEqual(withSpawnReactions(book,[{reaction:config}],[b]).reactions,roster)
assert.deepEqual(book,{reactions:[player]})
assert.deepEqual(b,{id:'B'})
assert.throws(()=>withSpawnReactions(book,[{reaction:config}],[a]))
console.log('PASS reaction roster validation, independent counters, private opt-in, exhaustion, boss precedence, mutual, reach, rollover, manual changes and deployment')
