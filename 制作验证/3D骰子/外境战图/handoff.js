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
function unpackHandoff(file,book,motifs){
 const check=(ok,reason)=>{if(!ok)throw Error(reason)}
 const text=(s,n)=>typeof s==='string'&&s.length<=n
 const object=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).every(k=>keys.includes(k))
 const index=(i,n)=>Number.isSafeInteger(i)&&i>=0&&i<n
 check(file?.format==='westmarch/handoff-1','请选择进度交接包。普通剧本请用「导入剧本」')
 check(object(file,['format','savedAt','script','active','positions','facts','waiting','stage','history'])&&index(file.savedAt,8640000000000000),'交接包结构或时间不正确')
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
 return {file,next,volume,duplicate,plan,plans,cursors}
}
function downloadHandoff(data){
 const link=document.createElement('a'),blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'})
 if(blob.size>16000000)throw Error('交接包超过 16 MB，请分卷后导出')
 link.href=URL.createObjectURL(blob)
 link.download='WestMarch-Handoff-'+data.savedAt+'.json'
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
}
function handoffDesk({work,book,motifs,volume,read,apply}){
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
 const save=button('导出交接包',()=>{
  const file=read()
  unpackHandoff(file,{},motifs)
  downloadHandoff(file)
  return '已导出 '+file.positions.length+' 场 · 请仅交给接任主持人'
 })
 save.disabled=!volume
 head.append(save)
 const drop=el(panel,'label','handoffDrop')
 el(drop,'strong','','选择或拖入交接包')
 el(drop,'span','','WestMarch-Handoff-*.json')
 const input=el(drop,'input','')
 input.type='file';input.accept='.json,application/json';input.setAttribute('aria-label','读取进度交接包')
 const details=el(panel,'section','handoffPreview')
 const hint=el(panel,'p','handoffHint','只接续主持人进度。请手动核对地图、棋子、阶段和曲目。不会恢复玩家资料、公开编队或重发线索。')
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
  save.disabled=!volume;status.textContent=help
 }
 async function load(files){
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
   save.disabled=true
   status.textContent=data.duplicate?'同名剧本将新增副本，保留原有进度':'预览完成 · 确认后新增剧本副本'
   el(details,'small','',new Date(file.savedAt).toLocaleString('zh-CN')+' · '+plans.length+' 场')
   el(details,'h3','',incoming.name)
   el(details,'b','','第 '+(active+1)+' 场　'+plan.name)
   const at=positions[active].index,step=plan.steps[at]
   el(details,'p','handoffSpot',waiting!==null?'待回应　'+(waiting||step.title):step?'待播 '+(at+1)+' / '+plan.steps.length+'　'+step.title:'本场已播完')
   if(step?.memo)el(details,'p','handoffMemo','私密提词　'+step.memo)
   el(details,'p','','原现场　'+[stage.mode,'第 '+stage.round+' 轮',stage.count+' 枚',stage.atmosphere,stage.music].filter(Boolean).join(' · '))
   const stats=el(details,'details','')
   el(stats,'summary','','逐场位置 · '+facts.length+' 个变量 · '+history.length+' 条演出记录')
   for(const [i,p] of plans.entries()){
    const v=positions[i],pos=v.index===p.steps.length?'已播完':'第 '+(v.index+1)+' 步'
    el(stats,'p','',String(i+1).padStart(2,'0')+'　'+p.name+' · '+pos+(v.bossState?' · 首领第 '+v.bossState.round+' 轮'+(v.bossState.ban?' · 禁反应':''):''))
   }
   for(const fact of facts)el(stats,'p','',fact.key+' ＝ '+fact.value)
   for(const h of history)el(stats,'small','',h.time+'　'+h.name)
   const confirm=button('确认接续',()=>{
    if(generation!==id||!panel.isConnected)throw Error('预览已变化，请重新读取')
    apply(data);generation++
   })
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
