#!/usr/bin/env node
'use strict'
// Convert a host package back to Chinese authoring fields, then recompile to
// verify that all gameplay, visuals, notes and bindings survive the round trip.
const fs = require('node:fs')
const path = require('node:path')
const {compile, parse, stagePolicies} = require('./compile.cjs')
const {bossRuleSpec, bossRuleError, templateReactionError} = require('./boss-schema.js')

const shapes = {grid: '方阵', rank: '横队', file: '纵队'}
const pauses = {nth: '第N组', tie: '同点', gap: '点差上限', low: '总点上限', actor: '指定单位'}
const modes = {story: '叙事', battle: '战斗'}
const songs = ['村口暮霭', '干花笔记', '五界分株礼', '祭典之后']
const beds = ['静默', '夜风', '细雨', '炉火']

function fail(where, reason) { throw Error(where + ' · ' + reason) }
function obj(value, where) {
  if (!value || Array.isArray(value) || typeof value !== 'object') fail(where, '需要对象')
  return value
}
function list(value, where) {
  if (!Array.isArray(value)) fail(where, '需要数组')
  return value
}
function clearEmpty(value, fields) {
  for (const key of fields.split(' ')) if (value[key] == null || value[key] === '') delete value[key]
}

// Do not log field values. They can contain private notes or map references.
function compare(source, rebuilt, where) {
  if (source === rebuilt) return
  if (!source || !rebuilt || typeof source !== 'object' || typeof rebuilt !== 'object' ||
      Array.isArray(source) !== Array.isArray(rebuilt)) {
    fail(where, '无法无损还原该字段，请保留原主持人包并检查这项手动调整')
  }
  if (Array.isArray(source)) {
    if (source.length !== rebuilt.length) fail(where, '重新编译后数量不一致')
    source.forEach((item, i) => compare(item, rebuilt[i], where + '[' + (i+1) + ']'))
    return
  }
  for (const key of new Set([...Object.keys(source), ...Object.keys(rebuilt)])) {
    const field = where + '.' + key
    if (!Object.hasOwn(rebuilt, key)) fail(field, '草稿不支持该手动字段，请保留原主持人包')
    if (!Object.hasOwn(source, key)) fail(field, '缺少重建所需字段，请核对原主持人包')
    compare(source[key], rebuilt[key], field)
  }
}

function getActor(ref, where) {
  if (typeof ref !== 'string' || !ref.startsWith('@spawn:')) fail(where, '只支持本批名单演员，无法还原地图棋子')
  let pair
  try { pair = JSON.parse(ref.slice(7)) } catch { fail(where, '演员绑定格式有误') }
  if (!Array.isArray(pair) || pair.length !== 2 || typeof pair[0] !== 'string' ||
      !Number.isInteger(pair[1]) || pair[1] < 0) fail(where, '需要模板名和本批序号')
  return pair[0] + '#' + (pair[1] + 1)
}

function readPause(rule, where) {
  obj(rule, where)
  if (!Object.hasOwn(pauses, rule.type)) fail(where + '.type', '不支持该暂停条件')
  const item = {条件: pauses[rule.type], 重复: rule.repeat}
  rule.actor ??= ''
  rule.only ??= ''
  const target = rule.type === 'actor' ? rule.actor : rule.only
  if (target) item.参与者 = getActor(target, where + (rule.type === 'actor' ? '.actor' : '.only'))
  if (['nth', 'low', 'gap'].includes(rule.type)) item.阈值 = rule.n
  return item
}

function readRoute(scene, draft, where) {
  if (scene.route == null) { delete scene.route; return }
  const route = obj(scene.route, where)
  if (!Object.keys(route).length) { delete scene.route; return }
  if (route.mode !== undefined) {
    if (!Object.hasOwn(modes, route.mode)) fail(where + '.mode', '不支持该场景模式')
    draft.模式 = modes[route.mode]
  }
  if (route.requires !== undefined) {
    draft.前置 = list(route.requires, where + '.requires').map((v, i) => {
      obj(v, where + '.requires[' + (i+1) + ']')
      return {变量: v.key, 值: v.value}
    })
  }
  if (route.options !== undefined) {
    draft.去向 = list(route.options, where + '.options').map((v, i) => {
      obj(v, where + '.options[' + (i+1) + ']')
      const option = {选项: v.label, 前往: v.to}
      if (v.key !== undefined || v.value !== undefined) Object.assign(option, {变量: v.key, 值: v.value})
      return option
    })
  }
}

