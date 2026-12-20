// Actor ownership requires BOTH a local list of original item IDs and the opaque
// batch token on each map item. Never infer ownership from a name, art or team.
function castBatchStore(scope,key,offline){
 const path=scope+'/cast-batches/'+key,tag=key+'/batch'
 function read(){
  const value=JSON.parse(localStorage.getItem(path)||'[]')
  if(!Array.isArray(value)||!value.every(b=>b&&typeof b.id==='string'&&Array.isArray(b.parts)&&b.held))throw Error('投放记录格式异常')
  return value
 }
 function save(rows){localStorage.setItem(path,JSON.stringify(rows))}
 function register(id,plan,pieces,slots,waitingUnits=null,start=0){
  const rows=read()
  const parts=pieces.map((p,i)=>({id:p.id,slot:slots[i].slot,name:slots[i].name,...(offline?{piece:p}:{})}))
  const held={}
  if(waitingUnits)waitingUnits.forEach((unit,i)=>{held[unit.id]={unit,index:start+i,waiting:true}})
  rows.push({id,plan:plan?.id||'@free',name:plan?.name||'自由遭遇',parts,held,time:Date.now()})
  // Refuse to create an untracked batch if local storage is full.
  save(rows)
 }
 function waiting(plan,slot){
  const batch=read().reverse().find(b=>b.plan===plan)
  if(!batch)return null
  if(slot==null)return batch.parts.some(p=>batch.held[p.id]?.waiting)
  const part=batch.parts.find(p=>p.slot===slot)
  return part&&batch.held[part.id]?.waiting?{batch:batch.id,id:part.id,name:part.name}:null
 }
 function discard(id){save(read().filter(b=>b.id!==id))}
 function views(items,rows=read()){
  const byId=new Map(items.map(p=>[p.id,p]))
  return rows.map((b,i)=>{
   const live=[],away=[]
   for(const part of b.parts){
    const piece=byId.get(part.id)||(offline&&b.held[part.id]?part.piece:null)
    if(!piece||piece.metadata?.[tag]!==b.id)continue
    if(offline?byId.has(part.id):piece.visible!==false)live.push(piece)
    else if(b.held[part.id])away.push(piece)
   }
   return {b,number:i+1,live,away}
  }).filter(v=>v.live.length||v.away.length)
 }
 function restoreLocal(data){
  const intended=new Set(data?.units?.map(u=>u.id))
  return read().flatMap(b=>b.parts.filter(p=>p.piece&&intended.has(p.id)&&!b.held[p.id]).map(p=>p.piece))
 }
 // If the last deployment was hidden, an earlier batch can resume its own role.
 function actor(plan,slot,items){
  const current=views(items).reverse().find(v=>v.b.plan===plan&&v.live.length)
  return current?.b.parts.find(p=>p.slot===slot)?.id
 }
 // Every map write is reversible; backups stay local and contain no journal
 // entries for unrelated characters. In particular no plan names go to OBR.
 async function set({obr,state,items,ids,restore,guard,current,commit,stamp,only}){
  const api=obr?.scene.items
  if(obr&&await obr.player.getRole()!=='GM')throw Error('仅主持人可管理投放')
  const all=api?await api.getItems():items
  const prior=localStorage.getItem(path)
  const rows=read(),selected=views(all,rows).filter(v=>ids.includes(v.b.id))
  const changed=[],adding=[]
  for(const {b,live,away} of selected){
   for(const piece of restore?away:live){
    if(only&&(piece.id!==only||!restore||!b.held[piece.id]?.waiting))continue
    const i=state.units.findIndex(u=>u.id===piece.id)
    if(restore){
     const old=b.held[piece.id]
     if(i<0&&old.unit)adding.push(old)
     delete b.held[piece.id]
    }else b.held[piece.id]={index:i,unit:i<0?null:structuredClone(state.units[i])}
    changed.push(piece)
   }
  }
  if(!changed.length)throw Error('没有可操作的本机投放，请重新核对地图')
  const affected=new Set(changed.map(p=>p.id))
  const next=adjustCastRoster(state,affected,adding,restore)
  const check=async()=>{
   if(obr&&((await obr.scene.getMetadata())?.[key]?.stamp||'')!==stamp)throw Error('编队已更新，请重新核对')
   if(!guard())throw Error('场景或编队已变化，请重新核对')
  }
  await check()
  if(prior!==localStorage.getItem(path))throw Error('批次记录已变化，请重新打开')
  if(!restore)save(rows)
  const pending=localStorage.getItem(path)
  const update=(pieces,on)=>api.updateItems(pieces,draft=>{for(const p of draft)p.visible=on})
  let touched=false
  try{
   let scene
   if(api){
    touched=true
    await update(changed,restore)
    scene=await api.getItems()
    if(changed.some(p=>!scene.some(t=>t.id===p.id&&t.metadata?.[tag]===p.metadata[tag]&&(t.visible!==false)===restore)))
     throw Error('地图未完整更新，请检查权限')
    await check()
   }else scene=restore?[...items,...changed]:items.filter(p=>!affected.has(p.id))
   await commit(next,scene,affected)
  }catch(e){
   if(current()){
    if(touched)try{
     const scene=await api.getItems()
     const undo=scene.filter(t=>changed.some(p=>t.id===p.id&&p.metadata[tag]===t.metadata?.[tag])&&(t.visible!==false)===restore)
     if(current()&&undo.length)await update(undo,!restore)
    }catch{throw Error('编队同步失败，地图回退未完成。请核对批次与地图可见性。')}
    if(!restore&&prior&&localStorage.getItem(path)===pending)localStorage.setItem(path,prior)
   }
   throw e
  }
  let message=(restore?'已恢复 ':'已暂藏 ')+affected.size+' 枚 · '+(offline?'本机编队已保存':'已同步地图与编队')
  if(restore)try{
   if(pending!==localStorage.getItem(path))throw Error('批次已更新')
   save(rows)
  }catch{message+=' · 本机记录未能更新，请检查存储'}
  return message
 }
 return {register,tag,views,restoreLocal,actor,set,waiting,discard}
}

