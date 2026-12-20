// Local GM library. Only explicitly placed pieces and public unit fields leave the desk.
function monsterRows(input){
 const list=Array.isArray(input)?input:input?.monsters
 if(!Array.isArray(list)||!list.length||list.length>200)throw Error('需要 1–200 个模板的 JSON 数组')
 const names=new Set()
 return list.map((v,i)=>{
  const fail=k=>{throw Error('第 '+(i+1)+' 项 · '+k)}
  const text=(k,max)=>{
   const s=v?.[k]??''
   if(typeof s!=='string'||s.length>max)fail(k+' 应为不超过 '+max+' 字的文本')
   return s.trim()
  }
  const name=text('name',18),mod=v?.mod??0,durability=text('durability',48)
  if(!name||names.has(name))fail('名称为空或重复')
  names.add(name)
  if(!Number.isInteger(mod)||Math.abs(mod)>99)fail('拼点加值须为 -99 到 99 的整数')
  if(durability&&!readDurability(durability))fail('耐久格式示例 6/6 或 3｜3')
  const item={name,mod,durability,art:text('art',128),skill:text('skill',360),fx:text('fx',160)}
  if(Object.hasOwn(v,'reaction')){
   const reason=templateReactionError(v.reaction,true)
   if(reason)fail(reason)
   const {mode,base,large}=v.reaction
   item.reaction={mode,base,large,...(v.reaction.rules?.length?{rules:structuredClone(v.reaction.rules)}:{})}
  }
  return item
 })
}
function sameMonster(a,b){
 return ['mod','durability','skill','fx','art'].every(k=>(a[k]??'')===(b[k]??''))&&
  JSON.stringify(a.reaction?.rules||[])===JSON.stringify(b.reaction?.rules||[])&&['mode','base','large'].every(k=>a.reaction?.[k]===b.reaction?.[k])
}
// Only call after the map accepted the pieces. Never add private settings to published units.
function withSpawnReactions(book,templates,units){
 const added=templates.flatMap((m,i)=>m.reaction?[newReactionUnit(units[i].id,m.reaction)]:[])
 if(!added.length)return book
 const reactions=[...(book.reactions||[]),...added]
 if(!validReactionRoster(reactions))throw Error('请检查反应名册容量和重复单位')
 return {...book,reactions}
}
function monsterReactionSummary(m){
 const r=m.reaction
 return r?'反应 '+r.base+' · '+(r.large?'大型禁用':r.mode==='auto'?'自动接招':'手动接招')+(r.rules?.length?' · '+r.rules.length+' 条模块':''):''
}
// Accept UTF-8 CSV and clipboard TSV. Quoted newlines are part of a single cell.
function parseMonsterText(raw,info){
 function templates(input){
  // Keep formation information out of monsterRows. A template never owns a quantity.
  const rows=monsterRows(input)
  if(info){
   const list=Array.isArray(input)?input:input.monsters
   if(input.packs!=null&&(!Array.isArray(input.packs)||input.packs.length>1))throw Error('请一次导入一份名单。完整战役请从「记录 → 战役存档」恢复')
   const source=input.pack??input.packs?.[0]??input
   if(source.rows!=null&&!Array.isArray(source.rows))throw Error('名单 rows 应为数组')
   const counted=list.some(m=>m.count!=null&&m.count!=='')
   const entries=source.rows??(counted?list:null)
   if(entries?.length){
    const names=new Set(),shape=source.shape??'grid'
    if(!['grid','rank','file'].includes(shape))throw Error('队形应为 grid、rank 或 file')
    let total=0
    const members=entries.map(r=>{
     const name=typeof r?.name==='string'?r.name.trim():''
     if(!rows.some(m=>m.name===name))throw Error('名单缺少对应模板 · '+(name||'空名称'))
     if(names.has(name))throw Error('名单中模板重复 · '+name)
     names.add(name)
     const count=typeof r.count==='string'&&/^\d+$/.test(r.count)?Number(r.count):r.count
     if(!Number.isInteger(count)||count<1||count>20)throw Error(name+' · 数量须为 1–20 的整数')
     total+=count
     return {name,count}
    })
    if(total>20)throw Error('每份名单合计最多 20 枚，请拆分后导入')
    info.pack={shape,rows:members}
   }
  }
  return rows
 }
 const text=raw.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')
 if(!text.trim())throw Error('请粘贴表格或选择文件')
 if(/^\s*[\[{]/.test(text)){
  let data
  try{data=JSON.parse(text)}catch{throw Error('JSON 格式不完整，请检查括号和引号')}
  if(info&&data?.format==='westmarch/encounter-1'){info.encounter=data;return []}
  if(data?.format==='westmarch/script-1')throw Error('整剧请从「配置 → 导入剧本」打开，保留每场配队')
  if(data?.format==='westmarch/3.5')throw Error('战役存档请从「记录 → 战役存档」打开')
  return templates(data)
 }
 const sep=text.split('\n',1)[0].includes('\t')?'\t':','
 const rows=[]
 let field='',line=[],quoted=false,closed=false
 for(let i=0;i<=text.length;i++){
  const c=i===text.length?'\n':text[i]
  if(quoted){
   if(c!=='"')field+=c
   else if(text[i+1]==='"'){field+='"';i++}
   else{quoted=false;closed=true}
  }else if(c===sep||c==='\n'){
   line.push(field.trim());field='';closed=false
   if(line.length>60)throw Error('列数过多，请只复制怪物属性列')
   if(c==='\n'){
    if(line.some(Boolean))rows.push(line)
    if(rows.length>201)throw Error('一次最多导入 200 项')
    line=[]
   }
  }else if(closed){
   if(c.trim())throw Error('第 '+(rows.length+1)+' 行 · 引号后应为分隔符')
  }else if(!field&&c==='"')quoted=true
  else field+=c
 }
 if(quoted)throw Error('第 '+(rows.length+1)+' 行 · 引号未闭合')
 const labels=new Map([['名称','name'],['数量','count'],['怪物名称','name'],['拼点加值','mod'],['加值','mod'],['耐久','durability'],['公开能力','skill'],['能力','skill'],['公开效果','fx'],['效果','fx']])
 for(const [label,k] of [['反应模式','reactionmode'],['基础反应点','reactionbase'],['大型及以上','reactionlarge']])labels.set(label,k)
 const keys=(rows.shift()||[]).map(v=>labels.get(v)||v.toLowerCase())
 if(!keys.includes('name'))throw Error('首行需要「名称」或 name 列')
 const extra=keys.filter(k=>!['name','count','mod','durability','skill','fx','reactionmode','reactionbase','reactionlarge'].includes(k))
 if(extra.length)throw Error('无法识别表头，请移除多余列或修改列名 · '+extra.join('、'))
 if(new Set(keys).size!==keys.length)throw Error('存在重复属性列')
 if(!rows.length)throw Error('表头下没有怪物数据')
 return templates(rows.map((cells,i)=>{
  if(cells.length!==keys.length)throw Error('第 '+(i+2)+' 行 · 列数与表头不符')
  const m=Object.fromEntries(keys.map((k,j)=>[k,cells[j]]))
  if(m.mod&&!/^[+-]?\d+$/.test(m.mod))throw Error('第 '+(i+2)+' 行 · 拼点加值须为整数')
  m.mod=Number(m.mod||0)
  if(m.reactionmode||m.reactionbase||m.reactionlarge){
   const mode=m.reactionmode||'manual',large=m.reactionlarge||'false'
   if(m.reactionbase&&!/^\d+$/.test(m.reactionbase))throw Error('第 '+(i+2)+' 行 · 基础反应点须为 0–99 的整数')
   if(!['是','否','true','false'].includes(large))throw Error('第 '+(i+2)+' 行 · 大型及以上填是或否')
   m.reaction={mode:mode==='自动'?'auto':mode==='手动'?'manual':mode,base:Number(m.reactionbase||1),large:large==='是'||large==='true'}
  }
  return m
 }))
}
function importedMonsters(rows,library,copy=false){
 const original=new Map(library.map(m=>[m.name,m]))
 const reserved=new Set([...original.keys(),...rows.map(m=>m.name)])
 const fresh=[],preview=[]
 for(const row of rows){
  const prior=original.get(row.name)
  const differs=prior&&!sameMonster(prior,row)
  if(prior&&(!copy||!differs)){
   preview.push([differs?'同名不同内容 · 跳过':'相同 · 跳过',row]);continue
  }
  let name=row.name
  if(prior)for(let n=2;reserved.has(name);n++){
   const suffix=' ('+n+')'
   name=row.name.slice(0,18-suffix.length).replace(/[\uD800-\uDBFF]$/,'')+suffix
  }
  reserved.add(name)
  const next={...row,name}
  fresh.push(next);preview.push([prior?'另存':'新增',next])
 }
 if(library.length+fresh.length>200)throw Error('导入后超过库容量 200 项')
 return {preview,fresh}
}
function inspectMonsterImport(raw,book,copy){
 const info={}
 const templates=parseMonsterText(raw,info)
 if(info.encounter){
  const result=mergeEncounter(info.encounter,book)
  return {encounter:info.encounter,plan:result.next.encounters.at(-1),pack:result.next.packs.at(-1)}
 }
 const incoming=importedMonsters(templates,book.monsters||[],copy)
 if(info.pack){
  // A renamed copy must be the one that actually appears on the roster.
  const renamed=new Map(templates.map((m,i)=>[m.name,incoming.preview[i][1].name]))
  for(const row of info.pack.rows)row.name=renamed.get(row.name)
 }
 return {...incoming,pack:info.pack}
}
function spawnNames(rows){
 const counts=new Map()
 return rows.map(({name})=>{
  const index=counts.get(name)||0
  counts.set(name,index+1)
  return {name:name+' #'+(index+1),slot:castSlot(name,index)}
 })
}
// Cast by template and ordinal, never by the visible (editable) label.
function castSlot(name,index){return '@spawn:'+JSON.stringify([name,index])}
function castOptions(pack){
 return (pack?.rows||[]).flatMap(row=>Array.from({length:row.count},(_,i)=>[castSlot(row.name,i),'本批 · '+row.name+' #'+(i+1)]))
}
function spawnOffsets(n,shape){
 const cols=shape==='rank'?Math.min(n,6):shape==='file'?Math.ceil(n/6):Math.ceil(Math.sqrt(n))
 return Array.from({length:n},(_,i)=>({
  x:i%cols-(Math.min(cols,n-Math.floor(i/cols)*cols)-1)/2,
  y:Math.floor(i/cols)-(Math.ceil(n/cols)-1)/2
 }))
}
function spawnClear(points,occupied,gap,radii=[]){
 return points.every((p,i)=>occupied.every(o=>
  Math.hypot(p.x-o.x,p.y-o.y)>=Math.max(gap*.85,(radii[i]??gap*.425)+(o.radius??gap*.425))-.0001))
}
function spawnPositions(rows,shape,center,gap,occupied,radii=[]){
 const spacing=Math.max(gap,...radii.map(r=>2*r))
 const offsets=spawnOffsets(rows.length,shape)
 // Shift the whole formation. Keep the relative spacing shown in preview.
 for(let r=0;r<=6;r++)for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){
  if(Math.max(Math.abs(x),Math.abs(y))!==r)continue
  const points=offsets.map(p=>({x:center.x+(p.x+x)*spacing,y:center.y+(p.y+y)*spacing}))
  if(spawnClear(points,occupied,gap,radii))return points
 }
 throw Error('附近空间不足，请平移到空白区域后再投放')
}
function monsterDesk({work,field,control,book,save,plan,place,source,mode,importEncounter,waiting,drill,restoreDrill,ready=false,activeCount=0,artwork=[],draft,preview:previewMap,clearPreview,goLive}){
 const library=book.monsters||[],key=plan?.id||'@free'
 const saved=book.packs?.find(p=>p.key===key)
 draft??={rows:structuredClone(saved?.rows||[]),shape:saved?.shape||'grid'}
 const roster=draft.rows
 const {area,status,button}=work(mode==='import'?'导入怪物模板':mode==='edit'?'怪物库':(ready?'核对名单 · ':'调用怪物 · ')+(plan?.name||'自由遭遇'))
 area.dataset.private='true'
 const hint=text=>{const p=document.createElement('p');p.textContent=text;area.append(p)}
 const download=(rows,name,csv=false)=>{
  const link=document.createElement('a')
  const data=csv?'\ufeff'+rows.replaceAll('\t',',').replaceAll('\n','\r\n'):JSON.stringify(rows,null,2)
  link.href=URL.createObjectURL(new Blob([data],{type:csv?'text/csv;charset=utf-8':'application/json'}))
  link.download=name+(csv?'.csv':'.json');link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
 }
 const open=(next,updated=book)=>monsterDesk({work,field,control,book:updated,save,plan,place,source,mode:next,importEncounter,waiting,drill,restoreDrill,activeCount,artwork,draft,preview:previewMap,clearPreview,goLive})
 function commit(next,msg){
  const updated=save({monsters:next.length?monsterRows(next):[]})
  open('pack',updated).textContent=msg
 }
 if(mode!=='pack'&&library.length)area.append(button('返回名单',()=>{open('pack')}))
 if(mode==='import'){
  hint('导入 JSON、CSV、TSV 或粘贴表格。只有名称和属性时仅入库。附「数量」列可直接配队。单场遭遇包会按原名单新建遭遇，不投放棋子。')
  const file=document.createElement('input')
  file.type='file';file.accept='.json,.csv,.tsv,application/json,text/csv,text/tab-separated-values';area.append(file)
  const raw=control(area,'表格或 JSON','',500000,true)
  raw.rows=6
  const preview=document.createElement('div')
  preview.className='importPreview';preview.setAttribute('role','status');area.append(preview)
  const summary=seqNode(area,'p','importPlan','')
  summary.hidden=true
  const policy=field(area,'同名且内容不同',[['skip','跳过，保留原模板'],['copy','另存副本，不改旧名单']],'skip')
  policy.onchange=previewRows
  function inspectRows(){
   return inspectMonsterImport(raw.value,book,policy.value==='copy')
  }
  const targetName=plan?.name||'自由遭遇'
  const occupied=!!(roster.length||saved?.rows?.length)
  const confirm=button('确认导入',confirmImport)
  let reading=0
  function previewRows(){
   preview.replaceChildren();summary.hidden=true;policy.parentElement.hidden=false
   confirm.textContent='确认导入'
   if(!raw.value.trim())return
   try{
    const {preview:parsed,fresh,pack,plan}=inspectRows()
    summary.hidden=false
    const shape={grid:'方阵',rank:'横队',file:'纵队'}[pack?.shape||'grid']
    const team=pack?.rows.length?shape+' · '+pack.rows.map(r=>r.name+' × '+r.count).join('、'):'未附配队'
    if(plan){
     policy.parentElement.hidden=true
     confirm.textContent='导入为新遭遇'
     preview.textContent='单场遭遇包 · '+plan.name+' · '+plan.steps.length+' 步'
     summary.textContent=team+'。保留原场次，导入后切换到新遭遇。'
     return
    }
    if(pack){
     confirm.textContent=occupied?'导入并查看名单草稿':'导入并保存名单'
     summary.textContent=team+'。'+(occupied?'只替换当前草稿，点「保存名单」才更新原名单。':'保存到「'+targetName+'」。')
    }else{
     summary.textContent=parsed.length>20?'只有模板。确认后入库，请从中挑选最多 20 枚加入名单。':'只有模板，未附数量。确认后入库，可在名单中一次加入本批。'
    }
    preview.append('新增 '+fresh.length+' 项 · 同名跳过 '+(parsed.length-fresh.length)+' 项')
    for(const [action,m] of parsed){
     const row=document.createElement('div')
     row.textContent=[action,m.name,'拼点 '+m.mod,m.durability,m.skill,m.fx,monsterReactionSummary(m)].filter(Boolean).join(' · ')
     preview.append(row)
    }
   }catch(e){preview.textContent=e.message}
  }
  let previous='',pendingRead=null
  const undoFile=button('恢复读取前的内容',()=>{
   raw.value=previous;previous='';undoFile.hidden=true;raw.oninput()
   return '已恢复输入框，怪物库未变化'
  })
  undoFile.hidden=true;preview.before(undoFile)
  raw.oninput=()=>{reading++;status.textContent='';previewRows()}
  async function readFile(f){
   if(!f)return
   const request=pendingRead=++reading
   status.textContent='正在读取文件…'
   try{
    if(f.size>500000)throw Error('文件超过 500 KB')
    const bytes=await f.arrayBuffer()
    if(request!==reading||!raw.isConnected)return
    let text
    try{text=new TextDecoder('utf-8',{fatal:true}).decode(bytes)}
    catch{throw Error('请先将文件另存为 UTF-8 编码')}
    inspectMonsterImport(text,book,policy.value==='copy')
    previous=raw.value;undoFile.hidden=!previous
    raw.value=text;previewRows();status.textContent='已读取 · '+f.name+' · 确认后导入'
   }catch(e){if(request===reading)status.textContent='未替换输入内容 · '+e.message}
   finally{if(request===pendingRead)pendingRead=null}
  }
  file.onchange=()=>{readFile(file.files[0]);file.value=''}
  const drop=document.createElement('div')
  drop.className='monsterDrop';drop.textContent='拖入一个 JSON、CSV 或 TSV 文件'
  file.before(drop);drop.append(file)
  for(const el of [drop,raw]){
   el.ondragover=e=>{
    if(!e.dataTransfer.types.includes('Files'))return
    e.preventDefault();e.dataTransfer.dropEffect='copy';drop.classList.add('over')
   }
   el.ondragleave=()=>drop.classList.remove('over')
   el.ondrop=e=>{
    const files=e.dataTransfer.files
    if(!files.length)return
    e.preventDefault();drop.classList.remove('over')
    if(files.length!==1){reading++;status.textContent='请一次只拖入一个文件';return}
    readFile(files[0])
   }
  }
  const example=JSON.stringify([{name:'占位怪物',mod:0,durability:'',skill:'',fx:''}],null,2)
  const sheet='名称\t拼点加值\t耐久\t公开能力\t公开效果\t反应模式\t基础反应点\t大型及以上\t数量\n占位怪物\t0\t\t\t\t\t\t\t'
  raw.placeholder=sheet
  area.append(button('表格示例',()=>{if(raw.value)return '请先清空输入框';raw.value=sheet;raw.oninput()}))
  area.append(button('下载模板',()=>download(JSON.parse(example),'外境-怪物模板')),button('下载 CSV 模板',()=>download(sheet,'外境-怪物模板',true)))
  area.append(button('填入示例',()=>{if(raw.value)return '请先清空输入框';raw.value=example;raw.oninput()}),confirm)
  function confirmImport(){
   if(pendingRead===reading)return '正在读取文件…'
   const {preview:parsed,fresh,pack,encounter}=inspectRows()
   if(encounter){importEncounter(encounter);return}
   const changes={}
   if(fresh.length)changes.monsters=[...library,...fresh]
   if(pack&&!occupied)changes.packs=[...(book.packs||[]).filter(p=>p.key!==key),{key,...structuredClone(pack)}]
   const updated=Object.keys(changes).length?save(changes):book
   draft.imported=pack?null:parsed.map(([,m])=>m.name)
   if(pack){
    draft.undo=occupied?[{shape:draft.shape,rows:structuredClone(roster)}]:[]
    Object.assign(draft,pack)
   }
   const msg=pack?(occupied?'已载入配队草稿 · 核对后保存名单':'已保存名单 · '+targetName):
    '本批 '+parsed.length+' 种 · 新增 '+fresh.length+' 种 · 尚未加入名单'
   open('pack',updated).textContent=msg
  }
 }else if(mode==='edit'){
  const pick=field(area,'模板',[['','新建'],...library.map(v=>[v.name,v.name])],'')
  const inputs=[['name','名称',18],['mod','拼点加值',4],['durability','耐久（如 6/6，可空）',48],['skill','公开能力',360],['fx','公开效果',160]].map(([k,label,n])=>[k,control(area,label,k==='mod'?0:'',n,n>100)])
  const art=field(area,'棋子外观 · 取当前地图图片',[['','文字名牌'],...artwork],'')
  inputs.push(['art',art])
  const trigger=field(area,'来袭反应 · 仅主持人',[['','不启用'],['manual','手动接招'],['auto','自动接招']],'')
  const base=control(area,'基础反应点',1,2)
  base.type='number';base.min=0;base.max=99
  const size=field(area,'反应体型',[['standard','普通'],['large','大型及以上 · 禁用']],'standard')
  const modules=reactionModuleEditor(area,field,control)
  size.onchange=()=>modules.show(trigger.value&&size.value!=='large')
  trigger.onchange=()=>{
   size.onchange()
   base.disabled=size.disabled=!trigger.value
   for(const el of [base,size])el.parentElement.style.display=trigger.value?'':'none'
  }
  trigger.onchange()
  function fill(v){
   const r=v?.reaction||(v===source&&source?.id?book.reactions?.find(x=>x.id===source.id):null)
   modules.load(r?.rules);trigger.value=r?.mode||'';base.value=r?.base??1;size.value=r?.large?'large':'standard';trigger.onchange()
   art.querySelector('[data-missing]')?.remove()
   if(v?.art&&!artwork.some(([id])=>id===v.art)){
    const missing=new Option('原图已离场 · 保留引用',v.art);missing.dataset.missing='';art.add(missing)
   }
   for(const [k,el] of inputs)el.value=v?.[k]??(k==='mod'?0:'')}
  const uses=document.createElement('small'),confirmRow=document.createElement('div')
  const references=name=>{
   const plans=book.encounters||[]
   const slots=new Set(Array.from({length:20},(_,i)=>castSlot(name,i)))
   const ids=new Set((book.packs||[]).filter(p=>p.rows.some(r=>r.name===name)).map(p=>p.key))
   for(const plan of plans)if(plan.steps.some(s=>slots.has(s.actor)))ids.add(plan.id)
   for(const [id,rule] of Object.entries(book.pauseRules||{}))if(slots.has(rule.type==='actor'?rule.actor:rule.only))ids.add(id)
   if(roster.some(r=>r.name===name))ids.add(key)
   return Array.from(ids,id=>id==='@free'?'自由遭遇':plans.find(p=>p.id===id)?.name||'未命名名单')
  }
  const remove=button('删除未使用模板',()=>{
   const name=pick.value
   if(!name||references(name).length)return '请先解除名单和演出绑定'
   confirmRow.replaceChildren('删除本机模板「'+name+'」？不会移除已投放棋子。',button('确认删除模板',()=>{
    if(name!==pick.value||references(name).length)return '模板或绑定已变化，请重新检查'
    commit(library.filter(m=>m.name!==name),'已删除模板 · '+name)
   }),button('取消删除',()=>confirmRow.replaceChildren()))
  })
  const copy=button('复制为新模板',()=>{
   const original=pick.value
   if(!original)return '请先选择要复制的模板'
   let name
   for(let n=2;!name||library.some(m=>m.name===name);n++){
    const suffix=' ('+n+')'
    name=original.slice(0,18-suffix.length).replace(/[\uD800-\uDBFF]$/,'')+suffix
   }
   pick.value='';inputs[0][1].value=name;syncUse();inputs[0][1].select()
   return '已复制到表单，修改后点保存模板'
  })
  function syncUse(){
   confirmRow.replaceChildren()
   const used=pick.value?references(pick.value):[]
   copy.disabled=!pick.value;remove.disabled=!pick.value||!!used.length
   uses.textContent=!pick.value?'':used.length?'用于 '+used.join('、')+'。保存会影响下次投放。':'未被名单、步骤或暂停条件使用'
  }
  pick.onchange=()=>{fill(library.find(v=>v.name===pick.value));syncUse()}
  if(library.length)area.append(uses,copy,remove,confirmRow)
  syncUse()
  if(library.some(m=>m.reaction))hint('怪物库包含反应点设置，仅供主持人使用。分享单场遭遇时会自动去掉这些设置。')
  if(library.length)area.append(button('导出怪物库',()=>download(library,'外境-怪物库')))
  if(source)area.append(button('从选中单位填写',()=>{pick.value='';fill(source);syncUse()}))
  area.append(button('保存模板',()=>{
   const data=Object.fromEntries(inputs.map(([k,el])=>[k,k==='mod'?Number(el.value):el.value]))
   if(trigger.value){
    if(!base.value||!base.checkValidity())return '请填写 0–99 的整数基础反应点'
    data.reaction={mode:trigger.value,base:Number(base.value),large:size.value==='large'}
    const rules=modules.value();if(rules.length)data.reaction.rules=rules
   }
   if(pick.value&&pick.value!==data.name.trim())return '请用「复制为新模板」改名，原名单将保留'
   commit([...library.filter(m=>m.name!==pick.value),data],'模板已保存')
  }),button('导入表格或 JSON',()=>{open('import')}))
 }else{
  const compact=ready&&library.length&&roster.length
  const locked=!!drill?.()
  if(locked){
   const banner=seqNode(area,'section','packLock')
   seqNode(banner,'b','','5v5 测试中 · 名单可编辑，暂不能投放')
   seqNode(banner,'p','','还原会恢复测试前的战况和位置，撤下测试补位棋子。当前名单会保留，不会自动投放。')
   banner.append(button('还原现场并返回名单',async()=>{
    const failure=await restoreDrill()
    if(failure)return failure
    open('pack').textContent='已还原现场 · 请核对名单和地图落点'
   }))
  }
  if(waiting)seqNode(area,'small','deployWarning','已安排按步骤登场 · 回到表现层执行主角步骤。修改预设只影响下次投放。')
  else if(activeCount)seqNode(area,'small','deployWarning','本场已有 '+activeCount+' 批在场。再次投放会新增一批。')
  if(!compact)hint('临时调整只影响本次投放，点「保存名单」才会修改预设。')
  if(library.length){
   const search=control(area,'查找名称或能力','',64)
   const pick=field(area,'怪物',library.map(v=>v.name),draft.imported?.[0]||library[0].name)
   const summary=document.createElement('small');area.append(summary)
   pick.onchange=()=>{
    const m=library.find(v=>v.name===pick.value)
    summary.textContent=m?['拼点 '+m.mod,m.durability&&'耐久 '+m.durability,m.skill,m.fx,monsterReactionSummary(m)].filter(Boolean).join(' · '):'没有匹配的模板'
   }
   search.oninput=()=>{
    const matches=library.filter(v=>[v.name,v.skill,v.fx].join(' ').toLowerCase().includes(search.value.trim().toLowerCase()))
    pick.replaceChildren(...matches.map(v=>new Option(v.name,v.name)));pick.onchange()
   }
   pick.onchange()
   const count=control(area,'数量',1,2);count.type='number';count.min=1;count.max=20
   const shape=field(area,'队形',[['grid','方阵'],['rank','横队'],['file','纵队']],draft.shape)
   const list=document.createElement('div'),preview=document.createElement('div'),countLabel=document.createElement('small')
   preview.className='packPreview'
   area.classList.add('monsterRoster')
   const actions=(...controls)=>{
    const row=document.createElement('div');row.className='packActions'
    row.append(...controls);return row
   }
   countLabel.setAttribute('aria-live','polite')
   const issues=document.createElement('p')
   issues.className='castWarnings'
   const revert=button('恢复已存名单',()=>{
    remember();draft.shape=shape.value=saved?.shape||'grid'
    roster.splice(0,roster.length,...structuredClone(saved?.rows||[]));paint()
   })
   const undo=button('撤销名单修改',()=>{
    const before=draft.undo?.pop()
    if(!before)return
    roster.splice(0,roster.length,...before.rows)
    draft.shape=shape.value=before.shape;paint()
   })
   function remember(){
    draft.undo??=[]
    draft.undo.push({shape:draft.shape,rows:structuredClone(roster)})
    if(draft.undo.length>40)draft.undo.shift()
   }
   shape.onchange=()=>{remember();paint()}
   const total=()=>roster.reduce((s,r)=>s+r.count,0)
   function paint(){
    clearPreview?.();status.textContent=''
    draft.shape=shape.value
    const changed=JSON.stringify(roster)!==JSON.stringify(saved?.rows||[])||draft.shape!==(saved?.shape||'grid')
    list.replaceChildren()
    undo.disabled=!draft.undo?.length;revert.disabled=!changed
    const slots=spawnNames(roster.flatMap(row=>Array(row.count).fill(row)))
    const bindings=new Set(slots.map(s=>s.slot))
    updateStageButton()
    const absent=actor=>actor?.startsWith('@spawn:')&&!bindings.has(actor)
    const broken=(plan?.steps||[]).flatMap((s,i)=>absent(s.actor)?['第 '+(i+1)+' 步']:[])
    const rule=book.pauseRules?.[key]
    if(absent(rule?.type==='actor'?rule.actor:rule?.only))broken.push('暂停条件')
    issues.hidden=!broken.length
    issues.textContent=broken.length?'缺少本批怪物 · '+broken.join('、')+'。请补回数量或重新绑定。':''
    const names=roster.map(row=>row.name)
    const missing=library.filter(m=>names.includes(m.name)&&m.art&&!artwork.some(([id])=>id===m.art))
    countLabel.textContent=(changed?'未保存 · ':'')+'共 '+total()+' 枚 · 自动避开附近棋子'+(missing.length?' · 缺图改用名牌 '+missing.map(m=>m.name).join('、'):'')
    const points=spawnOffsets(slots.length,shape.value)
    const size=Math.max(1,...points.flatMap(p=>[Math.abs(p.x)*2+1,Math.abs(p.y)*2+1]))
    preview.hidden=!names.length
    preview.replaceChildren(...points.map((p,i)=>{
     const el=document.createElement('span')
     el.textContent=String(i+1);el.title=slots[i].name;el.style.left=(50+p.x*100/size)+'%';el.style.top=(50+p.y*100/size)+'%'
     return el
    }))
    let first=1
    for(const row of roster){
     const group=document.createElement('div'),label=document.createElement('span'),numbers=document.createElement('small')
     group.className='packRow'
     label.textContent=row.name+' × '+row.count
     numbers.textContent='落点 '+first+(row.count>1?'–'+(first+row.count-1):'')
     first+=row.count
     label.append(numbers)
     const template=compact&&library.find(m=>m.name===row.name)
     if(template){
      const info=[template.durability&&'耐久 '+template.durability,template.mod&&'拼点 '+template.mod,monsterReactionSummary(template)].filter(Boolean)
      if(info.length)seqNode(label,'small','packStats',info.join(' · '))
     }
     function change(text,action,delta,disabled){
      const b=button(text,()=>{
       remember()
       if(!delta)roster.splice(roster.indexOf(row),1)
       else row.count+=delta
       paint()
      })
      b.disabled=!!disabled
      b.setAttribute('aria-label',action+' '+row.name)
      return b
     }
     group.append(label,change('−','减少',-1,row.count<=1),change('＋','增加',1,total()>=20),change('移除','移除',0))
     list.append(group)
    }
    const remaining=batchNames().length
    batch.hidden=!remaining||remaining+total()>20||(!draft.imported&&roster.length>0)
    batch.textContent=(draft.imported?'本批 ':'库中 ')+remaining+' 种各加 1 枚'
    if(!roster.length)list.textContent='本场尚未配队 · 库中有 '+library.length+' 种模板。加入后请点「保存名单」。'
   }
   const join=button('加入名单',()=>{
    if(!pick.value)return '请选择模板'
    const n=Number(count.value)
    if(!Number.isInteger(n)||n<1||total()+n>20)return '一次遭遇可投放 1–20 枚'
    remember()
    const row=roster.find(r=>r.name===pick.value)
    if(row)row.count+=n;else roster.push({name:pick.value,count:n})
    paint()
   })
   const batchNames=()=> (draft.imported||library.map(m=>m.name)).filter(name=>library.some(m=>m.name===name)&&!roster.some(r=>r.name===name))
   const batch=button('',()=>{
    const names=batchNames()
    if(!names.length||total()+names.length>20)return '一次遭遇可投放 1–20 枚'
    remember()
    roster.push(...names.map(name=>({name,count:1})))
    paint()
    return '已加入草稿 · 调整数量后点「保存名单」'
   })
   const changes=actions(undo,revert)
   area.append(join,batch,list,changes,issues,countLabel,preview)
   const expand=()=>roster.flatMap(r=>Array(r.count).fill(library.find(v=>v.name===r.name)))
   if(previewMap&&!locked&&!waiting)area.append(actions(button('预览地图落点',()=>total()?previewMap(expand(),shape.value):'请先加入名单'),
    button('取消预览',()=>{clearPreview();return '已取消 · 投放将按当前视野计算'})))
   const saveList=button('保存名单',()=>{
    const updated=save({packs:[...(book.packs||[]).filter(p=>p.key!==key),{key,shape:shape.value,rows:structuredClone(roster)}]})
    draft.undo=[];open('pack',updated).textContent='名单已保存 · '+total()+' 枚'
   })
   const note=document.createElement('small')
   let planning=!!goLive
   const deploy=button('',async()=>{
    if(!total())return '请先加入名单'
    if(planning){
     goLive();goLive=null;planning=false;paintDeploy();updateStageButton()
     return '已转到表现层 · 尚未投放'
    }
    await place(expand(),shape.value)
   })
   function paintDeploy(){
    deploy.textContent=planning?'转到表现层准备投放':'投放到地图 · 加入乙方'
    note.textContent=planning?'配置层只预览。转到表现层会保留当前名单和落点。':'投放后玩家能看见棋子。请再点「发布编队」同步行动名单。'
    deploy.className='deployNow'
   }
   deploy.addEventListener('click',e=>{
    if(e.detail>1){e.preventDefault();e.stopImmediatePropagation()}
   },true)
   const staged=button('按步骤登场',async()=>{if(!planning&&total())await place(expand(),shape.value,false,true)})
   const stageNote=document.createElement('small')
   stageNote.textContent='按步骤登场会先隐藏本批。正式执行到对应主角才公开该棋子并同步编队。'
   function updateStageButton(){
    const slots=spawnNames(expand())
    staged.hidden=planning||!slots.length||!slots.every(({slot})=>plan?.steps.some(s=>(s.actor||s.cue?.actor)===slot))
    stageNote.hidden=staged.hidden||locked||waiting
   }
   paintDeploy();paint()
   deploy.disabled=staged.disabled=locked||waiting
   if(compact){
    const more=seqNode(area,'details','editPack')
    seqNode(more,'summary','','调整名单与队形')
    more.append(search.parentElement,pick.parentElement,summary,count.parentElement,shape.parentElement,join,batch,changes,actions(saveList))
    area.insertBefore(more,list)
    note.className='deployHint'
    area.append(actions(deploy),note)
   }else area.append(actions(saveList),note,actions(deploy))
   const stagedRow=actions(staged)
   staged.className='deployOnCue'
   area.append(stagedRow,stageNote)
   if(waiting||locked){note.hidden=true;stageNote.hidden=true}
  }
  const links=document.createElement('div')
  links.className='packActions'
  links.append(button('新建或修改模板',()=>{open('edit')}),button('导入表格或 JSON',()=>{open('import')}))
  ;(area.querySelector('.editPack')||area).append(links)
 }
 return status
}
