// GM-only test setup. Keep the original on this device, outside scene metadata.
// The public drill id links a refreshed action window to that one saved scene.
async function fiveAside({obr,buildImage,buildLabel,key,uid,state,items,restore,guard,commit,dirty}){
 const session=state.drill||crypto.randomUUID(),tag=key+'/stand-in'
 const storage=key+'/five/'+uid+'/'+session
 const api=obr?.scene.items
 if(restore&&!state.drill)throw Error('尚未开始测试')
 let record=state.drill?JSON.parse(localStorage.getItem(storage)||'null'):null
 if(state.drill&&!record)throw Error('请在开启本次 5v5 的主持人浏览器操作，原现场保存在那里')
 if(obr&&await obr.player.getRole()!=='GM')throw Error('仅主持人能重置')
 const [scene,meta]=obr?await Promise.all([api.getItems(),obr.scene.getMetadata()]):[items,{}]
 if(!guard()||(meta[key]?.drill||'')!==(obr?state.drill||'':''))throw Error('场景已变化，请刷新后再试')
 const byId=new Map(scene.map(t=>[t.id,t]))
 const owned=t=>t?.metadata?.[tag]===session
 const movable=t=>t&&!t.locked&&!t.attachedTo&&t.visible!==false&&(owned(t)||t.type==='IMAGE'&&t.layer==='CHARACTER')&&Number.isFinite(t.position?.x+t.position?.y)
 const bound=state.units.filter(u=>!obr||movable(byId.get(u.id))&&!owned(byId.get(u.id)))
 const original=[0,1].flatMap(side=>bound.filter(u=>u.side===side).slice(0,5))
 if(!record)record={before:state,shared:meta[key]||null,dirty,positions:original.map(({id})=>[id,byId.get(id).position]),roster:original,extra:[],offline:obr?null:items}
 const layout=new Map(),add=[],temps=new Set(record.extra.map(t=>t.id))
 const display=restore?record.before:{units:[],log:[],round:0,step:'attack',order:[],drill:session,
  ground:state.ground||[],theme:state.theme,weather:state.weather}
 let offline=record.offline?.slice()
 if(restore){
  for(const [id,p] of record.positions)if(byId.has(id))layout.set(id,p)
 }else{
  let mid={x:648,y:270},wide=442,deep=170,dpi=140
  if(obr){
   const vp=obr.viewport
   const [w,h,grid]=await Promise.all([vp.getWidth(),vp.getHeight(),obr.scene.grid.getDpi()])
   dpi=grid||150
   const rail=w>=1200?Math.min(504,Math.max(330,Math.floor((w-390)*.31)))+85:40
   const [center,edge]=await Promise.all([vp.inverseTransformPoint({x:w/2,y:h/2}),vp.inverseTransformPoint({x:w-rail,y:h*.83})])
   if(!Number.isFinite(center?.x+center?.y+edge?.x+edge?.y))throw Error('无法读取当前视野，请稍后重试')
   mid=center
   wide=Math.max(3.2*dpi,Math.min(6*dpi,Math.abs(edge.x-mid.x)*.82))
   deep=Math.max(1.7*dpi,Math.min(3.5*dpi,Math.abs(edge.y-mid.y)*.90))
  }
  for(const side of [0,1]){
   const team=record.roster.filter(u=>u.side===side)
   for(let i=0;i<5;i++){
    const rear=i%2===1
    const p={x:mid.x+(side?1:-1)*wide*(rear?1:.48),y:mid.y+deep*(i-2)/2}
    const source=team[i],base=source&&byId.get(source.id)
    let actor
    if(source&&(!obr||movable(base))){
     actor=state.units.find(u=>u.id===source.id)||source
     layout.set(source.id,p)
    }else{
     const label=(side?'乙':'甲')+' · 0'+(i+1)
     const old=record.extra.find(t=>t.slot===side*5+i&&(!obr||owned(byId.get(t.id))))
     const id=old?.id||crypto.randomUUID()
     if(!old)record.extra.push({slot:side*5+i,id})
     actor={id,alias:label,mod:0}
     if(!obr)offline.push({id,index:side*3+i%3,position:p,name:label})
     else if(old)layout.set(id,p)
     else{
      // Copy only the visible artwork and grid, never another item's attachments,
      // ownership, scripts, permissions or third-party metadata.
      const pool=team.concat(record.roster).map(u=>byId.get(u.id)).filter(t=>movable(t)&&t.image?.url&&t.grid)
      const template=pool[i%pool.length]
      const piece=template?buildImage(template.image,template.grid).scale(template.scale||{x:1,y:1}):
       buildLabel().fontSize(Math.max(14,Math.round(dpi*.22))).padding(12).fillColor(side?'#ffb399':'#ffda87').backgroundColor('#201719').backgroundOpacity(1)
      add.push(piece.id(id).position(p).layer('CHARACTER').name(label).plainText(label).metadata({[tag]:session}).build())
     }
    }
    const {id,mod=0,skill='',alias='',face='',size=''}=actor
    const durability=readDurability(source?.durability)?editDurability(source.durability,'full'):'24/24'
    display.units.push({id,side,tier:actor.tier,mod,alias,face,size,skill,...(actor.pilot?{pilot:actor.pilot}:{}),durability,fx:'',target:'',row:'自动',kind:'',move:'',phase:'',condition:'',down:false,...(obr?{}:{localPos:p})})
   }
  }
  localStorage.setItem(storage,JSON.stringify(record))
 }
 const moved=scene.filter(t=>layout.has(t.id)&&movable(t))
 const originalPos=new Map(moved.map(t=>[t.id,{...t.position}]))
 const update=(list,points)=>list.length?api.updateItems(list,draft=>{for(const t of draft)t.position={...points.get(t.id)}}):Promise.resolve()
 const remove=scene.filter(t=>owned(t)&&temps.has(t.id)&&!layout.has(t.id))
 let touched=false
 try{
  if(!guard())throw Error('场景已切换')
  if(api){
   if(add.length)await api.addItems(add)
   if(!guard())throw Error('场景已切换')
   await update(moved,layout);touched=true
   if(remove.length&&guard())await api.deleteItems(remove.map(t=>t.id))
  }
  const next=api?await api.getItems():offline
  if(!guard())throw Error('场景已切换')
  if(!restore&&display.units.some(u=>!next.some(t=>t.id===u.id)))throw Error('测试棋子没有全部写入')
  await commit(display,next,restore?record:null)
 }catch(err){
  if(api&&guard()){
   // Never roll back an unrelated token after a scene switch.
   const current=await api.getItems()
   if(guard()&&touched)await update(current.filter(t=>originalPos.has(t.id)&&movable(t)),originalPos)
   const disposable=current.filter(t=>owned(t)&&add.some(v=>v.id===t.id))
   if(guard()&&disposable.length)await api.deleteItems(disposable.map(t=>t.id))
   const missing=remove.filter(t=>!current.some(v=>v.id===t.id))
   if(guard()&&missing.length)await api.addItems(missing)
  }
  throw err
 }
 if(restore)localStorage.removeItem(storage)
}
