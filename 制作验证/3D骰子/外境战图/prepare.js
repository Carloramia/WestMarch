// One local transaction for an encounter, its cast and its opening cues.
// Nothing here publishes to the room. Existing template identities remain stable.
function prepareEncounter(book,form){
 const name=form.name.trim()
 if(!name||name.length>32)throw Error('请填写 1–32 字的遭遇名')
 if(book.encounters?.some(p=>p.name===name))throw Error('已有同名遭遇。请换名字，或回到配置页编辑原场次。')
 const lines=form.lines.split(/\r?\n/).map(s=>s.trim()).filter(Boolean)
 if(lines.length>60)throw Error('一次最多编排 60 步，可在完整编排中继续添加')
 const long=lines.findIndex(line=>line.length>44)
 if(long>=0)throw Error('第 '+(long+1)+' 条字幕超过 44 字，请换行拆开')
 const monsters=[...(book.monsters||[])],rows=[]
 for(const entry of form.rows){
  const {source,count}=entry
  let m
  if(source){
   m=monsters.find(item=>item.name===source)
   if(!m)throw Error('模板已变化，请重选怪物')
  }else{
   if(!entry.name.trim()){
    if(entry.hp||entry.mod!==0||entry.mode||count!==1)throw Error('填了怪物数据，请补上名称或移除这行')
    continue
   }
   const hp=entry.hp.trim()
   const data={name:entry.name,mod:entry.mod,durability:/^\d+$/.test(hp)?hp+'/'+hp:hp}
   if(entry.mode)data.reaction={mode:entry.mode,base:entry.base,large:entry.large,...(entry.rules?.length?{rules:entry.rules}:{})}
   try{m=monsterRows([data])[0]}
   catch(e){throw Error('「'+entry.name.trim()+'」'+e.message.replace(/^第 1 项 · /,''))}
   if(monsters.some(v=>v.name===m.name))throw Error('「'+m.name+'」已在怪物库中，请选已有模板或改名')
   if(monsters.length>=200)throw Error('怪物库已满，请选已有模板')
   monsters.push(m)
  }
  if(!Number.isInteger(count)||count<1||count>20)throw Error('每种怪物填 1–20 枚')
  const prior=rows.find(r=>r.name===m.name)
  if(prior)prior.count+=count
  else rows.push({name:m.name,count})
 }
 const total=rows.reduce((n,r)=>n+r.count,0)
 if(total>20)throw Error('本场共有 '+total+' 枚，一次最多投放 20 枚')
 if(form.actor?.startsWith('@spawn:')&&!castOptions({rows}).some(([id])=>id===form.actor))throw Error('名单已修改，请重选开场主角')
 const id=crypto.randomUUID()
 if(!lines.length&&(form.effect||form.actor||form.cue))lines.push('')
 if(!total&&!lines.length)throw Error('至少加入一种怪物，或填写开场字幕、登场效果或布景')
 if(form.memo.trim()&&!lines.length)throw Error('提词需要对应的演出步骤，请填字幕或选择效果')
 const steps=lines.map((caption,i)=>({
  title:caption.slice(0,22)||'开场',caption,actor:i?'':form.actor,profile:'',motif:'',
  fx:i?'':form.effect,cue:i?null:form.cue,...(!i&&form.memo.trim()?{memo:form.memo.trim()}:{})
 }))
 const next={...book,encounterId:id,encounters:[...(book.encounters||[]),{id,name,steps}]}
 if(total){
  next.monsters=monsters
  next.packs=[...(book.packs||[]),{key:id,rows,shape:form.shape}]
 }
 if(form.pause)next.pauseRules={...book.pauseRules,[id]:{type:'nth',n:1,actor:'',only:'',repeat:false}}
 return {next,total}
}
function preparationDesk({work,field,control,book,cacheKey,units,motifs,presets,save}){
 const {area,status,button}=work('手动备场')
 area.dataset.private='true'
 const box=seqNode(area,'div','prepForm')
 let draft={}
 try{draft=JSON.parse(sessionStorage.getItem(cacheKey))||{}}catch{}
 const line=(parent,label,value='',max=32,lines=false)=>{
  const el=control(parent,label,value,max,lines)
  el.setAttribute('aria-label',label);return el
 }
 const select=(parent,label,options,value)=>{
  const el=field(parent,label,options,value)
  el.setAttribute('aria-label',label);return el
 }
 const number=(parent,label,value,min,max)=>{
  const el=line(parent,label,value,4);el.type='number';el.min=min;el.max=max;el.step=1;return el
 }
 const fold=(parent,label)=>{
  const d=seqNode(parent,'details','prepFold')
  seqNode(d,'summary','',label);return d
 }
 const name=line(box,'遭遇名',draft.name);name.placeholder='用于下次调用'
 const rowTitle=seqNode(box,'div','prepHead')
 seqNode(rowTitle,'b','','参战怪物')
 const rows=seqNode(box,'div','prepRows')
 const library=book.monsters||[]
 function add(data={}){
  const row=seqNode(rows,'div','prepRow')
  const first=seqNode(row,'div','prepFirst')
  const newOnly=!library.length&&!data.source
  const source=newOnly?{value:''}:select(first,'模板',[['','新建'],...library.map(m=>[m.name,m.name])],data.source)
  if(data.source&&!library.some(m=>m.name===data.source)){
   source.add(new Option('模板已失效，请重选',data.source));source.value=data.source
  }
  const title=line(newOnly?first:row,'怪物名',data.name,18);title.placeholder='留空可只做演出'
  const remove=seqButton(first,'移除',()=>{row.remove();if(!rows.children.length)add();remember()})
  const basic=seqNode(row,'div','prepValues')
  const count=number(basic,'数量',data.count??1,1,20)
  const hp=line(basic,'耐久',data.hp,48);hp.placeholder='如 6 或 6/9'
  const mod=number(basic,'拼点加值',data.mod??0,-99,99)
  const mode=select(row,'来袭反应',[['','不启用'],['auto','自动接招'],['manual','询问主持人']],data.mode)
  const detail=fold(row,'反应点与条件')
  const base=number(detail,'基础反应点',data.base??1,0,99)
  const large=select(detail,'体型',[['','普通'],['large','大型及以上 · 禁用']],data.large?'large':'')
  const rules=reactionModuleEditor(detail,field,control);rules.load(data.rules)
  const hint=seqNode(row,'small')
  row.read=()=>({source:source.value,name:title.value,count:count.valueAsNumber,hp:hp.value,mod:mod.valueAsNumber,
   mode:mode.value,base:base.valueAsNumber,large:!!large.value,rules:rules.value()})
  function show(){
   const preset=library.find(m=>m.name===source.value)
   for(const input of [title,hp,mod,mode])input.parentNode.hidden=!!source.value
   detail.hidden=!!source.value||!mode.value
   if(!detail.hidden)detail.querySelector('summary').textContent=large.value?'大型 · 禁用反应':'反应点 '+base.value+' · 条件 '+rules.value().length
   rules.show(!large.value)
   hint.hidden=!preset
   hint.textContent=preset?[preset.durability&&'耐久 '+preset.durability,'拼点 '+preset.mod,monsterReactionSummary(preset)].filter(Boolean).join(' · '):''
   row.classList.toggle('existing',!!source.value)
  }
  row.paint=show;row.removeControl=remove;show()
 }
 for(const r of draft.rows?.length?draft.rows:[{}])add(r)
 const another=seqButton(rowTitle,'＋ 怪物',()=>{add();remember();rows.lastChild.querySelector('select,input').focus()})
 const performance=seqNode(box,'div','prepHead')
 seqNode(performance,'b','','开场演出')
 const how=seqNode(performance,'small')
 const lines=line(box,'公开字幕',draft.lines,2800,true)
 lines.placeholder='每行一步，逐条手动播出';lines.rows=2
 const more=fold(box,'布景、效果与私密提词')
 const actor=select(more,'开场主角',[])
 let rosterKey=''
 function refreshActors(entries,selected){
  // Match the deployment bindings even when a template appears in multiple rows.
  const counts=new Map()
  for(const row of entries){
   const name=row.source||row.name.trim()
   if(name&&Number.isInteger(row.count)&&row.count>0)counts.set(name,Math.min(20,(counts.get(name)||0)+row.count))
  }
  const key=JSON.stringify([...counts])
  if(key===rosterKey)return
  rosterKey=key
  const slots=castOptions({rows:Array.from(counts,([name,count])=>({name,count}))})
  const options=[['','全场'],...slots,...units]
  actor.replaceChildren(...options.map(([id,label])=>new Option(label,id)))
  if(selected&&!options.some(([id])=>id===selected)){
   const stale=new Option('名单已变化，请重选',selected)
   stale.disabled=true;actor.add(stale)
  }
  actor.value=selected||''
 }
 const fx=select(more,'登场效果',[['','无'],...motifs.slice(1)],draft.effect)
 const preset=select(more,'开场布景',[['','沿用现场'],...Object.keys(presets).filter(n=>n!=='无动效').map(n=>[n,n])],draft.preset)
 const memo=line(more,'私密提词',draft.memo,360,true)
 if(draft.actor||draft.effect||draft.memo||draft.preset)more.open=true
 const pause=seqNode(seqNode(box,'label','prepPause'),'input')
 pause.type='checkbox';pause.checked=!!draft.pause
 pause.parentNode.append('首组公布前暂停，等我裁定')
 const actions=seqNode(box,'div','prepRun')
 const values=()=>({name:name.value,rows:[...rows.children].map(el=>el.read()),lines:lines.value,memo:memo.value,actor:actor.value,effect:fx.value,preset:preset.value,pause:pause.checked})
 function remember(store=true){
  const v=values()
  if(!store)v.actor=draft.actor||''
  refreshActors(v.rows,v.actor)
  const count=v.lines.split(/\r?\n/).filter(s=>s.trim()).length||Number(!!(v.actor||v.effect||v.preset))
  how.textContent=count?count+' 步 · 每行 ≤ 44 字':'可选 · 每行 ≤ 44 字'
  another.disabled=rows.children.length>=20
  for(const row of rows.children){
   row.paint()
   const r=row.read()
   row.removeControl.hidden=rows.children.length===1&&!r.name&&!r.source&&!r.hp&&!r.mode&&r.count===1&&r.mod===0
  }
  if(store)try{sessionStorage.setItem(cacheKey,JSON.stringify(v))}catch{status.textContent='草稿未缓存，请保持窗口打开'}
 }
 box.addEventListener('input',()=>remember())
 box.addEventListener('change',()=>remember())
 box.addEventListener('click',e=>{if(e.target.closest('.reactionModules button'))remember()})
 function commit(live){
  const v=values()
  if(actor.selectedOptions[0]?.disabled)throw Error('原主角已离场或名单已修改，请在布景中重选开场主角')
  v.shape='grid'
  v.cue=v.preset?{stage:true,name:v.preset,preset:v.preset,layers:[...presets[v.preset]],front:null}:null
  const result=prepareEncounter(book,v)
  save(result,live)
  try{sessionStorage.removeItem(cacheKey)}catch{}
 }
 const standby=button('保存并备战',()=>commit(true));standby.className='primary'
 actions.append(button('仅保存',()=>commit(false)),standby)
 remember(false)
 status.textContent=(draft.name?'已恢复草稿。':'')+'保存到本机，不投放、不播出。'
}
