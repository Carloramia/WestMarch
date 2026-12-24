// Local, confirmed result cues. This map is deliberately outside saves, player data and scene metadata.
const wjVitalsCinema=(()=>{
 const cues=new WeakMap()
 const motion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
 const enabled=()=>typeof wjCinemaOn==='function'&&wjCinemaOn()
 const reduced=()=>!!motion?.matches
 const samePair=(a,b)=>Array.isArray(a)&&a.length===2&&a.every((id,k)=>id===b[k])
 function split(before,after,damage){
  if(!/^\d+$/.test(damage)||!Number.isSafeInteger(+damage)||+damage<1)return false
  // A report-only hit, changed bar layout, correction or healing is not a deduction.
  if(spendDurability(before,+damage)!==after)return false
  const from=readDurability(before),to=readDurability(after)
  return !!from&&!!to&&from.cells.some((s,i)=>s.n>0&&to.cells[i].n===0)
 }
 // Call only after successful publication. Raw hits in 'cast' are still estimates.
 function commit(before,after,row,previousHits,settled=false){
  if(!enabled()||!row)return false
  const ruled=settled&&row.direct==null&&[-1,0,1].includes(row.override)
  let changed=false
  for(let k=0;k<2;k++){
   const id=row.ids[k],from=before.find(u=>u?.id===id),to=after.find(u=>u?.id===id)
   if(!from||!to)continue
   const hit=row.hits?.[k],old=previousHits?.[k]
   const broken=!!hit&&!old&&split(from.durability,to.durability,hit.damage)
   const knock=!!hit?.down&&!old?.down&&!from.down&&!!to.down
   if(!broken&&!knock&&!ruled)continue
   cues.set(to,{at:Date.now(),broken,knock,ruled})
   changed=true
  }
  return changed
 }
 // An observer derives the same cue from adjacent public snapshots. Initial loads,
 // undo, restores, the cast itself and an unmatched historical result never start it.
 function receive(before,after){
  if(!enabled()||!before||after.cast||before.round!==after.round||
    before.resetId!==after.resetId||before.drill!==after.drill)return
  const prior=new Map([...before.log,...(before.past||[])].map(l=>[l.record,l]))
  for(const l of [...after.log,...(after.past||[])]){
   if(!l.record)continue
   const old=prior.get(l.record)
   if(old&&samePair(old.ids,l.ids)){
    if(l.hits?.some((hit,i)=>hit&&(!old.hits?.[i]||hit.down&&!old.hits[i].down))){
     commit(before.units,after.units,l,old.hits)
    }
   }else if(!old&&l===after.log.at(-1)&&after.log.length===before.log.length+1&&
     !before.cast?.replay&&samePair(before.cast?.ids,l.ids)&&Math.abs(Date.now()-before.cast.start)<6000){
    commit(before.units,after.units,l,null,true)
   }
  }
 }
 function forToken(unit){
  const cue=cues.get(unit)
  if(!cue||!enabled())return
  if(Date.now()-cue.at>=940){cues.delete(unit);return}
  return cue
 }
 // Local ink cuts for the short frame, then a still broken ring and a 450ms held seal.
 // A segment breaking is a visual observation only. Never infer a knockdown from it.
 function paint(c,p,w,h){
  const cue=p.cinemaCue
  if(!cue||!enabled()||!(p.x>=0&&p.x<=w&&p.y>=0&&p.y<=h))return false
  const age=Date.now()-cue.at,quiet=reduced(),end=quiet?700:940
  const hold=cue.broken&&age<end,impact=!quiet&&age<100&&(cue.knock||cue.ruled)
  if(age<0||!hold&&!impact)return false
  const r=Math.min(90,Math.max(17,p.rx,p.ry)+4)
  c.save()
  c.translate(p.x,p.y)
  if(impact){
   // Keep the centre, nameplate, HP and numeric dice text clear.
   for(let i=0;i<2;i++){
    c.save();c.scale(i?-1:1,1)
    c.beginPath();c.moveTo(r+3,-16);c.lineTo(r+12,-8);c.lineTo(r+17,0)
    c.lineTo(r+10,8);c.lineTo(r+3,16);c.lineTo(r+6,0);c.closePath()
    c.fillStyle=cue.knock?'#6e201d':'#282d35';c.fill()
    c.strokeStyle=cue.knock?'#ff795c':'#eed49b';c.lineWidth=2;c.stroke()
    c.restore()
   }
  }
  if(hold){
   c.globalAlpha*=quiet?1:Math.min(1,(end-age)/490)
   c.beginPath();c.arc(0,0,r,0,Math.PI*2)
   c.setLineDash([14,6,8,10]);c.strokeStyle='#0e1115';c.lineWidth=4;c.stroke()
   c.strokeStyle='#eed49b';c.lineWidth=1.5;c.stroke()
   c.setLineDash([])
   const x=(p.x+r+49>w?-1:1)*(r+16),y=p.y>=30?-18:18
   c.translate(x,y);c.fillStyle='#201b18';c.fillRect(-20,-9,40,18)
   c.strokeStyle='#c8b082';c.lineWidth=1;c.strokeRect(-20,-9,40,18)
   c.fillStyle='#ffe0a4';c.textAlign='center';c.textBaseline='middle'
   c.font='bold 13px system-ui';c.fillText('破段',0,0,35)
  }
  c.restore()
  return true
 }
 return {commit,receive,forToken,paint,quiet:()=>enabled()&&reduced()}
})()
