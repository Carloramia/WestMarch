const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {compile}=require('./skills/waijing-script/scripts/compile.cjs')
const {unpack}=require('./skills/waijing-script/scripts/unpack.cjs')
const src=['skills/waijing-script/scripts/boss-schema','reactions','vitals','monsters','encounter','story','archive','script-desk'].map(f=>readFileSync(__dirname+'/'+f+'.js','utf8')).join('\n')
const {mergeScript,mergeEncounter,scriptSnapshot,checkStoryAssignments,portableEncounter,withSpawnReactions,validateArchive}=new Function('crypto',src+'\nreturn {mergeScript,mergeEncounter,scriptSnapshot,checkStoryAssignments,portableEncounter,withSpawnReactions,validateArchive}')(require('node:crypto'))
const load=(file,book={})=>mergeScript(file,book,[])
const snapshot=r=>scriptSnapshot(r.script,r.next,[])

// The local library needs a rename, but the natural suffix is a real template in the next scene.
const scene=(标题,names)=>({标题,名单:names.map(名称=>({名称,拼点加值:1})),
 步骤:names.map(n=>({标题:'登场',主角:n+'#1'})),暂停:{条件:'指定单位',参与者:names[0]+'#1'}})
const original={monsters:[{name:'乙',mod:0}]}
const {script,encounters}=compile({标题:'占位',遭遇:[scene('一',['乙']),scene('二',['乙','乙 (2)'])]})
const imported=load(script,original)
const [a,b]=snapshot(imported).scenes
assert.deepEqual(b.rows.map(r=>r.name),['乙 (3)','乙 (2)'])
assert.equal(a.plan.steps[0].actor,b.plan.steps[0].actor)
assert.equal(b.pauseRule.actor,b.plan.steps[0].actor)
assert.notEqual(b.plan.steps[0].actor,b.plan.steps[1].actor)
assert.equal(unpack(snapshot(imported)).draft.遭遇[1].步骤[0].主角,'乙 (3)#1')
assert.equal(original.monsters.length,1)
const solo=structuredClone(encounters[0]),step=solo.plan.steps[0]
step.cue={name:'快照',stage:true,preset:'无动效',actor:step.actor}
step.actor=''
const single=mergeEncounter(solo,original)
assert.equal(single.next.encounters[0].steps[0].cue.actor,'@spawn:["乙 (2)",0]')

// A standalone combat roster needs no dummy caption. Script volumes still require cues.
const combatOnly={...solo,plan:{...solo.plan,steps:[]}}
assert.deepEqual(mergeEncounter(combatOnly,{}).next.packs[0].rows,combatOnly.rows)
assert.throws(()=>mergeEncounter({...combatOnly,rows:[]},{}))
assert.throws(()=>mergeEncounter(combatOnly,{},undefined,undefined,true))

const routed=compile(require('./skills/waijing-script/assets/branching.json')).script
const first=load(routed)
// Removing the only writer would strand both branches, even if another imported copy still has it.
assert.throws(()=>checkStoryAssignments(first.next.encounters.slice(1)),/缺少可设置前置条件/)
assert.throws(()=>load({...routed,scenes:routed.scenes.slice(1)},first.next),/缺少可设置前置条件/)
const conflict=structuredClone(routed)
conflict.scenes[1].route.requires.push({key:'路线',value:'乙'})
assert.throws(()=>load(conflict),/互相冲突/)
for(const name of ['甲'.repeat(64),'甲'.repeat(59)+'🎭'+'乙'.repeat(3)]){
 const file={...routed,name}
 const duplicate=load(file,load(file).next)
 assert(duplicate.duplicate)
 assert.equal(duplicate.script.name,'甲'.repeat(name.includes('🎭')?59:60)+' (2)')
 const draft=unpack(snapshot(duplicate)).draft
 assert.equal(draft.标题,duplicate.script.name)
 assert.equal(draft.遭遇[0].去向[0].前往,draft.遭遇[1].标题)
}
// Ordinary reactions stay private. Copies of one template must each get their own budget.
const sample=compile(require('./skills/waijing-script/assets/units.json'))
const importedUnits=load(sample.script),saved=snapshot(importedUnits)
assert.deepEqual(compile(unpack(saved).draft).script,sample.script)
const {packs,encounters:plans,monsters}=importedUnits.next
const templates=packs[0].rows.flatMap(r=>Array(r.count).fill(monsters.find(m=>m.name===r.name)))
const units=templates.map((m,i)=>({id:'actor'+i}))
const book=withSpawnReactions({},templates,units)
assert.deepEqual(book.reactions.map(r=>[r.id,r.mode,r.base,r.large]),[
 ['actor0','auto',1,false],['actor1','auto',1,false],['actor2','manual',2,false],['actor3','auto',1,true]])
book.reactions[0].spent++
assert.equal(book.reactions[1].spent,0)
assert(units.every(u=>Object.keys(u).length===1))
assert(!portableEncounter(plans[0],packs[0],monsters).monsters.some(m=>m.reaction))
assert(!mergeEncounter(sample.script.scenes[0],{}).next.monsters.some(m=>m.reaction))
const gmArchive={format:'westmarch/3.5',gm:true,notes:{},songs:[],slots:[],book}
assert.deepEqual(validateArchive(gmArchive,true).book,book)
assert(!Object.hasOwn(validateArchive({...gmArchive,gm:false},false).book,'reactions'))
assert.throws(()=>validateArchive({...gmArchive,book:{reactions:[...book.reactions,book.reactions[0]]}},true),/存档格式/)
const copy=load(sample.script,{monsters:[{...sample.script.scenes[0].monsters[0],reaction:{mode:'manual',base:1,large:false}}]})
assert.equal(copy.next.encounters[0].steps[0].actor,'@spawn:["占位守卫 (2)",0]')
assert.equal(copy.next.monsters[0].reaction.mode,'manual')
assert.equal(copy.next.monsters[1].reaction.mode,'auto')
console.log('PASS script aliases, cast bindings, prerequisites, branch round trips, private reaction templates and independent unit budgets')
