// A script is a host-only collection. Each scene still runs through the portable
// encounter importer; add back only explicitly local fields after remapping.
function scriptShelf(book){
 const ids=new Set((book.encounters||[]).map(p=>p.id))
 return (book.scriptBooks||[]).map(s=>({...s,scenes:s.scenes.filter(id=>ids.has(id))})).filter(s=>s.scenes.length)
}
function mergeScript(file,book,motifs){
 if(file?.format!=='westmarch/script-1')throw Error(file?.format==='westmarch/encounter-1'?'单场包请用「配置 → 单场遭遇包」':'请选择技能生成的 private.json')
 if(typeof file.name!=='string'||!file.name.trim()||!Array.isArray(file.scenes)||!file.scenes.length)throw Error('剧名和场次不能为空')
 if(file.name.trim().length>64)throw Error('剧名须为 1–64 字，请先精简剧名')
 let next=book
 const aliases=new Map(),scenes=[]
 // A generated alias in one scene must never consume a real template name in a later scene.
 const reserved=new Set(file.scenes.flatMap(s=>Array.isArray(s?.rows)?s.rows.map(r=>r?.name):[]))
 for(const [i,scene] of file.scenes.entries()){
  try{
   if(!Array.isArray(scene?.plan?.steps)||!scene.plan.steps.length)throw Error('缺少演出步骤')
   const result=mergeEncounter(scene,next,aliases,reserved,true)
   next=result.next
   const plan=next.encounters.at(-1)
   if(scene.profiles.length||scene.monsters.some(m=>m.art))throw Error('请在导入后绑定本机头像和阶段档案')
   for(const [j,s] of plan.steps.entries()){
    const original=scene.plan.steps[j],c=s.cue
    const fail=reason=>{throw Error('第 '+(j+1)+' 步 · '+reason)}
    if(!s.title.trim()||s.title.length>26)fail('步骤名须为 1–26 字')
    if(s.actor&&!s.actor.startsWith('@spawn:')||s.profile||c?.actor||c?.link)fail('仅支持名单演员与内置素材')
    if(!s.actor&&!c&&!s.fx&&!s.caption.trim())fail('缺少可播放内容')
    if([s.fx,s.motif,c?.effect].some(v=>v&&!motifs.includes(v))||s.motif&&!s.actor)fail('请核对特效和主角')
    if(c?.caption||c?.layers?.some(v=>v<0||v>100))fail('请使用步骤公开字幕与 0–100 的图层值')
    if(original.cue?.front&&(!c?.front?.screen||c.front.map))fail('请使用全屏天气')
    if(original.memo)s.memo=original.memo
    if(original.flagged)s.flagged=true
    restoreStoryStep(s,original)
   }
   if(scene.boss!=null){
    if(!validBoss(scene.boss))throw Error(bossRuleError(scene.boss))
    plan.boss=structuredClone(scene.boss)
   }
   const r=scene.pauseRule
   if(r!=null){
    const min=r.type==='nth'?1:r.type==='low'?-99:0
    if(!['nth','tie','gap','low','actor'].includes(r.type)||!Number.isInteger(r.n)||r.n<min||r.n>999||typeof r.repeat!=='boolean')throw Error('暂停条件或阈值无效')
    const target=r.type==='actor'?r.actor:r.only
    if((r.type==='actor'?r.only:r.actor)||(target||r.type==='actor')&&!result.refs.has(target))throw Error('暂停条件引用的单位不在名单中')
    const actor=result.refs.get(target)||''
    const rule={type:r.type,n:r.n,actor:r.type==='actor'?actor:'',only:r.type==='actor'?'':actor,repeat:r.repeat}
    next.pauseRules={...next.pauseRules,[plan.id]:rule}
   }
   scenes.push(plan.id)
  }catch(err){throw Error('第 '+(i+1)+' 场 · '+err.message)}
 }
 importRoutes(file.scenes,next.encounters.slice(-scenes.length))
 const shelf=scriptShelf(book),base=file.name.trim()
 const name=uniquePackageName(base,shelf,64)
 const script={name,id:crypto.randomUUID(),scenes}
 if(file.stagePolicy!==undefined){
  if(!['battle','free'].includes(file.stagePolicy))throw Error('演出边界应为仅战斗或自由演出')
  script.stagePolicy=file.stagePolicy
 }
 return {script,duplicate:name!==base,next:{...next,encounterId:scenes[0],scriptBooks:[...shelf,script]}}
}

