// The GM owns the plan. Only the current public cue and phase are published.
const rehearsalTimes=[1,2,3,5,6,10,15,30,60]
function timedStepTitle(step){
 return step.title+(step.rehearseSeconds==null?'':step.rehearseSeconds===0?' · 手动':' · '+step.rehearseSeconds+' 秒')
}
function encounterEditor({work,control,field,cueCard,book,save,draftPrefix,units,monitor,baseScene,deskOnly,maps=[],stages,slots,external=[],motifs,resolve,inspect,initial,startIndex=0}){
 const {area,button,status}=work('战斗遭遇 · 编排')
 area.dataset.private='true';area.classList.add('cutDesk')
 const sceneKey=crypto.randomUUID()
 const header=(n,txt)=>{const h=seqNode(area,'h3','areaTitle',txt);h.dataset.number=n;return h}
 header('01','场次与步骤')
 const plans=[...(book.encounters||[])]
 const choose=field(area,'遭遇库',[['','新建遭遇'],...plans.map(p=>[p.id,p.name])],initial)
 const name=control(area,'遭遇名','',32)
 const menu=document.createElement('div'),sequence=document.createElement('div')
 area.append(menu,sequence)
 const nowHeader=header('02','当前步骤')
 const title=control(area,'步骤名','',26)
 const who=field(area,'主角',[['','无指定棋子'],...units])
 const phase=field(area,'阶段档案',[])
 const source=field(area,'布景来源',[['','保持当前'],...stages.map((v,i)=>['s'+i,'舞台 · '+v.name]),...slots.map((v,i)=>['c'+i,'场次 · '+v.name])])
 const builtins=Object.keys(villagePresets)
 builtins.forEach((label,i)=>source.add(new Option('底景 · '+label,'v'+i)))
 let override=null
 const mixer=seqNode(area,'details','shotMixer')
 seqNode(mixer,'summary','','单独调整本步氛围')
 const levels=stageLayers.map((label,i)=>{
  const row=seqNode(mixer,'div','levelRow')
  seqNode(row,'strong','',label)
  let value=0
  const paint=mixSwitch(row,()=>value,n=>{
   override=levels.map(l=>l.value());override[i]=n;dirty=true;updateHistory()
  })
  return {value:()=>value,set:n=>{value=n;paint()}}
 })
 seqButton(mixer,'恢复所选布景',()=>{override=null;dirty=true;updateHistory()})
 source.addEventListener('input',()=>{override=null})
 const fx=field(area,'登场效果',[['','沿用场次'],...motifs.slice(1)])
 const motif=field(area,'主角命中特效',[['','沿用招式'],...motifs.slice(1)])
 const caption=control(area,'登场字幕','',44,true)
 caption.rows=2
 const sample=document.createElement('details'),head=document.createElement('summary'),card=document.createElement('div')
 head.textContent='查看本步画面和字幕 · 仅本机'
 card.className='packagePreview'
 sample.className='stepPreview';sample.append(head,card);area.append(sample)
 const draw=cueCard(card)
 function previewDraft(){
  const at=index<0?draft.length:index
  const previous=draft.slice(0,at).reverse()
  const prior=previous.find(s=>s.cue)?.cue
  const cast=new Map([...castOptions(book.packs?.find(p=>p.key===active)),...units])
  const step=readStep(),c=step.cue
  if(sample.open)draw(step,prior,cast)
  nowHeader.textContent=index<0?'新增第 '+(at+1)+' 步':'编辑第 '+(at+1)+' 步'
  mixer.hidden=!c
  if(c)levels.forEach((l,i)=>l.set(c.layers?.[i]??0))
  if(!monitor)return
  const base=c||prior||baseScene()||{}
  const actor=step.actor||c?.actor
  const sound=c&&!c.stage?c:previous.find(s=>s.cue&&!s.cue.stage)?.cue
  const titles=draft.map(v=>v.title)
  titles[at]=step.title
  const key=sceneKey+'/'+active+'/'+at
  monitor({key,index:at,titles,privateOnly:deskOnly?.(plans.find(p=>p.id===active)||null),name:name.value||'未命名遭遇',title:step.title,
   actor:actor?cast.get(actor)||'主角待重绑':'全场',caption:step.caption||c?.caption||'',
   scene:(c?'':prior?'延续 · ':'现场 · ')+(base.name||base.preset||'原布景'),
   layers:base.layers||villagePresets[base.preset]||[0,0,0,0],front:base.front||null,
   fx:step.fx||c?.effect||'',music:sound?[sound.link?'外部配乐':stationCues[sound.slot]?.[0],soundscapes[sound.bed]].filter(Boolean).join(' · ')||'静音':'保留现场',
   pace:step.hold?'等回应':step.group?'对白组 · '+step.group:'逐步执行'},n=>{
    if(!pendingDraft&&Number.isInteger(n)&&n!==at&&draft[n])sequence.children[n]?.click()
   })
 }
 sample.ontoggle=previewDraft
 header('03','提词与节奏')
 const memo=control(area,'主持人提词 · 不公开','',360,true)
 memo.rows=2;memo.placeholder='只在主持人演出席显示，不加入单场遭遇包'
 const flagged=field(area,'排练标记',[['','无'],['check','待复查 · 提醒我开场前检查']],'')
 const moreTiming=seqNode(area,'details','timeOptions')
 seqNode(moreTiming,'summary','','排练时长与快照说明')
 const timing=field(moreTiming,'整场试演停留',[['','跟随全场时长'],['0','手动推进'],...rehearsalTimes.map(n=>[String(n),n+' 秒'])],'')
 timing.title='仅影响本机整场试演。正式播出仍由主持人逐步执行。'
 const storyEdit=storyStepEditor(area,control,field)
 function loadNotes(step){storyEdit.load(step);timing.value=String(step.rehearseSeconds??'');memo.value=step.memo||'';flagged.value=step.flagged?'check':''}
 const tip=document.createElement('small')
 tip.textContent='舞台或场次保存为快照，阶段按档案关联，忽略档案原有的场次联动。主角命中特效仅在本步骤生效。'
 moreTiming.append(tip)
 let draft=[],index=-1,active='',dirty=false
 const undo=[],redo=[]
 let loading=false,copyRequired=false,pendingDraft=null
 const recovery=document.createElement('div')
 recovery.className='draftRecovery';menu.before(recovery)
 function protectDraft(lock){
  for(const el of area.children){
   if(el===recovery||el.contains(choose))continue
   el.inert=lock
  }
  if(lock)badge.textContent='请先处理上方草稿'
 }
 const storageKey=()=>draftPrefix+(active||'@new')
 function clearDraft(){
  try{localStorage.removeItem(storageKey())}catch{}
  recovery.replaceChildren();pendingDraft=null;protectDraft(false)
 }
 function cacheDraft(){
  if(loading||pendingDraft||!draftPrefix)return
  if(!changed()){clearDraft();return}
  try{
   const data={time:Date.now(),base:plans.find(p=>p.id===active)||null,name:name.value,steps:draft,index,
    copyRequired,form:dirty?readStep():null,rawTitle:title.value,rawMemo:memo.value,rawCaption:caption.value}
   localStorage.setItem(storageKey(),JSON.stringify(data))
   badge.textContent=draft.length+' 步 · 已缓存草稿'
  }catch{badge.textContent='草稿缓存失败，请手动保存'}
 }
 function offerDraft(){
  recovery.replaceChildren();pendingDraft=null;protectDraft(false)
  if(!draftPrefix)return
  try{pendingDraft=JSON.parse(localStorage.getItem(storageKey())||'null')}catch{}
  const d=pendingDraft
  if(!d||!Array.isArray(d.steps)){pendingDraft=null;return}
  const conflict=d.copyRequired||JSON.stringify(d.base)!==JSON.stringify(plans.find(p=>p.id===active)||null)
  const label=document.createElement('p')
  label.textContent='未完成草稿 · '+new Date(d.time).toLocaleString()+(conflict?' · 正式方案已变化，只能另存':'')
  label.append('。恢复后继续编辑，或丢弃缓存再从已保存版本开始。')
  protectDraft(true)
  recovery.append(label,button('恢复草稿',()=>{
   if(changed())return '当前已有新修改，请先另存或重新打开'
   loading=true;pendingDraft=null;recovery.replaceChildren();protectDraft(false)
   try{
    draft=d.steps;name.value=d.name;copyRequired=conflict
    edit(d.index)
    if(d.form){
     const f=d.form
     title.value=d.rawTitle;select(who,f.actor);phases(f.profile);fx.value=f.fx;motif.value=f.motif;caption.value=d.rawCaption??f.caption;loadNotes(f);memo.value=d.rawMemo??memo.value
     if(f.cue){
      source.querySelector('[value="keep"]')?.remove()
      source.add(new Option('草稿快照 · '+f.cue.name,'keep'));source.value='keep'
      source.cachedCue=f.cue
     }else source.value=''
     dirty=true
    }
   }finally{loading=false}
   updateHistory();return conflict?'已恢复，请另存副本':'已恢复，尚未写入正式方案'
  }),button('丢弃缓存',()=>{
   confirmAction('清除这份缓存？',()=>{clearDraft();updateHistory()},recovery)
  }))
 }
 const rebind=document.createElement('div')
 rebind.className='planRemap';sequence.before(rebind)
 const history=document.createElement('div')
 history.className='planHistory'
 function historyButton(label,from,to){
  const b=document.createElement('button')
  b.textContent=label;b.onclick=()=>{status.textContent=restore(from,to)||''}
  return b
 }
 const back=historyButton('撤销',undo,redo),forward=historyButton('重做',redo,undo)
 const badge=document.createElement('small')
 history.append(back,forward,button('复制步骤',()=>{
  if(dirty)capture()
  if(index<0)return '请先选择一个步骤'
  remember()
  const copy=structuredClone(draft[index])
  copy.title=copy.title.slice(0,23)+' 副本'
  draft.splice(index+1,0,copy);edit(index+1)
  return '已复制到下一步'
 }),badge)
 const filter=document.createElement('div'),search=document.createElement('input')
 const flags=button('只看待复查',()=>{
  flags.setAttribute('aria-pressed',String(flags.getAttribute('aria-pressed')!=='true'));filterSteps()
 })
 const count=document.createElement('small')
 filter.className='stepFilter';sequence.className='stepList'
 search.type='search';search.placeholder='搜步骤、角色、配乐等';search.title='空格组合多个关键词 · Ctrl+F 定位搜索'
 area.onkeydown=e=>{
  if(pendingDraft||filter.hidden||e.isComposing||e.altKey||e.shiftKey||!(e.ctrlKey||e.metaKey)||e.key.toLowerCase()!=='f')return
  e.preventDefault();search.focus();search.select()
 }
 search.setAttribute('aria-label','搜索遭遇步骤')
 search.oninput=filterSteps;count.setAttribute('role','status')
 filter.append(search,flags,count)
 sequence.before(history,filter)
 function filterSteps(){
  const term=search.value.trim().toLowerCase(),only=flags.getAttribute('aria-pressed')==='true'
  let matches=0
  const terms=term.split(/\s+/)
  const actors=new Map([...castOptions(book.packs?.find(p=>p.key===active)),...units])
  const regions=new Map(maps)
  draft.forEach((step,i)=>{
   const c=step.cue
   const music=c?.link?external.find(s=>s.url===c.link)?.title:stationCues[c?.slot]?.[0]
   const phaseName=step.profile&&book.profiles?.find(p=>p.id===step.actor&&p.key===step.profile)?.phase
   const text=[i+1,step.title,step.caption,step.memo,c?.name,c?.caption,step.fx,step.motif,
    actors.get(step.actor),actors.get(c?.actor),phaseName,c?.effect,c?.preset,c?.front?.kind,
    regions.get(c?.front?.map),music].join(' ').toLowerCase()
   const show=(!only||step.flagged)&&terms.every(t=>text.includes(t))
   sequence.children[i].hidden=!show
   if(show)matches++
  })
  filter.hidden=draft.length<2&&!term&&!only
  count.textContent=term||only?matches+' / '+draft.length+' 步 · 编辑位置保持不变':''
 }
 function snapshot(){return {steps:structuredClone(draft),index}}
 function remember(){
  undo.push(snapshot());if(undo.length>40)undo.shift()
  redo.length=0
 }
 function updateHistory(){
  previewDraft()
  back.disabled=!undo.length;forward.disabled=!redo.length
  badge.textContent=draft.length+' 步 · '+(changed()?'未保存':'已同步到本机')
  cacheDraft()
 }
 function restore(from,to){
  if(!from.length)return
  if(dirty)return '请先更新当前步骤，输入框内可用 Ctrl+Z 撤销文字'
  to.push(snapshot())
  const prior=from.pop();draft=prior.steps;edit(prior.index)
  return '仅调整草稿 · 已播出内容不变'
 }
 function phases(value=''){
  phase.replaceChildren(new Option('不改变阶段',''))
  for(const p of book.profiles||[])if(p.id===who.value)phase.add(new Option(p.phase,p.key))
  select(phase,value)
 }
 function select(s,value){
  if(value&&![...s.options].some(o=>o.value===value))s.add(new Option('已失效 · 请重选',value))
  s.value=value||''
 }
 who.onchange=()=>phases()
 function edit(i){
  index=i;override=null;source.cachedCue=null;rebind.replaceChildren()
  const entry=draft[i]||{}
  title.value=entry.title||'';select(who,entry.actor);phases(entry.profile)
  fx.value=entry.fx||'';motif.value=entry.motif||'';caption.value=entry.caption||'';loadNotes(entry)
  source.querySelector('[value="keep"]')?.remove()
  if(entry.cue)source.add(new Option('保留快照 · '+entry.cue.name,'keep'))
  source.value=entry.cue?'keep':''
  sequence.replaceChildren()
  draft.forEach((line,j)=>{
   const row=button((line.flagged?'⚑ ':'')+(j+1)+'　'+timedStepTitle(line),()=>{if(dirty)capture();edit(j);return '正在编辑 '+line.title})
   row.classList.toggle('goCue',j===index)
   row.setAttribute('aria-pressed',String(j===index))
   row.title=line.caption||line.cue?.caption||line.title
   row.dataset.mode=line.hold?'等回应':line.cue?'布景':line.fx?'动效':''
   sequence.append(row)
  })
  filterSteps()
  const focused=sequence.children[index]
  if(focused)sequence.scrollTop=Math.max(0,focused.offsetTop-sequence.offsetTop-36)
  update.textContent=i<0?'添加步骤':'更新步骤'
  dirty=false;updateHistory()
 }
 function load(id){
  menu.querySelector('.stageConfirm')?.remove()
  loading=true;copyRequired=false;undo.length=redo.length=0
  active=id;choose.value=id;search.value='';flags.setAttribute('aria-pressed','false')
  who.replaceChildren(new Option('无指定棋子',''))
  for(const [k,label] of [...castOptions(book.packs?.find(p=>p.key===id)),...units])who.add(new Option(label,k))
  const p=plans.find(x=>x.id===id)
  name.value=p?.name||'';draft=structuredClone(p?.steps||[])
  edit(draft.length?0:-1);loading=false;offerDraft()
 }
 area.oninput=e=>{if(rebind.contains(e.target)||filter.contains(e.target))return;if(e.target!==choose&&e.target!==name)dirty=true;updateHistory()}
 function confirmAction(text,run,target=menu){
  const row=document.createElement('div')
  row.className='stageConfirm'
  const yes=button('确认',()=>{row.remove();run()}),no=button('取消',()=>row.remove())
  row.append(text,yes,no);target.querySelector('.stageConfirm')?.remove();target.append(row)
 }
 choose.onchange=()=>{
  const next=choose.value
  if(changed()){choose.value=active;confirmAction('离开当前草稿并切换遭遇？',()=>load(next))}
  else load(next)
 }
 function changed(){
  const p=plans.find(v=>v.id===active)
  return dirty||name.value!==(p?.name||'')||JSON.stringify(draft)!==JSON.stringify(p?.steps||[])
 }
 function readStep(){
  const src=source.value
  let cue=null
  if(src==='keep')cue=source.cachedCue||draft[index]?.cue
  else if(src.startsWith('v')){
   const preset=builtins[+src.slice(1)]
   cue={name:preset,preset,stage:true,layers:[...villagePresets[preset]],front:null}
  }else if(src){
   const stage=src.startsWith('s'),s=(stage?stages:slots)[Number(src.slice(1))]
   cue={name:s.name,preset:s.preset||'无动效',layers:s.layers?.map((n,i)=>s.flags&&!s.flags[i]?0:n),
    front:s.flags&&!s.flags[4]?null:skyConfig(s.front),stage}
   if(!stage)Object.assign(cue,{actor:s.actor,caption:s.caption,effect:s.effect,slot:s.slot,bed:s.bed,link:s.link})
  }
  if(override&&cue)cue={...cue,layers:override.slice()}
  const step={title:title.value.trim()||phase.selectedOptions[0]?.value&&phase.selectedOptions[0].text||cue?.name||'步骤 '+(index<0?draft.length+1:index+1),
   actor:who.value,profile:phase.value,fx:fx.value,motif:motif.value,caption:caption.value.trim(),cue}
  storyEdit.save(step)
  if(memo.value.trim())step.memo=memo.value.trim()
  if(flagged.value)step.flagged=true
  if(timing.value!=='')step.rehearseSeconds=Number(timing.value)
  return step
 }
 function capture(){
  const step=readStep()
  if(!validStoryStep(step))throw Error('请核对停留秒数、私密线索标题和正文')
  if(step.motif&&!step.actor)throw Error('请为命中特效指定棋子')
  if(!step.actor&&!step.cue&&!step.fx&&!step.caption)throw Error('请先选择棋子或布景')
  if(index>=0&&JSON.stringify(draft[index])===JSON.stringify(step)){edit(index);return}
  remember()
  if(index<0)index=draft.length
  draft[index]=step;edit(index)
 }
 const update=button('添加步骤',()=>{capture();return '步骤已写入草稿，请保存遭遇'})
 function move(n){
  if(index<0||!draft[index+n])return
  if(dirty)capture()
  remember()
  const [entry]=draft.splice(index,1);draft.splice(index+n,0,entry);edit(index+n)
 }
 function check(){
  if(!draft.length)throw Error('请添加至少一个步骤')
  const problems=[]
  draft.forEach((s,i)=>{try{resolve(s,active)}catch(e){problems.push((i+1)+' · '+e.message)}})
  return problems.join(' / ')||'检查通过 · '+draft.length+' 步'
 }
 function commit(copy){
  if(!copy&&copyRequired)throw Error('正式方案已有变化，请另存副本')
  if(!name.value.trim())throw Error('请填写遭遇名')
  if(dirty||!draft.length)capture()
  const p={id:copy||!active?crypto.randomUUID():active,name:name.value.trim(),steps:structuredClone(draft)}
  const prior=plans.find(v=>v.id===active)
  if(!copy&&prior?.route)p.route=prior.route
  if(prior?.boss)p.boss=prior.boss
  if(!copy&&prior?.bossState)p.bossState=prior.bossState
  if(copy&&plans.some(v=>v.name===p.name))p.name+=' 副本'
  if(plans.some(v=>v.name===p.name&&v.id!==p.id))throw Error('请换一个遭遇名')
  const volume=book.scriptBooks?.find(s=>s.scenes.includes(p.id))
  const next=plans.filter(v=>v.id!==p.id).concat(p).map(v=>{
   if(!volume?.scenes.includes(v.id)||p.name===prior?.name||!v.route?.options)return v
   return {...v,route:{...v.route,options:v.route.options.map(o=>o.to===prior.name?{...o,to:p.name}:o)}}
  })
  const saved=save(next,p.id,copy?active:'')
  if(saved)book=saved
  if(!pendingDraft)clearDraft()
  plans.splice(0,plans.length,...next)
  refresh(p.id);return '已保存 · '+check()
 }
 function refresh(id){
  choose.replaceChildren(new Option('新建遭遇',''))
  plans.forEach(p=>choose.add(new Option(p.name,p.id)))
  load(id);inspect()
 }
 function remap(){
  if(dirty)capture()
  rebind.replaceChildren()
  const actors=[...castOptions(book.packs?.find(p=>p.key===active)),...units]
  const regions=maps.map(([id,label,,type])=>[id,(type==='FOG'?'雾区 · ':'地图 · ')+label])
  const changes=[]
  function group(kind,ids,options){
   for(const id of new Set(ids.filter(Boolean))){
    const linked=draft.filter(s=>kind==='演员'?(s.actor===id||s.cue?.actor===id):s.cue?.front?.map===id)
    const label=options.find(v=>v[0]===id)?.[1]||'已离场 · '+id.slice(-8)
    const target=field(rebind,kind+' · '+label+'（'+linked.length+' 步）',[['','保持原样'],...options.filter(v=>v[0]!==id)],'')
    const profiles=kind==='演员'?[...new Set(linked.filter(s=>s.actor===id&&s.profile).map(s=>s.profile))]:[]
    const bindings=document.createElement('div')
    rebind.append(bindings)
    const picks=new Map()
    target.onchange=()=>{
     bindings.replaceChildren();picks.clear()
     if(!target.value)return
     for(const key of profiles){
      const title=book.profiles?.find(p=>p.key===key)?.phase||'旧档案'
      const choices=(book.profiles||[]).filter(p=>p.id===target.value).map(p=>[p.key,p.phase])
      picks.set(key,field(bindings,'重新指定阶段 · '+title,[['','请选择'],...choices,['@clear','移除阶段联动']],''))
     }
    }
    changes.push({kind,id,target,picks})
   }
  }
  group('演员',draft.flatMap(s=>[s.actor,s.cue?.actor]),actors)
  group('天气',draft.map(s=>s.cue?.front?.map),[...regions,['@screen','改用全屏天气']])
  const songKey=s=>!s.cue||s.cue.stage?'':s.cue.link||String(s.cue.slot)
  const songs=[['-1','无配乐'],...stationCues.map(([name],i)=>[String(i),name]),...external.map(v=>[v.url,'外链 · '+v.title])]
  for(const id of new Set(draft.map(songKey).filter(Boolean))){
   const linked=draft.flatMap((s,i)=>songKey(s)===id?[i+1]:[])
   const label=songs.find(([key])=>key===id)?.[1]||'未绑定音源'
   const target=field(rebind,'配乐 · '+label+'（第 '+linked.join('、')+' 步）',[['','保持原样'],...songs.filter(([key])=>key!==id)],'')
   changes.push({kind:'配乐',id,target,picks:new Map()})
  }
  if(!changes.length)return '当前步骤没有演员、地图或配乐引用'
  rebind.append(button('应用到草稿',()=>{
   if(dirty)return '请先更新步骤，再重新打开批量替换'
   const edits=changes.filter(c=>c.target.value)
   if(!edits.length)return '请先选择替换对象'
   if(edits.some(c=>[...c.picks.values()].some(el=>!el.value)))return '请逐项选择阶段联动，或明确移除'
   const next=structuredClone(draft)
   const actor=id=>edits.find(c=>c.kind==='演员'&&c.id===id)
   for(const s of next){
    const main=actor(s.actor),guest=actor(s.cue?.actor)
    if(main){
     s.actor=main.target.value
     if(s.profile){const key=main.picks.get(s.profile).value;s.profile=key==='@clear'?'':key}
    }
    if(guest)s.cue.actor=guest.target.value
    const song=edits.find(c=>c.kind==='配乐'&&c.id===songKey(s))
    if(song){
     const v=song.target.value
     s.cue.link=v.startsWith('https://')?v:''
     s.cue.slot=s.cue.link?-1:Number(v)
    }
    const sky=s.cue?.front,region=edits.find(c=>c.kind==='天气'&&c.id===sky?.map)
    if(region){
     const id=region.target.value
     sky.screen=id==='@screen';sky.map=sky.screen?'':id
     sky.official=!sky.screen&&(sky.official||maps.find(m=>m[0]===id)?.[3]==='FOG')
    }
   }
   remember();draft=next;edit(index)
   return '已修改草稿，可整批撤销 · '+check()
  }),button('取消替换',()=>{rebind.replaceChildren()}))
  return '仅修改本遭遇步骤，原始场次、舞台和棋子不变。'
 }
 menu.append(button('批量替换',remap),button('保存遭遇',()=>commit(false)),button('另存副本',()=>commit(true)),button('删除遭遇',()=>{
  if(!active)return '请先选择遭遇'
  const id=active
  const volume=book.scriptBooks?.find(s=>s.scenes.includes(id))
  const target=plans.find(p=>p.id===id)
  if(volume){
   const others=plans.filter(p=>p.id!==id&&volume.scenes.includes(p.id))
   if(others.some(p=>p.route?.options?.some(o=>o.to===target.name)))return '本场仍是分支目标，请先修订剧本去向'
   try{checkStoryAssignments(others)}catch(e){return '暂不能删除 · '+e.message}
  }
  confirmAction('删除所选遭遇？已播放的舞台将保留。',()=>{
  if(active!==id)return
  const next=plans.filter(p=>p.id!==active)
  save(next,'');clearDraft();plans.splice(0,plans.length,...next);refresh('');status.textContent='已删除'})
 }))
 menu.className='shotFile'
 const commands=seqNode(area,'div','shotActions')
 commands.append(update,button('＋ 下一步',()=>{if(dirty)capture();edit(-1);return '填写下一步后保存'}),button('上移',()=>move(-1)),button('下移',()=>move(1)),
  button('移除步骤',()=>{
   if(index<0)return '请先选择步骤'
   if(dirty)capture()
   remember();draft.splice(index,1);edit(Math.min(index,draft.length-1))
   return '已从草稿移除 · 可撤销'
  }),
  button('检查遭遇',()=>{if(dirty)capture();return check()}))
 const saveBar=seqNode(area,'div','shotSave')
 saveBar.append(menu.children[1],menu.children[2])
 saveBar.firstElementChild.className='primary'
 menu.prepend(saveBar.lastElementChild)
 saveBar.prepend(update,commands.children[1])
 load(initial||'')
 if(startIndex>0&&draft[startIndex])edit(startIndex)
 status.textContent='编排只在本机保存。战斗中从右栏选择步骤执行。'
}
