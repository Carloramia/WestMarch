// Local archives are never sent over OBR. Only a mapped roster can enter a draft.
function validateArchive(data,gm){
 const check=x=>{if(!x)throw Error('存档格式不符，请检查版本和身份')}
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)
 const str=x=>typeof x==='string'&&x.length<100000
 const list=(a,fn)=>Array.isArray(a)&&a.every(fn)
 const fields=(x,names)=>obj(x)&&names.split(' ').every(k=>x[k]==null||str(x[k]))
 check(data?.format==='westmarch/3.5'&&data.gm===gm&&obj(data.book)&&obj(data.notes))
 let b=data.book
 check(Object.entries(data.notes).every(([k,v])=>k.length<500&&str(v)))
 check(list(b.cards||[],x=>fields(x,'id name rank resource skills rituals aspect notes')&&str(x.id)&&str(x.name)))
 check(obj(b.links||{})&&Object.values(b.links||{}).every(str))
 if(!gm)return {book:{cards:b.cards||[],links:b.links||{}},notes:data.notes}
 if(Object.hasOwn(b,'reactions'))check(validReactionRoster(b.reactions))
 if(b.monsters!=null){check(Array.isArray(b.monsters));if(b.monsters.length)b.monsters=monsterRows(b.monsters)}
 check(list(b.packs??[],p=>obj(p)&&str(p.key)&&(p.shape==null||['grid','rank','file'].includes(p.shape))&&list(p.rows,r=>obj(r)&&b.monsters?.some(m=>m.name===r.name)&&Number.isInteger(r.count)&&r.count>0)&&p.rows.reduce((n,r)=>n+r.count,0)<=20))
 const validPause=pause=>obj(pause)&&['off','nth','tie','gap','low','actor'].includes(pause.type)&&Number.isInteger(pause.n)&&str(pause.actor)&&(pause.only==null||str(pause.only))&&typeof pause.repeat==='boolean'
 check(b.pauseRule==null||validPause(b.pauseRule))
 check(obj(b.pauseRules??{})&&Object.values(b.pauseRules??{}).every(validPause))
 check(b.scriptBooks==null||list(b.scriptBooks,v=>obj(v)&&str(v.id)&&str(v.name)&&(v.stagePolicy===undefined||['battle','free'].includes(v.stagePolicy))&&list(v.scenes,str)&&(v.facts==null||list(v.facts,x=>obj(x)&&storyText(x.key,32)&&storyText(x.value,48)))))
 check(b.encounterId==null||str(b.encounterId))
 check(list(b.encounters||[],p=>obj(p)&&str(p.id)&&str(p.name)&&validStoryRoute(p.route)&&(p.boss==null||validBoss(p.boss))&&(p.bossState==null||validBossState(p.boss,p.bossState))&&list(p.steps,s=>{
  if(!validStoryStep(s))return false
  if(!fields(s,'title actor profile fx motif caption')||!str(s.title)||!str(s.actor)||!str(s.caption)||s.caption.length>44)return false
  if(s.rehearseSeconds!=null&&s.rehearseSeconds!==0&&!rehearsalTimes.includes(s.rehearseSeconds))return false
  if(s.memo!=null&&(!str(s.memo)||s.memo.length>360)||s.flagged!=null&&typeof s.flagged!=='boolean')return false
  const c=s.cue
  if(!c)return true
  return fields(c,'name preset link actor caption effect')&&str(c.name)&&typeof c.stage==='boolean'&&
   (c.preset==='无动效'||Object.hasOwn(villagePresets,c.preset))&&
   (!c.layers||list(c.layers,Number.isFinite)&&c.layers.length===4)&&
   (!c.front||obj(c.front)&&str(c.front.kind)&&str(c.front.map))&&
   (c.stage||Number.isInteger(c.slot)&&c.slot>=-1&&c.slot<stationCues.length&&Number.isInteger(c.bed)&&c.bed>=0&&c.bed<soundscapes.length)
 })))
 check(list(b.profiles||[],u=>fields(u,'id phase key condition alias skill fx face size cue')&&str(u.id)&&str(u.key)&&Number.isInteger(u.mod)&&Math.abs(u.mod)<100))
 check(list(b.reels||[],v=>obj(v)&&str(v.name)&&list(v.lines,l=>obj(l)&&str(l.actor)&&str(l.key)&&Number.isFinite(l.delay)&&l.delay>=0)))
 check(list(b.history||[],h=>obj(h)&&str(h.id)&&str(h.damage)))
 const pair=(a,fn)=>list(a,fn)&&a.length===2
 const ruling=l=>obj(l)&&pair(l.ids,str)&&(!l.names||pair(l.names,str))&&
  (!l.hits||pair(l.hits,h=>!h||str(h.damage)&&typeof h.down==='boolean'))&&
  (!l.estimate||pair(l.estimate,h=>!h||str(h.damage)))
 check(list(b.saves||[],s=>obj(s)&&list(s.log,ruling)&&list(s.past||[],l=>ruling(l)&&str(l.record)&&Number.isInteger(l.round)&&Number.isInteger(l.index)&&pair(l.tot,Number.isFinite))&&
  list(s.units,u=>fields(u,'pilot durability')&&(!u.delegate||str(u.delegate.id)&&Number.isInteger(u.delegate.round)))))
 if(b.pointKnowledge!=null)check(obj(b.pointKnowledge)&&Object.values(b.pointKnowledge).every(k=>obj(k)&&list(k.tags,str)&&list(k.seen,str)))
 check(obj(b.keys||{})&&Object.values(b.keys||{}).every(xs=>list(xs,str)))
 check(list(data.songs,s=>obj(s)&&str(s.title)&&str(s.url)&&s.url.startsWith('https://')))
 check(list(data.slots,s=>fields(s,'preset name link actor caption memo effect')&&str(s.name)&&str(s.caption)&&str(s.actor)&&(Object.hasOwn(villagePresets,s.preset)||s.preset==='无动效')&&Number.isInteger(s.bed)&&s.bed>=0&&s.bed<soundscapes.length&&Number.isInteger(s.slot)&&s.slot>=-1&&s.slot<stationCues.length&&(!s.layers||list(s.layers,Number.isFinite))))
 check(list(b.saves||[],s=>obj(s)&&str(s.name)&&Number.isInteger(s.round)&&list(s.units,u=>fields(u,'id phase condition alias skill fx face size kind move object target motif label')&&list(u.extra||[],a=>obj(a)&&['id','target','move','kind','motif'].every(k=>str(a[k])))&&str(u.id)&&str(u.fx)&&str(u.target)&&Number.isInteger(u.mod)&&Math.abs(u.mod)<100&&[0,1].includes(u.side))&&list(s.log,l=>obj(l)&&str(l.summary)&&Array.isArray(l.ids)&&l.ids.length===2&&l.ids.every(str)&&[-1,0,1].includes(l.win)&&list(l.tot,Number.isFinite)&&(!l.hits||list(l.hits,h=>!h||str(h.damage)))&&reviewedRoll(l.pools,l.mods,l.broken,l.override))))
 return data
}
function archiveFile(data){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
 link.download='WestMarch-'+(data.format==='westmarch/script-1'?'Private':data.format==='westmarch/encounter-1'?'Encounter':data.gm?'GM':'PC')+'-'+Date.now()+'.json'
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
}