// Serialize saved host changes, never the map, draft inputs or playheads.
// Re-import first in memory to reject any bindings the script format cannot represent.
function scriptSnapshot(script,book,motifs){
 const scenes=script.scenes.map(id=>{
  const plan=book.encounters.find(p=>p.id===id)
  const pack=book.packs?.find(p=>p.key===id)
  const scene=portableEncounter(plan,pack,book.monsters,book.profiles,true)
  if(plan.boss)scene.boss=structuredClone(plan.boss)
  if(plan.route)scene.route=structuredClone(plan.route)
  scene.plan.steps.forEach((s,i)=>{
   const original=plan.steps[i]
   if(original.memo)s.memo=original.memo
   if(original.flagged)s.flagged=true
   restoreStoryStep(s,original)
  })
  const r=book.pauseRules?.[id]
  if(r&&r.type!=='off'){
   const {type,n,repeat,actor,only}=r
   scene.pauseRule={type,n,repeat,actor,only:only||''}
  }
  return scene
 })
 const file={format:'westmarch/script-1',name:script.name,scenes}
 if(script.stagePolicy)file.stagePolicy=script.stagePolicy
 mergeScript(file,{},motifs)
 return file
}
function scriptDemo(){
 const opening=exampleEncounter()
 opening.plan.name='候场与登场'
 const [start,entry]=opening.plan.steps
 start.memo='先核对公开字幕，再试演。此处的提词仅主持人可见。'
 start.rehearseSeconds=3
 entry.flagged=true;entry.rehearseSeconds=0
 entry.memo='等待回应。进入下一步前，请核对本批占位单位。'
 opening.pauseRule={type:'tie',n:1,actor:'',only:entry.actor,repeat:false}
 const closing=exampleEncounter()
 closing.plan.name='余响与收束'
 closing.plan.steps=closing.plan.steps.slice(2)
 closing.plan.steps[0].title='01 · 收束'
 closing.plan.steps[0].memo='所有内容均为占位。试演结束后，现场画面自动恢复。'
 closing.plan.steps[0].cue.front={kind:'云影',screen:true,map:'',density:40,angle:120,wind:40}
 closing.rows=[];closing.monsters=[]
 return {format:'westmarch/script-1',name:'占位剧本 · 两场排演',scenes:[opening,closing]}
}
// Only search titles and deployed names. A search never changes the active encounter.
function sceneSearch(rail,list,plans,packs,panel,element){
 const search=element(rail,'input','scriptSearch')
 list.before(search)
 search.type='search';search.autocomplete='off'
 search.placeholder='场号、场名、步骤或怪物'
 search.setAttribute('aria-label','查找场次')
 const hint=element(rail,'small','scriptMatches')
 hint.setAttribute('role','status')
 list.before(hint)
 const rows=Array.from(list.children)
 const fold=text=>text.normalize('NFKC').toLowerCase()
 const labels=plans.map(p=>fold([p.name,...p.steps.map(s=>s.title),
  ...(packs.get(p.id)?.rows||[]).map(r=>r.name)].join(' ')))
 function filter(){
  const q=fold(search.value.trim()),words=q.split(/\s+/)
  const byNumber=/^\d+$/.test(q)
  panel.classList.toggle('isFinding',!!q)
  let count=0
  rows.forEach((row,i)=>{
   row.hidden=byNumber?Number(q)!==i+1:!words.every(word=>labels[i].includes(word))
   if(!row.hidden)count++
  })
  hint.textContent=!q?'':!count?'没有匹配场次 · Esc 清空':count===1?'回车预览 · 不会播出':count+' 场 · 请选择要预览的场次'
  list.scrollTop=0
 }
 search.oninput=filter
 search.onkeydown=e=>{
  if(e.isComposing)return
  const matches=rows.filter(r=>!r.hidden)
  if(e.key==='Escape'&&search.value){e.preventDefault();e.stopPropagation();search.value='';filter()}
  if(e.key==='ArrowDown'){e.preventDefault();matches[0]?.focus()}
  if(e.key==='Enter'){e.preventDefault();if(matches.length===1)matches[0].click()}
 }
}
function scriptDesk({work,editRoute,transitionSummary,browse,batches,buttonFactory,book,motifs,active,config,cueCard,pauseTypes,apply,check,sample,position}){
 const {area,button,status}=work(config?'主持人剧本':'场次目录')
 area.dataset.private='true'
 function element(parent,tag,cls,text){
  const el=document.createElement(tag)
  el.className=cls
  if(text!=null)el.textContent=text
  parent.append(el);return el
 }
 const panel=element(area,'section','scriptDesk')
 const shelf=scriptShelf(book)
 let pending=null,request=0,selected=shelf.find(s=>s.scenes.includes(active))||shelf[0]
 let sceneIndex=Math.max(0,selected?.scenes.indexOf(active)??0),stepIndex=0
 const input=element(panel,'div','scriptInput')
 input.hidden=!config||browse&&!!selected
 const upload=element(input,'label','scriptDrop')
 element(upload,'b','','导入主持人包')
 element(upload,'span','','选择或拖入 private.json')
 const file=element(upload,'input','')
 file.type='file';file.accept='.json,application/json';file.setAttribute('aria-label','选择主持人剧本')
 const examples=element(input,'div','scriptExamples')
 function demo(data=scriptDemo()){
  request++
  try{
   pending=mergeScript(structuredClone(data),book,motifs)
   sceneIndex=stepIndex=0
   show()
  }catch(e){pending=null;show();status.textContent=e.message}
 }
 examples.append(buttonFactory('预览两场示例',()=>demo()),buttonFactory('预览雾村演练',()=>demo(villageExercise)))
 const help=element(input,'details','scriptHelp')
 element(help,'summary','','如何把剧本变成配置？')
 const prompt='请用 $waijing-script 把所附剧本整理成外境战图配置。按原文区分叙事与交锋，标记对白组、等回应、分支前置和去向。分开公开字幕、私密提词和定向线索，未定项留待复查。生成主持人剧本包、中文草稿、核对表和逐场遭遇包。'
 element(help,'p','','将剧本交给 Codex，使用下面的提示。生成的 private.json 含私密提词，仅主持人保管。')
 const copy=element(help,'textarea','')
 copy.readOnly=true;copy.rows=4;copy.value=prompt;copy.setAttribute('aria-label','剧本转换提示')
 help.append(button('复制提示',async()=>{
  try{await navigator.clipboard.writeText(prompt);return '已复制 · 在 Codex 附上剧本并粘贴'}
  catch{copy.focus();copy.select();return '已选中提示，请按 Ctrl+C'}
 }))
 const books=element(panel,'select','scriptSelect')
 books.setAttribute('aria-label','选择剧本')
 for(const s of shelf)books.add(new Option(s.name,s.id))
 books.onchange=()=>{selected=shelf[books.selectedIndex];sceneIndex=stepIndex=0;show()}
 const view=element(panel,'div','scriptView')
 const actions=element(panel,'div','scriptActions')
 function show(){
  const data=pending?.next||book,script=pending?.script||selected
  panel.classList.remove('isFinding','isTree')
  panel.classList.toggle('hasScript',!!script)
  books.hidden=!!pending||shelf.length<2
  books.value=selected?.id||''
  view.replaceChildren();actions.replaceChildren()
  if(!script){status.textContent='只在本机备场 · 不会自动投放或播出';return}
  const plans=script.scenes.map(id=>data.encounters.find(p=>p.id===id))
  const count=plans.reduce((n,p)=>n+p.steps.length,0)
  const flags=plans.flatMap((p,i)=>p.steps.flatMap((s,j)=>s.flagged?[[i,j]]:[]))
  const packs=new Map((data.packs||[]).map(p=>[p.key,p]))
  const plan=plans[sceneIndex],pack=packs.get(plan.id)
  const actors=new Map(castOptions(pack))
  const context=storyContext(data,plan)
  const rail=element(view,'div','scriptRail'),page=element(view,'div','scriptPage')
  const index=element(rail,'div','scriptIndex')
  element(index,'small','scriptSummary',plans.length+' 场　/　'+count+' 步')
  if(flags.length){
   const seek=buttonFactory('复查 '+flags.length+' 处',()=>{
    const next=flags.find(([i,j])=>i>sceneIndex||i===sceneIndex&&j>stepIndex)||flags[0]
    ;[sceneIndex,stepIndex]=next
    show()
    const target=view.querySelector('.scriptMemo')
    target.scrollIntoView({block:'nearest'})
   })
   seek.title='逐项查看带旗标的步骤，只核对，不切换现场'
   index.append(seek)
  }
  const heading=element(rail,'div','scriptHeading')
  element(heading,'h3','',script.name)
  const tree=buttonFactory('剧情树',()=>{
   panel.classList.remove('isFinding')
   panel.classList.add('isTree')
   view.replaceChildren();actions.replaceChildren()
   status.textContent=(pending?'导入预览':'本机浏览')+' · 点场次核对，不播出'
   area.scrollTop=0
   mountStoryTree({view,plans,context,packs,element,buttonFactory,sceneIndex,stagePolicy:script.stagePolicy,
    active:pending?null:active,position:pending?()=>'':position,
    edit:pending||!config||!editRoute?null:i=>{
     status.textContent='编辑本机分支 · 保存后更新剧情树'
     storyRouteEditor({view,plans,plan:plans[i],element,buttonFactory,commit:editRoute,back:saved=>{
      sceneIndex=i;stepIndex=0;show()
      view.querySelector('.scriptTreeOpen').click()
      if(saved)status.textContent='分支已保存 · 未切换现场'
     }})
     area.scrollTop=0
    },
    close:i=>{
     if(i!=null){sceneIndex=i;stepIndex=0}
     show()
     view.querySelector(i==null?'.scriptTreeOpen':'.scriptPage select').focus()
    }})
  })
  tree.className='scriptTreeOpen';tree.setAttribute('aria-label','剧情树');heading.append(tree)
  const list=element(rail,'div','scriptList')
  for(const [i,p] of plans.entries()){
   const row=buttonFactory('',()=>{
    const found=panel.classList.contains('isFinding')
    sceneIndex=i;stepIndex=0;show()
    if(found)view.querySelector('.scriptPage select').focus()
   })
   row.setAttribute('aria-pressed',String(i===sceneIndex))
   element(row,'span','',String(i+1).padStart(2,'0'));element(row,'b','',p.name)
   const progress=pending?null:position(p)
   element(row,'small','',context.label(p)?'待确认':p.id===active?'当前':progress||p.steps.length+' 步')
   list.append(row)
  }
  if(plans.length>=4)sceneSearch(rail,list,plans,packs,panel,element)
  const on=list.children[sceneIndex]
  list.scrollTop=Math.max(0,on.offsetTop-list.offsetTop-list.clientHeight/2)
  const cast=pack?.rows.map(r=>{
   const m=data.monsters?.find(x=>x.name===r.name)
   return r.name+' × '+r.count+(m?.reaction?'（'+monsterReactionSummary(m)+'）':'')
  }).join('、')||'无预设怪物'
  const rule=data.pauseRules?.[plan.id]
  element(rail,'p','scriptCast','名单　'+cast)
  if(rule&&rule.type!=='off'){
   const ref=rule.actor||rule.only
   element(rail,'p','scriptRule',['暂停',pauseTypes[rule.type].replace('N',rule.n),ref&&(actors.get(ref)||'另绑的参与者，请核对'),rule.repeat?'每次':'一次'].filter(Boolean).join(' · '))
  }
  if(plan.boss)element(rail,'p','scriptRule','首领　'+plan.boss.name+' · '+plan.boss.rules.length+' 条机制')
  if(plan.route){
   const exits=plan.route.options?.map(o=>o.label+' → '+o.to)
   const needs=context.label(plan)
   element(rail,'p','scriptRule',[plan.route.mode==='story'?'叙事':plan.route.mode==='battle'?'交锋':'',needs&&'待确认 · '+needs,exits?.join('\n')].filter(Boolean).join('\n'))
  }
  if(config&&!pending){
   const safe=element(rail,'details','scriptBackup')
   element(safe,'summary','','保留手动修改')
   element(safe,'p','','含提词与暂停规则，仅供主持人。仅导出已保存的编排。')
   safe.append(button('导出主持人包',()=>{
    try{
     archiveFile(scriptSnapshot(script,book,motifs))
     return '已生成主持人包，交给剧本技能可继续修订'
    }catch(e){return e.message+'。需完整保留现场绑定时请用战役存档。'}
   }))
  }
  element(page,'small','scriptSummary','第 '+(sceneIndex+1)+' 场　/　'+plan.name)
  const step=element(page,'select','')
  step.setAttribute('aria-label','核对剧本步骤')
  plan.steps.forEach((s,i)=>step.add(new Option((i+1)+' / '+plan.steps.length+'　'+(s.flagged?'⚑ ':'')+timedStepTitle(s),i)))
  step.selectedIndex=stepIndex
  const preview=element(page,'div','packagePreview')
  const draw=cueCard(preview)
  const memo=element(page,'div','scriptMemo')
  step.onchange=()=>{
   stepIndex=step.selectedIndex
   const s=plan.steps[stepIndex]
   draw(s,plan.steps.slice(0,stepIndex).reverse().find(v=>v.cue)?.cue,actors)
   memo.hidden=!s.memo&&!s.flagged&&!s.clue&&!s.group&&!s.hold&&!s.seconds
   memo.textContent=[s.hold&&'等回应 · 保持字幕',s.group&&'对白组 · '+s.group,s.seconds&&'停留 '+s.seconds+' 秒',s.clue&&'私密线索 · '+s.clue.title,s.flagged?'⚑ 待复查':'',s.memo?'私密提词 · '+s.memo:''].filter(Boolean).join('\n')
  }
  step.onchange()
  if(!pending&&config){
   const edit=button('编辑这一步',()=>apply(book,book,plan.id,'edit',stepIndex))
   edit.title='选定此场并打开编排，不会播出'
   edit.className='scriptEdit'
   page.append(edit)
  }
  if(pending){
   const preview=pending
   status.textContent='导入预览 · '+(preview.duplicate?'同名剧本将另存为副本':'确认后新增全剧')+'，从第 '+(sceneIndex+1)+' 场开始'
   actions.append(button('确认导入全剧',()=>{
    if(preview!==pending)return
    apply(book,preview.next,plan.id,'import')
    pending=null;file.value=''
   }),buttonFactory('取消导入',()=>{request++;pending=null;file.value='';sceneIndex=stepIndex=0;show()}))
  }else{
   status.textContent=config?'选场后可编辑或本机试演':'只切换待播方案，保留各场进度'
   if(!config&&active!==plan.id)transitionPreview(page,transitionSummary)(plan)
   const hidden=!config&&batches&&active!==plan.id?batchToggle(page,batches):null
   actions.append(button('选定此场',()=>apply(book,book,plan.id,'pick',null,!!hidden?.checked)))
   if(config){
    actions.append(button('试演此场',()=>apply(book,book,plan.id,'test')))
    if(plan.id===active)actions.append(button('开场检查',()=>{check()}))
   }
  }
 }
 async function load(files){
  const id=++request
  pending=null;show()
  if(!files.length)return
  if(files.length!==1){status.textContent='一次只读一个剧本包';return}
  const source=files[0]
  if(source.size>12000000){status.textContent='请使用 12 MB 以内的剧本包';return}
  status.textContent='正在检查剧本…'
  try{
   const text=await source.text()
   if(request!==id||!panel.isConnected)return
   pending=mergeScript(JSON.parse(text.replace(/^\uFEFF/,'')),book,motifs)
   sceneIndex=stepIndex=0
   show()
  }catch(e){
   pending=null;show()
   status.textContent=e instanceof SyntaxError?'JSON 无法解析，请检查文件':e.message
  }
 }
 file.onchange=()=>{load([...file.files]);file.value=''}
 upload.ondragover=e=>{e.preventDefault();upload.classList.add('over')}
 upload.ondragleave=()=>upload.classList.remove('over')
 upload.ondrop=e=>{e.preventDefault();upload.classList.remove('over');load([...e.dataTransfer.files])}
 if(sample&&!shelf.length)demo();else show()
}
