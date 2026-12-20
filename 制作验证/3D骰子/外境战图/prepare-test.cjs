'use strict'
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const src=['skills/waijing-script/scripts/boss-schema','vitals','monsters','archive','prepare']
 .map(n=>readFileSync(__dirname+'/'+n+'.js','utf8')).join('\n')
const {prepareEncounter,editablePreparation,castSlot}=new Function('crypto',src+'\nreturn {prepareEncounter,editablePreparation,castSlot}')(require('node:crypto'))
const presets={暮:[1,2,3,4]},motifs=['无','余音']
const initial={name:'关口',shape:'rank',rows:[{name:'守卫',hp:'6',count:2,base:1,mod:1,large:false,mode:'auto',rules:[{when:'hurt',then:'ask',bonus:1}]}],
 lines:'第一句\n第二句',actor:castSlot('守卫',1),effect:'余音',memo:'主持人提词',pause:true,
 cue:{name:'暮',preset:'暮',stage:true,layers:[1,2,3,4],front:null}}
const book=prepareEncounter({},initial).next
const plan=book.encounters[0],before=structuredClone(book)
const simple=(p=plan,b=book)=>editablePreparation(b,p,presets,motifs)
const form=simple()
assert.equal(form.actor,initial.actor)
assert.equal(form.lines,initial.lines)
assert.equal(form.preset,'暮')
assert.equal(form.shape,'rank')
assert(form.pause)
assert.deepEqual(prepareEncounter(book,{...form,cue:initial.cue},plan).next,book)
const edit=prepareEncounter(book,{...form,actor:'',rows:[],pause:false,lines:'只演出'},plan).next
assert.equal(edit.encounterId,plan.id)
assert.deepEqual(edit.packs,[])
assert(!edit.pauseRules[plan.id])
assert.deepEqual(edit.monsters,book.monsters)
assert.deepEqual(book,before)
const copy=prepareEncounter(book,{...form,copy:true,cue:initial.cue},plan).next
assert.equal(copy.encounters[1].name,'关口 (2)')
assert.deepEqual(copy.encounters[0],plan)
assert.deepEqual(copy.packs[0],book.packs[0])
assert.equal(copy.monsters.length,1)
assert.deepEqual(copy.pauseRules[copy.encounterId],book.pauseRules[plan.id])
assert.throws(()=>prepareEncounter(copy,{...form,name:copy.encounters[1].name},plan),/同名遭遇/)
assert.throws(()=>prepareEncounter(book,{...form,rows:[{source:'守卫',count:1}]},plan),/重选开场主角/)
assert.deepEqual(book,before)
// Specialized data must never be silently reduced to the quick form.
for(const extra of [{boss:{}},{route:{}},{other:'保留'}])assert.equal(simple({...plan,...extra}),null)
for(const extra of [{title:'独立标题'},{hold:true},{clue:{}},{flagged:true},{seconds:5},{motif:'蝶翼'},
 {profile:'阶段引用'},{cue:{...initial.cue,slot:3}},{cue:{...initial.cue,layers:[2,3,4,5]}}]){
 assert.equal(simple({...plan,steps:[{...plan.steps[0],...extra}]}),null)
}
assert.equal(simple({...plan,steps:[plan.steps[0],{...plan.steps[1],memo:'第二步提词'}]}),null)
assert.equal(simple(plan,{...book,scriptBooks:[{scenes:[plan.id]}]}),null)
assert.equal(simple(plan,{...book,pauseRules:{[plan.id]:{type:'actor',actor:'A'}}}),null)
const combat=prepareEncounter({},{...initial,lines:'',actor:'',memo:'',cue:null,effect:''}).next
assert.equal(simple(combat.encounters[0],combat).lines,'')
console.log('PASS quick edit: round trip, cast-only, copy, clear, stale actor, duplicate name, protected scenes')
