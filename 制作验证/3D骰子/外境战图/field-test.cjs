const assert=require('node:assert/strict')
const src=require('node:fs').readFileSync(__dirname+'/field.js','utf8')
const r=Function(src+';return fieldRules()')()
const a={id:'a',side:0},b={id:'b',side:1}
const pos=id=>({x:id==='a'?0:100,y:0}),p=x=>({x,y:0})
const wall={a:{x:50,y:-10},b:{x:50,y:10},type:'wall'}
const cover={...wall,type:'cover'}
const shot=(name,terrain=[])=>r.attack(p(0),p(3000),r.option(a,name),terrain)
assert.equal(r.menuLabel(r.option(a,'持握雷霆 · 远程')),'持握雷霆 · 远程')
assert.equal(r.menuLabel(r.option(a,'远程攻击')),'远程攻击 · 远程')
assert.equal(r.menuLabel(r.option(a,'防御')),'防御 · 反应 1 · 挡 3')
for(const name of ['默认攻击','长柄','远程攻击']){
 assert.deepEqual(shot(name),{error:'',cover:false})
 assert.equal(shot(name,[wall]).error,'阻挡')
}
assert.equal(shot('防御').error,'防御无需连线')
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

const guards=Function(src+';return {guardAmount,guardLimit}')()
for(const tier of [9,8,7,6]){
 assert.equal(guards.guardAmount({tier,guard:true}),12-tier)
 assert.equal(guards.guardAmount({tier,guard:false}),0)
}
