// A private transfer contains ONE script and its transport, never the map,
// character sheets, previous campaign archive, recipients, or attached media.
function handoffCursorKey(plan){
 if(!plan)return JSON.stringify(plan)
 const {bossState,...compiled}=plan
 return JSON.stringify(compiled)
}
function handoffPlans(volume,book){
 const byId=new Map((book.encounters||[]).map(p=>[p.id,p]))
 return volume.scenes.map(id=>byId.get(id))
}
function handoffSnapshot({book,plan,motifs,cursor,history,stage,waiting}){
 const volume=scriptShelf(book).find(v=>v.scenes.includes(plan?.id))
 if(!volume)throw Error('先在场次目录选定要交接的剧本')
 const script=scriptSnapshot(volume,book,motifs)
 const plans=handoffPlans(volume,book)
 const positions=plans.map((p,i)=>{
  const v=cursor(p)
  if(v?.retry)throw Error('第 '+(i+1)+' 场仍待补播，请先处理')
  const result={index:v?.index||0,last:v?.last||''}
  if(p.bossState!=null)result.bossState=structuredClone(p.bossState)
  return result
 })
 const active=volume.scenes.indexOf(plan.id)
 const log=history.filter(e=>e.script===volume.id||!e.script&&plans.some(p=>e.name.includes(' · '+p.name+' · ')))
  .slice(0,100).map(({time,name})=>({time,name}))
 return {format:'westmarch/handoff-1',savedAt:Date.now(),script,active,positions,
  facts:structuredClone(volume.facts||[]),waiting,stage,history:log}
}

