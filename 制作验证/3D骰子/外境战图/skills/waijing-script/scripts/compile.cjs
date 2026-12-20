#!/usr/bin/env node
'use strict'
// Standalone Node CLI. Never opens a browser, network connection or campaign store.
const fs = require('node:fs')
const path = require('node:path')
const {bossRuleSpec, bossRuleError} = require('./boss-schema.js')
const presets = {
  '无动效': [0, 0, 0, 0],
  '村口 · 暮霭': [52, 22, 10, 0],
  '干花笔记': [24, 76, 22, 0],
  '五界分株礼': [40, 27, 55, 70],
  '血盲': [50, 0, 4, 92],
  '祭典之后': [18, 52, 72, 9]
}
const songs = ['村口暮霭', '干花笔记', '五界分株礼', '祭典之后']
const beds = ['静默', '夜风', '细雨', '炉火']
const weather = ['雨幕', '落雪', '灰烬', '花潮', '尘风', '云影']
const effects = ['雷霆', '余音', '烛火', '墨迹', '蝶翼']
const times = [0, 1, 2, 3, 5, 6, 10, 15, 30, 60]
const shapes = {方阵: 'grid', 横队: 'rank', 纵队: 'file'}
const conditions = {第N组: 'nth', 同点: 'tie', 点差上限: 'gap', 总点上限: 'low', 指定单位: 'actor'}
const modes = {叙事: 'story', 战斗: 'battle'}
const stagePolicies = {battle: '仅战斗', free: '自由演出'}

function fail(at, why) { throw Error(at + ' · ' + why) }

function keys(value, allowed, at) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) fail(at, '需要对象')
  for (const k of Object.keys(value)) {
    if (!allowed.split(' ').includes(k)) fail(at, '不支持字段「' + k + '」，可用 ' + allowed)
  }
}

function list(value, at, min = 1) {
  if (!Array.isArray(value) || value.length < min) fail(at, min ? '需要非空数组' : '需要数组')
  return value
}

function text(value, max, at, required = false) {
  if (value === undefined && !required) return ''
  if (typeof value !== 'string' || (required && !value.trim())) fail(at, '需要非空文本')
  if (value.length > max) fail(at, '超出 ' + max + ' 个 UTF-16 单位，请分段或精简')
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value)) fail(at, '包含控制字符')
  return value.trim()
}

function choice(value, options, at) {
  if (!options.includes(value)) fail(at, '可选 ' + options.join('、'))
  return value
}

function number(value, min, max, at) {
  if (!Number.isInteger(value) || value < min || value > max) fail(at, '需要 ' + min + ' 到 ' + max + ' 的整数')
  return value
}

function bool(value, at) {
  if (value === undefined) return false
  if (typeof value !== 'boolean') fail(at, '请填 true 或 false')
  return value
}

function durability(value, at) {
  const hp = text(value, 48, at)
  if (!hp) return hp
  const pieces = hp.split(/[|｜]/)
  for (const part of pieces) {
    const m = /^\s*(\d{1,6})\s*(?:[/／]\s*(\d{1,6}))?\s*$/.exec(part)
    const max = m?.[2] ? Number(m[2]) : pieces.length > 1 ? 3 : 0
    if (!m || !max || Number(m[1]) > max) fail(at, '请核对耐久，例如 6/6 或 3｜3')
  }
  return hp
}

