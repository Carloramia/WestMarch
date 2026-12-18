// The GM owns the plan. Only the current public cue and phase are published.
function encounterEditor({work,control,field,book,save,units,stages,slots,motifs,resolve,inspect,initial}){
 const {area,button,status}=work('战斗遭遇 · 编排')
 area.dataset.private='true'
 const plans=[...(book.encounters||[])]
 const choose=field(area,'遭遇库',[['','新建遭遇'],...plans.map(p=>[p.id,p.name])],initial)
 const name=control(area,'遭遇名','',32)
 const menu=document.createElement('div'),sequence=document.createElement('div')
 area.append(menu,sequence)
 const title=control(area,'步骤名','',26)
 const who=field(area,'主角',[['','无指定棋子'],...units])
 const phase=field(area,'阶段档案',[])
 const source=field(area,'布景来源',[['','保持当前'],...stages.map((v,i)=>['s'+i,'舞台 · '+v.name]),...slots.map((v,i)=>['c'+i,'场次 · '+v.name])])
 const fx=field(area,'登场效果',[['','沿用场次'],...motifs.slice(1)])
 const motif=field(area,'主角命中特效',[['','沿用招式'],...motifs.slice(1)])
 const caption=control(area,'登场字幕','',44)
 const tip=document.createElement('small')
 tip.textContent='舞台或场次保存为快照，阶段按档案关联，忽略档案原有的场次联动。主角命中特效仅在本步骤生效。'
 area.append(tip)
 let draft=[],index=-1,active='',dirty=false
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
  index=i
  const entry=draft[i]||{}
  title.value=entry.title||'';select(who,entry.actor);phases(entry.profile)
  fx.value=entry.fx||'';motif.value=entry.motif||'';caption.value=entry.caption||''
  source.querySelector('[value="keep"]')?.remove()
  if(entry.cue)source.add(new Option('保留快照 · '+entry.cue.name,'keep'))
  source.value=entry.cue?'keep':''
  sequence.replaceChildren()
  draft.forEach((line,j)=>{
   const row=button((j+1)+'　'+line.title,()=>{if(dirty)capture();edit(j);return '正在编辑 '+line.title})
   row.classList.toggle('goCue',j===index);sequence.append(row)
  })
  update.textContent=i<0?'添加步骤':'更新步骤'
  dirty=false
 }
 function load(id){
  active=id;choose.value=id
  const p=plans.find(x=>x.id===id)
  name.value=p?.name||'';draft=structuredClone(p?.steps||[])
  edit(draft.length?0:-1)
 }
 area.oninput=e=>{if(e.target!==choose&&e.target!==name)dirty=true}
 function confirmAction(text,run){
  const row=document.createElement('div')
  row.className='stageConfirm'
  const yes=button('确认',()=>{row.remove();run()}),no=button('取消',()=>row.remove())
  row.append(text,yes,no);menu.querySelector('.stageConfirm')?.remove();menu.append(row)
 }
 choose.onchange=()=>{
  const next=choose.value
  if(changed()){choose.value=active;confirmAction('放弃当前遭遇的未保存修改？',()=>load(next))}
  else load(next)
 }
 function changed(){
  const p=plans.find(v=>v.id===active)
  return dirty||name.value!==(p?.name||'')||JSON.stringify(draft)!==JSON.stringify(p?.steps||[])
 }
 function capture(){
  const src=source.value
  let cue=null
  if(src==='keep')cue=draft[index].cue
  else if(src){
   const stage=src.startsWith('s'),s=(stage?stages:slots)[Number(src.slice(1))]
   cue={name:s.name,preset:s.preset||'无动效',layers:s.layers?.map((n,i)=>s.flags&&!s.flags[i]?0:n),
    front:s.flags&&!s.flags[4]?null:skyConfig(s.front),stage}
   if(!stage)Object.assign(cue,{actor:s.actor,caption:s.caption,effect:s.effect,slot:s.slot,bed:s.bed,link:s.link})
  }
  const step={title:title.value.trim()||phase.selectedOptions[0]?.value&&phase.selectedOptions[0].text||cue?.name||'步骤 '+(index<0?draft.length+1:index+1),
   actor:who.value,profile:phase.value,fx:fx.value,motif:motif.value,caption:caption.value.trim(),cue}
  if(step.motif&&!step.actor)throw Error('请为命中特效指定棋子')
  if(!step.actor&&!step.cue&&!step.fx&&!step.caption)throw Error('请先选择棋子或布景')
  if(index<0)index=draft.length
  draft[index]=step;edit(index)
 }
 const update=button('添加步骤',()=>{capture();return '步骤已写入草稿，请保存遭遇'})
 function move(n){
  if(index<0||!draft[index+n])return
  if(dirty)capture()
  const [entry]=draft.splice(index,1);draft.splice(index+n,0,entry);edit(index+n)
 }
 function check(){
  if(!draft.length)throw Error('请添加至少一个步骤')
  const problems=[]
  draft.forEach((s,i)=>{try{resolve(s)}catch(e){problems.push((i+1)+' · '+e.message)}})
  return problems.join(' / ')||'检查通过 · '+draft.length+' 步'
 }
 function commit(copy){
  if(!name.value.trim())throw Error('请填写遭遇名')
  if(dirty||!draft.length)capture()
  const p={id:copy||!active?crypto.randomUUID():active,name:name.value.trim(),steps:structuredClone(draft)}
  if(copy&&plans.some(v=>v.name===p.name))p.name+=' 副本'
  if(plans.some(v=>v.name===p.name&&v.id!==p.id))throw Error('请换一个遭遇名')
  const next=plans.filter(v=>v.id!==p.id).concat(p)
  save(next,p.id);plans.splice(0,plans.length,...next)
  refresh(p.id);return '已保存 · '+check()
 }
 function refresh(id){
  choose.replaceChildren(new Option('新建遭遇',''))
  plans.forEach(p=>choose.add(new Option(p.name,p.id)))
  load(id);inspect()
 }
 menu.append(button('保存遭遇',()=>commit(false)),button('另存副本',()=>commit(true)),button('删除遭遇',()=>{
  if(!active)return '请先选择遭遇'
  const id=active
  confirmAction('删除所选遭遇？已播放的舞台将保留。',()=>{
  if(active!==id)return
  const next=plans.filter(p=>p.id!==active)
  save(next,'');plans.splice(0,plans.length,...next);refresh('');status.textContent='已删除'})
 }))
 area.append(document.createElement('br'),update,button('＋ 下一步',()=>{if(dirty)capture();edit(-1);return '填写下一步后保存'}),button('上移',()=>move(-1)),button('下移',()=>move(1)),
  button('移除步骤',()=>{if(index>=0){draft.splice(index,1);edit(draft.length?0:-1)}}),
  button('检查遭遇',()=>{if(dirty)capture();return check()}))
 load(initial||'')
 status.textContent='编排只在本机保存。战斗中从右栏选择步骤执行。'
}