// Transfers only include references to complete, published batches. No pieces,
// assignments, HP, artwork or pending orders are copied from the room.
function transferSeries(volume){return volume?.handoff?.series||volume?.id}
function transferCasts(volume,ctx){
 const {room,saved,offline,dirty,items,state}=ctx
 const source={series:transferSeries(volume),room:offline?'':room||'',stamp:'',batches:[],skipped:0}
 // A drill can reuse real token IDs. Neither the private campaign balances
 // nor the temporary ones belong to its published formation.
 if(!source.room||state.drill)return source
 if(!dirty)source.stamp=saved||''
 const slots=volume.scenes.map(id=>castOptions(ctx.book.packs?.find(pack=>pack.key===id)).map(([slot])=>slot))
 const live=new Set(state.units.map(u=>u.id))
 const byId=new Map(items.map(p=>[p.id,p]))
 // Budgets belong to published token instances. Never bind them by character name.
 const roster=(ctx.book.reactions||[]).filter(row=>live.has(row.id))
 const transferable=source.stamp?roster.filter(row=>byId.get(row.id)?.layer==='CHARACTER'&&byId.get(row.id).visible!==false):[]
 if(transferable.length)source.reactions=structuredClone(transferable)
 if(transferable.length!==roster.length)source.heldReactions=roster.length-transferable.length
 for(const b of transferRoster(ctx).rows){
  const scene=volume.scenes.indexOf(b.plan)
  if(scene<0)continue
  const list=slots[scene]
  // The order of a roster may have changed. Match by existing slot and bind by
  // ordinal on import so collision-renamed monster templates still resolve.
  const actors=list.map(slot=>b.parts.find(part=>part.slot===slot)?.id)
  if(!source.stamp||!actors.length||actors.length!==b.parts.length||
    !actors.every(id=>live.has(id)&&transferPiece(byId.get(id),ctx,b.id))){source.skipped++;continue}
  source.batches.push({scene,id:b.id,actors})
 }
 return source
}
function validateTransferCasts(source,plans,book){
 const uuid=s=>typeof s==='string'&&/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(s)
 const fields=(obj,keys)=>obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).every(k=>keys.includes(k))
 const text=s=>typeof s==='string'&&s.length<=256
 if(!fields(source,['series','room','stamp','batches','skipped','reactions','heldReactions'])||!uuid(source.series)||!text(source.room)||!text(source.stamp)||
    !Number.isSafeInteger(source.skipped)||source.skipped<0||!Array.isArray(source.batches)||
    source.batches.length>10000||source.batches.length&&(!source.room||!source.stamp))throw Error('交接来源或编队版本不正确')
 if(Object.hasOwn(source,'reactions')&&(!source.room||!source.stamp||!validReactionRoster(source.reactions)))throw Error('反应点记录与编队不匹配，或棋子编号重复')
 if(Object.hasOwn(source,'heldReactions')&&(!Number.isSafeInteger(source.heldReactions)||source.heldReactions<0||source.heldReactions>4096))throw Error('未关联的反应点数量错误')
 const ids=new Set()
 function unique(id){if(!uuid(id)||ids.has(id))return false;ids.add(id);return true}
 const sizes=new Map((book.packs||[]).map(pack=>[pack.key,castOptions(pack).length]))
 for(const row of source.batches){
  if(!fields(row,['scene','id','actors'])||!Number.isInteger(row.scene)||!plans[row.scene]||!unique(row.id)||
     !Array.isArray(row.actors)||!row.actors.length||row.actors.length!==sizes.get(plans[row.scene].id)||
     !row.actors.every(unique))throw Error('投放批次和本剧名单不匹配，或棋子编号重复')
 }
}
function transferRoster({scope,key}){
 const path=scope+'/cast-batches/'+key
 const prior=localStorage.getItem(path)
 const rows=JSON.parse(prior||'[]')
 if(!Array.isArray(rows)||rows.some(b=>!b?.id||!Array.isArray(b.parts)))throw Error('本机投放记录异常，请先核对批次')
 return {path,prior,rows}
}
function transferPiece(p,ctx,batchId){
 return p?.layer==='CHARACTER'&&p.visible!==false&&p.metadata?.[ctx.key+'/monster']===true&&p.metadata?.[ctx.registry.tag]===batchId
}
function inspectTransferCasts(source,ctx,rows){
 if(ctx.state.drill)return '5v5 演练中，仅接续剧本进度'
 if(!source)return '旧版交接包，未附投放编号'
 if(!source.room||ctx.offline)return '离线交接，仅接续剧本进度'
 if(source.room!==ctx.room)return '房间不同，仅接续剧本进度'
 if(!source.stamp||ctx.dirty)return '编队尚未发布，无法认领批次'
 if(source.stamp!==ctx.saved)return '已发布编队版本不同，请核对现场'
 const owned=new Set(rows.flatMap(b=>[b.id,...b.parts.map(p=>p.id)]))
 const live=new Set(ctx.state.units.map(u=>u.id))
 const byId=new Map(ctx.items.map(p=>[p.id,p]))
 return source.batches.map(batch=>{
  if(owned.has(batch.id)||batch.actors.some(id=>owned.has(id)))return '本机已有归属'
  if(batch.actors.some(id=>!live.has(id)||!transferPiece(byId.get(id),ctx,batch.id)))return '棋子或批次标识变化'
  return ''
 })
}
// Only create local ownership records. The existing cast store resolves actors
// from these records; never re-deploy pieces or replay a formation on import.
function transferableBudgets(src,ctx){
 if(ctx.state.drill||!src?.reactions?.length||!src.room||ctx.offline||src.room!==ctx.room||!src.stamp||ctx.dirty||ctx.saved!==src.stamp)return false
 const live=new Set(ctx.state.units.map(u=>u.id))
 const map=new Set(ctx.items.filter(t=>t.layer==='CHARACTER'&&t.visible!==false).map(t=>t.id))
 return src.reactions.every(r=>live.has(r.id)&&map.has(r.id))
}
async function adoptTransferCasts(data,selection,scene,commit,restoreBudgets=false){
 if(!selection.size&&!restoreBudgets){commit();return}
 const {file:{source,savedAt},plans,next}=data
 const {obr,key}=scene()
 const [role,metadata,items]=await Promise.all([obr.player.getRole(),obr.scene.getMetadata(),obr.scene.items.getItems()])
 const ctx=scene(),{path,prior,rows}=transferRoster(ctx)
 const check=report=>{
  if(!Array.isArray(report)||[...selection].some(i=>report[i]!==''))throw Error('编队或投放已变化，请重新读取交接包')
 }
 if(role!=='GM'||!Array.isArray(metadata[key]?.units))throw Error('请先核对主持人身份和已发布编队')
 const live={...ctx,state:metadata[key],saved:metadata[key].stamp,items}
 if(ctx.state.drill||live.state.drill)throw Error('5v5 演练中，不能接管批次或反应点。请还原现场后重新预览')
 if(restoreBudgets&&(!transferableBudgets(source,ctx)||!transferableBudgets(source,live)))throw Error('对应棋子或编队已变化，请重新核对反应点')
 if(!selection.size){commit();return}
 check(inspectTransferCasts(source,ctx,rows))
 check(inspectTransferCasts(source,live,rows))
 source.batches.forEach(({id,scene:i,actors},index)=>{
  if(!selection.has(index))return
  const plan=plans[i]
  const slots=castOptions(next.packs.find(p=>p.key===plan.id))
  const parts=actors.map((actor,k)=>({id:actor,slot:slots[k][0],name:slots[k][1].replace(/^本批 · /,'')}))
  rows.push({id,plan:plan.id,name:plan.name,parts,held:{},time:savedAt})
 })
 const written=JSON.stringify(rows)
 try{localStorage.setItem(path,written)}catch{throw Error('投放记录保存失败，未接续')}
 try{commit()}catch(e){
  if(localStorage.getItem(path)===written){
   if(prior===null)localStorage.removeItem(path)
   else localStorage.setItem(path,prior)
  }
  throw e
 }
}