function roster(rows, at) {
  const slots = new Map(), monsters = [], counts = []
  const names = new Set()
  for (const [i, row] of list(rows, at, 0).entries()) {
    const p = at + '[' + (i + 1) + ']'
    keys(row, '名称 数量 拼点加值 耐久 公开能力 公开效果 反应点', p)
    const name = text(row.名称, 18, p + '.名称', true)
    if (names.has(name)) fail(p + '.名称', '同一场中名称重复，请合并数量或为变体改名')
    names.add(name)
    const count = number(row.数量 === undefined ? 1 : row.数量, 1, 20, p + '.数量')
    if (slots.size + count > 20) fail(at, '每场总数最多 20 枚，请按批次拆分')
    counts.push({name, count})
    monsters.push({
      name,
      mod: number(row.拼点加值 === undefined ? 0 : row.拼点加值, -99, 99, p + '.拼点加值'),
      durability: durability(row.耐久, p + '.耐久'),
      skill: text(row.公开能力, 360, p + '.公开能力'),
      fx: text(row.公开效果, 160, p + '.公开效果'),
      ...(row.反应点 === undefined ? {} : {reaction: compileReaction(row.反应点, p + '.反应点', true)})
    })
    for (let j = 0; j < count; j++) {
      slots.set(name + '#' + (j + 1), '@spawn:' + JSON.stringify([name, j]))
    }
  }
  function actor(ref, field) {
    if (ref === undefined) return ''
    if (!slots.has(ref)) fail(field, '请引用本场名单中的「名称#序号」，序号从 1 开始')
    return slots.get(ref)
  }
  return {rows: counts, monsters, actor}
}

function pause(rule, actor, at) {
  keys(rule, '条件 阈值 参与者 重复', at)
  const type = conditions[choice(rule.条件, Object.keys(conditions), at + '.条件')]
  const target = actor(rule.参与者, at + '.参与者')
  if (type === 'actor' && !target) fail(at, '指定单位需要填写参与者')
  let n = 1
  if (['nth', 'gap', 'low'].includes(type)) {
    n = number(rule.阈值, type === 'nth' ? 1 : type === 'gap' ? 0 : -99, 999, at + '.阈值')
  } else if (rule.阈值 !== undefined) fail(at, '该条件不使用阈值')
  return {type, n, actor: type === 'actor' ? target : '', only: type === 'actor' ? '' : target, repeat: bool(rule.重复, at + '.重复')}
}

function front(data, at) {
  keys(data, '类型 角度 风力 密度', at)
  const {类型, 角度 = 135, 风力 = 25, 密度 = 75} = data
  return {
    kind: choice(类型, weather, at + '.类型'),
    angle: number(角度, 0, 360, at + '.角度'),
    wind: number(风力, 0, 100, at + '.风力'),
    density: number(密度, 0, 100, at + '.密度'),
    screen: true, map: '', official: false
  }
}

function cue(step, title, at) {
  const {布景, 天气, 配乐, 环境声} = step
  if (布景 === undefined && 天气 === undefined && 配乐 === undefined && 环境声 === undefined) return
  if (布景 === undefined) fail(at, '天气或声音会替换舞台，请明确写出布景')
  const custom = Array.isArray(布景)
  if (custom && 布景.length !== 4) fail(at + '.布景', '需要雾、花、火、血四项强度')
  const preset = custom ? '无动效' : choice(布景, Object.keys(presets), at + '.布景')
  const layers = custom ? 布景.map(n => number(n, 0, 100, at + '.布景')) : [...presets[preset]]
  const result = {name: title, preset, layers, stage: true}
  if (天气 !== undefined) result.front = front(天气, at + '.天气')
  if (配乐 !== undefined || 环境声 !== undefined) {
    if (配乐 === undefined || 环境声 === undefined) fail(at, '需同时指定配乐和环境声，或都省略以沿用现场')
    result.stage = false
    result.slot = songs.indexOf(choice(配乐, ['无配乐', ...songs], at + '.配乐'))
    result.bed = beds.indexOf(choice(环境声, beds, at + '.环境声'))
  }
  return result
}

