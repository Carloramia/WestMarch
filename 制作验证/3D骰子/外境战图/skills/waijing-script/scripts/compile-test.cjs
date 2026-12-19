'use strict'
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const os = require('node:os')
const {spawnSync} = require('node:child_process')
const {compile, parse, report} = require('./compile.cjs')

const sample = path.resolve(__dirname, '../assets/draft.json')
const raw = fs.readFileSync(sample, 'utf8')
const draft = parse(Buffer.from('\ufeff' + raw))
const {script, encounters} = compile(draft)
const [one, two] = script.scenes
const [first, second, third] = one.plan.steps
assert.equal(script.format, 'westmarch/script-1')
assert.equal(script.scenes.length, 2)
assert.equal(one.shape, 'rank')
assert.equal(first.rehearseSeconds, 2)
assert(first.cue.stage)
assert.deepEqual(first.cue.front, {kind: '雨幕', screen: true, map: '', official: false, angle: 135, wind: 25, density: 50})
assert.deepEqual(third.cue.layers, [0, 0, 0, 0])
assert.equal(second.actor, '@spawn:["占位单位",1]')
assert.equal(second.rehearseSeconds, 0)
assert.equal(second.cue, undefined)
assert.equal(second.flagged, true)
assert.equal(second.memo, draft.遭遇[0].步骤[1].提词)
assert.equal(one.pauseRule.only, second.actor)
assert.equal(one.pauseRule.actor, '')
assert.equal(one.pauseRule.n, 2)
assert.equal(two.plan.steps[0].cue.slot, 1)
assert.equal(two.plan.steps[0].cue.bed, 1)
assert.equal(two.plan.steps[1].cue.slot, -1)
assert.equal(two.plan.steps[1].cue.bed, 0)
assert(!two.plan.steps[1].cue.stage)
assert.equal(encounters[0].plan.steps[1].rehearseSeconds, 0)
assert.equal(encounters[0].format, 'westmarch/encounter-1')
assert.doesNotMatch(JSON.stringify(encounters), /memo|flagged|pauseRule|占位提词/)
assert.doesNotMatch(report(script), /占位提词/)
assert.match(report(script), /占位场景甲.*点差 ≤ 2 · 占位单位 #2 · 一次/)
assert.match(report(script), /占位场景乙.*干花笔记 · 夜风/)
const checklist = report(script).split('## 播出核对单')[1]
assert.match(checklist, /仅在本机生效/)
assert.equal((checklist.match(/^### 第 /gm) || []).length, 2)
assert.match(checklist, /预备.*2 秒 · 有提词.*「占位字幕 A」.*图层 25\/0\/0\/0.*全屏雨幕 135° 风力 25 密度 50.*沿用声音/)
assert.match(checklist, /登场.*手动推进 · 待复查 · 有提词.*占位单位 #2.*「占位字幕 B」.*沿用现场.*登场特效 · 余音/)
assert.match(checklist, /换场.*「占位字幕 D」.*清除天气.*干花笔记 · 夜风/)
assert.match(checklist, /收束.*不显示字幕.*停止配乐 · 关闭环境声/)
const edited = structuredClone(draft)
const scene = edited.遭遇[0]
scene.名单[0].名称 = '甲|乙'
scene.暂停.参与者 = '甲|乙#2'
scene.步骤[0].公开字幕 = '<测试>|表头\n[下一行](示意)'
scene.步骤[0].标题 = '*校对*'
Object.assign(scene.步骤[1], {主角:'甲|乙#2', 公开字幕:'', 提词:'私密占位内容', 命中特效:'墨迹'})
const special = report(compile(edited).script)
assert.match(special, /&#42;校对&#42;.*&#60;测试&#62;&#124;表头<br>&#91;下一行&#93;&#40;示意&#41;/)
assert.match(special, /甲&#124;乙 #2.*仅显示登场名.*命中特效 · 墨迹/)
assert.doesNotMatch(special, /私密占位内容|占位提词|<测试>|甲\|乙/)
assert.deepEqual(draft, JSON.parse(raw))

function variation(fn) {
  const doc = structuredClone(draft)
  fn(doc.遭遇[0], doc.遭遇[0].步骤[0])
  return compile(doc).script.scenes[0]
}
const actor = variation(scene => { scene.暂停 = {条件:'指定单位', 参与者:'占位单位#1', 重复:true} })
assert.deepEqual(actor.pauseRule, {type:'actor', actor:'@spawn:["占位单位",0]', only:'', n:1, repeat:true})
const muted = variation((scene, step) => { delete step.公开字幕 })
assert.equal(muted.plan.steps[0].caption, '')
assert(!muted.plan.steps[0].caption.includes(first.memo))
assert.equal(variation(scene => { scene.暂停 = {条件:'总点上限', 阈值:-99} }).pauseRule.n, -99)
assert.equal(variation(scene => { scene.暂停 = {条件:'同点'} }).pauseRule.type, 'tie')
assert.equal(variation(scene => { scene.暂停 = {条件:'第N组', 阈值:1} }).pauseRule.n, 1)
assert.throws(() => parse(Buffer.from('{"标题":"a","\\u6807题":"b"}')), /重复字段/)
assert.throws(() => compile(JSON.parse('{"__proto__":{}}')), /不支持字段/)
for (const [edit, expected] of [
  [(s, t) => { t.字幕 = '内容' }, /不支持字段/],
  [(s, t) => { t.公开字幕 = '中'.repeat(45) }, /公开字幕/],
  [(s, t) => { t.提词 = '中'.repeat(361) }, /提词/],
  [(s, t) => { t.待复查 = '是' }, /true/],
  [(s, t) => { t.试演秒数 = 4 }, /试演秒数/],
  [(s, t) => { t.主角 = '占位单位#3' }, /主角/],
  [(s, t) => { t.配乐 = '干花笔记' }, /环境声/],
  [(s, t) => { t.环境声 = '夜风' }, /配乐/],
  [(s, t) => { t.特效 = '未知' }, /特效/],
  [(s, t) => { t.命中特效 = '烛火' }, /指定主角/],
  [(s, t) => { t.天气.风力 = 120 }, /风力/],
  [(s, t) => { t.天气.类型 = '未知' }, /类型/],
  [(s, t) => { t.天气.地图 = '伪造地图' }, /不支持字段/],
  [(s, t) => { t.布景 = [1, 2, 3] }, /布景/],
  [(s, t) => { delete t.布景 }, /布景/],
  [s => { s.暂停.阈值 = -1 }, /阈值/],
  [s => { s.暂停 = {条件:'指定单位'} }, /参与者/],
  [s => { s.名单[0].数量 = 21 }, /数量/],
  [s => { s.名单[0].拼点加值 = '1' }, /拼点加值/],
  [s => { s.名单[0].耐久 = '7/6' }, /耐久/],
  [s => { s.名单.push(s.名单[0]) }, /重复/],
  [s => { s.步骤 = [{标题:'占位', 提词:'私密'}] }, /纯提词/]
]) assert.throws(() => variation(edit), expected)

// Exercise path handling and non-overwrite behavior from an unrelated working directory.
const tmp = fs.realpathSync(os.tmpdir())
const work = fs.mkdtempSync(path.join(tmp, 'waijing-compile-'))
try {
  const folder = path.join(work, '带空格的 目录')
  const run = input => spawnSync(process.execPath, [path.join(__dirname, 'compile.cjs'), input, folder], {cwd: work, encoding:'utf8'})
  fs.writeFileSync(path.join(work, 'bad.json'), '{}')
  assert.notEqual(run('bad.json').status, 0)
  assert(!fs.existsSync(folder))
  const success = run(sample)
  assert.equal(success.status, 0, success.stderr)
  const read = file => fs.readFileSync(path.join(folder, file), 'utf8')
  assert.deepEqual(JSON.parse(read('private.json')), script)
  assert.deepEqual(JSON.parse(read('encounter-01.json')), encounters[0])
  assert.deepEqual(JSON.parse(read('encounter-02.json')), encounters[1])
  assert.equal(read('report.md'), report(script))
  assert.notEqual(run(sample).status, 0)
  assert.deepEqual(JSON.parse(read('private.json')), script)
} finally {
  assert.equal(path.dirname(fs.realpathSync(work)), tmp)
  assert(path.basename(work).startsWith('waijing-compile-'))
  fs.rmSync(work, {recursive:true})
}
console.log('PASS script compilation, private notes, actor ordinals, climate, music, pause, field checks and CLI round trip')
