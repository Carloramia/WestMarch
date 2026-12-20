// Shared by the Node skill and the browser bundle. No room or DOM dependencies.
// A classic browser script may load this declaration more than once.
var bossRuleSpec={
 reaction:{
  mode:{label:'模式',options:{manual:'手动',auto:'自动'}},
  base:{label:'基础'},large:{label:'大型及以上'}
 },
 reactionWhen:{opening:'本轮首次接招前',last:'只剩 1 点',hurt:'耐久不高于一半',extra:'遭到追加攻击',ranged:'遭到远程攻击',selfFront:'自身在前排',selfBack:'自身在后排',attackerFront:'攻击者在前排',attackerBack:'攻击者在后排',any:'任意单向来袭'},
 reactionThen:{respond:'自动接招',keep:'保留反应点',ask:'询问主持人'},
 reactionDefaults:{mode:'manual',base:1,large:false},
 settlement:{
  damage:{label:'伤害',options:{manual:'手动',record:'自动记录',apply:'自动扣耐久'}},
  base:{label:'伤害基数',options:{field:'场地预伤',power:'拼点威力'}},
  resistance:{label:'抗性含义',options:{reduction:'减伤比例',multiplier:'承伤倍率'}},
  order:{label:'顺序',options:{armor:'先护甲',resist:'先抗性'}},
  rounding:{label:'取整',options:{floor:'向下',round:'四舍五入',ceil:'向上'}},
  extras:{label:'额外攻击',options:{manual:'手动',repeat:'追击原目标',spread:'依次分配'}},
  review:{label:'逐次复核'}
 },
 defaults:{damage:'manual',base:'field',resistance:'reduction',order:'armor',rounding:'round',extras:'manual',review:true},
 when:{always:'常驻',round:'每回合',clash:'拼点前',after:'拼点后',destroy:'骰子被摧毁',break:'刃性破坏',use:'手动发动'},
 condition:{any:'无条件',ritual:'祭典强化',wound:'旧伤生效',rival:'指定对手',blade:'使用刀刃',risk:'风险动作'},
 effect:{
  armor:'护甲',resist:'抗性',reaction:'反应',power:'威力',diePower:'每骰威力',attacks:'攻击次数',perPlayers:'按人数加攻',
  ignoreWound:'忽略旧伤',
  d4:'额外d4',perThree:'每个3加威力',destroyPower:'摧毁后加威力',swap:'换骰',
  loseHighest:'移除最高骰',loseDie:'永久损失骰',stopReaction:'下回合禁反应',note:'人工提示'
 },
 allowed:{
  armor:['always','round','clash'],resist:['always','round','clash'],reaction:['always','round','clash'],
  power:['always','round','clash'],diePower:['always','round','clash'],attacks:['always','round','clash'],
  ignoreWound:['always','round'],perPlayers:['round'],d4:['clash'],
  perThree:['after'],destroyPower:['destroy'],swap:['use'],loseHighest:['after'],
  loseDie:['break'],stopReaction:['break','use'],note:['always','round','clash','after','destroy','break','use']
 },
 positive:['perPlayers','d4','swap','loseHighest','loseDie']
}
// One schema for template and Boss reaction settings, with no live counters.
function templateReactionError(config,allowRules=false){
 const spec=bossRuleSpec.reaction
 if(!config||typeof config!=='object'||Array.isArray(config)||Object.keys(config).some(k=>!Object.hasOwn(spec,k)&&!(allowRules&&k==='rules')))return '反应点格式或字段不受支持'
 for(const [k,{label}] of Object.entries(spec)){
  if(!Object.hasOwn(config,k))return '反应点缺少'+label
 }
 if(typeof config.mode!=='string'||!Object.hasOwn(spec.mode.options,config.mode))return '反应点 · 模式不受支持'
 if(!Number.isInteger(config.base)||config.base<0||config.base>99)return '反应点 · 基础须为 0 至 99 的整数'
 if(typeof config.large!=='boolean')return '反应点 · 大型及以上须为布尔值'
 if(Object.hasOwn(config,'rules')){
  if(!Array.isArray(config.rules)||config.rules.length>8)return '反应模块最多 8 条'
  for(const r of config.rules){
   if(!r||Object.keys(r).length!==3||typeof r.when!=='string'||!Object.hasOwn(bossRuleSpec.reactionWhen,r.when)||
    typeof r.then!=='string'||!Object.hasOwn(bossRuleSpec.reactionThen,r.then)||!Number.isInteger(r.bonus)||Math.abs(r.bonus)>9)
    return '反应模块需要有效的条件、动作和 -9 至 9 的接招加值'
  }
 }
 return ''
}
function bossRuleError(boss){
 const fields=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>keys.includes(k))
 const text=(s,max)=>typeof s==='string'&&s.length<=max&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(s)
 const named=(s,max)=>text(s,max)&&!!s.trim()
 if(!fields(boss,['name','notes','rules','settlement','reaction']))return '需要 Boss 对象，仅支持名称、说明、规则、结算与反应点'
 if(!named(boss.name,32))return '名称须为 1–32 字'
 if(boss.notes!==undefined&&!text(boss.notes,1200))return '说明须为 1200 字内的文本'
 if(!Array.isArray(boss.rules)||boss.rules.length<1||boss.rules.length>32)return '规则须有 1–32 条'
 const names=new Set(),spec=bossRuleSpec
 if(Object.hasOwn(boss,'reaction')){
  const error=templateReactionError(boss.reaction)
  if(error)return error
 }
 if(Object.hasOwn(boss,'settlement')){
  const config=boss.settlement
  if(!fields(config,Object.keys(spec.settlement)))return '结算格式或字段不受支持'
  for(const [k,{label,options}] of Object.entries(spec.settlement)){
   if(!Object.hasOwn(config,k))return '结算缺少'+label
   const v=config[k]
   if(options?typeof v!=='string'||!Object.hasOwn(options,v):typeof v!=='boolean')return '结算 · '+label+'不受支持'
  }
 }
 let hasSwap=false,needsSwap=''
 for(const [index,r] of boss.rules.entries()){
  const at='规则['+(index+1)+'] · '
  if(!fields(r,['name','when','condition','effect','amount','note']))return at+'规则格式或字段不受支持'
  if(!named(r.name,40))return at+'名称须为 1–40 字'
  if(names.has(r.name.trim()))return at+'规则名称重复'
  names.add(r.name.trim())
  if(r.note!==undefined&&!text(r.note,240))return at+'备注须为 240 字内的文本'
  for(const [field,label] of [['when','时机'],['condition','条件'],['effect','效果']]){
   if(typeof r[field]!=='string'||!Object.hasOwn(spec[field],r[field]))return at+label+'不受支持'
  }
  const {effect,amount}=r
  if(!spec.allowed[effect].includes(r.when))return at+spec.effect[effect]+'的时机限于'+spec.allowed[effect].map(k=>spec.when[k]).join('、')
  if(!Number.isFinite(amount)||Math.abs(amount)>99)return at+'数值须为 −99 至 99 的数字'
  if(effect!=='resist'&&!Number.isInteger(amount))return at+'数值须为整数，只有抗性可用小数'
  if(spec.positive.includes(effect)&&amount<=0)return at+'数值须为正整数'
  if(effect==='stopReaction'&&amount!==1)return at+'下回合禁反应的数值固定为 1'
  if(effect==='swap'){
   if(hasSwap)return at+'每个 Boss 只允许一条换骰规则'
   hasSwap=true
  }
  if(effect==='stopReaction'&&r.when==='use')needsSwap=at
  if(effect==='ignoreWound'&&amount!==1)return at+'忽略旧伤的数值固定为 1'
  if(effect==='note'&&amount!==0)return at+'人工提示的数值固定为 0'
 }
 if(needsSwap&&!hasSwap)return needsSwap+'手动发动的下回合禁反应需搭配换骰规则'
 return ''
}
function validBoss(boss){return bossRuleError(boss)===''}
if(typeof module!=='undefined'&&module.exports)module.exports={bossRuleSpec,bossRuleError,validBoss,templateReactionError}