// Only an explicit option writes state. Scene order never implies a transition.
function route(data, at) {
  const result = {}
  if (data.模式 !== undefined) result.mode = modes[choice(data.模式, Object.keys(modes), at + '.模式')]
  function binding(v, p) {
    const key = text(v.变量, 32, p + '.变量', true)
    const value = text(v.值, 48, p + '.值', true)
    return {key, value}
  }
  if (data.前置 !== undefined) {
    const seen = new Map()
    result.requires = list(data.前置, at + '.前置', 0).map((v, i) => {
      const p = at + '.前置[' + (i+1) + ']'
      keys(v, '变量 值', p)
      const pair = binding(v, p)
      if (seen.has(pair.key) && seen.get(pair.key) !== pair.value) fail(p, '同一变量的多个前置值互相冲突')
      seen.set(pair.key, pair.value)
      return pair
    })
  }
  if (data.去向 !== undefined) {
    result.options = list(data.去向, at + '.去向', 0).map((v, i) => {
      const p = at + '.去向[' + (i+1) + ']'
      keys(v, '选项 前往 变量 值', p)
      const option = {label: text(v.选项, 36, p + '.选项', true), to: text(v.前往, 32, p + '.前往', true)}
      if (v.变量 !== undefined || v.值 !== undefined) Object.assign(option, binding(v, p))
      return option
    })
  }
  return result
}

function checkRoutes(scenes, names) {
  const writes = new Set()
  const pair = v => JSON.stringify([v.key, v.value])
  scenes.forEach(({route}, i) => route?.options?.forEach((v, j) => {
    if (!names.has(v.to)) fail('遭遇[' + (i+1) + '].去向[' + (j+1) + '].前往', '目标场名不存在，请与本剧场名逐字核对')
    if (v.key) writes.add(pair(v))
  }))
  scenes.forEach(({route}, i) => route?.requires?.forEach((v, j) => {
    if (!writes.has(pair(v))) fail('遭遇[' + (i+1) + '].前置[' + (j+1) + ']', '本剧没有任何选项可设置该变量和值')
  }))
}

function step(data, actor, at) {
  keys(data, '标题 公开字幕 提词 待复查 试演秒数 主角 布景 特效 命中特效 天气 配乐 环境声 等回应 对白组 停留秒数 私密线索', at)
  const title = text(data.标题, 26, at + '.标题', true)
  const item = {
    title, actor: actor(data.主角, at + '.主角'), profile: '',
    caption: text(data.公开字幕, 44, at + '.公开字幕'),
    fx: data.特效 === undefined ? '' : choice(data.特效, effects, at + '.特效'),
    motif: data.命中特效 === undefined ? '' : choice(data.命中特效, effects, at + '.命中特效')
  }
  if (item.motif && !item.actor) fail(at, '命中特效需要指定主角')
  const scene = cue(data, title, at)
  if (scene) item.cue = scene
  if (!item.caption && !item.actor && !item.fx && !scene) fail(at, '至少指定公开字幕、主角、布景或特效之一。纯提词请合并到相邻步骤')
  if (data.试演秒数 !== undefined) item.rehearseSeconds = choice(data.试演秒数, times, at + '.试演秒数')
  if (bool(data.等回应, at + '.等回应')) item.hold = true
  if (data.对白组 !== undefined) item.group = text(data.对白组, 32, at + '.对白组', true)
  if (data.停留秒数 !== undefined) item.seconds = number(data.停留秒数, 2, 60, at + '.停留秒数')
  if (data.私密线索 !== undefined) {
    keys(data.私密线索, '标题 正文', at + '.私密线索')
    item.clue = {
      title: text(data.私密线索.标题, 36, at + '.私密线索.标题', true),
      text: text(data.私密线索.正文, 600, at + '.私密线索.正文', true)
    }
  }
  const memo = text(data.提词, 360, at + '.提词')
  if (memo) item.memo = memo
  if (bool(data.待复查, at + '.待复查')) item.flagged = true
  return item
}

function compileSettlement(data, at) {
  const spec = bossRuleSpec.settlement
  keys(data, Object.values(spec).map(v => v.label).join(' '), at)
  const result = {...bossRuleSpec.defaults}
  for (const [k, {label, options}] of Object.entries(spec)) {
    if (!Object.hasOwn(data, label)) continue
    const where = at + '.' + label
    if (!options) {
      result[k] = bool(data[label], where)
      continue
    }
    const value = choice(data[label], Object.values(options), where)
    result[k] = Object.keys(options).find(id => options[id] === value)
  }
  return result
}

