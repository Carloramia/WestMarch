'use strict'
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')
const {spawnSync} = require('node:child_process')
const {compile} = require('./compile.cjs')
const {unpack} = require('./unpack.cjs')
const {bossRuleSpec: spec} = require('./boss-schema.js')

const sample = require('../assets/draft.json')
const {script, encounters} = compile(sample)
const test = unpack(script)
assert.deepEqual(test.warnings, [])
assert.deepEqual(compile(test.draft).script, script)
const bossSample = require('../assets/boss.json')
const bossFile = compile(bossSample).script
assert.deepEqual(unpack(bossFile).draft.遭遇[0].Boss,bossSample.遭遇[0].Boss)
const boss = bossFile.scenes[0].boss
const settlementSample = require('../assets/settlement.json')
const units=compile(require('../assets/units.json')).script
assert.deepEqual(compile(unpack(units).draft).script,units)
const invalidUnit=structuredClone(units)
invalidUnit.scenes[0].monsters[1].reaction.spent=2
assert.throws(()=>unpack(invalidUnit),/第 1 场.*反应点格式/)
const react = require('../assets/reaction.json')
const managed=compile(react).script
assert.deepEqual(unpack(managed).draft.遭遇[0].Boss,react.遭遇[0].Boss)
assert.equal(unpack(managed).draft.演出边界,'仅战斗')
assert(!Object.hasOwn(test.draft,'演出边界'))
for(const bad of [null,[],['free'],false,'__proto__','bad'])assert.throws(()=>unpack({...managed,stagePolicy:bad}),/剧本.stagePolicy/)
for(const key of ['base','large','mode']){
  const file=structuredClone(managed)
  delete file.scenes[0].boss.reaction[key]
  assert.throws(()=>unpack(file),/第 1 场.boss.*反应点缺少/)
}
managed.stagePolicy='free'
managed.scenes[0].boss.reaction={base:0,mode:'manual',large:true}
managed.scenes[0].boss.settlement={...spec.defaults}
assert.deepEqual(unpack(managed).draft.遭遇[0].Boss.反应点,{基础:0,模式:'手动',大型及以上:true})
assert.equal(unpack(managed).draft.演出边界,'自由演出')
assert.deepEqual(compile(unpack(managed).draft).script,managed)
const autoFile = compile(settlementSample).script
assert.deepEqual(unpack(autoFile).draft.遭遇[0].Boss, settlementSample.遭遇[0].Boss)
const autoBoss = autoFile.scenes[0].boss
const settings = autoBoss.settlement
for (const [key, {options}] of Object.entries(spec.settlement)) {
  for (const value of options ? Object.keys(options) : [false,true]) {
    autoBoss.settlement = {...settings, [key]:value}
    assert.deepEqual(compile(unpack(autoFile).draft).script,autoFile)
  }
  delete autoBoss.settlement[key]
  assert.throws(()=>unpack(autoFile), /第 1 场.boss.*结算缺少/)
}
autoBoss.settlement = {...settings, unknown:true}
assert.throws(()=>unpack(autoFile), /第 1 场.boss.*结算格式/)
autoBoss.settlement = {...settings, review:'false'}
assert.throws(()=>unpack(autoFile), /第 1 场.boss.*逐次复核/)
boss.notes = ''
boss.rules = Object.keys(spec.effect).map((effect,i)=>({
  name:'占位'+i,when:spec.allowed[effect].at(-1),condition:Object.keys(spec.condition)[i%6],
  effect,amount:effect==='note'?0:effect==='resist'?-0.75:1,note:i?'':'仅供主持人\n校对'
}))
assert.deepEqual(compile(unpack(bossFile).draft).script,bossFile)
boss.rules[0].amount = 0.75
assert.throws(()=>unpack(bossFile),/第 1 场.boss.*规则\[1\].*整数/)
boss.rules[0].amount = 2
boss.rules[0].extra = '需保留的手调'
assert.throws(()=>unpack(bossFile),/规则\[1\].*不受支持/)
assert.deepEqual(test.draft.遭遇[0].步骤[0].天气, sample.遭遇[0].步骤[0].天气)
assert.equal(test.draft.遭遇[0].步骤[1].提词, sample.遭遇[0].步骤[1].提词)
assert.equal(test.draft.遭遇[0].步骤[1].试演秒数, 0)
assert.equal(test.draft.遭遇[0].步骤[1].待复查, true)
assert.equal(test.draft.遭遇[0].步骤[1].主角, '占位单位#2')
assert.equal(test.draft.遭遇[0].暂停.参与者, '占位单位#2')
assert.throws(() => unpack(encounters[0]), /private\.json/)
assert.throws(() => unpack({format:'westmarch/handoff-1',script:bossFile}), /进度交接/)
assert.throws(() => unpack({format:'westmarch/handoff-2',script:autoFile}), /进度交接/)
const branching = require('../assets/branching.json')
const routed = compile(branching).script
const roundTrip = unpack(routed)
assert.deepEqual(roundTrip.warnings, [])
assert.deepEqual(compile(roundTrip.draft).script, routed)
assert.deepEqual(roundTrip.draft.遭遇[0].步骤, branching.遭遇[0].步骤)
assert.deepEqual(roundTrip.draft.遭遇[0].去向, branching.遭遇[0].去向)
assert.deepEqual(roundTrip.draft.遭遇[1].前置, branching.遭遇[1].前置)
assert.equal(roundTrip.draft.遭遇[1].模式, '战斗')
const revised = structuredClone(routed)
revised.scenes[0].plan.steps[1].clue.text = '修订后私密线索'
revised.scenes[0].plan.steps[0].seconds = 60
revised.scenes[3].route = {requires:[], options:[]}
assert.deepEqual(compile(unpack(revised).draft).script, revised)
for (const [edit, expected] of [
  [p => { p.route.mode = 'unknown' }, /route.mode/],
  [p => { p.route.options[0].to = '旧名称' }, /前往/],
  [p => { p.route.options[0].extra = true }, /options\[1\].extra/],
  [p => { p.plan.steps[1].clue.target = '某人' }, /clue.target/],
  [p => { p.plan.steps[1].clue.text = '' }, /私密线索.正文/]
]) {
  const input = structuredClone(routed)
  edit(input.scenes[0])
  assert.throws(() => unpack(input), expected)
}