function unpackHandoff(file,book,motifs){
 const check=(ok,reason)=>{if(!ok)throw Error(reason)}
 const text=(s,n)=>typeof s==='string'&&s.length<=n
 const object=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).every(k=>keys.includes(k))
 const index=(i,n)=>Number.isSafeInteger(i)&&i>=0&&i<n
 const current=file?.format==='westmarch/handoff-2'
 check(current||file?.format==='westmarch/handoff-1','请选择进度交接包。普通剧本请用「导入剧本」')
 check(object(file,['format','savedAt','script','active','positions','facts','waiting','stage','history',...(current?['source']:[])])&&index(file.savedAt,8640000000000000),'交接包结构或时间不正确')
 const {next,script:volume,duplicate}=mergeScript(file.script,book,motifs)
 const plans=handoffPlans(volume,next),plan=plans[file.active]
 check(index(file.active,plans.length)&&Array.isArray(file.positions)&&file.positions.length===plans.length,'场次与进度数量不对应')
 const {stage,facts,history,waiting}=file
 check(object(stage,['id','mode','atmosphere','music','count','round'])&&text(stage.id,100)&&['待机','叙事','交锋'].includes(stage.mode)&&
  text(stage.atmosphere,120)&&text(stage.music,180)&&index(stage.count,100000)&&index(stage.round,1000000),'现场摘要不正确')
 check(Array.isArray(history)&&history.length<=100&&history.every(v=>object(v,['time','name'])&&text(v.time,60)&&text(v.name,512)),'演出历史不正确')
 const {fields}=storyContext(next,plan)
 check(Array.isArray(facts)&&facts.every(v=>object(v,['key','value'])&&fields.get(v.key)?.has(v.value))&&new Set(facts.map(v=>v.key)).size===facts.length,'剧情变量不在本剧中或有重复')
 volume.facts=structuredClone(facts)
 const cursors=plans.map((p,i)=>{
  const item=file.positions[i]
  check(object(item,['index','last','bossState'])&&index(item.index,p.steps.length+1)&&text(item.last,26),'第 '+(i+1)+' 场位置超出范围')
  if(Object.hasOwn(item,'bossState')){
   check(p.boss&&validBossState(p.boss,item.bossState),'第 '+(i+1)+' 场 Boss 进度不匹配')
   p.bossState=structuredClone(item.bossState)
  }
  return [p.id,{index:item.index,last:item.last,plan:handoffCursorKey(p),retry:null}]
 })
 const point=file.positions[file.active],s=plan.steps[point.index]
 check(waiting===null||text(waiting,44)&&s?.hold&&waiting===(s.caption||s.cue?.caption||''),'等待的台词与当前步骤不一致')
 next.encounterId=plan.id
 volume.handoff={savedAt:file.savedAt,stage}
 if(current){
  validateTransferCasts(file.source,plans,next)
  volume.handoff.series=file.source.series
 }
 return {file,next,volume,duplicate,plan,plans,cursors}
}
function downloadHandoff(data){
 const link=document.createElement('a'),blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'})
 if(blob.size>16000000)throw Error('交接包超过 16 MB，请分卷后导出')
 link.href=URL.createObjectURL(blob)
 link.download='WestMarch-Handoff-'+data.savedAt+'.json'
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
}
function handoffDesk({work,book,motifs,volume,read,apply,scene,cloud}){
 const {area,button,status}=work('进度交接 · 仅主持人')
 area.dataset.private='true'
 const el=(parent,tag,cls,value)=>{
  const node=document.createElement(tag);node.className=cls
  if(value!=null)node.textContent=value
  parent.append(node);return node
 }
 const panel=el(area,'section','handoffPanel')
 const head=el(panel,'div','handoffTop')
 el(head,'small','','本机存档　/　含主持人提词和未公开剧情')
 el(head,'strong','',volume?.name||'未选定整剧')
 const ctx=scene(),localKey=ctx.scope+'/handoff/last',original=localStorage.getItem(ctx.scope)
 function recent(){
  try{
   const file=JSON.parse(localStorage.getItem(localKey))
   if(file?.format==='westmarch/handoff-2'&&typeof file.script?.name==='string'&&Number.isInteger(file.savedAt))return file
  }catch{}
 }
 const guard=()=>{
  if(localStorage.getItem(ctx.scope)!==original)throw Error('本机战役已在别处更新，请刷新后再接续')
 }
 const needsCurrent=!!book.reactions?.length||!!book.monsters?.some(m=>m.reaction)||!!volume?.stagePolicy||handoffPlans(volume||{scenes:[]},book).some(p=>p?.boss?.settlement||p?.boss?.reaction)
 function snapshot(){
  guard()
  const file=read()
  const full={...file,format:'westmarch/handoff-2',source:transferCasts(volume,{...scene(),book})}
  unpackHandoff(full,{},motifs)
  return full
 }
 const time=at=>new Date(at).toLocaleString('zh-CN')
 function keep(file){
  if(scene().state.drill)return '5v5 演练中，保留正式恢复点'
  try{localStorage.setItem(localKey,JSON.stringify(file));updateRecent();return '已更新本机恢复点'}
  catch{return '本机恢复点保存失败，请保留下载文件'}
 }
 const save=button('导出交接包',()=>{
  const file=snapshot()
  downloadHandoff(file)
  return '已导出 '+file.positions.length+' 场 · '+file.source.batches.length+' 批可核对'+(file.source.skipped?' · '+file.source.skipped+' 批未关联':'')+' · '+keep(file)
 })
 save.disabled=!volume
 head.append(save)
 const more=el(panel,'details','handoffLocal')
 el(more,'summary','','本机恢复点与旧版导出')
 const point=el(more,'p','')
 const backup=button('保存恢复点',()=>{
  const file=snapshot()
  return keep(file)
 })
 const restore=button('预览恢复点',()=>{
  const file=recent()
  if(!file)throw Error('恢复点已失效，请读取交接文件')
  // work() owns the status on this button. Schedule load after it releases it.
  setTimeout(()=>load([new Blob([JSON.stringify(file)])]),0)
 })
 const older=button('导出 3.17 格式',()=>{
  guard()
  if(needsCurrent)throw Error('新版结算需要 3.18 或更高版本')
  const file=read()
  unpackHandoff(file,{},motifs)
  downloadHandoff(file)
  return '已导出 3.17 格式 · 不含投放关联'
 })
 const updateRecent=()=>{
  const file=recent()
  point.textContent=file?file.script.name+'　·　第 '+(file.active+1)+' 场　·　'+time(file.savedAt):'本机还没有恢复点'
  restore.disabled=!file;backup.disabled=!volume||!!scene().state.drill;older.disabled=!volume||needsCurrent
 }
 more.append(backup,restore,older)
 el(more,'small','','本浏览器按房间和主持人保留最近一份。'+(ctx.state.drill?'5v5 演练期间保留原恢复点。':'导出新版也会更新。')+(needsCurrent?'已配置演出边界、首领机制或反应点，无法导出旧版。':'旧版仅带剧情进度，不带投放关联。'))
 updateRecent()
 cloud?.mount(panel,(file,head)=>load([new Blob([JSON.stringify(file)])],head),reset)
 const drop=el(panel,'label','handoffDrop')
 el(drop,'strong','','选择或拖入交接包')
 el(drop,'span','','WestMarch-Handoff-*.json')
 const input=el(drop,'input','')
 input.type='file';input.accept='.json,application/json';input.setAttribute('aria-label','读取进度交接包')
 const details=el(panel,'section','handoffPreview')
 const hint=el(panel,'p','handoffHint',ctx.state.drill?'5v5 演练中仅交接剧本进度。正式和临时反应点都不转移，接管批次前请还原现场。':'只接续主持人进度。同房可勾选在场批次和反应点，暂藏批次与玩家资料不转移。不会写地图、公开编队或重发线索。')
 const footer=el(panel,'div','handoffActions')
 const help='选择文件可预览，不会自动保存或播出'
 status.textContent=help
 if(volume?.handoff?.stage){
  const s=volume.handoff.stage
  el(head,'p','', '交接时　'+[s.mode,s.atmosphere,s.music].filter(Boolean).join(' · '))
 }
 let generation=0
 function reset(){
  generation++;details.replaceChildren();footer.replaceChildren();input.value=''
  save.disabled=!volume;more.hidden=false;status.textContent=help
 }
 async function load(files,cloudHead=null){
  reset()
  const id=generation
  if(files.length!==1){status.textContent='请一次选择一个交接包';return}
  if(files[0].size>16000000){status.textContent='交接包不能超过 16 MB';return}
  status.textContent='正在核对剧本、场次和变量…'
  try{
   const raw=await files[0].text()
   if(id!==generation||!panel.isConnected)return
   const data=unpackHandoff(JSON.parse(raw.replace(/^\uFEFF/,'')),book,motifs)
   const {file,volume:incoming,plan,plans}=data
   const {active,positions,waiting,stage,facts,history}=file
   save.disabled=true;more.hidden=true
   status.textContent=data.duplicate?'同名剧本将新增副本，保留原有进度':'预览完成 · 确认后新增剧本副本'
   el(details,'small','',new Date(file.savedAt).toLocaleString('zh-CN')+' · '+plans.length+' 场')
   el(details,'h3','',incoming.name)
   el(details,'b','','第 '+(active+1)+' 场　'+plan.name)
   const at=positions[active].index,step=plan.steps[at]
   el(details,'p','handoffSpot',waiting!==null?'待回应　'+(waiting||step.title):step?'待播 '+(at+1)+' / '+plan.steps.length+'　'+step.title:'本场已播完')
   if(step?.memo)el(details,'p','handoffMemo','私密提词　'+step.memo)
   el(details,'p','','原现场　'+[stage.mode,'第 '+stage.round+' 轮',stage.count+' 枚',stage.atmosphere,stage.music].filter(Boolean).join(' · '))
   const now=scene(),src=file.source
   const body=el(details,'section','handoffCompare')
   const localCount=now.state.units.filter(u=>now.items.some(p=>p.id===u.id)).length
   const localMode=now.show?now.show.story?'叙事':'交锋':'待机'
   el(body,'p','','此处　'+[localMode,'第 '+now.state.round+' 轮',localCount+' 枚'].join(' · '))
   const toggle=(parent,label,cls)=>{
    const row=el(parent,'label','handoffToggle '+cls)
    const checkbox=el(row,'input','')
    checkbox.type='checkbox'
    el(row,'span','',label)
    return checkbox
   }
   const rec=recent()
   const prior=src&&scriptShelf(book).filter(v=>transferSeries(v)===src.series)
   const newer=src&&Math.max(rec?.source?.series===src.series?rec.savedAt:0,...prior.map(v=>v.handoff?.savedAt||0))
   let caution
   if(newer&&newer>=file.savedAt){
    el(body,'p','handoffWarn',newer===file.savedAt?'本机已有同一存档。':'本机已有较新存档　'+time(newer))
    caution=toggle(body,'保留现有进度，另开副本','handoffConsent')
   }
   const picks=[]
   if(src?.batches.length){
    let report
    try{report=inspectTransferCasts(src,now,transferRoster(now).rows)}catch{report='本机投放记录异常，仅接续剧本进度'}
    if(typeof report==='string')el(body,'p','handoffWarn',report)
    else{
     const ok=report.filter(r=>!r).length
     el(body,'b','handoffCount','同房编队一致 · 可接管 '+ok+' / '+report.length+' 批')
     report.forEach((reason,i)=>{
      const b=src.batches[i]
      const label='第 '+(b.scene+1)+' 场 · '+b.actors.length+' 枚 · '+b.id.slice(-4)
      if(reason)el(body,'small','',label+' · '+reason)
      else picks.push([i,toggle(body,'接管 '+label,'handoffCast')])
     })
     if(ok)el(body,'small','','勾选后可引用演员和管理所选批次。不会重新投放。')
    }
   }else{
    const report=inspectTransferCasts(src,now,[])
    el(body,'small','',typeof report==='string'?report:'同房编队一致 · 无待接管批次')
   }
   if(src?.skipped)el(body,'small','','原设备另有 '+src.skipped+' 批暂藏、未发布或与名单不符，请手动核对。')
   let reactionPick
   if(src?.reactions?.length){
    if(transferableBudgets(src,now)){
     const priorIds=new Set((book.reactions||[]).map(r=>r.id))
     const overlap=src.reactions.filter(r=>priorIds.has(r.id)).length
     reactionPick=toggle(body,'接续 '+src.reactions.length+' 枚棋子的反应点'+(overlap?' · 更新本机 '+overlap+' 枚':''),'handoffReactions')
     const costs=el(body,'details','')
     el(costs,'summary','','核对点数与禁用状态')
     for(const r of src.reactions){
      const info=partyOpportunity(r),name=now.state.units.find(u=>u.id===r.id)?.name
      el(costs,'p','',(name||'棋子')+' · '+r.id.slice(-4)+'　'+info.left+'/'+info.max+' · '+(r.mode==='auto'?'自动':'手动')+(r.banned?' · 本轮禁用':'')+(r.banNext?' · 下轮禁用':'')+(r.large?' · 大型':''))
     }
    }else el(body,'small','handoffWarn',now.state.drill?'5v5 演练中不接续反应点，请还原现场后重新预览。':'现场版本或棋子不符，未关联 '+src.reactions.length+' 枚棋子的反应点。')
   }
   if(src?.heldReactions)el(body,'small','handoffWarn','原设备有 '+src.heldReactions+' 枚未发布或暂藏的反应点，请手动核对。')
   const stats=el(details,'details','')
   el(stats,'summary','','逐场位置 · '+facts.length+' 个变量 · '+history.length+' 条演出记录')
   for(const [i,p] of plans.entries()){
    const v=positions[i],pos=v.index===p.steps.length?'已播完':'第 '+(v.index+1)+' 步'
    el(stats,'p','',String(i+1).padStart(2,'0')+'　'+p.name+' · '+pos+(v.bossState?' · 首领第 '+v.bossState.round+' 轮'+(v.bossState.ban?' · 禁反应':''):''))
   }
   for(const fact of facts)el(stats,'p','',fact.key+' ＝ '+fact.value)
   for(const h of history)el(stats,'small','',h.time+'　'+h.name)
   const confirm=button('确认接续',async()=>{
    const selected=new Set(picks.filter(([,box])=>box.checked).map(([index])=>index))
    const restoreBudgets=!!reactionPick?.checked
    if(cloudHead)await cloud.verify(cloudHead)
    await adoptTransferCasts(data,selected,scene,()=>{
     if(generation!==id||!panel.isConnected)throw Error('预览已变化，请重新读取')
     if(picks.some(([i,box])=>box.checked!==selected.has(i)))throw Error('批次选择已变化，请重新确认')
     if(caution&&!caution.checked)throw Error('请先核对本机存档')
     guard()
     cloud?.check(cloudHead)
     if(restoreBudgets!==!!reactionPick?.checked)throw Error('反应点选择有变化，请重新确认')
     let chosen=data
     if(restoreBudgets){
      const ids=new Set(src.reactions.map(r=>r.id))
      const reactions=[...(book.reactions||[]).filter(r=>!ids.has(r.id)),...structuredClone(src.reactions)]
      if(!validReactionRoster(reactions))throw Error('名册数量超出限制，请整理后接续')
      chosen={...data,next:{...data.next,reactions}}
     }
     apply(chosen);cloud?.adopted(cloudHead,incoming.id);generation++
    },restoreBudgets)
   })
   if(caution){confirm.disabled=true;caution.onchange=()=>{confirm.disabled=!caution.checked}}
   const cancel=button('取消导入',()=>{reset();return '已取消，原剧本不变'})
   footer.append(confirm,cancel)
   hint.scrollIntoView({block:'nearest'})
  }catch(error){
   reset();status.textContent=error instanceof SyntaxError?'JSON 格式不正确':error.message
  }
 }
 input.onchange=()=>load([...input.files])
 drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')}
 drop.ondragleave=()=>drop.classList.remove('over')
 drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');load([...e.dataTransfer.files])}
}
