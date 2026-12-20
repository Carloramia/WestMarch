// Only the GM owns this view. Previewing never rolls dice, writes the map or spends points.
function seqNode(parent,tag,cls,text){
 const n=document.createElement(tag)
 if(cls)n.className=cls
 if(text!=null)n.textContent=text
 parent.append(n);return n
}
function seqButton(parent,text,run,cls){
 const b=seqNode(parent,'button',cls,text)
 b.type='button';b.onclick=run;return b
}
function reactionModuleEditor(parent,field,control){
 const pane=seqNode(parent,'section','reactionModules')
 seqNode(pane,'b','','自动反应 · 按顺序匹配')
 seqNode(pane,'small','','按顺序匹配首条，否则用上方模式。前后排只影响配置过的反应。接招才消耗 1 点，加值只影响本击。')
 const list=seqNode(pane,'div','ruleList'),bar=seqNode(pane,'div','seqTools')
 const rows=[]
 function load(rules=[]){
  rows.splice(0,rows.length,...structuredClone(rules));paint()
 }
 function paint(){
  list.replaceChildren()
  rows.forEach((r,i)=>{
   const tile=seqNode(list,'section','responseTile')
   const head=seqNode(tile,'div','seqTools')
   seqNode(head,'b','',String(i+1).padStart(2,'0'))
   for(const [label,step] of [['上移',-1],['下移',1]]){
    seqButton(head,label,()=>{rows.splice(i,1);rows.splice(i+step,0,r);paint()}).disabled=!rows[i+step]
   }
   seqButton(head,'删除',()=>{rows.splice(i,1);paint()})
   const when=field(tile,'若',Object.entries(bossRuleSpec.reactionWhen),r.when)
   const then=field(tile,'则',Object.entries(bossRuleSpec.reactionThen),r.then)
   const bonus=control(tile,'接招加值',r.bonus,2)
   bonus.type='number';bonus.min=-9;bonus.max=9;bonus.step=1
   when.onchange=()=>{r.when=when.value;warn()}
   then.onchange=()=>{r.then=then.value;warn()}
   bonus.oninput=()=>r.bonus=bonus.valueAsNumber
   const help=seqNode(tile,'small','ruleWarn')
   function warn(){
    bonus.parentNode.hidden=r.then==='keep'
    help.textContent=rows.slice(0,i).some(x=>x.when===r.when||x.when==='any')?'上方规则已覆盖此条件，请调整顺序。':''
   }
   when.addEventListener('change',paint)
   warn()
  })
  for(const b of bar.children)b.disabled=rows.length>=8
 }
 for(const [label,when,then,bonus] of [['＋ 模块','any','respond',0],['留最后一点','last','keep',0],['半血询问','hurt','ask',0],['迎击追加','extra','respond',1]]){
  seqButton(bar,label,()=>{if(rows.length<8){rows.push({when,then,bonus});paint()}})
 }
 return {load,show:value=>pane.hidden=!value,value:()=>rows.map(r=>({...r,bonus:r.then==='keep'?0:r.bonus}))}
}
function sequencePreview({area,items,draft,run,tools,reason,paused,active,index=0}){
 const panel=seqNode(area,'div','seqDesk')
 const head=seqNode(panel,'div','seqHead')
 seqNode(head,'b','',paused?'组后暂停':active?'正在执行':'行动预演')
 seqNode(head,'small','',items.length+' 组 · '+items.filter(x=>x.ask).length+' 处待定')
 if(run){
  const buttons=seqNode(panel,'div','seqRun')
  seqButton(buttons,'逐组确认',()=>run(true)).disabled=!items.length
  seqButton(buttons,'确认全部执行',()=>run(false),'primary').disabled=!items.length
 }
 const bar=seqNode(panel,'div','seqTools')
 for(const [label,action,blocked,selected] of tools){
  const b=seqButton(bar,label,action)
  b.disabled=!!blocked
  if(selected)b.classList.add('marked')
 }
 if(reason)seqNode(panel,'small','seqReason',reason)
 if(!items.length)seqNode(panel,'p','','先在交锋图指定目标。这里也可以预约暂停或插入演出。')
 else seqNode(panel,'small','','按已编排动作推演，实际效果随骰点、站位和耐久重算。批量执行仍会停在手动决策和暂停点。')
 const line=seqNode(panel,'ol','seqList')
 items.forEach((row,i)=>{
  const li=seqNode(line,'li','seqItem')
  const number=seqNode(li,'span','seqIndex',String(i+1).padStart(2,'0'))
  if(row.key===active)li.classList.add('now')
  const done=i<index||paused&&row.key===active
  if(done)number.textContent='✓'
  const content=seqNode(li,'div','seqContent')
  seqNode(content,'b','',row.label)
  for(const [k,v] of [['攻击',row.attack],['反应',row.response],['效果',row.effect]]){
   const p=seqNode(content,'div','seqEvent')
   seqNode(p,'span','',k);seqNode(p,'span',row.ask&&k==='反应'?'seqAsk':'',v)
  }
  if(row.note)seqNode(content,'small','seqReason',row.note)
  const controls=seqNode(content,'div','seqTools')
  for(const [label,set] of [['公布前停',draft.before],['组后停',draft.after]]){
   const b=seqButton(controls,label,()=>{
    if(set.has(row.key))set.delete(row.key);else set.add(row.key)
    paint()
   })
   function paint(){b.setAttribute('aria-pressed',String(set.has(row.key)))}
   b.disabled=done||row.key===active&&set===draft.before
   paint()
  }
 })
 line.querySelector('.now')?.scrollIntoView({block:'nearest'})
}
function sequenceQuick(area,d,step,total,send,tools){
 const panel=seqNode(area,'div','seqDesk seqQuick')
 const head=seqNode(panel,'div','seqHead')
 seqNode(head,'b','','第 '+step+' / '+total+' 组')
 seqNode(head,'small','','公布前 · 仅主持人')
 const score=seqNode(panel,'div','seqScore')
 const result=seqNode(panel,'div','seqReason')
 const choice=seqNode(panel,'div','seqTools')
 const decision=seqNode(panel,'div','seqTools')
 const controls=seqNode(panel,'div','seqRun')
 const bar=seqNode(panel,'div','seqTools')
 const detail=seqNode(panel,'details','seqDetail')
 seqNode(detail,'summary','','改骰、伤害与裁定')
 const editor=seqNode(detail,'div','reviewDice')
 editor.onclick=e=>{
  const b=e.target.closest('button[data-op]')
  if(b)send(b.dataset.op,b.dataset.value,b.dataset.die)
 }
 for(const [label,key] of [['甲胜',0],['平局',-1],['乙胜',1],['还原','reset']])
  seqButton(decision,label,()=>key==='reset'?send('undo'):send('override',key))
 seqButton(controls,'确认本组',()=>send('confirm'),'primary')
 for(const [label,run,disabled] of tools){
  if(label==='余下自动'&&disabled)continue
  seqButton(label==='余下自动'?controls:bar,label,run).disabled=!!disabled
 }
 const chip=seqButton(choice,'',()=>send('settleEdit','respond'))
 panel.refresh=()=>{
  const r=arbiterPreview(d),c=d.settlement,p=c?.reaction
  const win=directWinner(d.dir,r.override)??r.win
  const v=c&&bossDamage(c,win,r.tot[win],d.ruling)
  score.replaceChildren()
  seqNode(score,'strong','',d.names[0]);seqNode(score,'b','',r.tot.join(' : '));seqNode(score,'strong','',d.names[1])
  result.textContent=[d.reason,decisionText(d,r),p&&[p.blocked||((d.respond?'接招':'保留')+' · 反应点 '+p.left+'/'+p.max),p.reason].filter(Boolean).join(' · '),v&&d.names[v.k]+' 受伤 '+v.damage+' · '+v.desc].filter(Boolean).join('\n')
  chip.hidden=!d.options;chip.textContent=d.respond?'改为保留反应点':'改为消耗 1 点接招'
  editor.replaceChildren()
  d.pools.forEach((pool,i)=>{
   const row=seqNode(editor,'div','seqTools')
   seqNode(row,'span','',i?'乙':'甲')
   pool.forEach((n,j)=>{
    const die=3*i+j
    const b=seqNode(row,'button','',(d.locked.includes(die)?'◆':'')+(d.broken[i]===j?'×':'')+n)
    b.disabled=d.step!==0;b.dataset.op='break';b.dataset.die=die
   })
  })
  interventionUI(editor,d)
 }
 panel.refresh()
}
