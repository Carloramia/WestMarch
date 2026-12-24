'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict')
const sixCards=Function(fs.readFileSync(__dirname+'/map-orders.js','utf8').split('const ordersKey=')[0]+';return sixCards')()
const options=Array.from({length:6},(_,n)=>({name:'技能'+n,range:'近战'}))
for(let count=1;count<=3;count++){
 const u={id:'x'+count,extra:Array(count-1).fill({})}
 const hand=i=>sixCards(u,'a',options,i).hand.map(c=>c.card)
 for(let n=0;n<200;n++){
  const choices=Array.from({length:count},(_,i)=>hand(i))
  assert.equal(new Set(choices.flat()).size,2*count)
  const used=choices.map((h,i)=>h[(i+n)%2])
  const kept=choices.map((h,i)=>h[1-(i+n)%2])
  sixCards(u,'a',options).deal(count,used)
  assert.equal(u.six.cards.slice().sort().join(''),'012345')
  kept.forEach((id,i)=>assert(hand(i).includes(id)))
  assert(!JSON.stringify(u).includes('技能'))
 }
}
console.log('PASS 600 hands, per-slot retention, shuffle and discard, no duplicated cards')