// Portable encounter packages deliberately exclude campaign notes, pilot assignments,
// battle records, private cue memos and external media URLs.
function portableEncounter(plan,pack,monsters=[],profiles=[],privateScript=false){
 const pick=(o,keys)=>Object.fromEntries(keys.split(' ').filter(k=>Object.hasOwn(o,k)).map(k=>[k,o[k]]))
 if(!plan?.name?.trim()||!plan.steps.length&&(privateScript||!pack?.rows?.length))throw Error('请先保存演出步骤或参战名单')
 const links=new Map()
 const steps=plan.steps.map(s=>{
  const t=pick(s,'title actor profile fx motif caption rehearseSeconds')
  if(s.cue){
   t.cue=pick(s.cue,'name preset actor caption effect slot bed stage layers')
   if(s.cue.link){
    if(!links.has(s.cue.link))links.set(s.cue.link,'@rebind-'+(links.size+1))
    t.cue.link=links.get(s.cue.link)
   }
   if(s.cue.front)t.cue.front=skyConfig(s.cue.front)
  }
  return t
 })
 const rows=(pack?.rows||[]).map(r=>pick(r,'name count'))
 const actors=profiles.filter(p=>steps.some(s=>s.profile&&s.profile===p.key&&s.actor===p.id))
 return {format:'westmarch/encounter-1',plan:{name:plan.name,steps},shape:pack?.shape||'grid',rows,
  monsters:monsters.filter(m=>rows.some(r=>r.name===m.name)).map(m=>{
   const item=pick(m,'name mod durability art skill fx')
   if(privateScript&&m.reaction)item.reaction=structuredClone(m.reaction)
   return item
  }),
  profiles:actors.map(p=>pick(p,'key id phase alias condition mod skill fx face size'))}
}
// Allocate the suffix inside the field limit without splitting a surrogate pair.
function uniquePackageName(name,list,max,reserved){
 const fit=n=>name.slice(0,n).replace(/[\uD800-\uDBFF]$/,'')
 const stem=fit(max)
 let value=stem
 for(let n=2;list.some(p=>p.name===value)||value!==stem&&reserved?.has(value);n++){
  const suffix=' ('+n+')';value=fit(max-suffix.length)+suffix
 }
 return value
}
function mergeEncounter(file,book,aliases,reserved,privateScript=false){
 if(file?.format!=='westmarch/encounter-1'||!file.plan||!Array.isArray(file.rows)||!Array.isArray(file.profiles)||!Array.isArray(file.monsters))throw Error('请使用单场遭遇包')
 const id=crypto.randomUUID(),plan={...file.plan,id},pack={key:id,shape:file.shape,rows:file.rows}
 const check={format:'westmarch/3.5',gm:true,notes:{},songs:[],slots:[],book:{encounters:[plan],packs:[pack],profiles:file.profiles,monsters:file.monsters}}
 validateArchive(check,true)
 if(new Set(pack.rows.map(r=>r.name)).size!==pack.rows.length)throw Error('遭遇名单里有重复的模板')
 const safe=portableEncounter(plan,pack,check.book.monsters,check.book.profiles,privateScript)
 const encounters=book.encounters||[],profiles=[...(book.profiles||[])],library=[...(book.monsters||[])]
 reserved??=new Set(safe.rows.map(r=>r.name))
 const rename=new Map(),oldCount=library.length
 for(const m of safe.monsters){
  // Within a script, the same template variation should keep the same renamed binding.
  const signature=JSON.stringify(m)
  if(aliases?.has(signature)){rename.set(m.name,aliases.get(signature));continue}
  const prior=library.find(p=>p.name===m.name)
  if(prior&&sameMonster(prior,m))continue
  const name=uniquePackageName(m.name,library,18,reserved)
  aliases?.set(signature,name)
  rename.set(m.name,name);library.push({...m,name})
 }
 if(library.length>200)throw Error('导入后怪物库将超过 200 项')
 const refs=new Map(),used=new Set()
 for(const row of safe.rows){
  const name=rename.get(row.name)||row.name
  if(used.has(name))throw Error('导入后演员重名，请区分名单模板')
  used.add(name)
  for(let i=0;i<row.count;i++)refs.set(castSlot(row.name,i),castSlot(name,i))
  row.name=name
 }
 const phases=new Map()
 for(const p of safe.profiles){
  const key=crypto.randomUUID()
  phases.set(JSON.stringify([p.key,p.id]),key)
  profiles.push({...p,key,cue:''})
 }
 for(const s of safe.plan.steps){
  if(s.profile)s.profile=phases.get(JSON.stringify([s.profile,s.actor]))||crypto.randomUUID()
  for(const entry of [s,s.cue])if(entry?.actor?.startsWith('@spawn:')){
   if(!refs.has(entry.actor))throw Error('本批演员不在名单内，请核对后再导入')
   entry.actor=refs.get(entry.actor)
  }
 }
 const name=uniquePackageName(safe.plan.name,encounters,32)
 const next={...book,encounterId:id,encounters:[...encounters,{...safe.plan,id,name}],monsters:library,profiles,
  packs:[...(book.packs||[]),{key:id,rows:safe.rows,shape:safe.shape}]}
 return {next,refs,description:name+' · '+safe.plan.steps.length+' 步 · 新增怪物 '+(library.length-oldCount)+' 种 · 需重选外链 '+safe.plan.steps.filter(s=>s.cue?.link).length+' 处'}
}

function exampleEncounter(){
 const name='占位单位'
 const scene=(title,actor,fx,layers,caption)=>({
  title,actor,fx,caption,profile:'',motif:'',
  cue:{name:title,preset:'无动效',stage:true,layers}
 })
 const steps=[
  scene('01 · 预备','','',[38,0,0,0],'占位字幕 A'),
  scene('02 · 登场',castSlot(name,0),'余音',[18,42,10,0],'占位字幕 B'),
  scene('03 · 收束','','墨迹',[0,0,0,0],'占位字幕 C')
 ]
 return portableEncounter({name:'三步试演 · 占位',steps},{shape:'rank',rows:[{name,count:2}]},
  [{name,mod:0,durability:'',art:'',skill:'',fx:''}])
}