// Macro names, custom layers, audio and all pause predicates retain their identity.
for (const 暂停 of [
  {条件:'指定单位', 参与者:'占位单位#1', 重复:true}, {条件:'第N组', 阈值:2},
  {条件:'总点上限', 阈值:-99, 参与者:'占位单位#1'}, {条件:'同点'}
]) {
  const edited = structuredClone(sample)
  const scene = edited.遭遇[0]
  scene.暂停 = 暂停
  scene.队形 = '纵队'
  scene.名单.push({名称:'占位#乙', 数量:2, 公开效果:'占位效果', 公开能力:'占位能力'})
  scene.步骤.push({标题:'占位步骤', 主角:'占位#乙#2', 命中特效:'墨迹', 布景:'干花笔记'})
  const old = compile(edited).script
  const host = structuredClone(old)
  host.scenes[0].monsters.reverse()
  assert.deepEqual(compile(unpack(host).draft).script, old)
  assert.equal(host.scenes[0].monsters[0].name,'占位#乙')
}

const editor = structuredClone(script)
const scene = editor.scenes[0], [a, b, c] = scene.plan.steps
scene.monsters[0].art = ''
a.title = '重命名步骤'
a.memo = '校对甲\n校对乙'
a.cue.actor = a.cue.caption = a.cue.effect = a.cue.link = ''
delete a.cue.front.official
b.cue = null
b.profile = null
c.cue.front = null
c.flagged = false
delete c.cue.layers
const restored = unpack(editor)
assert.equal(restored.warnings.length, 1)
assert.match(restored.warnings[0], /第 1 场第 1 步.*name/)
const expected = structuredClone(script)
expected.scenes[0].plan.steps[0].title = expected.scenes[0].plan.steps[0].cue.name = a.title
expected.scenes[0].plan.steps[0].memo = a.memo
assert.deepEqual(compile(restored.draft).script, expected)

for (const [mutate, reason] of [
  [s => { s.monsters[0].art = 'id' }, /monsters\[1\].art/],
  [s => { s.rows[0].count = 1 }, /步骤\[2\].主角/],
  [s => { s.pauseRule.only = 'id' }, /pauseRule.only/],
  [s => { s.plan.steps[0].cue.front.map = 'id' }, /第 1 场第 1 步.cue.front/],
  [s => { s.plan.steps[0].cue.effect = '墨迹' }, /steps\[1\].cue.effect/],
  [s => { s.plan.steps[0].cue.preset = '干花笔记' }, /第 1 场第 1 步.cue.layers/],
  [s => { s.plan.steps[0].cue.stage = false }, /第 1 场第 1 步.cue.slot/],
  [s => { s.plan.steps[1].actor = '@spawn:bad' }, /第 1 场第 2 步.actor/],
  [s => { s.plan.steps[1].newFlag = true }, /steps\[2\].newFlag/],
  [s => { s.plan.steps[2].cue = {} }, /第 1 场第 3 步.cue.preset/],
  [s => { s.profiles.push({key:'local'}) }, /profiles/]
]) {
  const file = structuredClone(script)
  mutate(file.scenes[0])
  assert.throws(() => unpack(file), reason)
}

const tmp = fs.realpathSync(os.tmpdir())
const dir = fs.mkdtempSync(path.join(tmp, 'waijing-unpack-'))
try {
  const target = path.join(dir, '修订 稿', '草稿.json')
  const source = path.join(dir, 'private.json')
  const run = () => spawnSync(process.execPath, [path.join(__dirname, 'unpack.cjs'), source, target], {cwd:dir, encoding:'utf8'})
  fs.writeFileSync(source, '{}')
  assert.notEqual(run().status, 0)
  assert(!fs.existsSync(target))
  fs.writeFileSync(source, '\ufeff' + JSON.stringify(editor))
  const success = run()
  assert.equal(success.status, 0, success.stderr)
  assert.match(success.stderr, /快照/)
  const contents = fs.readFileSync(target, 'utf8')
  assert.deepEqual(JSON.parse(contents), restored.draft)
  assert.notEqual(run().status, 0)
  assert.equal(fs.readFileSync(target, 'utf8'), contents)
} finally {
  assert.equal(path.dirname(fs.realpathSync(dir)), tmp)
  assert(path.basename(dir).startsWith('waijing-unpack-'))
  fs.rmSync(dir, {recursive:true})
}
console.log('PASS editable host packages, canonical defaults, stage policy, private unit templates, Boss reactions, rules and settlement, branches, dialogue, clues, notes, weather, audio, pause, deployment, unsupported edits and overwrite protection')
