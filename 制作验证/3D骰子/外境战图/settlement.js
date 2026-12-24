// GM-only settlement plan. Only the resulting ordinary hit and public health go on the map.
function bossAuto(boss){
 const p=boss?.settlement
 return !!boss?.reaction||!!p&&(p.damage!=='manual'||p.extras!=='manual'||!p.review)
}
function bossFollowCount(boss,s,existing){
 const requested=(boss.settlement?.extras||'manual')==='manual'?0:Math.max(0,bossValues(boss,s).attacks)
 return {requested,count:Math.max(0,requested-existing)}
}
function bossFollowTargets(policy,count,first,eligible){
 if(!count||policy==='manual')return []
 if(policy==='repeat')return eligible.includes(first)?Array(count).fill(first):[]
 const list=eligible.filter(x=>x!==first)
 if(eligible.includes(first))list.push(first)
 return list.length?Array.from({length:count},(_,i)=>list[i%list.length]):[]
}
function bossDefense(p,v){
 const has=v.rules.some(r=>r.effect==='resist')
 return {armor:v.armor,ratio:!has?1:Math.max(0,p.resistance==='multiplier'?v.resist:+(1-v.resist).toFixed(4))}
}
function bossDamage(ctx,win,total,edit={}){
 if(win<0)return null
 const {policy:p,side}=ctx,k=1-win
 const field=p.base==='field',base=Math.max(0,total),penalty=(field?ctx.penalty[k]:0)+(ctx.guards?.[k]||0)
 const armor=k===side&&!edit.pierce?ctx.armor:0
 const ratio=k===side&&!edit.ignore?ctx.ratio:1
 // Decimal factors have at most four places. Round the product once before choosing an integer.
 const x=!field&&p.order==='armor'?(base-armor)*ratio:base*ratio-armor
 const value=Math.max(0,Math[field?'floor':p.rounding](+x.toFixed(6))-penalty)
 const damage=Math.max(0,value+(edit.delta||0))
 const hp=ctx.health[k],after=spendDurability(hp,damage)
 const missing=p.damage==='apply'&&after==null
 const mode=edit.defer||missing?'manual':p.damage
 const deduct=mode==='apply',down=deduct&&readDurability(hp).value>0&&readDurability(after).value===0
 const factor=armor<0?' + '+Math.abs(armor):' − '+armor
 const equation=!field&&p.order==='armor'?'('+base+factor+') × '+ratio:base+' × '+ratio+factor
 const detail=(k===side?equation:'基数 '+base)+(penalty?' − '+penalty:'')+(' → '+value)+(edit.pierce?' · 穿甲':'')+(edit.ignore?' · 忽略抗性':'')
 const desc=detail+(edit.delta?' · 手改 '+damage:'')+' · '+(missing?'无有效耐久，待裁':mode==='manual'?'待裁':deduct?hp+' → '+after+(down?' · 击倒':''):'仅记战报')
 return {k,base,armor,ratio,damage,desc,down,mode,after:deduct?after:null}
}
function bossVerdictUI(el,d,r){
 const ctx=d.settlement,edit=d.ruling
 if(!ctx)return
 const win=directWinner(d.dir,r.override)??r.win
 const v=bossDamage(ctx,win,r.tot[win],edit)
 const pane=document.createElement('div');pane.className='bossVerdict'
 const label=document.createElement('b'),math=document.createElement('small')
 label.textContent=v?d.names[v.k]+'　受伤 '+v.damage:'平局 · 暂不结伤'
 math.textContent=v?v.desc:''
 if(ctx.reaction){
  const p=ctx.reaction
  const line=document.createElement('div');line.className='reactionOffer'
  const cap=document.createElement('small')
  const budget=document.createElement('span'),decision=document.createElement('span')
  budget.textContent='反应点 '+p.left+' / '+p.max
  decision.textContent=p.blocked||(d.respond?'接招后余 '+(p.left-1):'未接招')
  cap.className='reactionStatus'
  if(p.name){const target=document.createElement('span');target.textContent=p.name;cap.append(target)}
  cap.append(budget,decision)
  line.append(cap)
  if(!p.blocked){
   const b=document.createElement('button')
   b.dataset.op='settleEdit';b.dataset.value='respond';b.textContent=d.respond?'保留反应点':'消耗 1 点接招'
   b.setAttribute('aria-pressed',String(d.respond))
   b.title='切换本击应对方式，恢复初次掷出的骰面'
   line.append(b)
   const help=document.createElement('small');help.textContent='先选是否接招。切换会还原本击手改。';line.append(help)
  }
  pane.append(line)
 }
 pane.append(label,math)
 const button=(caption,value,active=false)=>{
  const b=document.createElement('button')
  b.dataset.op='settleEdit';b.dataset.value=value;b.textContent=caption
  b.setAttribute('aria-pressed',String(active));pane.append(b)
 }
 if(v){
  button('伤害 −1','less');button('伤害 +1','more')
  if(v.k===ctx.side&&!ctx.rosterOnly){
   button('忽略护甲','pierce',edit.pierce);button('忽略抗性','ignore',edit.ignore)
  }
  if(ctx.policy.damage!=='manual')button('仅本击待裁','defer',edit.defer)
 }
 if(ctx.remaining){
  const more=document.createElement('small')
  more.textContent='后续自动追加 '+ctx.remaining+' 次'+(ctx.follow?' · '+ctx.follow:'')
  pane.append(more)
  button('取消后续追加','stop',edit.stop)
 }
 if(Object.values(edit).some(Boolean))button('重置本击','reset')
 el.append(pane)
}
function bossRulingEdit(review,op){
 const c=review.settlement
 if(!c)return
 if(op==='respond'&&review.options){
  const selected=!review.respond
  Object.assign(review,structuredClone(review.initial),structuredClone(review.options[+selected]))
  return
 }
 const m=review.ruling
 if(op==='reset')review.ruling={}
 if(['ignore','pierce','defer','stop'].includes(op))m[op]=!m[op]
 if(op==='less'||op==='more'){
  const e=arbiterPreview(review),win=directWinner(review.dir,e.override)??e.win
  const v=bossDamage(c,win,e.tot[win],m)
  if(v)m.delta=Math.min(9999,Math.max(-v.damage+(m.delta||0),(m.delta||0)+(op==='less'?-1:1)))
 }
}
// A normal attack uses the same mitigated estimate shown during its cast.
// Resolve only after playback so a live pause can still reserve this hit for the GM.
function fieldHit(actors,impact,win){
 if(win!==0&&win!==1)return null
 const k=1-win,damage=Number(impact.hits?.[k]?.damage)
 if(!Number.isFinite(damage))return null
 const before=actors[k].durability,after=spendDurability(before,damage)
 if(after==null)return null
 return {mode:'apply',damage,k,after,desc:before+' → '+after,down:readDurability(before).value>0&&readDurability(after).value===0}
}
function applyConfirmedHit(units,actor,v){
 const before=actor.durability
 const hit=bossApplyHit(units,actor,v)
 if(hit&&v.mode==='apply')hit.applied=readDurability(before).value-readDurability(actor.durability).value
 return hit
}
function bossApplyHit(units,u,v){
 if(v.mode==='manual')return
 if(v.after!==null)u.durability=v.after
 if(v.down){
  u.down=true
  cancelDownActions(units,u)
 }
 return {damage:String(v.damage),down:v.down}
}
function cancelDownActions(units,u){
 for(const x of units){
  if(x===u||x.target===u.id){
   Object.assign(x,{target:'',kind:'',move:'',object:'',motif:''})
   delete x.aim
  }
  if(x.extra)x.extra=x===u?[]:x.extra.filter(a=>a.target!==u.id)
 }
}
