'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict')
const src=['action-points.js','sequence.js'].map(f=>fs.readFileSync(__dirname+'/'+f,'utf8')).join('\n')
const {newTiming,consumePoints}=Function(src+'; return {newTiming,consumePoints}')()
const key=p=>p.clock?.split?p.clock.group+'#'+p.dir:JSON.stringify([p.a.id,p.b.id,...(p.points||[p.extra?.id])])
const clock=newTiming(()=>4)
const run=units=>clock.queue(units,()=>true,key,new Map())
const a={id:'a',side:0,target:'b',move:'挥砍【交锋】【速度+2】',kind:'交锋'}
const b={id:'b',side:1,target:'a',move:'突袭',kind:'交锋'}
assert.equal(run([a,b])[0].clock.speed,6)
b.move='重击【不可阻挡】'
let events=run([a,b])
assert.deepEqual(events.map(x=>x.dir),['a','b'])
assert.equal(new Set(events.map(key)).size,2)
a.move='平砍';b.move='刺击'
events=run([a,b])
assert(events.every(e=>e.clock.parallel))
clock.reorder(events.map(p=>({...p,key:key(p)})),key(events[1]),-1)
assert.equal(run([a,b])[0].dir,'b')
clock.reset()
a.move='仪式【仪式性攻击】【速度+2】'
assert.equal(run([a,b])[1].clock.speed,1)
a.target=''
b.target='a'
b.extra=[{id:'two',target:'c',move:'重击【交锋】'}]
const unit=(id,n)=>({id,side:0,kind:'拦截',target:'b',aim:'two',move:'截击【交锋】',speedBonus:n})
const units=[a,b,{id:'c',side:0},unit('x',0),unit('y',1),unit('z',2)]
events=run(units)
assert.equal(events.filter(e=>e.intercept).length,1)
const clash=events.find(e=>e.intercept)
assert.equal(clash.a.id,'z')
assert.equal(clash.points[1],'two')
assert.equal(events.find(e=>e.dir==='b').a.id,'a')
assert.equal(events.filter(e=>e.dir==='a').length,2)
clock.fixed.set(clash.clock.slots[0].id,4)
assert.equal(run(units).find(e=>e.intercept).a.id,'y')
units.at(-1).speedBonus=1
clock.fixed.clear()
const challenger=run(units).find(p=>p.a.id==='z').clock.slots[0]
assert(challenger.claim&&challenger.missed)
clock.claims.set(challenger.claim,challenger.id)
assert.equal(run(units).find(e=>e.intercept).a.id,'z')
units.at(-1).speedBonus=0
units.at(-2).speedBonus=0
assert(!run(units).some(e=>e.intercept))
consumePoints(clash)
assert.equal(b.target,'a')
assert.equal(b.extra.length,0)
console.log('PASS timing: speed, modifiers, split, bypass, ties, ritual, strict intercept, fastest claimant, second slot')