function compileReaction(data, at, unit = false) {
  const {mode, base, large} = bossRuleSpec.reaction
  keys(data, [mode.label, base.label, large.label].join(' ') + (unit ? ' 模块' : ''), at)
  const value = {...bossRuleSpec.reactionDefaults}
  if (Object.hasOwn(data, mode.label)) {
    const name = choice(data[mode.label], Object.values(mode.options), at + '.' + mode.label)
    value.mode = Object.keys(mode.options).find(k => mode.options[k] === name)
  }
  if (Object.hasOwn(data, base.label)) value.base = number(data[base.label], 0, 99, at + '.' + base.label)
  if (Object.hasOwn(data, large.label)) value.large = bool(data[large.label], at + '.' + large.label)
  if (unit && Object.hasOwn(data, '模块')) {
    const modules = list(data.模块, at + '.模块')
    if (modules.length > 8) fail(at, '反应模块最多 8 条')
    value.rules = modules.map((r, i) => {
      const path = at + '.模块[' + i + ']'
      keys(r, '条件 动作 加值', path)
      const key = (options, label) => {
        const name = choice(r[label], Object.values(options), path + '.' + label)
        return Object.keys(options).find(k => options[k] === name)
      }
      return {when: key(bossRuleSpec.reactionWhen, '条件'), then: key(bossRuleSpec.reactionThen, '动作'),
        bonus: Object.hasOwn(r, '加值') ? number(r.加值, -9, 9, path + '.加值') : 0}
    })
  }
  return value
}

function compileBoss(data, at) {
  keys(data, '名称 说明 规则 结算 反应点', at)
  const boss = {name: text(data.名称, 32, at + '.名称', true)}
  if (data.说明 !== undefined) boss.notes = data.说明
  if (data.结算 !== undefined) boss.settlement = compileSettlement(data.结算, at + '.结算')
  if (data.反应点 !== undefined) boss.reaction = compileReaction(data.反应点, at + '.反应点')
  boss.rules = list(data.规则, at + '.规则').map((v, i) => {
    const p = at + '.规则[' + (i + 1) + ']'
    keys(v, '名称 时机 条件 效果 数值 备注', p)
    const code = (field, key) => {
      const labels = bossRuleSpec[field]
      const match = Object.keys(labels).find(id => labels[id] === v[key])
      if (!match) fail(p + '.' + key, '可选 ' + Object.values(labels).join('、'))
      return match
    }
    const rule = {name: text(v.名称, 40, p + '.名称', true),
      when: code('when', '时机'), condition: code('condition', '条件'), effect: code('effect', '效果'), amount: v.数值}
    if (v.备注 !== undefined) rule.note = v.备注
    return rule
  })
  const error = bossRuleError(boss)
  if (error) fail(at, error)
  return boss
}

function compile(draft) {
  if (['westmarch/handoff-1', 'westmarch/handoff-2'].includes(draft?.format)) fail('输入', '请先在战图「进度交接」接续并另导出主持人包。用 unpack.cjs 还原中文草稿后再编译')
  keys(draft, '标题 遭遇 演出边界', '剧本')
  const name = text(draft.标题, 64, '剧本.标题', true)
  const seen = new Set()
  const scenes = list(draft.遭遇, '剧本.遭遇').map((data, i) => {
    const at = '遭遇[' + (i + 1) + ']'
    keys(data, '标题 队形 名单 暂停 步骤 模式 前置 去向 Boss', at)
    const title = text(data.标题, 32, at + '.标题', true)
    if (seen.has(title)) fail(at + '.标题', '遭遇重名，请加章节或序号区分')
    seen.add(title)
    const shape = data.队形 === undefined ? 'grid' : shapes[choice(data.队形, Object.keys(shapes), at + '.队形')]
    const {rows, monsters, actor} = roster(data.名单 === undefined ? [] : data.名单, at + '.名单')
    const steps = list(data.步骤, at + '.步骤').map((item, j) => step(item, actor, at + '.步骤[' + (j + 1) + ']'))
    const scene = {format: 'westmarch/encounter-1', plan: {name: title, steps}, shape, rows, monsters, profiles: []}
    const links = route(data, at)
    if (Object.keys(links).length) scene.route = links
    if (data.暂停 !== undefined) scene.pauseRule = pause(data.暂停, actor, at + '.暂停')
    if (data.Boss !== undefined) scene.boss = compileBoss(data.Boss, at + '.Boss')
    return scene
  })
  checkRoutes(scenes, seen)
  const script = {format: 'westmarch/script-1', name, scenes}
  if (Object.hasOwn(draft, '演出边界')) {
    const policy = choice(draft.演出边界, Object.values(stagePolicies), '剧本.演出边界')
    script.stagePolicy = Object.keys(stagePolicies).find(k => stagePolicies[k] === policy)
  }
  // Allowlist shared fields. Never copy unknown private metadata to portable packages.
  const encounters = scenes.map(({format, plan, shape, rows, monsters, profiles}) => ({
    format, shape, rows,
    monsters: monsters.map(({name, mod, durability, skill, fx}) => ({name, mod, durability, skill, fx})),
    profiles, plan: {name: plan.name, steps: plan.steps.map(s => {
      const item = {title: s.title, actor: s.actor, profile: s.profile, caption: s.caption, fx: s.fx, motif: s.motif}
      if (s.cue) item.cue = s.cue
      if (s.rehearseSeconds !== undefined) item.rehearseSeconds = s.rehearseSeconds
      return item
    })}
  }))
  return {script, encounters}
}

