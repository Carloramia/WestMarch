// Rebuild from this round's public receipts. A replay never appends to these totals.
function wjRoundSummary(state,resultNames=l=>l.names,{busy=false,trial=false}={}){
 if(trial||!state?.log?.length)return null
 const rows=new Map(),players=new Map()
 for(const l of state.log){
  if(!l||l.trial||l.replay||l.round!=null&&l.round!==state.round||l.ids?.length!==2)continue
  // Corrections replace the original receipt. Older logs have no key and can
  // legitimately contain multiple strikes with identical dice and participants.
  rows.set(l.record||l,l)
 }
 if(!rows.size)return null
 const summary={round:state.round,busy,groups:rows.size,direct:0,applied:0,downs:0,pending:0,recorded:0,units:[],rows:[]}
 function participant(id,name){
  if(!players.has(id)){
   players.set(id,summary.units.length)
   summary.units.push({name:name||'棋子',wins:0,losses:0,inflicted:0,suffered:0,down:false})
  }
  return players.get(id)
 }
 for(const l of rows.values()){
  const names=resultNames(l)
  const pair=l.ids.map((id,i)=>participant(id,names?.[i]))
  const row={pair,win:l.win,direct:l.direct!=null,ruled:l.override!=null&&l.direct==null,hits:[]}
  summary.rows.push(row)
  if(row.direct)summary.direct++
  else if(l.win===0||l.win===1){
   summary.units[pair[l.win]].wins++
   summary.units[pair[1-l.win]].losses++
  }
  for(let i=0;i<2;i++){
   const hit=l.hits?.[i],estimate=l.estimate?.[i]
   if(!hit&&!estimate)continue
   const target=summary.units[pair[i]],source=summary.units[pair[1-i]]
   const entry={side:i,down:hit?.down===true}
   row.hits.push(entry)
   if(entry.down){target.down=true;summary.downs++}
   if(!hit||hit.estimate||hit.damage===''){
    if(estimate||hit?.estimate){entry.pending=true;summary.pending++}
   }else if(Number.isSafeInteger(hit.applied)&&hit.applied>=0){
    entry.applied=hit.applied
    summary.applied+=hit.applied
    source.inflicted+=hit.applied
    target.suffered+=hit.applied
   }else if(/^\d+(\.\d+)?$/.test(hit.damage)&&Number.isFinite(+hit.damage)){
    // Reports without a known durability delta (including legacy saves).
    entry.recorded=+hit.damage
    summary.recorded+=entry.recorded
   }
  }
 }
 const counts=new Map(),seen=new Map()
 for(const u of summary.units)counts.set(u.name,(counts.get(u.name)||0)+1)
 for(const u of summary.units)if(counts.get(u.name)>1){
  const n=(seen.get(u.name)||0)+1;seen.set(u.name,n);u.name+=' · '+n
 }
 return summary
}

// One compact line stays visible below the stage, even with both drawers closed.
// Details open only on request and never shift pawns or the settlement button.
function wjRoundPanel(root,surface){
 const map=surface==='map',sheet=surface==='sheet'
 const panel=document.createElement('details')
 panel.className='roundStats';panel.dataset.surface=surface;panel.hidden=true
 const add=(parent,tag,cls,text)=>{
  const el=document.createElement(tag)
  if(cls)el.className=cls
  if(text!=null)el.textContent=text
  parent.append(el);return el
 }
 const toggle=add(panel,'summary','roundStatsToggle')
 const headline=add(toggle,'strong'),numbers=add(toggle,'em')
 toggle.title='展开或收起本轮统计与逐组战果'
 toggle.setAttribute('aria-live','polite')
 const body=add(panel,'div','roundStatsBody')
 body.tabIndex=0
 if(map){
  root.querySelector('footer button').before(panel)
  const dismiss=e=>{if(panel.open&&!panel.contains(e.target))panel.open=false}
  root.addEventListener('pointerdown',dismiss,true)
  root.addEventListener('focusin',dismiss)
 }else if(sheet)root.append(panel)
 else root.querySelector('.dockTitle').after(panel)
 panel.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&panel.open){
   panel.open=false;toggle.focus();e.stopPropagation()
  }
 })
 let last='',round
 return data=>{
  const signature=JSON.stringify(data)
  if(last===signature)return
  last=signature
  panel.hidden=!data||map&&data.busy
  if(!data){
   panel.open=false;headline.textContent='';numbers.textContent='';body.replaceChildren()
   return
  }
  if(sheet||data.round!==round||data.busy&&map)panel.open=sheet
  round=data.round
  headline.textContent='第 '+round+' 轮'+(data.busy?'进度':'统计')+' · '+data.groups+' 组'
  numbers.textContent='实扣 '+data.applied+'　击倒 '+data.downs+'　待裁 '+data.pending
  panel.classList.toggle('hasPending',!!data.pending)
  const before=body.scrollTop
  body.replaceChildren()
  const table=add(body,'table','roundStatsTable')
  const header=table.createTHead().insertRow()
  for(const t of ['参战者','对拼胜 / 负','造成','承受'])add(header,'th','',t).scope='col'
  const units=table.createTBody()
  for(const u of data.units){
   const tr=units.insertRow();tr.className='roundStatsUnit'
   const name=add(tr,'th','',u.name);name.scope='row'
   if(u.down)add(name,'small','',' 被击倒')
   for(const n of [u.wins+' / '+u.losses,u.inflicted,u.suffered])add(tr,'td','',n)
  }
  const recorded=data.rows.some(row=>row.hits.some(h=>h.recorded!=null))
  add(body,'div','roundStatsNote',(data.direct?'单向命中 '+data.direct+' 组，单列于对拼胜负之外。':'')+'造成与承受只计实扣耐久。'+(recorded?'另有 '+Number(data.recorded.toFixed(8))+' 点记伤未确认扣血。':''))
  const list=add(body,'ol','roundStatsList')
  for(const row of data.rows){
   const actors=row.pair.map(i=>data.units[i].name)
   const li=add(list,'li','roundStatsHit')
   const title=row.win<0?actors.join(' 与 ')+' 平局':actors[row.win]+(row.direct?' 单向命中 ':' 胜过 ')+actors[1-row.win]
   add(li,'div','',(row.ruled?'改判 · ':'')+title)
   for(const h of row.hits){
    const label=h.pending?'待裁定':h.applied!=null?'实扣 '+h.applied:h.recorded!=null?'记伤 '+h.recorded:''
    add(li,'div',h.pending?'roundStatsDue':'roundStatsValue',actors[h.side]+' '+label+(h.down?' · 被击倒':''))
   }
  }
  body.scrollTop=before
 }
}
