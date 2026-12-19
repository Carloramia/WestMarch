const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {compile}=require('./skills/waijing-script/scripts/compile.cjs')
const {unpack}=require('./skills/waijing-script/scripts/unpack.cjs')
const src=['vitals','monsters','encounter','story','archive','script-desk'].map(f=>readFileSync(__dirname+'/'+f+'.js','utf8')).join('\n')
const {mergeScript,mergeEncounter,scriptSnapshot,checkStoryAssignments}=new Function('crypto',src+'\nreturn {mergeScript,mergeEncounter,scriptSnapshot,checkStoryAssignments}')(require('node:crypto'))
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
console.log('PASS script aliases, cast bindings, prerequisites, bounded duplicate titles and branch round trips')
