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
function sequencePreview({area,items,draft,run,tools,reason,paused,active,index=0,editor}){
 const panel=seqNode(area,'div','seqDesk')
 const head=seqNode(panel,'div','seqHead')
 seqNode(head,'b','',paused?'组后暂停':active?'正在执行':'行动预演')
 seqNode(head,'small','',items.length+' 组 · '+items.filter(x=>x.ask).length+' 处可指定反应')
 if(run){
  const buttons=seqNode(panel,'div','seqRun')
  if(items.some(x=>x.ask||x.reviewNeeded))seqButton(buttons,'按预约复核',()=>run('policy'))
  seqButton(buttons,'逐组确认',()=>run(true)).disabled=!items.length
  seqButton(buttons,'确认全部执行',()=>run(false),'primary').disabled=!items.length&&!editor?.hasCues
 }
 if(editor){
  editor.compose?.(panel)
  seqNode(panel,'small','','主持人时序 · 改速度自动排序，同速可调先后。按词条配对，确认后依次执行。')
  seqButton(panel,'还原本轮时序',()=>{editor.clock.reset();editor.refresh()})
 }
 const bar=seqNode(panel,'div','seqTools')
 for(const [label,action,blocked,selected] of tools){
  const b=seqButton(bar,label,action)
  b.disabled=!!blocked
  if(selected)b.classList.add('marked')
 }
 if(reason)seqNode(panel,'small','seqReason',reason)
 if(!items.length)seqNode(panel,'p','','先在交锋图指定目标。这里也可以预约暂停或插入演出。')
 else seqNode(panel,'small','','确认后自动执行。对向同速独立攻击一起扣血。预约暂停、逐组确认或缺血条时保留待裁。')
 const strip=seqNode(panel,'nav','seqTools seqStrip')
 strip.setAttribute('aria-label','主持人执行顺序')
 const line=seqNode(panel,'ol','seqList')
 items.forEach((row,i)=>{
  const li=seqNode(line,'li','seqItem')
  const jump=seqButton(strip,(i+1)+' · '+(row.clock?.speed??'追'),()=>li.scrollIntoView({block:'center'}))
  jump.title=row.label
  if(row.key===active)jump.setAttribute('aria-current','step')
  const number=seqNode(li,'span','seqIndex',String(i+1).padStart(2,'0'))
  if(row.key===active)li.classList.add('now')
  const done=i<index||paused&&row.key===active
  if(done){number.textContent='✓';jump.textContent='✓ '+jump.textContent}
  const content=seqNode(li,'div','seqContent')
  seqNode(content,'b','',row.label)
  timingControls(content,row,items,editor)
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
  seqNode(score,'strong','',d.names[0]);seqNode(score,'b','',reviewTotals(d,r,' : '));seqNode(score,'strong','',d.names[1])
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

// The timing draft lives only in the GM closure. No private slot data goes into state.
function newTiming(roll=()=>1+Math.floor(Math.random()*6)){
 const dice=new Map(),fixed=new Map(),mode=new Map(),reply=new Map(),priority=new Map(),claims=new Map()
 function slot(u,a){
  const id=JSON.stringify([u.id,a===u?'':a.id])
  if(!dice.has(id))dice.set(id,roll())
  const ritual=a.kind==='仪轨'||/【仪式(?:性攻击|攻击)?】/.test(a.move)
  const bonus=Number(a.speedBonus??a.move?.match(/【速度([+-]\d+)】/)?.[1])||0,base=dice.get(id)+bonus
  return {id,ritual,base,speed:ritual?1:fixed.get(id)??base}
 }
 function reorder(rows,key,offset){
  const list=rows.filter(r=>r.clock&&!r.generated),i=list.findIndex(r=>r.key===key),j=i+offset
  if(!list[i]||list[j]?.clock.speed!==list[i].clock.speed)return
  ;[list[i],list[j]]=[list[j],list[i]]
  list.forEach((r,n)=>priority.set(r.key,n))
 }
 function queue(units,available,key,order){
  const speed=(u,a)=>slot(u,a).speed
  const challengers=new Map()
  for(const row of actionRows(units)){
   if(row.a.kind!=='拦截'||!available(row.u.id))continue
   const target=pointClaim(units,row,speed)
   if(!target||target.target===row.u.id)continue
   if(!challengers.has(target))challengers.set(target,[])
   challengers.get(target).push(slot(row.u,row.a))
  }
  const claimKey=a=>JSON.stringify([a.target,a.aim])
  const pairs=actionPairs(units,available,speed,r=>Number(claims.get(claimKey(r.a))===slot(r.u,r.a).id))
  const events=[]
  for(const pair of pairs){
   const group=key(pair),slots=[]
   for(const [k,u] of [pair.a,pair.b].entries()){
    if(pair.dir===(k?'a':'b'))continue
    const a=pointAction(pair,k)
    const target=a.kind==='拦截'&&pointClaim(units,{u,a,key:a===u?'':a.id},speed)
    const rivals=challengers.get(target)||[]
    const tied=rivals.length>1&&rivals.filter(x=>x.speed===speed(u,a)).length>1&&rivals.every(x=>x.speed<=speed(u,a))
    slots.push({...slot(u,a),claim:tied?claimKey(a):null,missed:a.kind==='拦截'&&!pair.intercept,k,actor:u.id,index:actionSlots(u).indexOf(a)+1,
     unblock:/【不可阻挡】/.test(a.move),clash:(!a.move&&a.kind==='交锋')||a.move==='交锋'||/【交锋】/.test(a.move)})
   }
   const paired=slots.length===2,unblock=slots.some(s=>s.unblock)
   const manual=mode.get(group)||'auto'
   const split=paired&&(manual==='split'||manual==='auto'&&(unblock||!slots.some(s=>s.clash)))
   for(const acting of split?slots.map(x=>[x]):[slots]){
    const dir=split?(acting[0].k?'b':'a'):pair.dir
    const clock={group,slots:acting,speed:Math.max(...acting.map(x=>x.speed)),paired,split,manual,unblock,
     label:acting.some(s=>s.missed)?'未截获 · 单向攻击':split?(unblock?'不可阻挡':'各自出手'):pair.intercept?'截获拼点':paired?'拼点':'单向攻击'}
    events.push({...pair,dir,clock})
   }
  }
  const rank=p=>priority.get(key(p))??(order.has(p.clock.group)?order.get(p.clock.group)+events.length:Infinity)
  events.sort((a,b)=>b.clock.speed-a.clock.speed||rank(a)-rank(b))
  // At a speed boundary the independent hits must be contiguous so they
  // can share a damage commit even when a duel has the same initiative.
  for(let from=0;from<events.length;){
   let end=from+1
   while(events[end]?.clock.speed===events[from].clock.speed)end++
   const band=events.slice(from,end),direct=band.filter(e=>e.dir!=='both')
   if(new Set(direct.map(x=>x.dir)).size===2){
    const pos=band.indexOf(direct[0])
    const duels=band.filter(e=>e.dir==='both')
    duels.splice(pos,0,...direct)
    events.splice(from,band.length,...duels)
   }
   from=end
  }
  for(const p of events){
   const c=p.clock
   c.parallel=p.dir!=='both'&&events.some(q=>q.dir!=='both'&&q.dir!==p.dir&&q.clock.speed===c.speed)
  }
  return events
 }
 return {slot,fixed,mode,reply,claims,reorder,queue,reset(){claims.clear();fixed.clear();mode.clear();priority.clear();reply.clear()}}
}
function timingControls(content,row,items,editor){
 const c=row.clock
 if(!c)return
 const bar=seqNode(content,'div','seqTools seqClock')
 seqNode(bar,'strong','',String(c.speed).padStart(2,'0')+' · '+c.label+(c.parallel?' · 同速并行':''))
 if(!editor)return
 const {clock,refresh}=editor
 for(const s of c.slots){
  const label=seqNode(bar,'label','',s.name+' #'+s.index+(s.ritual?' 仪式':''))
  if(s.claim&&s.missed)seqButton(bar,'同速优先截获',()=>{clock.claims.set(s.claim,s.id);refresh()})
  const input=seqNode(label,'input','')
  input.type='number';input.step='1';input.value=s.speed;input.disabled=s.ritual
  input.title='最终速度 · 原速 '+s.base
  input.setAttribute('aria-label',s.name+' 第'+s.index+'槽速度')
  input.onchange=()=>{
   const n=input.valueAsNumber
   if(!Number.isSafeInteger(n)){input.value=s.speed;return}
   clock.fixed.set(s.id,n);refresh()
  }
 }
 function toggle(label,map,id,options,value){
  const el=seqNode(bar,'select','')
  el.setAttribute('aria-label',label)
  for(const [v,name] of options)seqNode(el,'option','',name).value=v
  el.value=value
  el.onchange=()=>{map.set(id,el.value);refresh()}
 }
 if(c.paired)toggle('相遇判定',clock.mode,c.group,[['auto','按词条'],['split','各自出手'],['duel','强制拼点']],c.manual)
 if(row.canReply)toggle('反应安排',clock.reply,row.key,[['auto','按配置'],['keep','留点'],['take','接招']],clock.reply.get(row.key)||'auto')
 const rows=items.filter(r=>r.clock),i=rows.indexOf(row)
 for(const [n,label] of [[-1,'同速提前'],[1,'同速延后']]){
  if(rows[i+n]?.clock.speed===c.speed)seqButton(bar,label,()=>{clock.reorder(items,row.key,n);refresh()})
 }
}