function readRoster(scene, where) {
  const templates = list(scene.monsters, where + '.monsters')
  const byName = new Map()
  for (const [j, m] of templates.entries()) {
    const field = where + '.monsters[' + (j + 1) + ']'
    obj(m, field)
    if (byName.has(m.name)) fail(field, '同一模板重复出现')
    clearEmpty(m, 'art')
    if (m.art !== undefined) fail(field + '.art', '地图图像引用无法写入草稿')
    m.mod ??= 0
    for (const key of ['durability', 'skill', 'fx']) m[key] ??= ''
    byName.set(m.name, m)
  }
  // The editor writes templates in library order. Only the row order controls deployment.
  scene.monsters = []
  const rows = list(scene.rows, where + '.rows').map((row, i) => {
    const field = where + '.rows[' + (i + 1) + ']'
    obj(row, field)
    const m = byName.get(row.name)
    if (!m) fail(field, '该行缺少独立模板或重用了同名模板')
    byName.delete(row.name)
    scene.monsters.push(m)
    const item = {名称: m.name, 数量: row.count, 拼点加值: m.mod}
    if (m.durability) item.耐久 = m.durability
    if (m.skill) item.公开能力 = m.skill
    if (m.fx) item.公开效果 = m.fx
    if (Object.hasOwn(m, 'reaction')) item.反应点 = readReaction(m.reaction, field + '.reaction', true)
    return item
  })
  if (byName.size) fail(where + '.monsters', '含未列入名单的模板，不能自动舍弃')
  return rows
}

function readCue(c, step, where, warnings) {
  obj(c, where)
  clearEmpty(c, 'effect actor caption link')
  if (typeof c.preset !== 'string') fail(where + '.preset', '缺少布景类型')
  if (typeof c.name !== 'string') fail(where + '.name', '缺少布景快照名称')
  if (c.name !== step.标题) {
    warnings.push(where + '.name · 布景快照将按当前步骤标题重新命名')
    c.name = step.标题
  }
  step.布景 = c.preset
  if (c.preset === '无动效' && Array.isArray(c.layers) && c.layers.some(n => n !== 0)) step.布景 = [...c.layers]
  if (c.front == null) delete c.front
  else {
    const f = obj(c.front, where + '.front')
    f.official ??= false
    f.map ??= ''
    if (f.screen !== true || f.official !== false || f.map !== '') fail(where + '.front', '只支持全屏天气，不能保留地图绑定')
    step.天气 = {类型: f.kind, 角度: f.angle, 风力: f.wind, 密度: f.density}
  }
  if (c.stage === false) {
    if (!Number.isInteger(c.slot) || c.slot < -1 || c.slot >= songs.length) fail(where + '.slot', '配乐序号超出内置曲库')
    if (!Number.isInteger(c.bed) || c.bed < 0 || c.bed >= beds.length) fail(where + '.bed', '环境声序号超出内置范围')
    step.配乐 = c.slot === -1 ? '无配乐' : songs[c.slot]
    step.环境声 = beds[c.bed]
  }
}

function readStep(s, where, warnings) {
  obj(s, where)
  const step = {标题: s.title}
  for (const key of ['actor', 'caption', 'profile', 'fx', 'motif']) s[key] ??= ''
  if (s.actor) step.主角 = getActor(s.actor, where + '.actor')
  if (s.caption) step.公开字幕 = s.caption
  if (s.fx) step.特效 = s.fx
  if (s.motif) step.命中特效 = s.motif
  clearEmpty(s, 'memo')
  if (s.memo !== undefined) step.提词 = s.memo
  if (s.flagged === false || s.flagged == null) delete s.flagged
  else step.待复查 = s.flagged
  if (s.rehearseSeconds == null) delete s.rehearseSeconds
  else step.试演秒数 = s.rehearseSeconds
  if (s.hold === false || s.hold == null) delete s.hold
  else step.等回应 = s.hold
  clearEmpty(s, 'group')
  if (s.group !== undefined) step.对白组 = s.group
  if (s.seconds == null) delete s.seconds
  else step.停留秒数 = s.seconds
  if (s.clue == null) delete s.clue
  else {
    obj(s.clue, where + '.clue')
    step.私密线索 = {标题: s.clue.title, 正文: s.clue.text}
  }
  if (s.cue == null) delete s.cue
  else readCue(s.cue, step, where + '.cue', warnings)
  return step
}

function readReaction(value, where, unit = false) {
  const error = templateReactionError(value, unit)
  if (error) fail(where, error)
  return {模式: bossRuleSpec.reaction.mode.options[value.mode], 基础: value.base, 大型及以上: value.large,
    ...(value.rules?.length ? {模块: value.rules.map(r => ({条件: bossRuleSpec.reactionWhen[r.when], 动作: bossRuleSpec.reactionThen[r.then], 加值: r.bonus}))} : {})}
}

