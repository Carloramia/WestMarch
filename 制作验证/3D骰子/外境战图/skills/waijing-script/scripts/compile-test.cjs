'use strict'
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const os = require('node:os')
const {spawnSync} = require('node:child_process')
const {compile, parse, report} = require('./compile.cjs')
const {bossRuleSpec: spec, validBoss} = require('./boss-schema.js')

const sample = path.resolve(__dirname, '../assets/draft.json')
const raw = fs.readFileSync(sample, 'utf8')
const draft = parse(Buffer.from('\ufeff' + raw))
const {script, encounters} = compile(draft)
const [one, two] = script.scenes
const [first, second, third] = one.plan.steps
assert.equal(script.format, 'westmarch/script-1')
assert.equal(script.scenes.length, 2)
assert(!Object.hasOwn(script,'stagePolicy'))
for (const [label, code] of [['仅战斗','battle'],['自由演出','free']]) {
  const d = structuredClone(draft)
  d.演出边界 = label
  d.遭遇[1].模式 = '战斗'
  const c = compile(d)
  assert.equal(c.script.stagePolicy, code)
  assert.doesNotMatch(JSON.stringify(c.encounters), /stagePolicy|演出边界/)
  assert(report(c.script).includes('演出边界 · '+label))
  if (code === 'battle') {
    assert.match(report(c.script), /第 1 场 · 占位场景甲 · 主持人本机/)
    assert.match(report(c.script), /第 2 场 · 占位场景乙 · 可手动开战/)
  } else assert.doesNotMatch(report(c.script), /仅主持人推进/)
}
for(const bad of [null,'battle','战斗','__proto__',[],true])assert.throws(()=>compile({...draft,演出边界:bad}), /剧本.演出边界/)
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
const bossSample = require('../assets/boss.json')
const bossResult = compile(bossSample)
const boss = bossResult.script.scenes[0].boss
assert(validBoss(boss))
assert.equal(boss.rules[0].amount, 0.5)
assert.deepEqual(boss.rules[2], {name:'样例丙',when:'clash',condition:'blade',effect:'diePower',amount:-1})
assert.doesNotMatch(JSON.stringify(bossResult.encounters), /"boss"|占位首领|样例甲|主持人裁定/)
const bossReport = report(bossResult.script)
assert.match(bossReport, /拼点前 · 使用刀刃.*每骰威力 -1/)
assert.match(bossReport, /玩家数 ÷ 2 向上取整/)
assert.match(bossReport, /有备注.*手动发动 · 无条件.*人工提示/)
assert.doesNotMatch(bossReport, /独立样例|主持人裁定/)
assert(!Object.hasOwn(boss,'settlement'))
assert.match(bossReport, /未配置自动结算/)
function changeBoss(edit) {
  const input = structuredClone(bossSample)
  const b = input.遭遇[0].Boss
  edit(b, b.规则[0])
  return compile(input)
}
const sandbox = require('node:vm').createContext({})
const schema = fs.readFileSync(path.join(__dirname, 'boss-schema.js'), 'utf8')
for (let i=0;i<2;i++) require('node:vm').runInContext(schema,sandbox)
assert(!Object.hasOwn(boss,'reaction'))
const unitSample = require('../assets/units.json')
const units = compile(unitSample)
assert.deepEqual(units.script.scenes[0].monsters.map(m=>m.reaction), [
  {mode:'auto',base:1,large:false},{mode:'manual',base:2,large:false},{mode:'auto',base:1,large:true}
])
assert.deepEqual(units.script.scenes[0].rows.map(r=>r.count),[2,1,1])
assert.doesNotMatch(JSON.stringify(units.encounters), /reaction|反应点|自动|占位限制/)
assert.match(report(units.script), /名单反应点核对/)
assert.match(report(units.script), /占位守卫 \| 2 \| 自动 \| 1/)
assert.match(report(units.script), /占位巨像 .*大型及以上，不可反应/)
const template = 反应点 => {
  const d=structuredClone(unitSample)
  d.遭遇[0].名单[0].反应点=反应点
  return compile(d).script.scenes[0].monsters[0]
}
assert.deepEqual(template({基础:0}).reaction,{mode:'manual',base:0,large:false})
for(const bad of [{模式:'始终'},{基础:1.1},{大型及以上:'否'},{余量:3},null])assert.throws(()=>template(bad),/名单\[1\].反应点/)
const reactionSample = require('../assets/reaction.json')
const reactions = compile(reactionSample)
assert.deepEqual(reactions.script.scenes[0].boss.reaction,{mode:'auto',base:1,large:false})
assert.doesNotMatch(JSON.stringify(reactions.encounters), /"boss"|"reaction"|反应点|占位首领|占位限制/)
assert.match(report(reactions.script), /反应点 · 基础 1 · 自动/)
assert.match(report(reactions.script), /预约本轮结算/)
const withReaction = 反应点 => changeBoss(b => {b.反应点 = 反应点}).script
assert.deepEqual(withReaction({}).scenes[0].boss.reaction,{mode:'manual',base:1,large:false})
for(const [label,mode] of [['自动','auto'],['手动','manual']]) {
  for(const base of [0,1,99]) for(const large of [true,false]) {
    const file=withReaction({模式:label,基础:base,大型及以上:large})
    assert.deepEqual(file.scenes[0].boss.reaction,{mode,base,large})
    assert(sandbox.validBoss(file.scenes[0].boss))
    if(large)assert.match(report(file),/大型及以上，不可反应/)
  }
}
for(const bad of [null,[],true,'auto',{未知:1},{模式:'auto'},{模式:true},{基础:-1},{基础:100},{基础:1.2},{基础:'2'},{大型及以上:1},{大型及以上:'false'}]) {
  assert.throws(()=>withReaction(bad),/反应点/)
}
for(const bad of [null,{},[],{mode:'__proto__'},{mode:'自动'},{base:'1'},{base:-1},{base:100},{base:1.1},{large:0},{unknown:true}]) {
  const reaction=bad && Object.keys(bad).length ? {...spec.reactionDefaults,...bad} : bad
  assert(!sandbox.validBoss({...boss,reaction}))
}
const settlementSample = require('../assets/settlement.json')
const auto = compile(settlementSample)
const autoBoss = auto.script.scenes[0].boss
assert.deepEqual(autoBoss.settlement, {damage:'apply',base:'field',resistance:'reduction',order:'armor',rounding:'round',extras:'repeat',review:true})
assert.doesNotMatch(JSON.stringify(auto.encounters), /"boss"|settlement|占位首领|样例甲|自动扣耐久/)
assert.doesNotMatch(report(auto.script), /可丢弃/)
assert.match(report(auto.script), /自动扣耐久.*场地预伤.*减伤比例.*先护甲.*四舍五入.*转待裁/)
assert.match(report(auto.script), /额外攻击 追击原目标/)
const withSettlement = 结算 => changeBoss(b => {b.结算 = 结算}).script
const manualDefaults = {damage:'manual',base:'field',resistance:'reduction',order:'armor',rounding:'round',extras:'manual',review:true}
assert.deepEqual(withSettlement({}).scenes[0].boss.settlement, manualDefaults)
const advanced = withSettlement({伤害:'自动记录',伤害基数:'拼点威力',抗性含义:'承伤倍率',顺序:'先抗性',取整:'向下',额外攻击:'依次分配',逐次复核:false})
assert.deepEqual(advanced.scenes[0].boss.settlement,{damage:'record',base:'power',resistance:'multiplier',order:'resist',rounding:'floor',extras:'spread',review:false})
assert.match(report(advanced), /自动记录.*拼点威力.*承伤倍率.*先抗性.*向下取整.*不扣耐久/)
assert.match(report(advanced), /无生效抗性则按 1 倍/)
assert.match(report(advanced), /关闭逐次复核/)
for (const [key,{label, options}] of Object.entries(spec.settlement)) {
  const choices = options ? Object.entries(options) : [[true,true],[false,false]]
  for (const [id, value] of choices) {
    const candidate = withSettlement({[label]: value}).scenes[0].boss
    assert.deepEqual(candidate.settlement,{...manualDefaults,[key]:id})
    assert(sandbox.validBoss(candidate))
  }
  const partial = {...manualDefaults}
  delete partial[key]
  assert(!sandbox.validBoss({...boss,settlement:partial}))
  for (const bad of [null,0,'false','__proto__',[],{},['manual']]) {
    assert.throws(()=>withSettlement({[label]:bad}),new RegExp('结算.'+label))
    assert(!sandbox.validBoss({...boss,settlement:{...manualDefaults,[key]:bad}}))
  }
}
for (const bad of [null,[],true,'自动', {多余:true}, JSON.parse('{"__proto__":"x"}')]) {
  assert.throws(()=>withSettlement(bad),/结算/)
  assert(!validBoss({...boss,settlement:bad}))
}
assert(!validBoss({...boss,settlement:{...manualDefaults,extra:true}}))
for (const format of ['westmarch/handoff-1','westmarch/handoff-2']) assert.throws(()=>compile({format}),/进度交接/)
assert.equal(Object.keys(spec.effect).length,16)
for (const [effect, 效果] of Object.entries(spec.effect)) {
  for (const [when, 时机] of Object.entries(spec.when)) {
    const 数值 = effect==='note' ? 0 : 1
    const check = () => changeBoss(b => {
      b.规则=[{名称:'甲',效果,时机,条件:'祭典强化',数值}]
      if (effect==='stopReaction' && when==='use') b.规则.push({名称:'乙',效果:'换骰',时机,条件:'祭典强化',数值:1})
    })
    if (!spec.allowed[effect].includes(when)) { assert.throws(check,/时机/); continue }
    const compiled = check().script.scenes[0].boss
    assert(sandbox.validBoss(compiled))
    assert.deepEqual(compiled.rules[0],{name:'甲',effect,when,condition:'ritual',amount:数值})
  }
}
for (const [edit,expected] of [
  [b=>{b.名称=' '},/名称/],
  [b=>{b.说明='字'.repeat(1201)},/说明/],
  [b=>{b.规则=[]},/规则/],
  [b=>{b.规则=Array.from({length:33},(_,i)=>({...b.规则[0],名称:String(i)}))},/32/],
  [b=>{b.规则[1].名称=' 样例甲 '},/重复/],
  [b=>{b.规则[1].数值=0},/正整数/],
  [b=>{b.规则[2].数值=-0.1},/整数/],
  [b=>{b.规则[4].数值=1},/固定为 0/],
  [(b,r)=>{r.数值=-100},/数值/],
  [(b,r)=>{r.条件='指定敌人'},/条件/],
  [(b,r)=>{r.时机='每轮'},/时机/],
  [(b,r)=>{r.效果='旧伤'},/效果/],
  [(b,r)=>{r.备注='字'.repeat(241)},/备注/],
  [(b,r)=>{r.数值='2'},/数值/],
  [(b,r)=>{r.额外字段=true},/不支持字段/],
  [(b,r)=>Object.assign(r,{效果:'忽略旧伤',数值:2}),/固定为 1/],
  [(b,r)=>Object.assign(r,{效果:'下回合禁反应',时机:'手动发动',数值:1}),/搭配换骰/],
  [b=>{for(const r of b.规则.slice(0,2))Object.assign(r,{效果:'换骰',时机:'手动发动',数值:2})},/一条换骰/],
  [(b,r)=>Object.assign(r,{效果:'下回合禁反应',时机:'手动发动',数值:-1}),/固定为 1/]
]) assert.throws(()=>changeBoss(edit),expected)
assert(!('route' in script.scenes[0]))
const branching = require('../assets/branching.json')
const routed = compile(branching)
const [start, left, right, ending] = routed.script.scenes
assert.deepEqual(start.route, {mode:'story', options:[
  {label:'走甲路', to:'甲路', key:'路线', value:'甲'},
  {label:'走乙路', to:'乙路', key:'路线', value:'乙'}
]})
assert.deepEqual(left.route, {mode:'battle', requires:[{key:'路线', value:'甲'}], options:[{label:'汇合', to:'终点'}]})
assert.equal(right.route.options[0].to, ending.plan.name)
assert.deepEqual(ending.route, {mode:'story'})
const [line, wait] = start.plan.steps
assert.equal(line.seconds, 4)
assert.equal(line.rehearseSeconds, 2)
assert.equal(line.group, wait.group)
assert.equal(wait.hold, true)
assert.deepEqual(wait.clue, {title:'占位线索甲', text:'仅发送给指定玩家的占位文字。'})
assert.equal(routed.encounters[0].plan.steps[0].rehearseSeconds, 2)
assert.doesNotMatch(JSON.stringify(routed.encounters), /"route"|"hold"|"group"|"seconds"|"clue"|占位线索甲|仅发送给|走甲路|开场对白/)
const summary = report(routed.script)
assert.match(summary, /走甲路 → 甲路 · 路线＝甲/)
assert.match(summary, /试演 2 秒.*对白组 开场对白.*正式停留 4 秒/)
assert.match(summary, /有私密线索.*等回应/)
assert.doesNotMatch(summary, /占位线索甲|仅发送给|根据回应选择/)
function routeVariation(edit) {
  const copy = structuredClone(branching)
  const [a,b,c,d] = copy.遭遇
  edit(a,b,c,d,a.步骤[1])
  return compile(copy)
}
const joint = routeVariation((a,b,c,d) => {
  Object.assign(b.去向[0], {变量:'通行', 值:'许可'})
  d.前置 = [{变量:'路线', 值:'甲'}, {变量:'通行', 值:'许可'}]
  d.去向 = []
  delete d.模式
})
assert.deepEqual(joint.script.scenes.at(-1).route, {requires:[{key:'路线',value:'甲'},{key:'通行',value:'许可'}],options:[]})
for (const [edit, expected] of [
  [a => { a.模式 = '未知' }, /模式/],
  [a => { a.去向[0].前往 = '不存在' }, /前往/],
  [a => { a.去向[0].选项 = '  ' }, /选项/],
  [a => { delete a.去向[0].变量 }, /变量/],
  [a => { delete a.去向[0].值 }, /值/],
  [(a,b) => { b.前置[0].值 = '丙' }, /没有任何选项/],
  [(a,b) => { b.前置.push({变量:'路线',值:'乙'}) }, /互相冲突/],
  [(a,b) => { b.前置[0].运算 = '或' }, /不支持字段/],
  [a => { a.步骤[0].停留秒数 = 1 }, /停留秒数/],
  [a => { a.步骤[0].停留秒数 = 61 }, /停留秒数/],
  [a => { a.步骤[0].停留秒数 = 2.5 }, /停留秒数/],
  [a => { a.步骤[1].等回应 = 1 }, /等回应/],
  [a => { a.步骤[1].对白组 = ' ' }, /对白组/],
  [a => { a.步骤[1].私密线索.正文 = '字'.repeat(601) }, /正文/],
  [a => { a.步骤[1].私密线索.收件人 = '默认' }, /不支持字段/],
  [a => { a.步骤[1].私密线索.标题 = '' }, /私密线索.标题/]
]) assert.throws(() => routeVariation(edit), expected)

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
console.log('PASS script compilation, stage policy, private template reactions, Boss reactions, settlement modes, effects and timing, routes, dialogue controls, clue privacy, actor ordinals, climate, music, pause, field checks and CLI round trip')