function report(script) {
  const label = value => String(value).replace(/[\r\n]+/g,' ').replace(/[\\|<>&*_~[\]()!`]/g, c=>'&#'+c.charCodeAt(0)+';')
  const actorName = ref => {
    if (!ref) return ''
    const [name, index] = JSON.parse(ref.slice('@spawn:'.length))
    return label(name) + ' #' + (index + 1)
  }
  const pauseText = rule => {
    if (!rule) return '未设置'
    const condition={gap:'点差 ≤ '+rule.n,low:'任一总点 ≤ '+rule.n,nth:'第 '+rule.n+' 组',tie:'同点',actor:'指定单位'}[rule.type]
    return [condition,actorName(rule.actor||rule.only),rule.repeat?'每次':'一次'].filter(Boolean).join(' · ')
  }
  const localOnly = scene => script.stagePolicy === 'battle' && scene.route?.mode !== 'battle'
  const lines = [
    '# '+label(script.name)+' · 主持人核对表', '',
    '已通过结构检查，共 ' + script.scenes.length + ' 场。序号从 1 开始，按草案顺序排列。', '',
    ...(script.stagePolicy ? ['- 演出边界 · ' + stagePolicies[script.stagePolicy] + '。' + (script.stagePolicy === 'battle'
      ? '只有标为战斗的场次允许主持人启动全桌舞台。其他场次在主持人端推进。单场包不继承此限制，带团请使用整剧。'
      : '各场次可由主持人决定是否使用全桌舞台。')] : []),
    '- private.json 只交主持人，保留提词、复查标记、暂停条件、分支、正式对白控制、私密线索和 Boss 规则。',
    '- encounter-*.json 供主持人逐场导入，省略以上内容。文件仍含标题、怪物与未播剧情，请勿当作玩家资料。',
    '- 未填写的拼点加值按 0、数量按 1 生成，耐久留空。正式投放前核对。',
    '- 布景会替换此前天气。配乐和环境声未设置时沿用现场。试演只预览画面。', '',
    '| 场次 | 步骤 | 怪物枚数 | 私密提词 | 待复查步骤 | 手动推进步骤 | 首掷暂停 |',
    '| --- | --- | --- | --- | --- | --- | --- |'
  ]
  script.scenes.forEach(({plan, rows, pauseRule}, i) => {
    const index = fn => plan.steps.flatMap((s, j) => fn(s) ? [j + 1] : []).join('、') || '—'
    lines.push('| ' + [(i+1)+' · '+label(plan.name), plan.steps.length, rows.reduce((n, r) => n + r.count, 0),
      plan.steps.filter(s => s.memo).length, index(s => s.flagged), index(s => s.rehearseSeconds === 0),
      pauseText(pauseRule)].join(' | ') + ' |')
  })
  lines.push('', '## 切场核对', '')
  for (const scene of script.scenes) {
    const {plan} = scene
    if (localOnly(scene)) {
      lines.push('- ' + label(plan.name) + '　仅主持人推进，核对本机提词。')
      continue
    }
    const c=plan.steps[0].cue
    const stage=!c?'沿用现场布景与天气':c.front?'全屏'+c.front.kind:'替换布景并清除天气'
    const audio=!c||c.stage?'沿用现场声音':(songs[c.slot]||'无配乐')+' · '+beds[c.bed]
    lines.push('- '+label(plan.name)+'　'+stage+'，'+audio)
  }
  lines.push('', '遇到互斥分支，先核对上一场留下的天气与声音。选择场次不会自动执行第一步。')
  if (script.scenes.some(s => s.route)) {
    lines.push('', '## 分支核对', '',
      '前置需同时满足。请按实际游玩顺序检查变量，尤其是回访和多条件汇合处。结构校验只确认剧中存在相应赋值。', '',
      '| 场次与模式 | 前置 | 选项 → 目标与赋值 |', '| --- | --- | --- |')
    const pair = v => label(v.key) + '＝' + label(v.value)
    script.scenes.forEach(({plan, route}, i) => {
      const mode = route?.mode === 'story' ? '叙事' : route?.mode === 'battle' ? '战斗' : '未指定'
      const need = route?.requires?.map(pair).join('<br>') || '无'
      const options = route?.options?.map(v => label(v.label) + ' → ' + label(v.to) + (v.key ? ' · ' + pair(v) : '')).join('<br>') || '无预设去向'
      lines.push('| ' + (i+1) + ' · ' + label(plan.name) + ' · ' + mode + ' | ' + need + ' | ' + options + ' |')
    })
  }
  if (script.scenes.some(s => s.monsters.some(m => m.reaction))) {
    lines.push('', '## 名单反应点核对', '',
      '每枚棋子独立计数。投放时只把反应配置写入本机主持人名册。单场包不带此设置，已有棋子请在名册中单独核对。', '',
      '| 场次 | 模板 | 数量 | 模式 | 基础 | 体型限制 | 模块优先级 |', '| --- | --- | --- | --- | --- | --- | --- |')
    script.scenes.forEach(({plan, rows, monsters}, i) => {
      for (const {name, reaction} of monsters) if (reaction) {
        const count = rows.find(r => r.name === name).count
        lines.push('| ' + [(i+1)+' · '+label(plan.name), label(name), count,
          bossRuleSpec.reaction.mode.options[reaction.mode], reaction.base,
          reaction.large ? '大型及以上，不可反应' : '无', (reaction.rules || []).map(r =>
            bossRuleSpec.reactionWhen[r.when] + ' → ' + bossRuleSpec.reactionThen[r.then] + (r.bonus ? '（' + r.bonus + '）' : '')).join(' ／ ') || '无'].join(' | ') + ' |')
      }
    })
  }
  if (script.scenes.some(s => s.boss)) {
    lines.push('', '## Boss 规则核对', '',
      '仅供主持人。核对每项时机、条件和数值。说明与备注正文请在主持人包内查看，人工提示需自行裁定。')
    const spec = bossRuleSpec
    const amountLabel = ({effect, amount:n}) => {
      switch (effect) {
        case 'perPlayers': return '玩家数 ÷ ' + n + ' 向上取整，增加相应攻击次数'
        case 'd4': return '增加 ' + n + ' 枚 d4'
        case 'swap': return '消耗 ' + n + ' 刃虚相，将 1d6 换为 2d4'
        case 'loseHighest': return '移除 ' + n + ' 枚最高骰'
        case 'loseDie': return '永久损失 ' + n + ' 枚骰'
        case 'stopReaction': case 'ignoreWound': case 'note': return spec.effect[effect]
        default: return (effect === 'destroyPower' ? '每枚摧毁后，本回合剩余骰威力' : spec.effect[effect]) + ' ' + (n>0?'+':'') + n
      }
    }
    script.scenes.forEach(({plan, boss}, i) => {
      if (!boss) return
      lines.push('', '### 第 ' + (i+1) + ' 场 · ' + label(plan.name) + ' · ' + label(boss.name) + (boss.notes?'（有说明）':''), '')
      const mode = boss.settlement
      if (mode) {
        const {damage, base, resistance, order, rounding, extras} = spec.settlement
        lines.push('- 伤害 ' + damage.options[mode.damage] + ' · ' + base.options[mode.base] + ' · ' +
          resistance.options[mode.resistance] + ' · ' + order.options[mode.order] + ' · ' + rounding.options[mode.rounding] + '取整。' +
          (mode.damage === 'apply' ? '核对双方耐久。没有有效血条时转待裁，扣至零会击倒。' :
            mode.damage === 'record' ? '只记战报，不扣耐久。' : '由主持人裁定。'))
        if (mode.damage !== 'manual') {
          lines.push('- 仅首领受击时套用护甲与抗性。' + (mode.base === 'power' ? '直接使用拼点威力，不另扣掩体和防御。' : '先按场地规则计算预伤。') +
            (mode.resistance === 'multiplier' ? '有生效抗性时按合计倍率承伤，无生效抗性则按 1 倍。' : '抗性 0.2 表示减伤 20%。'))
        }
        lines.push('- 额外攻击 ' + extras.options[mode.extras] + '。' +
          (mode.extras === 'manual' ? '' : '核对首条匹配的主动攻击和目标。先扣除已编排的追加动作，单轮最多自动追加 12 次。'))
        const auto = !!boss.reaction || mode.damage !== 'manual' || mode.extras !== 'manual' || !mode.review
        lines.push('- ' + (mode.review ? '逐次复核。' : '已关闭逐次复核。开团前核对暂停条件。') +
          '在首领台选棋子，点「' + (auto ? '预约本轮结算' : '预约下次正式拼点') + '」。')
      } else {
        lines.push('未配置自动结算。请手动处理伤害和额外攻击。')
      }
      if (boss.reaction) {
        const {mode: trigger, base, large} = boss.reaction
        lines.push('- 反应点 · 基础 ' + base + ' · ' + spec.reaction.mode.options[trigger] +
          (large ? ' · 大型及以上，不可反应。' : '。核对生效的加成、余量和本轮禁反应状态。'))
        if (!mode) lines.push('- 在首领台选棋子，点「预约本轮结算」。')
        lines.push('- 互攻不扣反应点。单向来袭时先核对能否接招。平局重投不重复扣点。')
      }
      lines.push('', '| 规则 | 时机与条件 | 效果 |', '| --- | --- | --- |')
      boss.rules.forEach((r, j) => lines.push('| ' + (j+1) + ' · ' + label(r.name) + (r.note?'（有备注）':'') +
        ' | ' + spec.when[r.when] + ' · ' + spec.condition[r.condition] + ' | ' + amountLabel(r) + ' |'))
    })
  }
  lines.push('', '## 播出核对单', '',
    '全桌舞台正式执行时，玩家可看到登场名、公开字幕和画面效果。登场名以现场棋子为准。试演秒数和试演手动推进仅在本机生效。',
    '未设布景时沿用现场画面、天气与声音。自定义图层依次为湿雾、干花、余火、血色。')
  if (script.scenes.some(s => s.plan.steps.some(v => v.hold || v.group || v.seconds || v.clue))) {
    lines.push('正式连播只在同场相邻同组对白之间推进，遇到等回应请等待玩家。私密线索需主持人核对接收者后定向发送。')
  }
  script.scenes.forEach((scene, i) => {
    const {plan} = scene
    const stage = script.stagePolicy === 'battle' ? localOnly(scene) ? ' · 主持人本机' : ' · 可手动开战' : ''
    lines.push('', '### 第 ' + (i + 1) + ' 场 · ' + label(plan.name) + stage, '',
      '| 步骤与控制 | 登场与公开字幕 | 画面与声音 |', '| --- | --- | --- |')
    plan.steps.forEach((s, j) => {
      const time = s.rehearseSeconds == null ? '跟随全场' : s.rehearseSeconds === 0 ? '手动推进' : s.rehearseSeconds + ' 秒'
      const marks = ['试演 ' + time, s.flagged && '待复查', s.memo && '有提词', s.clue && '有私密线索'].filter(Boolean).join(' · ')
      const live = [s.group && '对白组 ' + label(s.group), s.seconds && '正式停留 ' + s.seconds + ' 秒', s.hold && '等回应'].filter(Boolean).join(' · ')
      const flags = [marks, live].filter(Boolean).join('<br>')
      const actor = actorName(s.actor)
      const caption = s.caption ? '「' + s.caption.split(/\r\n?|\n/).map(label).join('<br>') + '」' : actor ? '仅显示登场名' : '不显示字幕'
      const onAir = [actor, caption].filter(Boolean).join('<br>')
      const c = s.cue
      const effects = []
      if (c) {
        const stage = c.preset === '无动效' && c.layers.some(Boolean) ? '图层 ' + c.layers.join('/') : label(c.preset)
        const f = c.front
        const sky = f ? '全屏' + label(f.kind) + ' ' + f.angle + '° 风力 ' + f.wind + ' 密度 ' + f.density : '清除天气'
        const sound = c.stage ? '沿用声音' : (songs[c.slot] || '停止配乐') + ' · ' + (c.bed ? beds[c.bed] : '关闭环境声')
        effects.push(stage + ' · ' + sky, sound)
      } else effects.push('沿用现场')
      if (s.fx) effects.push('登场特效 · ' + label(s.fx))
      if (s.motif) effects.push('命中特效 · ' + label(s.motif))
      lines.push('| ' + (j + 1) + ' · ' + label(s.title) + '<br>' + flags + ' | ' + onAir + ' | ' + effects.join('<br>') + ' |')
    })
  })
  return lines.join('\n') + '\n'
}

function parse(bytes) {
  const raw = new TextDecoder('utf-8', {fatal: true}).decode(bytes)
  let draft
  try { draft = JSON.parse(raw) } catch { fail('草案', '请输入有效的 UTF-8 JSON 对象，检查引号、逗号和括号') }
  // JSON.parse silently overwrites duplicate keys. Check the validated tokens before compiling.
  const stack = []
  for (const [part] of raw.matchAll(/"(?:\\.|[^"\\])*"\s*:?|[{}]/g)) {
    if (part === '{') stack.push(new Set())
    else if (part === '}') stack.pop()
    else if (part.endsWith(':')) {
      const key = JSON.parse(part.slice(0, -1)), current = stack.at(-1)
      if (current.has(key)) fail('草案', '同一对象有重复字段「' + key + '」')
      current.add(key)
    }
  }
  return draft
}

function main(args) {
  if (args.length !== 2) throw Error('用法：node compile.cjs 输入.json 新输出目录')
  const [source, dest] = args
  const {script, encounters} = compile(parse(fs.readFileSync(source)))
  const json = obj => JSON.stringify(obj, null, 2) + '\n'
  const privateText = json(script)
  if (Buffer.byteLength(privateText) > 12000000) fail('剧本', '文件超过 12 MB，请分成多个剧本')
  if (fs.existsSync(dest) && fs.readdirSync(dest).length) fail('输出目录', '已有内容，请指定空目录或新目录，不覆盖旧版本')
  fs.mkdirSync(dest, {recursive: true, mode: 0o700})
  const write = (file, body) => fs.writeFileSync(path.join(dest, file), body, {flag: 'wx', mode: 0o600})
  write('private.json', privateText)
  encounters.forEach((data, i) => write('encounter-' + String(i + 1).padStart(2, '0') + '.json', json(data)))
  write('report.md', report(script))
  console.log('已生成主持人剧本包、' + script.scenes.length + ' 个单场包和核对报告 · ' + path.resolve(dest))
}

if (require.main === module) {
  try { main(process.argv.slice(2)) }
  catch (error) { console.error(error.message); process.exitCode = 1 }
}
module.exports = {compile, parse, report, stagePolicies}
