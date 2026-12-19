// Host-only scene graph. Store answers per imported copy, never in the show packet.
function storyText(v,max){return typeof v==='string'&&!!v.trim()&&v.length<=max}
function validStoryStep(s){
 return (s.hold==null||typeof s.hold==='boolean')&&(s.seconds==null||Number.isInteger(s.seconds)&&s.seconds>=2&&s.seconds<=60)
  &&(s.group==null||storyText(s.group,32))&&(s.clue==null||storyText(s.clue.title,36)&&storyText(s.clue.text,600))
}
function validStoryRoute(r){
 const pair=v=>storyText(v?.key,32)&&storyText(v?.value,48)
 return r==null||typeof r==='object'&&!Array.isArray(r)&&(r.mode==null||['story','battle'].includes(r.mode))
 &&(r.requires==null||Array.isArray(r.requires)&&r.requires.every(pair))
 &&(r.options==null||Array.isArray(r.options)&&r.options.every(v=>storyText(v?.label,36)&&storyText(v.to,32)&&(v.key==null&&v.value==null||pair(v))))
}
function restoreStoryStep(s,original){
 for(const k of ['hold','group','seconds'])if(original[k]!=null)s[k]=original[k]
 if(original.clue)s.clue={title:original.clue.title,text:original.clue.text}
}
// Match the authoring tool's checks. Only options in this copy can establish a prerequisite.
function checkStoryAssignments(plans){
 const writes=new Set(),pair=v=>JSON.stringify([v.key,v.value])
 for(const p of plans)for(const o of p.route?.options||[])if(o.key)writes.add(pair(o))
 for(const p of plans){
  const seen=new Map()
  for(const v of p.route?.requires||[]){
   if(seen.has(v.key)&&seen.get(v.key)!==v.value)throw Error('「'+p.name+'」同一变量的前置值互相冲突')
   if(!writes.has(pair(v)))throw Error('「'+p.name+'」缺少可设置前置条件的选项 · '+v.key+'＝'+v.value)
   seen.set(v.key,v.value)
  }
 }
}
function importRoutes(scenes,plans){
 const names=new Map(scenes.map((s,i)=>[s.plan.name,plans[i].name]))
 if(names.size!==plans.length)throw Error('剧本内场次重名，请先区分场次')
 for(const [i,{route}] of scenes.entries()){
  if(!route)continue
  if(!validStoryRoute(route))throw Error('第 '+(i+1)+' 场 · 分支格式错误')
  const target=plans[i].route=structuredClone(route)
  for(const op of target.options||[]){
   if(!names.has(op.to))throw Error('第 '+(i+1)+' 场 · 找不到分支目标 '+op.to)
   op.to=names.get(op.to)
  }
 }
 checkStoryAssignments(plans)
}
function storyContext(book,plan){
 const volume=book.scriptBooks?.find(s=>s.scenes.includes(plan?.id))
 const scenes=(book.encounters||[]).filter(p=>volume?.scenes.includes(p.id))
 const facts=new Map((volume?.facts||[]).map(v=>[v.key,v.value]))
 const missing=(p,answers=facts)=>(p?.route?.requires||[]).filter(c=>answers.get(c.key)!==c.value)
 const label=p=>missing(p).map(c=>c.key+'＝'+c.value).join('、')
 const fields=new Map()
 for(const p of scenes)for(const v of [...(p.route?.requires||[]),...(p.route?.options||[])]){
  if(!v.key)continue
  if(!fields.has(v.key))fields.set(v.key,new Set())
  fields.get(v.key).add(v.value)
 }
 return {volume,scenes,facts,fields,missing,label}
}
function batchToggle(area,n){
 const row=document.createElement('label'),el=document.createElement('input')
 el.type='checkbox';row.className='storyBatch'
 row.append(el,'换场前暂藏原场投放 · '+n+' 批');area.append(row)
 return el
}
function transitionPreview(panel,summarize){
 const fold=document.createElement('details'),title=document.createElement('summary'),body=document.createElement('div')
 fold.className='transitionPreview';title.textContent='切场核对 · 棋子、布景与声音'
 fold.append(title,body);panel.append(fold)
 return target=>{
  fold.hidden=!target||!summarize
  body.textContent=fold.hidden?'':summarize(target)
 }
}
function storyChoices({work,book,plan,field,apply,activeBatches,transitionSummary}){
 const {area,status,button}=work('剧情走向 · 仅主持人')
 area.dataset.private='true'
 const {volume,scenes,facts,fields,missing}=storyContext(book,plan)
 if(!volume){status.textContent='请先选定剧本场次';return}
 const panel=document.createElement('section');panel.className='storyChoices';area.append(panel)
 function line(text,tag='p'){
  const el=document.createElement(tag);el.textContent=text;panel.append(el);return el
 }
 line(plan.name,'h3')
 status.textContent='记录只保存在本机，选择分支不会播出'
 const controls=new Map()
 if(fields.size){
  line('本剧记录 · 可手动修正','strong')
  for(const [key,values] of fields){
   controls.set(key,field(panel,key,[['','尚未确定'],...[...values].map(v=>[v,v])],facts.get(key)||''))
  }
  panel.append(button('只保存记录',()=>commit()))
 }
 const read=()=>new Map([...controls].filter(([,el])=>el.value).map(([k,el])=>[k,el.value]))
 const exits=plan.route?.options||[]
 line(exits.length?'建议去向':'本场没有指定去向，可从场次目录另选。','strong')
 const choose=field(panel,'下一场',[['','选择后再确认'],...exits.map((v,i)=>[String(i),v.label+' → '+v.to])],'')
 choose.parentElement.hidden=!exits.length
 const detail=line(''),blocked=line('')
 blocked.className='storyLocks'
 const preview=transitionPreview(panel,transitionSummary)
 const hide=activeBatches?batchToggle(panel,activeBatches):null
 const go=button('记录并选定下一场',()=>commit(exits[Number(choose.value)]))
 panel.append(go);go.hidden=!exits.length
 function resolve(exit){
  const answers=read()
  if(exit?.key)answers.set(exit.key,exit.value)
  const target=scenes.find(p=>p.name===exit?.to)
  const needs=missing(target,answers)
  return {target,answers,needs}
 }
 function commit(exit){
  const {target,answers,needs}=resolve(exit)
  if(exit&&(!target||needs.length))throw Error('请先确认前置条件')
  return apply(volume.id,[...answers].map(([key,value])=>({key,value})),target,!!hide?.checked)
 }
 function paint(){
  const reasons=[],allowed=[]
  for(const [i,op] of exits.entries()){
   const {target,needs}=resolve(op)
   if(!target)reasons.push(op.to+' · 找不到场次')
   else if(needs.length)reasons.push(op.to+' · 需 '+needs.map(c=>c.key+'＝'+c.value).join('、'))
   else allowed.push(op.to)
   choose.options[i+1].disabled=!target||!!needs.length
   choose.options[i+1].text=(needs.length?'未满足 · ':'')+op.label+' → '+op.to
  }
  const op=choose.value?exits[Number(choose.value)]:null
  const {target,needs}=resolve(op)
  preview(target)
  if(hide){
   hide.parentElement.hidden=!target||target===plan
   if(hide.parentElement.hidden)hide.checked=false
  }
  go.disabled=!target||!!needs.length
  blocked.hidden=!reasons.length
  blocked.textContent=reasons.map(reason=>'锁定　'+reason).join('\n')
  detail.textContent=!op?(allowed.length===1?'可选　'+allowed[0]:exits.length?'核对记录后选择下一场。':''):
    [op.key&&'将记录 '+op.key+'＝'+op.value,'前往 '+op.to,...needs.map(x=>'缺少 '+x.key+'＝'+x.value)].filter(Boolean).join(' · ')
 }
 panel.onchange=paint;paint()
}
function storyStepEditor(area,control,field){
 const fold=document.createElement('details'),label=document.createElement('summary')
 fold.className='storyEdit';label.textContent='等回应、对白与私密线索';fold.append(label);area.append(fold)
 const mode=field(fold,'执行后',[['','常规推进'],['hold','保持字幕并等待回应']],'')
 const group=control(fold,'对白组 · 相邻同名可连播','',32)
 const seconds=control(fold,'正式停留秒数 · 2 至 60','',2)
 seconds.type='number';seconds.min=2;seconds.max=60;seconds.placeholder='按字数估算'
 const title=control(fold,'私密线索标题','',36)
 const text=control(fold,'仅供定向发送 · 正文','',600,true)
 return {
  load(s){mode.value=s.hold?'hold':'';group.value=s.group||'';seconds.value=s.seconds??'';title.value=s.clue?.title||'';text.value=s.clue?.text||''},
  save(s){
   if(mode.value)s.hold=true
   if(group.value.trim())s.group=group.value.trim()
   if(seconds.value)s.seconds=Number(seconds.value)
   if(title.value.trim()||text.value.trim())s.clue={title:title.value.trim(),text:text.value.trim()}
  }
 }
}
