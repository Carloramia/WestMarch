const assert=require('node:assert/strict')
const src=require('node:fs').readFileSync(__dirname+'/field.js','utf8')
const r=Function(src+';return fieldRules()')()
const a={id:'a',side:0},b={id:'b',side:1}
const pos=id=>({x:id==='a'?0:100,y:0}),p=x=>({x,y:0})
const wall={a:{x:50,y:-10},b:{x:50,y:10},type:'wall'}
const cover={...wall,type:'cover'}
const shot=(name,terrain=[],source='前排',target='前排')=>r.attack(p(0),p(3000),r.option(a,name),terrain,source,target)
assert(!shot('默认攻击').error)
assert(shot('默认攻击',[],'后排').error)
assert(shot('默认攻击',[],'前排','后排').error)
assert(!shot('长柄',[],'后排').error)
assert(shot('长柄',[],'后排','后排').error)
assert(!shot('远程攻击',[],'后排','后排').error)
assert(shot('回声 射程 5',[cover]).cover)
assert(shot('远程攻击',[wall]).error)
assert(!shot('默认攻击',[cover]).cover)
for(const side of [0,1]){
 const left={...a,side},right={...b,side},team=[left,right]
 assert.equal(r.rank(left,team,pos,100),side?'前排':'后排')
 assert.equal(r.rank(right,team,pos,100),side?'后排':'前排')
 assert.equal(r.rank(left,team,pos,101),'前排')
 assert.equal(r.rank({...left,row:'后排'},team,pos,101),'后排')
}
console.log('PASS mirrored ranks, reach, cover, wall, legacy skill')
