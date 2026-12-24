// Public adjudication. No inferred damage, HP or automatic phase triggers.
function unitCondition(u){
 return [u.phase&&'阶段 '+u.phase,u.condition,u.down?'已击倒':''].filter(Boolean).join(' · ')
}
function outcomeText(hit){
 if(hit?.estimate)return '预计受伤 '+hit.damage
 return hit?[hit.damage!==''?'受伤 '+hit.damage:'',hit.applied!=null?'实扣 '+hit.applied:'',hit.down?'击倒':'未击倒'].filter(Boolean).join(' · '):''
}
function outcomeDesk(box,send){
 let lastPick=''
 const panel=document.createElement('details')
 panel.open=true
 panel.className='ruling'
 panel.innerHTML=`<summary>战况　/　主持人裁定</summary>
 <div class="boothRow"><select aria-label="指定棋子" class="subject"></select><button data-op="takeUnit">取选中</button></div>
 <div class="boothRow"><input class="phase" maxlength="22" placeholder="阶段" aria-label="当前阶段"><input class="condition" maxlength="56" placeholder="状态" title="如燃烧×2、虚弱" aria-label="当前状态"><button type="button" class="toggleMarks" aria-expanded="false">状态图标</button></div>
 <div class="markChoices" hidden></div>
 <div class="boothRow" hidden><select class="phaseList" aria-label="本机阶段档案"></select><button data-op="profile">应用阶段</button></div>
 <div class="boothRow editVitals"><select aria-label="血条预设" class="barPresets"><option value="">血条预设</option><option value="3｜3">凡人　3｜3</option><option value="24/24">九阶　24/24</option><option value="30/30">八阶　30/30</option><option value="36/36">七阶　36/36</option><option value="45/45">六阶　45/45</option><option value="full">当前各段补满</option><option value="clear">清空耐久</option></select>
  <button type="button" class="hpMinus" aria-label="减少耐久" title="从右边仍有耐久的一段减 1">−</button>
  <input class="durability" maxlength="36" placeholder="耐久 6/9 或 3｜2｜0" title="填当前值/上限或用竖线分段。自定义段长可写 4/4｜1/2。" aria-label="公开耐久">
  <button type="button" class="hpPlus" aria-label="增加耐久" title="只补当前未耗尽的一段。跨段请手填。">＋</button></div>
 <div class="boothRow"><label><input type="checkbox" class="down"> 当前倒地</label><button data-op="status">更新棋子</button></div>
 <div class="boothRow"><select class="pendingHits" aria-label="待裁定伤害"></select><button data-op="defer">暂缓</button></div>
 <div class="boothRow"><select class="pairLog" aria-label="交锋记录"></select><button data-op="replay">地图回放</button></div>
 <div class="scoreStrip"></div><div class="rollRead"></div>
 <small class="estimate"></small>
 <div class="boothRow"><button data-op="lessDamage" aria-label="减少伤害">−</button><input class="damage" inputmode="decimal" maxlength="12" placeholder="所受伤害" aria-label="本次所受伤害"><button data-op="moreDamage" aria-label="增加伤害">＋</button><label><input type="checkbox" class="knock"> 此次击倒</label></div>
 <div class="boothRow hitActions"><button data-op="applyHit" class="goCue">扣耐久并记录</button><button data-op="damage" aria-label="记入战报">仅记入战报</button></div>
 <div class="rulingDraft" hidden><small>本机有未提交的修改</small> <button type="button">还原表单</button></div>
 <small class="rulingTip"></small>`
 box.querySelector('.onAir').after(panel)
 for(const el of panel.querySelectorAll('select,input:not([type=checkbox])'))el.classList.add('wj-well-field')
 for(const el of panel.querySelectorAll('.subject,.pendingHits,.pairLog,.down'))el.closest('.boothRow').classList.add('wj-form-grid-2')
 const q=s=>panel.querySelector(s),who=q('.subject'),pair=q('.pairLog')
 let model,unitKey='',hitKey='',owner='',latest='',mapId='',statusBaseline='',hitBaseline=''
 const draft=q('.rulingDraft')
 let selectedUnit='',selectedPair='',selectedPending=''
 const editingNow=()=>!!unitKey&&(statusInput()!==statusBaseline||hitInput()!==hitBaseline)
 function markDraft(){draft.hidden=!editingNow()}
 function preventLoss(){
  if(!editingNow())return false
  who.value=selectedUnit;pair.value=selectedPair;pending.value=selectedPending
  markDraft()
  q('.rulingTip').textContent='保留未提交的修改。请先提交或还原表单，再切换。'
  draft.scrollIntoView({block:'nearest'})
  return true
 }
 draft.querySelector('button').onclick=()=>{
  const saved=selectedPair
  unitKey=hitKey=''
  refresh(saved)
 }
 panel.addEventListener('input',markDraft)
 const pending=q('.pendingHits'),profiles=q('.phaseList')
 const hp=q('.durability'),preset=q('.barPresets'),conditions=q('.condition')
 const choices=q('.markChoices'),toggle=q('.toggleMarks')
 function showChoices(show){
  toggle.setAttribute('aria-expanded',String(show));choices.hidden=!show
 }
 function previewVitals(){
  q('.damage').oninput?.()
  const disabled=hp.disabled||!!model?.busy,names=splitConditions(conditions.value).map(s=>conditionMark(s).key)
  preset.disabled=toggle.disabled=disabled
  preset.querySelector('[value=full]').disabled=!readDurability(hp.value)
  q('.hpMinus').disabled=disabled||editDurability(hp.value,'minus')===hp.value
  q('.hpPlus').disabled=disabled||editDurability(hp.value,'plus')===hp.value
  for(const b of choices.children){
   b.disabled=disabled;b.setAttribute('aria-pressed',String(names.includes(b.textContent)))
  }
 }
 toggle.onclick=()=>showChoices(choices.hidden)
 for(const name of Object.keys(statusEmblems).filter(k=>!['倒地','防御'].includes(k))){
  const b=document.createElement('button'),icon=document.createElement('canvas')
  b.type='button';icon.width=icon.height=44;icon.setAttribute('aria-hidden','true')
  paintMark(icon.getContext('2d'),{key:name},22,22,40)
  b.append(icon,name);choices.append(b)
  b.onclick=()=>{
   const old=conditions.value.trim()
   const value=b.getAttribute('aria-pressed')==='true'?splitConditions(old).filter(s=>conditionMark(s).key!==name).join('、'):[old,name].filter(Boolean).join('、')
   if(value.length>conditions.maxLength){q('.rulingTip').textContent='状态栏已满，请先精简。';return}
   conditions.value=value;previewVitals()
  }
 }
 hp.oninput=conditions.oninput=previewVitals
 q('.hpMinus').onclick=()=>{hp.value=editDurability(hp.value,'minus');previewVitals()}
 q('.hpPlus').onclick=()=>{hp.value=editDurability(hp.value,'plus');previewVitals()}
 let draftTier
 preset.onchange=()=>{
  const op=preset.value
  draftTier=({'24/24':9,'30/30':8,'36/36':7,'45/45':6})[op]
  if(op)hp.value=op==='clear'?'':op==='full'?editDurability(hp.value,'full'):op
  preset.value='';previewVitals()
 }
 const statusInput=()=>JSON.stringify([q('.phase').value,q('.condition').value,q('.down').checked,q('.durability').value,draftTier])
 const hitInput=()=>JSON.stringify([q('.damage').value,q('.knock').checked])
 function list(select,rows){
 const old=select.value,signature=JSON.stringify(rows)
 if(select._signature===signature)return
 select.replaceChildren(...rows.map(([id,text])=>new Option(text,id)))
 if(rows.some(([id])=>id===old))select.value=old
 select._signature=signature
 }
 function waiting(){
  return model.logs.flatMap(l=>(l.due||[l.pending]).filter(i=>i>=0&&model.units.some(u=>u.id===l.ids[i]))
   .map(i=>({...l,pending:i,option:i===l.pending?l.key:JSON.stringify([l.key,i])})))
 }
 function jump(log){
  if(!log)return
  who.value=log.ids[log.pending]
  refresh(log.key)
 }
 pending.onchange=()=>!preventLoss()&&jump(waiting().find(l=>l.option===pending.value))
 function refresh(prefer){
 const u=model.units.find(x=>x.id===who.value)
 const key=JSON.stringify([u?.id,u?.phase,u?.condition,u?.down,u?.durability,u?.gone])
 for(const field of ['phase','condition','down','durability'])q('.'+field).disabled=!u||!!u.gone
 list(profiles,u?.profiles||[])
 profiles.parentElement.hidden=!profiles.length
 if(unitKey!==key){
 draftTier=undefined;showChoices(false)
 unitKey=key;q('.phase').value=u?.phase||'';q('.condition').value=u?.condition||'';q('.down').checked=!!u?.down
 q('.durability').value=u?.durability||'';statusBaseline=statusInput()
 }
 previewVitals()
 const rows=model.logs.filter(x=>x.ids.includes(who.value)).reverse()
 list(pair,rows.map(x=>[x.key,x.label]))
 if(prefer&&rows.some(l=>l.key===prefer))pair.value=prefer
 const l=rows.find(x=>x.key===pair.value),idx=l?.ids.indexOf(who.value),hit=l?.hits?.[idx],estimate=l?.estimate?.[idx]
 const queue=waiting()
 list(pending,[['','待裁定 '+queue.length+' 项'],...queue.map(x=>[x.option,x.label+' · '+x.names[x.pending]+' 预伤 '+x.estimate[x.pending].damage])])
 pending.value=queue.find(x=>x.key===l?.key&&x.pending===idx)?.option||''
 selectedUnit=who.value;selectedPair=pair.value;selectedPending=pending.value
 pending.disabled=!queue.length||model.busy
 q('[data-op=defer]').disabled=!pending.value||model.busy
 const sig=JSON.stringify([l?.key,who.value,hit,estimate])
 if(hitKey!==sig){
 hitKey=sig;q('.damage').value=hit?.damage??estimate?.damage??'';q('.knock').checked=!!hit?.down
  hitBaseline=hitInput()
 }
 let strip=q('.scoreStrip');strip.replaceChildren()
 if(l?.tot)for(let i of [0,1]){
 let cell=document.createElement('div'),name=document.createElement('span'),n=document.createElement('b'),tag=document.createElement('small')
 name.textContent=l.names[i];n.textContent=l.tot[i];tag.textContent=l.win<0?'平局':l.direct!=null?'单向命中':l.win===i?'胜出':'失败'
 if(l.direct===i){n.textContent='—';tag.textContent='单向受击'}
 cell.classList.toggle('winner',l.win===i);cell.append(name,n,tag);strip.append(cell)
 }
 strip.hidden=!!l?.entry
 q('.rollRead').replaceChildren(l?.entry?clashReportRow(l.entry):l?.summary||'暂无该棋子的正式交锋')
 q('.estimate').textContent=l?l.names[idx]+' · '+(hit?'已记录 '+outcomeText(hit):estimate?'待裁预伤 '+estimate.damage+' · 请核算后裁定':'未预计受伤 · 可手动指定'):''
 q('.rulingTip').textContent=model.block||(u?.gone?'已离场。仅补记战报，不改变地图。':'正式拼点自动扣耐久。手动裁定时可勾选击倒，仅记录不会扣血。')
 for(const op of ['damage','lessDamage','moreDamage','status','profile','replay'])q('[data-op='+op+']').disabled=model.busy||!u||(op==='replay'?model.playing||!l||l.old:!!model.block||!['status','profile'].includes(op)&&!l)
 const commit=q('[data-op=applyHit]')
 commit.hidden=!!u?.gone||!!hit
 function cost(){
  markDraft()
  const value=q('.damage').value.trim()
  const next=value?spendDurability(u?.durability,Number(value)):null
  const stale=hp.value!==(u?.durability||'')
  commit.disabled=!!model.block||model.busy||!l||!!hit||next==null||stale
  commit.textContent=stale?'请先更新棋子':!readDurability(u?.durability)?'未设耐久':next==null?'请输入整数伤害':'扣耐久并记录 · '+readDurability(u.durability).value+' → '+readDurability(next).value
 }
 q('.damage').oninput=cost;cost()
 if(u?.gone)for(const op of ['status','profile','replay'])q('[data-op='+op+']').disabled=true
 }
 who.onchange=pair.onchange=()=>{if(!preventLoss())refresh()}
 return {
 update(view,prefix){
 model=view
 const context=prefix+'|'+(view.resetId||'')
 if(owner!==context){owner=context;unitKey=hitKey=mapId=latest='';who._signature=pair._signature=null}
 const editing=editingNow()
 list(who,view.units.map(u=>[u.id,u.label]))
 let recent=view.logs.at(-1),prefer=''
 if(recent&&recent.key!==latest&&!editing){
  latest=recent.key
  const pendingHit=recent.pending>=0?recent:waiting().at(-1)
  if(pendingHit){who.value=pendingHit.ids[pendingHit.pending];prefer=pendingHit.key}
  else if(!recent.ids.includes(who.value))who.value=recent.ids[1]
 }
 // A deliberate map selection follows into the form. Hover never redirects a ruling.
 if(mapId!==view.mapPick){
  mapId=view.mapPick
  if(!prefer&&!editing&&!view.busy&&!view.playing&&view.units.some(u=>u.id===mapId))who.value=mapId
 }
 if(!unitKey&&view.pick&&!recent)who.value=view.units.some(u=>u.id===view.pick)?view.pick:who.value
 const pick=view.historyPick
 if(pick&&pick.nonce!==lastPick){
  lastPick=pick.nonce
  const row=view.logs.find(l=>l.key===pick.key)
  if(editing&&preventLoss())return
  if(row){
   const idx=pick.side??(row.pending>=0?row.pending:row.direct??(row.win===0?1:0))
   const id=[row.ids[idx],...row.ids].find(id=>view.units.some(u=>u.id===id))
   if(!id){q('.rulingTip').textContent='双方均已离场，无法定位到当前单位';return}
   who.value=id;prefer=row.key;panel.open=true
   requestAnimationFrame(()=>q('.rollRead').scrollIntoView({block:'nearest'}))
  }
 }
 refresh(prefer)
 if(editing&&mapId&&mapId!==who.value)q('.rulingTip').textContent='保留当前棋子未提交的编辑。提交或还原后点「取选中」。'
 },
 act(op){
 if(op==='lessDamage'||op==='moreDamage'){
  const value=Number(q('.damage').value||0)
  if(Number.isFinite(value))q('.damage').value=String(Math.max(0,value+(op==='moreDamage'?1:-1)))
  q('.damage').oninput?.()
  return
 }
 if(['defer','takeUnit','profile'].includes(op)&&preventLoss())return
 if(op==='defer'){
  const rows=waiting(),i=rows.findIndex(l=>l.option===pending.value)
  if(rows.length>1)jump(rows[(i+1)%rows.length])
  else q('.rulingTip').textContent='已保留在待裁定列表，可在下轮继续。'
  return
 }
 if(op==='takeUnit'){
 if([...who.options].some(o=>o.value===model.pick)){who.value=model.pick;refresh()}
 else q('.rulingTip').textContent='请先在地图上选中已编队棋子'
 return
 }
 send(op==='applyHit'?'damage':op,{deduct:op==='applyHit',subject:who.value,tier:draftTier,record:pair.value,profile:profiles.value,durability:q('.durability').value.trim(),phase:q('.phase').value.trim(),condition:q('.condition').value.trim(),down:q('.down').checked,damage:q('.damage').value.trim(),knock:q('.knock').checked})
 }
 }
}