function readBoss(boss, where) {
  const error = bossRuleError(boss)
  if (error) fail(where, error)
  const spec = bossRuleSpec
  const item = {名称: boss.name}
  if (boss.notes !== undefined) item.说明 = boss.notes
  if (boss.settlement) {
    item.结算 = {}
    for (const [k, {label, options}] of Object.entries(spec.settlement)) {
      const value = boss.settlement[k]
      item.结算[label] = options ? options[value] : value
    }
  }
  if (boss.reaction) item.反应点 = readReaction(boss.reaction, where + '.reaction')
  item.规则 = boss.rules.map(r => {
    const v = {名称: r.name, 时机: spec.when[r.when], 条件: spec.condition[r.condition], 效果: spec.effect[r.effect], 数值: r.amount}
    if (r.note !== undefined) v.备注 = r.note
    return v
  })
  return item
}

function unpack(file) {
  const source = structuredClone(file)
  if (['westmarch/handoff-1', 'westmarch/handoff-2'].includes(source?.format)) fail('输入', '请先在战图「进度交接」接续并另导出主持人包。保留原交接包，修订剧本不会带走现场进度')
  if (source?.format !== 'westmarch/script-1') fail('输入', '请使用主持人 private.json，单场包不含私密提词')
  const warnings = []
  const scenes = list(source.scenes, '剧本.scenes').map((scene, i) => {
    const where = '第 ' + (i + 1) + ' 场'
    obj(scene, where)
    if (scene.format !== 'westmarch/encounter-1') fail(where, '遭遇格式不符')
    const plan = obj(scene.plan, where + '.plan')
    if (!Object.hasOwn(shapes, scene.shape)) fail(where + '.shape', '不支持该队形')
    const draft = {标题: plan.name, 队形: shapes[scene.shape]}
    readRoute(scene, draft, where + '.route')
    if (scene.boss == null) delete scene.boss
    else draft.Boss = readBoss(scene.boss, where + '.boss')
    const rows = readRoster(scene, where)
    if (rows.length) draft.名单 = rows
    if (scene.pauseRule == null) delete scene.pauseRule
    else draft.暂停 = readPause(scene.pauseRule, where + '.pauseRule')
    draft.步骤 = list(plan.steps, where + '.plan.steps').map((s, j) =>
      readStep(s, where + '第 ' + (j + 1) + ' 步', warnings))
    return draft
  })
  const draft = {标题: source.name, 遭遇: scenes}
  if (Object.hasOwn(source, 'stagePolicy')) {
    if (typeof source.stagePolicy !== 'string' || !Object.hasOwn(stagePolicies, source.stagePolicy)) fail('剧本.stagePolicy', '不支持的演出边界')
    draft.演出边界 = stagePolicies[source.stagePolicy]
  }
  const {script} = compile(draft)
  // A preset without explicit layers renders its defaults. A hand-modified
  // named preset must retain both its strength and its preset-bound hotkeys.
  for (const [i, scene] of source.scenes.entries()) {
    scene.plan.steps.forEach((step, j) => {
      if (!step.cue) return
      const layers = script.scenes[i].plan.steps[j].cue.layers
      step.cue.layers ??= layers
      if (step.cue.preset !== '无动效' && JSON.stringify(step.cue.layers) !== JSON.stringify(layers)) {
        fail('第 ' + (i + 1) + ' 场第 ' + (j + 1) + ' 步.cue.layers', '命名布景强度已调整，改为自定义图层会丢失预设键位，请保留原主持人包')
      }
    })
  }
  compare(source, script, '剧本')
  return {draft, warnings}
}

function main(args) {
  if (args.length !== 2) throw Error('用法：node unpack.cjs 输入private.json 新草稿.json')
  const [src, dest] = args
  const {draft, warnings} = unpack(parse(fs.readFileSync(src)))
  fs.mkdirSync(path.dirname(path.resolve(dest)), {recursive: true, mode: 0o700})
  try {
    fs.writeFileSync(dest, JSON.stringify(draft, null, 2) + '\n', {flag:'wx', mode:0o600})
  } catch (err) {
    if (err.code === 'EEXIST') fail('目标', '文件已存在，请另选新路径，原文件未修改')
    throw err
  }
  for (const message of warnings) console.warn(message)
  console.log('已重新编译核对 · 中文草稿含主持人私密内容 · ' + path.resolve(dest))
}
if (require.main === module) {
  try { main(process.argv.slice(2)) }
  catch (error) { console.error(error.message); process.exitCode = 1 }
}
module.exports = {unpack}