function adjustCastRoster(state,affected,adding,restore){
 const units=structuredClone(state.units.filter(u=>restore||!affected.has(u.id)))
 if(restore){
  for(const {index,unit} of adding.sort((a,b)=>a.index-b.index)){
   // Do not replay an old attack after an intermission, e.g. on a different turn.
   const restored={...unit,target:'',object:'',kind:'',move:'',motif:'',extra:[]}
   units.splice(Math.min(index,units.length),0,restored)
  }
 }else for(const u of units){
  if(affected.has(u.target)||affected.has(u.object))Object.assign(u,{target:'',object:'',kind:'',move:'',motif:''})
  if(u.extra)u.extra=u.extra.filter(a=>!affected.has(a.target))
 }
 const order=(state.order||[]).filter(ref=>{
  if(restore)return true
  try{const [a,b]=JSON.parse(ref);return !affected.has(a)&&!affected.has(b)}catch{return true}
 })
 return {...state,units,order,cast:null}
}

async function castBatchPanel({work,plan,records,change,dirty,reopen,guard,plans}){
 const {area,button,status}=work('投放批次')
 area.dataset.private='true'
 const section=document.createElement('section')
 section.className='castBatches';area.append(section)
 function el(parent,tag,text){
  const x=document.createElement(tag);x.textContent=text;parent.append(x);return x
 }
 status.textContent='正在读取本机投放…'
 try{
  const views=await records()
  if(!guard()||!section.isConnected)return
  if(!views.length){status.textContent='当前地图没有本机管理的投放。旧版棋子不会自动纳入。';return}
  status.textContent=dirty?'有未发布的编队修改，请先核对并发布编队。':'只管理本机投放。暂藏不删除棋子，恢复时保留位置和战况。'
  el(section,'p','操作会同步公开地图和编队。暂藏会取消相关目标，恢复后需重新指定。')
  const action=(text,ids,restore)=>button(text,async()=>{
   const message=await change(ids,restore)
   if(guard()&&section.isConnected&&section.closest('dialog')?.open)await reopen(message)
  })
  for(const here of [true,false]){
   const subset=views.filter(v=>(v.b.plan===plan)===here).reverse()
   if(!subset.length)continue
   el(section,'h3',here?'本场投放':'其他场次')
   if(here){
    const live=subset.filter(v=>v.live.length).map(v=>v.b.id),away=subset.filter(v=>v.away.length).map(v=>v.b.id)
    if(live.length>1)section.append(action('暂藏本场全部',live,false))
    if(away.length>1)section.append(action('恢复本场全部',away,true))
   }
   for(const {b,number,live,away} of subset){
    const row=el(section,'div','')
    const name=plans?.find(p=>p.id===b.plan)?.name||b.name
    const stamp=new Date(b.time).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false})
    el(row,'small','批次 '+String(number).padStart(2,'0')+'　'+stamp+'　'+name)
    const names=[...new Set(b.parts.map(p=>p.name.replace(/ #\d+$/,'')))]
    el(row,'b',names.join('、'))
    const missing=b.parts.length-live.length-away.length
    const pending=away.filter(p=>b.held[p.id]?.waiting).length
    el(row,'span','在场 '+live.length+'　暂藏 '+(away.length-pending)+(pending?'　待登场 '+pending:'')+(missing?'　未匹配 '+missing:''))
    if(live.length)row.append(action('暂藏本批',[b.id],false))
    if(away.length)row.append(action(pending?'立即公开全部待登场单位':'恢复本批',[b.id],true))
   }
  }
 }catch(e){status.textContent='批次读取失败 · '+e.message}
}
