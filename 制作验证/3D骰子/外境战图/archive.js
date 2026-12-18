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
 check(b.encounterId==null||str(b.encounterId))
 check(list(b.encounters||[],p=>obj(p)&&str(p.id)&&str(p.name)&&list(p.steps,s=>{
  if(!fields(s,'title actor profile fx motif caption')||!str(s.title)||!str(s.actor)||!str(s.caption)||s.caption.length>44)return false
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
 check(obj(b.keys||{})&&Object.values(b.keys||{}).every(xs=>list(xs,str)))
 check(list(data.songs,s=>obj(s)&&str(s.title)&&str(s.url)&&s.url.startsWith('https://')))
 check(list(data.slots,s=>fields(s,'preset name link actor caption memo effect')&&str(s.name)&&str(s.caption)&&str(s.actor)&&(Object.hasOwn(villagePresets,s.preset)||s.preset==='无动效')&&Number.isInteger(s.bed)&&s.bed>=0&&s.bed<soundscapes.length&&Number.isInteger(s.slot)&&s.slot>=-1&&s.slot<stationCues.length&&(!s.layers||list(s.layers,Number.isFinite))))
 check(list(b.saves||[],s=>obj(s)&&str(s.name)&&Number.isInteger(s.round)&&list(s.units,u=>fields(u,'id phase condition alias skill fx face size kind move object target motif label')&&str(u.id)&&str(u.fx)&&str(u.target)&&Number.isInteger(u.mod)&&Math.abs(u.mod)<100&&[0,1].includes(u.side))&&list(s.log,l=>obj(l)&&str(l.summary)&&Array.isArray(l.ids)&&l.ids.length===2&&l.ids.every(str)&&[-1,0,1].includes(l.win)&&list(l.tot,Number.isFinite)&&(!l.hits||list(l.hits,h=>!h||str(h.damage)))&&reviewedRoll(l.pools,l.mods,l.broken,l.override))))
 return data
}
function archiveFile(data){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
 link.download='WestMarch-'+(data.gm?'GM':'PC')+'-'+Date.now()+'.json'
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
}
