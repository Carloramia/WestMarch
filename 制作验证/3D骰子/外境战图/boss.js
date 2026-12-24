// Host-only rules and counters. The board receives just its usual three faces and one modifier.
function newBossState(players=1){
 return {round:1,players:Math.max(1,players),d6:3,resource:0,ritual:false,wound:true,rival:false,blade:false,risk:false,
  ban:false,nextBan:false,swap:false,broken6:0,broken4:0,injury6:0,injury4:0,lost6:0,lost4:0,
  boost:0,pool:[],history:[]}
}
function validBossState(boss,s){
 if(!validBoss(boss)||!s||typeof s!=='object'||Array.isArray(s))return false
 const blank=newBossState()
 if(Object.keys(s).some(k=>k!=='reaction'&&!Object.hasOwn(blank,k)))return false
 if(Object.hasOwn(s,'reaction')){
  const t=s.reaction
  if(!boss.reaction||!t||typeof t!=='object'||Array.isArray(t)||Object.keys(t).length!==3)return false
  if(!['spent','responded','returned'].every(k=>Object.hasOwn(t,k)&&Number.isInteger(t[k])&&t[k]>=0&&t[k]<=9999))return false
  if(t.spent+t.returned<t.responded)return false
 }
 for(const [k,v] of Object.entries(blank)){
  if(typeof v==='boolean'&&typeof s[k]!=='boolean')return false
  if(typeof v==='number'&&(!Number.isInteger(s[k])||s[k]< (k==='boost'?-9999:0)||s[k]>9999))return false
 }
 if(!s.round||!s.players||s.players>99||s.d6>99||s.resource>999)return false
 if(!Array.isArray(s.history)||s.history.length>40||!s.history.every(t=>typeof t==='string'&&t.length<=600))return false
 if(!Array.isArray(s.pool)||s.pool.length>256||!s.pool.every(d=>Array.isArray(d)&&d.length===2&&[4,6].includes(d[0])&&Number.isInteger(d[1])&&d[1]>0&&d[1]<=d[0]))return false
 const v=bossValues(boss,s)
 return v.d4+v.d6<=256&&(!s.pool.length||[4,6].every(n=>v['d'+n]===s.pool.filter(d=>d[0]===n).length))
}
function bossValues(boss,s){
 const enabled=r=>r.condition==='any'||s[r.condition]
 const ignore=s.wound&&boss.rules.some(r=>r.effect==='ignoreWound'&&enabled(r))
 const rules=boss.rules.filter(r=>enabled(r)&&!(ignore&&r.condition==='wound'))
 const sum=(effect,when)=>rules.reduce((n,r)=>n+(r.effect===effect&&(!when||r.when===when)?r.amount:0),0)
 const d6=Math.max(0,s.d6-s.broken6-s.lost6-s.injury6-Number(s.swap))
 const d4=Math.max(0,sum('d4')-s.broken4-s.lost4-s.injury4+(s.swap?2:0))
 const threes=s.pool.filter(d=>d[1]===3).length
 const keep=[...s.pool].sort((a,b)=>b[1]-a[1]||b[0]-a[0])
 const perDie=s.boost+sum('diePower')
 const flat=sum('power')+threes*sum('perThree')
 const mod=flat+Math.min(2,d6+d4)*perDie
 const score=keep.length?keep.slice(0,2).reduce((n,d)=>n+d[1],mod):null
 return {rules,sum,ignore,d6,d4,keep,threes,perDie,flat,mod,score,armor:sum('armor'),resist:+sum('resist').toFixed(4),
  attacks:sum('attacks')+rules.filter(r=>r.effect==='perPlayers').reduce((n,r)=>n+Math.ceil(s.players/r.amount),0),
  reaction:s.ban?0:sum('reaction')}
}
// Spending survives changes to temporary bonuses. A refund never increases the cap.
function reactionPool(boss,s){
 if(!boss.reaction)return null
 const {base,mode,large}=boss.reaction,v=bossValues(boss,s)
 const {spent=0,responded=0,returned=0}=s.reaction||{}
 const blocked=large?'大型及以上无反应':s.ban?'本轮禁用反应':''
 const max=blocked?0:Math.max(0,base+v.reaction)
 return {base,mode,blocked,max,spent,responded,returned,left:Math.max(0,max-spent)}
}
function reactionOpportunity(boss,s,{down=false,reach=''}={}){
 const p=reactionPool(boss,s)
 if(!p)return null
 const v=bossValues(boss,s)
 const blocked=p.blocked||(down?'已击倒':!p.left?'反应点不足':s.swap||s.risk?'已预留风险动作':
  v.d6+v.d4<3?'骰池少于三枚':reach)
 return {...p,blocked,selected:!blocked&&p.mode==='auto'}
}
function bossDie(sides){
 const byte=new Uint8Array(1)
 do{crypto.getRandomValues(byte)}while(byte[0]>=252)
 return byte[0]%sides+1
}
function bossStep(boss,prior,event,die=bossDie){
 if(!validBossState(boss,prior))throw Error('请先核对首领配置和进度')
 const s=structuredClone(prior),v=bossValues(boss,s)
 const record=t=>{s.history.unshift(('轮 '+s.round+' · '+t).slice(0,600));s.history.length=Math.min(s.history.length,40)}
 const lose=(n,key)=>{
  if(![4,6].includes(n)||!bossValues(boss,s)['d'+n])throw Error('没有可扣除的 d'+n)
  s[key+n]++
 }
 const highest=(count,key)=>{
  const pool=bossValues(boss,s).keep
  if(!pool.length&&count)throw Error('请先掷出骰池，再扣除最高骰')
  for(const [size] of pool.slice(0,count))lose(size,key)
 }
 const trigger=when=>{
  if(v.sum('stopReaction',when))s.nextBan=true
  for(const r of v.rules)if(r.effect==='note'&&r.when===when)record(r.name+' · '+(r.note||'请手动裁定'))
 }
 const charge=(refund,reacted)=>{
  const p=reactionPool(boss,s)
  if(!p)throw Error('请先配置反应点')
  if(refund?!p.spent:!p.left)throw Error(refund?'本轮没有已用反应点':p.blocked||'反应点不足')
  s.reaction={spent:p.spent+(refund?-1:1),responded:p.responded+Number(reacted),returned:p.returned+Number(refund)}
  return '反应 '+(refund?'+1':'−1')+' · 剩 '+reactionPool(boss,s).left+' / '+p.max
 }
 switch(event.type){
 case 'spend':case 'refund':
  record('手动'+charge(event.type==='refund',false));break
 case 'roll':{
  if(!v.d4&&!v.d6)throw Error('当前没有可用骰子')
  s.pool=[6,4].flatMap(n=>Array.from({length:v['d'+n]},()=>[n,die(n)]))
  const a=bossValues(boss,s)
  record('掷出 '+a.keep.map(([n,x])=>'d'+n+'·'+x).join(' ')+' · 取高二 '+a.score)
  trigger('clash');break
 }
 case 'use':{
  const cost=v.sum('swap','use')
  if(!cost)throw Error('未满足换骰条件')
  if(s.swap)throw Error('本次拼点已经换骰')
  if(!v.d6)throw Error('没有可用的 d6')
  if(s.resource<cost)throw Error('刃虚相不足，需要 '+cost+' 点')
  s.resource-=cost;s.swap=true
  trigger('use');record('耗 '+cost+' 刃虚相 · 1d6 换 2d4');break
 }
 case 'destroy':
  lose(event.size,'broken')
  s.boost+=v.sum('destroyPower','destroy')
  trigger('destroy');record('摧毁 d'+event.size+' · 本轮剩余每骰修正 '+s.boost);break
 case 'break':{
  const count=v.sum('loseDie','break')
  if(!v.rules.some(r=>r.when==='break'))throw Error('未配置生效的刃性破坏机制')
  for(let i=0;i<count;i++)lose(event.size,'lost')
  trigger('break');record('刃性破坏'+(count?' · 永久损失 '+count+'d'+event.size:''));break
 }
 case 'finish':{
  if(!s.pool.length)throw Error('请先掷出骰池')
  const chargeText=event.reacted?charge(false,true)+' · ':''
  const count=Math.min(v.sum('loseHighest','after'),s.pool.length)
  highest(count,'injury');trigger('after')
  const spent=s.swap?' · 换骰结束':''
  record(chargeText+(event.message||'本次拼点 '+v.score)+(count?' · 失去最高 '+count+' 枚':'')+spent)
  s.swap=false;s.rival=false;s.risk=false;break
 }
 case 'round':{
  const last=reactionPool(boss,s)
  if(last)delete s.reaction
  s.round++;s.ban=s.nextBan;s.nextBan=false;s.boost=s.broken6=s.broken4=0
  s.swap=false;s.rival=s.risk=false
  trigger('round')
  const fresh=reactionPool(boss,s)
  record((event.automatic?'自动换轮 · ':'')+(s.ban?'本轮禁用反应':'新回合')+
   (last?' · 反应 '+fresh.left+' / '+fresh.max+' · 上轮接招 '+last.responded+' 次，净用 '+last.spent+' 点':''))
  break
 }
 case 'restore':
  s.injury6=s.injury4=0;record('已恢复旧伤扣除的骰，永久损失保留');break
 default:throw Error('未知首领操作')
 }
 if(!['roll','spend','refund'].includes(event.type))s.pool=[]
 if(!validBossState(boss,s))throw Error('进度或骰池超出范围，未执行')
 return s
}
// A deliberate one-shot binding. The GM sees the whole pool before publication.
function bossFirstRoll(boss,state,side,base,die){
 const rolled=bossStep(boss,state,{type:'roll'},die),v=bossValues(boss,rolled)
 if(v.keep.length<3)throw Error('正式骰盘需要至少三枚骰，当前请在首领台单独裁定')
 const pools=base.pools.map(p=>p.slice()),mods=base.mods.slice()
 pools[side]=v.keep.slice(0,3).map(d=>d[1]);mods[side]+=v.mod
 if(Math.abs(mods[side])>99)throw Object.assign(Error('首领修正超过骰盘上限，请手裁'),{code:'BOSS_MOD_LIMIT'})
 return {roll:resolve({ids:base.ids,pools,mods}),state:rolled,numeric:v.threes*v.sum('perThree'),
  reason:'首领 · '+v.keep.map(([n,x])=>'d'+n+'·'+x).join(' ')+'　修正 '+(v.mod>0?'+':'')+v.mod}
}
function bossDesk({config,plan,work,field,control,act,players,actors,armed,opponent,save,bind,existing,healthWarning}){
 const {area,status}=work(config?'首领机制 · 配置':'首领台 · 仅主持人')
 area.dataset.private='true'
 function el(parent,tag,cls,text){
  const x=document.createElement(tag);x.className=cls||''
  if(text!=null)x.textContent=text
  parent.append(x);return x
 }
 const panel=el(area,'section','bossPanel')
 function btn(parent,label,fn,cls=''){
  const b=act(label,()=>{
   try{status.textContent=fn()||''}catch(e){status.textContent=e.message}
  })
  b.className=cls;parent.append(b);return b
 }
 const spec=bossRuleSpec
 const signed=n=>n>0?'+'+n:String(n)
 const legend=r=>[spec.when[r.when],r.condition!=='any'&&spec.condition[r.condition],spec.effect[r.effect]+(r.effect==='note'||r.effect==='ignoreWound'?'':' '+r.amount)].filter(Boolean).join(' · ')
 function fold(parent,label){
  const t=el(parent,'details');el(t,'summary','',label);return t
 }
 el(panel,'p','bossScope',plan.name)
 if(config){
  const draft=structuredClone(plan.boss||{name:'',notes:'',rules:[]})
  const name=control(panel,'首领名称',draft.name,32)
  const notes=control(panel,'主持人说明',draft.notes||'',1200,true)
  const calc=fold(panel,'自动结算')
  const fields=el(calc,'div','bossPolicy'),inputs={},start=draft.settlement||spec.defaults
  for(const [k,{label,options}] of Object.entries(spec.settlement)){
   if(options){
    inputs[k]=field(fields,label,Object.entries(options),start[k])
    inputs[k].setAttribute('aria-label',label)
   }else{
    const line=el(fields,'label','bossCheck')
    const x=inputs[k]=el(line,'input');x.type='checkbox';x.checked=start[k];line.append(label)
   }
  }
  const settings=()=>Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,v.type==='checkbox'?v.checked:v.value]))
  const hint=el(calc,'p','bossEquation')
  function explain(){
   const p=settings()
   inputs.order.disabled=inputs.rounding.disabled=p.base==='field'
   if(p.base==='field'){
    hint.textContent='向下取整（威力 × 承伤倍率）− 护甲 − 掩体 − 防御 · 最低 0'
    return
   }
   const n='拼点威力'
   const ratio=p.resistance==='multiplier'?'抗性':'(1 − 抗性)'
   hint.textContent=(p.order==='armor'?'('+n+' − 护甲) × '+ratio:n+' × '+ratio+' − 护甲')+'\n最低 0 · '+spec.settlement.rounding.options[p.rounding]+'取整'+(p.review?' · 公布前复核':' · 按暂停条件复核')
  }
  calc.addEventListener('change',explain);explain()
  el(calc,'small','','护甲和抗性仅作用于首领受击。无抗性时按原伤害。场地预伤按完整威力计算，先乘抗性向下取整，再扣护甲、掩体和本次防御。拼点威力直接使用胜方总点数。自动扣耐久对双方生效，缺少血条则待裁。')
  el(calc,'small','','追加从第一组主动攻击派生，已有追加优先。依次分配按编队顺序轮换。关闭逐次复核后，仍可预约暂停。')
  const reply=fold(panel,'反应点')
  const startReply=draft.reaction||spec.reactionDefaults
  const check=(parent,text,on)=>{
   const line=el(parent,'label','bossCheck'),x=el(line,'input')
   x.type='checkbox';x.checked=on;line.append(text);return x
  }
  const enabled=check(reply,'启用反应点',!!draft.reaction)
  const replyOptions=el(reply,'div','bossPolicy')
  const base=control(replyOptions,'基础反应点',startReply.base,2)
  base.type='number';base.min=0;base.max=99
  const mode=field(replyOptions,'来袭接招',Object.entries(spec.reaction.mode.options),startReply.mode)
  const large=check(replyOptions,'大型及以上',startReply.large)
  const replyHint=el(reply,'small')
  const explainReply=()=>{
   replyOptions.hidden=!enabled.checked
   replyHint.textContent=!enabled.checked?'关闭时不管理点数，按原有单向命中处理。':
    large.checked?'大型及以上单位不参与反应，已禁用接招。':
    '演练选项 · 每轮基础点数加上生效的反应加值。仅预约后处理近战可达的单向来袭。'+
    (mode.value==='auto'?'自动接招，复核时可保留点数。':'逐次询问，默认不接招。')+' 接招耗 1 点，不派生追加。正式结算完成后自动换轮。'
   base.disabled=mode.disabled=large.checked
  }
  reply.addEventListener('change',explainReply);explainReply()
  const holder=el(panel,'section','bossRules')
  function add(rule){
   const row=fold(holder,rule?.name||'新机制')
   const head=row.querySelector('summary')
   const title=control(row,'机制名',rule?.name||'',40)
   const effect=field(row,'效果',Object.entries(spec.effect),rule?.effect||'power')
   const when=field(row,'时机',[],'')
   const condition=field(row,'条件',Object.entries(spec.condition),rule?.condition||'any')
   const amount=control(row,'数值',rule?.amount??1,8)
   amount.type='number';amount.max=99
   const help=el(row,'small')
   const note=control(row,'裁定备注',rule?.note||'',240,true)
   const update=()=>{
    const k=effect.value,prev=when.value||rule?.when
    when.replaceChildren(...spec.allowed[k].map(w=>new Option(spec.when[w],w)))
    if(spec.allowed[k].includes(prev))when.value=prev
    amount.disabled=['ignoreWound','stopReaction','note'].includes(k)
    amount.min=spec.positive.includes(k)?1:-99;amount.step=k==='resist'?'any':'1'
    if(amount.disabled)amount.value=k==='note'?0:1
    help.textContent=({perPlayers:'每 N 名玩家多一次攻击，向上取整。',swap:'填换骰消耗的刃虚相。每次拼点限一次。',perThree:'按本次完整骰池中点数 3 的数量计算。',diePower:'对每枚计入拼点的骰子分别修正。',power:'对拼点终值修正一次。',stopReaction:'手动发动时随换骰触发。',loseHighest:'拼点结算后扣除，直至主持人恢复。'})[k]||''
   }
   update();effect.onchange=update
   title.oninput=()=>head.textContent=title.value||'新机制'
   btn(row,'移除此条',()=>{row.remove();return '已从草稿移除，保存后生效'})
   row.read=()=>{
    if(amount.value===''){row.open=true;throw Error('请填写机制数值')}
    const r={name:title.value.trim(),when:when.value,condition:condition.value,effect:effect.value,amount:+amount.value}
    if(note.value.trim())r.note=note.value.trim()
    return r
   }
   row.open=!rule
   return row
  }
  draft.rules.forEach(add)
  const bar=el(panel,'div','bossBar')
  btn(bar,'添加机制',()=>{if(holder.children.length>=32)throw Error('最多 32 条机制');const row=add();row.scrollIntoView({block:'nearest'})})
  if(plan.bossState)el(panel,'small','','单独更改结算方式保留进度。修改机制条目需重置进度。')
  let last=''
  btn(bar,'保存机制',()=>{
   const data={name:name.value.trim(),rules:Array.from(holder.children,r=>r.read())}
   if(notes.value.trim())data.notes=notes.value.trim()
   if(enabled.checked){
    if(base.value===''||!Number.isInteger(+base.value)||+base.value<0||+base.value>99){reply.open=true;throw Error('基础反应点应为 0 至 99 的整数')}
    data.reaction={mode:mode.value,base:+base.value,large:large.checked}
   }
   const policy=settings()
   if(draft.settlement||Object.keys(policy).some(k=>policy[k]!==spec.defaults[k]))data.settlement=policy
   const error=bossRuleError(data)
   if(error){
    const ix=Number(error.match(/^规则\[(\d+)\]/)?.[1])-1
    if(holder.children[ix]){holder.children[ix].open=true;holder.children[ix].scrollIntoView({block:'center'})}
    throw Error(error)
   }
   if(data.name===plan.boss?.name&&(data.notes||'')===(plan.boss?.notes||'')&&JSON.stringify(data.rules)===JSON.stringify(plan.boss.rules)){
    if(Object.keys(policy).every(k=>policy[k]===(plan.boss.settlement||spec.defaults)[k])&&
       ['mode','base','large'].every(k=>plan.boss.reaction?.[k]===data.reaction?.[k]))return '没有修改'
    const state=structuredClone(plan.bossState)
    if(state?.reaction&&!data.reaction){
     if(last!==JSON.stringify(data)){last=JSON.stringify(data);return '再点保存确认关闭，本轮用点记录将清空'}
     delete state.reaction
    }
    save(data,state);return '结算方式已保存 · 首领进度已保留'
   }
   if(plan.bossState&&last!==JSON.stringify(data)){last=JSON.stringify(data);return '再次点击保存机制，将清空此首领原有进度'}
   save(data,null);return '机制已保存 · 在表现层打开首领台'
  },'bossPrimary')
  status.textContent='仅主持人可见，保存后随整剧导出'
  return
 }
 const boss=plan.boss
 let s=structuredClone(plan.bossState||newBossState(players)),undo=[],binding=armed
 const head=el(panel,'header','bossHead')
 el(head,'b','',boss.name)
 const round=el(head,'span')
 const stats=el(panel,'div','bossStats'),out=el(panel,'p','bossInfo')
 const flags=el(panel,'div','bossFlags'),checks={}
 const controls=el(panel,'div','bossInputs')
 const inputs={}
 const keys=new Set(boss.rules.map(r=>r.condition))
 for(const [k,label] of Object.entries(spec.condition)){
  if(k==='any'||!keys.has(k))continue
  const row=el(flags,'label'),x=checks[k]=el(row,'input');x.type='checkbox';row.append(label)
  x.onchange=()=>setInput(k,x.checked)
 }
 for(const [k,label,max] of [['players','玩家单位',99],['d6','基础 d6',99],['resource','刃虚相',999]]){
  const x=inputs[k]=control(controls,label,s[k],3)
  x.type='number';x.min=k==='players'?1:0;x.max=max
  x.onchange=()=>setInput(k,x.value===''?NaN:+x.value)
 }
 let replyInfo,spend,refund
 if(boss.reaction){
  const reply=el(panel,'div','bossReaction')
  replyInfo=el(reply,'div','bossReactionInfo')
  const tools=el(reply,'div','bossBar')
  spend=btn(tools,'手动消耗',()=>run({type:'spend'}))
  refund=btn(tools,'返还一点',()=>run({type:'refund'}))
  el(reply,'small','','能力、借机等其他消耗在此登记。预约轮完成后自动换轮，无需再点下一回合。')
 }
 const tray=el(panel,'div','bossDice'),score=el(panel,'p','bossScore')
 const bar=el(panel,'div','bossBar')
 const roll=btn(bar,'试投骰池',()=>run({type:'roll'}),'bossPrimary')
 const finish=btn(bar,'结算试投',()=>run({type:'finish'}))
 const use=btn(bar,'换骰',()=>run({type:'use'}))
 btn(bar,'下一回合',()=>run({type:'round'}))
 const revert=btn(bar,'撤回一步',()=>{
  if(!undo.length)return
  const prior=undo.at(-1);save(boss,prior);undo.pop();binding='';s=prior;paint();return '已撤回本机操作'
 })
 const auto=bossAuto(boss),policy=boss.settlement||spec.defaults
 const verdict=auto?el(panel,'p','bossEquation'):null
 let sample,example
 if(auto){
  const test=fold(panel,'受击试算 · 不记入战报')
  sample=control(test,'来袭威力',12,3)
  sample.type='number';sample.min=0;sample.max=999
  example=el(test,'p','bossEquation')
  el(test,'small','','按正面受击试算，不计掩体和防御。修改生效条件后，试算也会更新。')
  sample.oninput=showExample
 }
 function showExample(){
  if(!sample)return
  if(!sample.value||!sample.checkValidity()){example.textContent='填入 0 至 999 的整数威力';return}
  const defense=bossDefense(policy,bossValues(boss,s))
  const v=bossDamage({side:1,policy,...defense,penalty:[0,0],health:['','']},0,+sample.value)
  example.textContent='预计受伤 '+v.damage+'　·　'+v.desc.split(' · ')[0]
 }
 const table=fold(panel,'接入地图拼点')
 table.open=!!binding||auto
 const target=field(table,'指定首领棋子',[['','选择在场棋子'],...actors],binding)
 const other=field(table,'限定对手',[['','任意对手'],...actors],opponent)
 const armedLine=el(table,'p','bossInfo')
 const countHint=el(table,'small')
 const hpHint=el(table,'p','bossMissing')
 const cap=auto?control(table,'本轮自动追加上限','12',2):null
 if(cap){cap.type='number';cap.min='0';cap.max='12'}
 function planCount(){
  if(!auto)return
  hpHint.textContent=policy.damage==='apply'?healthWarning(target.value,other.value):''
  const n=existing(target.value),v=bossFollowCount(boss,s,n)
  countHint.textContent='规则追加 '+v.requested+' · 已排 '+n+' · 自动补 '+Math.min(v.count,+cap.value)+' 次'+(v.count>+cap.value?' · 超额请手排':'')
 }
 target.onchange=other.onchange=planCount
 if(cap)cap.oninput=planCount
 let confirmed=''
 const arm=btn(table,auto?'预约本轮结算':'预约下次正式拼点',()=>{
  if(!target.value)throw Error('请选择棋子')
  if(!validBossState(boss,s))throw Error('请先核对配置')
  if(s.rival&&!other.value)throw Error('已勾选指定对手，请选择对应棋子')
  if(cap){
   if(!cap.value||!cap.checkValidity())throw Error('本轮自动追加上限为 0 至 12 次')
   const key=JSON.stringify([target.value,other.value,cap.value,s])
   if(bossFollowCount(boss,s,existing(target.value)).count>+cap.value&&confirmed!==key){
    confirmed=key;return '超出本轮上限，再点预约按上限执行'
   }
  }
  save(boss,s);bind(target.value,other.value,cap?+cap.value:0);binding=target.value;undo=[];paint()
  return auto?'已预约本轮 · '+(policy.review?'每击复核':boss.reaction?.mode==='manual'?'来袭可接招时暂停':'按条件暂停'):'已预约一次 · 匹配时暂停复核'
 },'bossPrimary')
 const cancel=btn(table,'取消预约',()=>{bind('');binding='';paint();return '已取消此次预约'})
 if(auto)el(table,'small','',(boss.reaction?'接招按默认近战检查，预留风险动作或换骰时跳过。':'单向受击不消耗首领骰池。')+'限定对手时只处理该棋子。调整条件或换场后需重新预约。')
 else el(table,'small','','正式投掷时重新投完整骰池，取最高三枚进入现有骰盘，高二计分。总加值包含棋子基础值。确认前可干涉或中断。修改首领状态会取消预约。')
 const loss=fold(panel,'摧毁骰子与刃性损失')
 const size=field(loss,'扣除骰型',[['6','d6'],['4','d4']],'6')
 const damage=el(loss,'div','bossBar')
 btn(damage,'摧毁一枚',()=>run({type:'destroy',size:+size.value}))
 const cut=btn(damage,'刃性破坏',()=>run({type:'break',size:+size.value}))
 const restore=btn(damage,'恢复旧伤扣骰',()=>run({type:'restore'}))
 const tally=el(loss,'p','bossInfo')
 el(loss,'small','','摧毁只持续本轮。刃性损失跨轮保留。旧伤扣骰单独恢复。')
 const preview=fold(panel,'生效条件与裁定备注'),list=el(preview,'div')
 if(boss.notes)el(preview,'p','bossInfo',boss.notes)
 const history=fold(panel,'本场记录'),log=el(history,'div')
 const reset=btn(history,'重置首领进度',()=>{
  if(reset.textContent==='重置首领进度'){reset.textContent='确认重置';return '再次点击确认重置'}
  commit(newBossState(players));return '已重置 · 仍可撤回'
 })
 function setInput(k,value){
  try{
   if(k==='d6'&&s.swap&&value<=s.broken6+s.injury6+s.lost6)throw Error('请先完成或撤回换骰')
   const next={...s,[k]:value,pool:[]}
   if(!validBossState(boss,next))throw Error('请核对人数、骰池和资源数量')
   commit(next);status.textContent='本机已保存 · 尚未传入地图'
  }catch(e){status.textContent=e.message;paint()}
 }
 function commit(next){
  save(boss,next)
  undo.push(s);if(undo.length>30)undo.shift()
  binding='';s=next;paint()
 }
 function run(event){
  const next=bossStep(boss,s,event)
  commit(next);return event.type==='roll'?'本机试投 · 结算试投才会记录失骰':next.history[0]
 }
 function paint(){
  const v=bossValues(boss,s)
  reset.textContent='重置首领进度'
  for(const [k,x] of Object.entries(inputs))x.value=s[k]
  for(const [k,x] of Object.entries(checks))x.checked=s[k]
  if(checks.risk)checks.risk.disabled=s.swap&&boss.rules.some(r=>r.effect==='swap'&&r.condition==='risk')
  if(checks.wound){
   const suppressed=boss.rules.some(r=>r.effect==='ignoreWound'&&(r.condition==='any'||s[r.condition]))
   checks.wound.disabled=suppressed
   checks.wound.checked=s.wound&&!suppressed
   checks.wound.parentElement.lastChild.textContent=suppressed?'旧伤暂停':'旧伤生效'
  }
  round.textContent='第 '+s.round+' 轮'
  stats.replaceChildren()
  const p=reactionPool(boss,s)
  if(p){
   spend.disabled=!p.left;refund.disabled=!p.spent
   replyInfo.textContent=(p.blocked||('反应点 '+p.left+' / '+p.max+' · '+(p.mode==='auto'?'自动接招':'手动接招')))+
    '\n基础 '+p.base+'　加值 '+signed(v.reaction)+'　已用 '+p.spent+'　接招 '+p.responded+' 次'
  }
  for(const [k,val] of [['攻击次数',signed(v.attacks)],['反应',p?(p.blocked?'禁用':p.left+'/'+p.max):s.ban?'禁用':signed(v.reaction)],['护甲',signed(v.armor)],['抗性',signed(v.resist)]]){
   const card=el(stats,'div');el(card,'small','',k);el(card,'b','',val)
  }
  out.textContent=[v.d6+'d6 ＋ '+v.d4+'d4','每骰 '+signed(v.perDie),'终值 '+signed(v.flat),v.ignore&&'忽略旧伤',s.nextBan&&'下轮禁反应',s.swap&&'已换骰'].filter(Boolean).join('　')
  tray.replaceChildren()
  for(const [i,[n,x]] of v.keep.entries()){
   const d=el(tray,'span',i<2?'chosen':'')
   el(d,'b','',x);el(d,'small','','d'+n)
  }
  score.textContent=s.pool.length?(s.pool.length<2?'仅一枚　':'取高二　')+v.keep.slice(0,2).map(d=>d[1]).join(' ＋ ')+'　修正 '+signed(v.mod)+'　＝ '+v.score:'试投仅记在主持人端'
  finish.disabled=!s.pool.length
  roll.disabled=!v.d6&&!v.d4
  use.hidden=!boss.rules.some(r=>r.effect==='swap')
  use.disabled=!v.sum('swap')||s.swap||!v.d6
  use.textContent=s.swap?'已换骰':'换骰'+(v.sum('swap')?' −'+v.sum('swap'):'')
  cut.disabled=!v.rules.some(r=>r.when==='break')
  restore.disabled=!s.injury6&&!s.injury4
  tally.textContent='本轮摧毁 '+(s.broken6+s.broken4)+' · 旧伤扣除 '+(s.injury6+s.injury4)+' · 永久损失 '+(s.lost6+s.lost4)
  revert.disabled=!undo.length
  armedLine.textContent=binding?'已预约 · '+(actors.find(x=>x[0]===binding)?.[1]||'棋子已离场'):v.d6+v.d4<3?'不足三枚骰，请手动裁定':'本轮仅下一次匹配此棋子的拼点生效'
  if(auto){
   const labels=spec.settlement,{armor,ratio}=bossDefense(policy,v)
   verdict.textContent=[labels.damage.options[policy.damage],labels.extras.options[policy.extras],policy.review?'逐次复核':'条件暂停'].join(' · ')+'\n'+labels.base.options[policy.base]+(policy.base==='field'?' × '+ratio+' 向下取整 − '+armor+' − 掩体与防御':policy.order==='armor'?' − '+armor+' 后 × '+ratio:' × '+ratio+' − '+armor)+(policy.base==='field'?'':' · '+labels.rounding.options[policy.rounding]+'取整')
   if(!binding)armedLine.textContent=v.d6+v.d4<3?'少于三骰 · 仅处理单向受击':'本轮匹配的全部攻防'
   cap.disabled=!!binding;cap.parentElement.hidden=policy.extras==='manual'
   planCount();showExample()
  }
  arm.disabled=!!binding||!actors.length||!auto&&v.d6+v.d4<3
  target.disabled=other.disabled=!!binding;cancel.hidden=!binding
  list.replaceChildren()
  for(const r of boss.rules){
   const active=v.rules.includes(r),row=el(list,'div','bossRule'+(active?' on':''))
   el(row,'b','',(active?'◆ ':'◇ ')+r.name);el(row,'small','',legend(r))
   if(r.note)el(row,'p','',r.note)
  }
  log.replaceChildren()
  for(const text of s.history)el(log,'p','bossInfo',text)
 }
 status.textContent='修正值随条件更新 · 仅预约后参与正式拼点'
 paint()
}
