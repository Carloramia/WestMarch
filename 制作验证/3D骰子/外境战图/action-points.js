// Stage a recoverable GM copy before broadcasting a redacted snapshot.
// A failed broadcast must not overwrite the last acknowledged room state.
function actionVault(uid,storage=localStorage){
 const prefix='wm:action-vault/'+uid+'/'
 const key=stamp=>prefix+encodeURIComponent(stamp)
 function read(stamp){
  if(!stamp)return
  const v=JSON.parse(storage.getItem(key(stamp)))
  if(v?.data?.stamp===stamp)return v.data
 }
 function abort(stamp){try{storage.removeItem(key(stamp))}catch{}}
 function stage(data){
  try{storage.setItem(key(data.stamp),JSON.stringify({at:Date.now(),data}))}
  catch{throw Error('本机原稿保存失败，未发布。请检查浏览器存储空间。')}
 }
 function commit(stamp){
  try{
   const keys=Object.keys(storage).filter(k=>k.startsWith(prefix)&&k!==key(stamp))
   if(keys.length<12)return
   const old=keys.map(k=>[k,JSON.parse(storage.getItem(k)).at]).sort((a,b)=>b[1]-a[1])
   for(const [k] of old.slice(11))storage.removeItem(k)
  }catch{}
 }
 return {read,stage,abort,commit}
}
// Primary action occupies the empty slot key. Extras keep their original UUIDs.
function actionSlots(u){return [u,...(u.extra||[])]}
function pointSlot(u,id){return !u?null:id?u.extra?.find(a=>a.id===id):u}
function actionRows(units){
 return units.flatMap(u=>actionSlots(u).map((a,i)=>({u,a,i,key:i?a.id:''})))
}
function pointClaim(units,row,initiative){
 const {u,a}=row,v=units.find(t=>t.id===a.target)
 if(!v||v.side===u.side)return
 const b=pointSlot(v,a.aim||'')
 if(!b||!b.target||u.down||v.down)return
 if(b.target===u.id&&(b.aim==null||b.aim===row.key)&&(!row.i||a.aim!=null||b.aim===row.key))return b
 if(a.aim==null||a.kind!=='拦截'||b.target===u.id||b.kind==='拦截')return
 if(initiative)return initiative(u,a)>initiative(v,b)?b:undefined
 const speed=x=>['低速','中速','高速'].indexOf(x.speed)
 if(speed(a)===0||speed(a)>=0&&speed(b)>speed(a))return
 return b
}
function actionPairs(units,available,initiative,preferred=()=>0){
 const rows=actionRows(units).filter(r=>available(r.u.id)).sort((a,b)=>Number(!!a.i)-Number(!!b.i)),taken=new Set(),mates=new Map()
 // Explicit endpoints take precedence over the legacy main-to-main shortcut.
 for(const r of [...rows].sort((l,r)=>Number(r.a.kind==='拦截')-Number(l.a.kind==='拦截')||(initiative&&l.a.kind==='拦截'?initiative(r.u,r.a)-initiative(l.u,l.a)||preferred(r)-preferred(l):0)||Number(r.a.aim!=null)-Number(l.a.aim!=null))){
  if(taken.has(r.a))continue
  const b=pointClaim(units,r,initiative),other=rows.find(t=>t.a===b)
  if(!other||taken.has(b))continue
  if(r.a.aim==null&&b.aim!=null&&pointClaim(units,other)!==r.a)continue
  mates.set(r.a,other);mates.set(b,r);taken.add(r.a);taken.add(b)
 }
 const emitted=new Set(),out=[]
 for(const r of rows){
  const v=units.find(t=>t.id===r.a.target)
  if(!v||v.side===r.u.side||!available(v.id)||emitted.has(r.a))continue
  const m=mates.get(r.a),enemy=m?.u||v
  if(m)emitted.add(m.a)
  const pair={a:r.u.side?enemy:r.u,b:r.u.side?r.u:enemy,dir:m?'both':r.u.side?'b':'a'}
  if(m&&(m.i||r.i||m.a.aim!=null||r.a.aim!=null)){
   pair.points=r.u.side?[m.key,r.key]:[r.key,m.key]
   pair.intercept=r.a.target!==m.u.id||m.a.target!==r.u.id
  }else if(!m&&r.i)pair.extra=r.a
  out.push(pair)
 }
 return out
}
function pointAction(pair,i){
 const u=i?pair.b:pair.a
 return pair.points?pointSlot(u,pair.points[i])||u:pair.extra||u
}
function consumePoints(p){
 for(const [i,u] of [p.a,p.b].entries()){
  if(p.dir===(i?'a':'b'))continue
  const id=p.points?.[i]||p.extra?.id
  if(id)u.extra=u.extra.filter(a=>a.id!==id)
  else{Object.assign(u,{target:'',kind:'',move:'',motif:''});delete u.aim;delete u.card}
 }
}
function skillMarks(text){
 return [...String(text||'').matchAll(/【([^】]+)】/g)].map(m=>m[1].trim())
}
function hiddenMove(a){
 return !!a.move&&!['默认攻击','远程攻击','防御','交锋','拦截','未知技能'].includes(a.move)
}
function publicActions(state){
 const safe=structuredClone(state)
 for(const u of safe.units){
  if(u.skill&&!['长柄','默认攻击','远程攻击','防御'].includes(u.skill)){u.hasSkills=true;delete u.skill}
  for(const a of actionSlots(u)){
   delete a.card
   if(hiddenMove(a)){
    a.danger=!!a.danger||skillMarks(a.move).includes('高危')
    a.move='未知技能';a.motif='素描'
   }
  }
 }
 for(const l of [...safe.log,...(safe.past||[]),safe.cast].filter(Boolean)){
  if(!l.arts)continue
  for(const art of l.arts){
   if(art)delete art.fullMove
   if(!art||['应对','接招','未对拼'].includes(art.label)||!hiddenMove({move:art.label}))continue
   if(l.summary)l.summary=l.summary.split('〈'+art.label+'〉').join('〈未知技能〉')
   art.label='未知技能';art.motif='素描'
  }
 }
 return safe
}
function pointAccess(viewer,config,id,move){
 if(id===viewer)return '本人'
 const own=config[viewer]||{}
 if(own.seen?.includes(JSON.stringify([id,move])))return '已洞察'
 if(skillMarks(move).some(t=>t!=='高危'&&own.tags?.includes(t)))return '标签共鸣'
 return ''
}
// Only send the current round to the verified observer. Shared metadata and
// persisted logs remain redacted. A record never grants access to another cast.
function pointReadout(s,viewer,config){
 const rows=pointIntel(s.units,viewer,config)
 const read=l=>l?.arts?.map((a,i)=>{
  if(!a||!hiddenMove({move:a.label})||!pointAccess(viewer,config,l.ids[i],a.fullMove||a.label))return null
  return {label:a.label,motif:a.motif}
 })
 const log=[]
 for(const l of s.log){
  const pair=read(l)
  if(l.record&&pair?.some(Boolean))log.push([l.record,pair])
 }
 return {rows,cast:read(s.cast),log}
}
function pointIntel(units,viewer,config){

 return units.map(u=>{
  const moves=actionSlots(u).map(a=>{
   const access=pointAccess(viewer,config,u.id,a.move)
   return access?a.move||'':''
  })
  const clues=actionSlots(u).map(a=>hiddenMove(a)&&viewer!==u.id?pointAccess(viewer,config,u.id,a.move):'')
  return {id:u.id,...(clues.some(Boolean)?{clues}:{}),skill:u.id===viewer?u.skill||'':'',moves}
 })
}
