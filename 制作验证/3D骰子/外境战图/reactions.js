// Opt-in, GM-private budgets. Unit IDs, never names, identify a piece across reloads.
// Keep settings separate from public combat units and from a reserved boss pool.
function newReactionUnit(id,settings=bossRuleSpec.reactionDefaults){
 const issue=templateReactionError(settings,true)
 if(issue)throw Error(issue)
 const {mode,base,large}=settings
 return {id,mode,base,large,...(settings.rules?.length?{rules:structuredClone(settings.rules)}:{}),banned:false,banNext:false,spent:0,responded:0,returned:0}
}
function validReactionRoster(rows){
 if(!Array.isArray(rows)||rows.length>4096)return false
 const seen=new Set()
 for(const u of rows){
  if(!u||typeof u!=='object'||Array.isArray(u))return false
  const {id,banned,banNext,spent,responded,returned,...settings}=u
  if(typeof id!=='string'||!id.trim()||id.length>256||/[\u0000-\u001f]/.test(id)||seen.has(id))return false
  if(templateReactionError(settings,true)||typeof banned!=='boolean'||typeof banNext!=='boolean')return false
  if(![spent,responded,returned].every(n=>Number.isInteger(n)&&n>=0&&n<=9999)||spent+returned<responded)return false
  seen.add(id)
 }
 return true
}
const rankReactionKeys=['selfFront','selfBack','attackerFront','attackerBack']
function partyOpportunity(row,{down=false,reach='',hp,extra=false,ranged=false,ownRank,attackerRank}={}){
 const {mode,base,spent}=row
 const disabled=row.large?'大型及以上无反应':row.banned?'本轮禁用反应':''
 const max=disabled?0:base,left=Math.max(0,max-spent)
 const blocked=disabled||(down?'已击倒':!left?'反应点不足':reach)
 const matches={opening:row.responded===0,last:left===1,hurt:hp&&hp.value*2<=hp.total,extra,ranged,any:true,
  selfFront:ownRank==='前排',selfBack:ownRank==='后排',attackerFront:attackerRank==='前排',attackerBack:attackerRank==='后排'}
 const rule=!blocked&&row.rules?.find(r=>matches[r.when])
 if(!rule)return {mode,max,left,blocked,selected:!blocked&&mode==='auto'}
 return {mode:rule.then==='ask'?'manual':'auto',max,left,blocked,selected:rule.then==='respond',bonus:rule.bonus,
  reason:bossRuleSpec.reactionWhen[rule.when]+' · '+bossRuleSpec.reactionThen[rule.then]}
}
function changeReaction(row,op){
 const next={...row}
 if(op==='round'){
  next.spent=next.returned=next.responded=0
  next.banned=row.banNext;next.banNext=false
 }else if(op==='refund'){
  if(!row.spent)throw Error('本轮没有可返还的消耗')
  next.spent--;next.returned++
 }else if(op==='spend'||op==='respond'){
  const {blocked}=partyOpportunity(row)
  if(blocked)throw Error(blocked)
  next.spent++;if(op==='respond')next.responded++
 }else if(op==='ban')next.banned=!row.banned
 else if(op==='next')next.banNext=!row.banNext
 else throw Error('未知的反应操作')
 if(!validReactionRoster([next]))throw Error('反应记录异常或已达上限')
 return next
}
function partyDefender(pair,roster,reserved){
 if(pair.dir!=='a'&&pair.dir!=='b')return
 const side=pair.dir==='a'?1:0,id=(side?pair.b:pair.a).id
 // A boss reservation takes precedence even if its opponent filter excludes this attack.
 if(id===reserved)return
 const row=roster?.find(r=>r.id===id)
 if(row)return {row,side}
}
function reactionDesk({work,field,control,units,title,read,save,reserved,drill}){
 const {area,button,status}=work('反应点 · 仅主持人')
 area.dataset.private='true'
 const node=(parent,tag,cls,text)=>{
  const el=document.createElement(tag)
  if(cls)el.className=cls
  if(text)el.textContent=text
  parent.append(el);return el
 }
 const panel=node(area,'div','bossPanel reactionRoster')
 if(drill)node(panel,'p','bossEquation','5v5 临时名册 · 本页独立计点，重置或还原即清空。首领台仍对应正式场次。')
 let editing='',rows=read()
 const side=field(panel,'显示与批量范围',[['all','全部在场'],['0','甲方'],['1','乙方']],'all')
 side.className='reactionSide'
 const list=()=>units.filter(u=>side.value==='all'||String(u.side)===side.value)
 function settings(parent,s){
  const form=node(parent,'div','bossPolicy')
  const mode=field(form,'接招模式',[['manual','手动'],['auto','自动']],s.mode)
  const base=control(form,'基础反应点',s.base,2)
  base.type='number';base.min='0';base.max='99';base.step='1'
  const large=node(node(form,'label','bossCheck','大型及以上'),'input')
  large.type='checkbox';large.checked=s.large
  return ()=>({mode:mode.value,base:base.valueAsNumber,large:large.checked})
 }
 const batch=settings(panel,bossRuleSpec.reactionDefaults)
 const controls=node(panel,'div','reactionActions')
 const stats=node(panel,'p','reactionSummary')
 const group=node(panel,'div','reactionList')
 const help=node(panel,'details','reactionHelp')
 node(help,'summary','','扣点与补充规则')
 node(help,'p','','单向来袭时，能用默认攻击还击才可接招。自动按模板首条匹配规则行动，介入序列可改判。手动每次询问。互指、重投、试掷不另扣。完整结算或结束空轮后补充，下轮禁用随之生效。')
 node(help,'p','','首领台已预约的反应优先。大型及以上无反应，与头像尺寸无关。消耗和返还只改余量，停用会删除所选单位的设置与本轮消耗。')
 function commit(next,text){
  if(!validReactionRoster(next))throw Error('请核对反应点数和名册容量')
  save(rows,next);rows=next;editing='';paint();return text
 }
 function enable(targets,s){
  const added=targets.filter(u=>!rows.some(r=>r.id===u.id)).map(u=>newReactionUnit(u.id,s))
  if(!added.length)return '已全部启用，现有设置保持不变'
  return commit([...rows,...added],'已启用 '+added.length+' 位 · 已有设置不变')
 }
 const on=button('启用全队',()=>enable(list(),batch()))
 on.title='只启用筛选范围内尚未启用的单位'
 const off=button('停用全队',()=>{
  const ids=new Set(list().map(u=>u.id))
  return commit(rows.filter(r=>!ids.has(r.id)),'已停用所选范围的反应点')
 })
 off.title='清除筛选范围内单位的反应设置和本轮消耗'
 controls.append(on,off)
 function paint(){
  const visible=list(),enabled=visible.filter(u=>rows.some(r=>r.id===u.id)).length
  on.disabled=enabled===visible.length;off.disabled=!enabled
  stats.textContent='已启用 '+enabled+' / '+visible.length+' · 批量启用只补空缺'
  const scroll=area.scrollTop
  group.replaceChildren()
  if(!visible.length)node(group,'p','','暂无可用单位，请先编队或投放怪物。')
  for(const u of visible){
   const name=title(u.id),row=rows.find(r=>r.id===u.id)
   const el=node(group,'section','reactionUnit')
   el.dataset.id=u.id
   const heading=node(el,'div','reactionHeading')
   node(heading,'b','',name);node(heading,'small','',(u.side?'乙':'甲')+' · '+u.id.slice(-4))
   if(reserved===u.id)node(el,'small','reactionWarning','已预约首领反应 · 优先使用首领台')
   if(!row){
    el.append(button('启用',()=>enable([u],batch())))
    continue
   }
   const p=partyOpportunity(row,{down:u.down})
   if(row.rules?.length)node(el,'small','',row.rules.length+' 条反应模块 · 模板顺序生效')
   node(el,'div','reactionBalance',[(row.mode==='auto'?'自动':'手动')+' · '+p.left+' / '+p.max,p.blocked,row.banNext?'下轮禁用':''].filter(Boolean).join(' · '))
   node(el,'small','','消耗 '+row.spent+' · 接招 '+row.responded+' · 返还 '+row.returned)
   const bar=node(el,'div','reactionActions')
   const replace=(next,msg)=>commit(rows.map(r=>r===row?next:r),name+' · '+msg)
   function action(label,op,disabled=false){
    const b=button(label,()=>replace(changeReaction(row,op),label))
    b.disabled=disabled;bar.append(b)
   }
   action('消耗','spend',!p.left);action('返还','refund',!row.spent)
   action(row.banned?'解除本轮':'禁用本轮','ban');action(row.banNext?'取消禁用':'下轮禁用','next')
   bar.append(button(editing===u.id?'收起':'设置',()=>{editing=editing===u.id?'':u.id;paint()}),
    button('停用',()=>commit(rows.filter(r=>r!==row),name+' · 已停用')))
   if(editing===u.id){
    const edit=node(el,'div','reactionEditor'),spec=settings(edit,row)
    edit.append(button('保存设置',()=>{
     const s=spec(),problem=templateReactionError(s)
     if(problem)throw Error(problem)
     return replace({...row,...s},'已更新，保留本轮消耗')
    }))
   }
  }
  area.scrollTop=scroll
 }
 side.onchange=()=>{editing='';paint()}
 paint()
 status.textContent='正式结算时补满下一轮。手动逐次询问，自动可预约复核。'
}
