// Public adjudication. No inferred damage, HP or automatic phase triggers.
function unitCondition(u){
 return [u.phase&&'阶段 '+u.phase,u.condition,u.down?'已击倒':''].filter(Boolean).join(' · ')
}
function outcomeText(hit){
 if(hit?.estimate)return '预计受伤 '+hit.damage
 return hit?[hit.damage!==''?'受伤 '+hit.damage:'',hit.down?'击倒':'未击倒'].filter(Boolean).join(' · '):''
}
function outcomeDesk(box,send){
 const panel=document.createElement('details')
 panel.open=true
 panel.className='ruling'
 panel.innerHTML=`<summary>战况　/　主持人裁定</summary>
 <div class="boothRow"><select aria-label="指定棋子" class="subject"></select><button data-op="takeUnit">取选中</button></div>
 <div class="boothRow"><input class="phase" maxlength="22" placeholder="阶段" aria-label="当前阶段"><input class="condition" maxlength="56" placeholder="状态，如虚弱、燃烧" aria-label="当前状态"></div>
 <div class="boothRow"><label><input type="checkbox" class="down"> 当前倒地</label><button data-op="status">更新棋子</button></div>
 <div class="boothRow"><select class="pairLog" aria-label="本轮交锋"></select><button data-op="replay">地图回放</button></div>
 <div class="scoreStrip"></div><div class="rollRead"></div>
 <div class="boothRow"><input class="damage" inputmode="decimal" maxlength="12" placeholder="所受伤害" aria-label="本次所受伤害"><label><input type="checkbox" class="knock"> 此次击倒</label><button data-op="damage">记入战报</button></div>
 <small class="rulingTip"></small>`
 box.querySelector('.onAir').after(panel)
 const q=s=>panel.querySelector(s),who=q('.subject'),pair=q('.pairLog')
 let model,unitKey='',hitKey='',owner='',latest=''
 function list(select,rows){
 const old=select.value,signature=JSON.stringify(rows)
 if(select._signature===signature)return
 select.replaceChildren(...rows.map(([id,text])=>new Option(text,id)))
 if(rows.some(([id])=>id===old))select.value=old
 select._signature=signature
 }
 function refresh(){
 const u=model.units.find(x=>x.id===who.value)
 const key=JSON.stringify([u?.id,u?.phase,u?.condition,u?.down])
 if(unitKey!==key){
 unitKey=key;q('.phase').value=u?.phase||'';q('.condition').value=u?.condition||'';q('.down').checked=!!u?.down
 }
 const rows=model.logs.filter(x=>x.ids.includes(who.value)).reverse()
 list(pair,rows.map(x=>[x.key,x.label]))
 const l=rows.find(x=>x.key===pair.value),hit=l?.hits?.[l.ids.indexOf(who.value)]
 const sig=JSON.stringify([l?.key,who.value,hit])
 if(hitKey!==sig){hitKey=sig;q('.damage').value=hit?.damage??'';q('.knock').checked=!!hit?.down}
 let strip=q('.scoreStrip');strip.replaceChildren()
 if(l?.tot)for(let i of [0,1]){
 let cell=document.createElement('div'),name=document.createElement('span'),n=document.createElement('b'),tag=document.createElement('small')
 name.textContent=l.names[i];n.textContent=l.tot[i];tag.textContent=l.win<0?'平局':l.win===i?'胜出':'失败'
 cell.classList.toggle('winner',l.win===i);cell.append(name,n,tag);strip.append(cell)
 }
 q('.rollRead').textContent=l?.summary||'暂无该棋子的正式交锋'
 q('.rulingTip').textContent=model.block||'向全桌公开。此次击倒会同步勾选当前倒地，起身请单独更新棋子。'
 for(let op of ['damage','status','replay'])q('[data-op='+op+']').disabled=model.busy||!u||(op==='replay'?model.playing||!l:!!model.block||op==='damage'&&!l)
 }
 who.onchange=pair.onchange=refresh
 return {
 update(view,prefix){
 model=view
 if(owner!==prefix){owner=prefix;unitKey=hitKey='';who._signature=pair._signature=null}
 list(who,view.units.map(u=>[u.id,u.label]))
 let recent=view.logs.at(-1)
 if(recent&&recent.key!==latest){
 latest=recent.key;pair._signature=null;pair.replaceChildren()
 if(!recent.ids.includes(who.value))who.value=recent.ids[1]
 }
 if(!unitKey&&view.pick&&!recent)who.value=view.units.some(u=>u.id===view.pick)?view.pick:who.value
 refresh()
 },
 act(op){
 if(op==='takeUnit'){
 if([...who.options].some(o=>o.value===model.pick)){who.value=model.pick;refresh()}
 else q('.rulingTip').textContent='请先在地图上选中已编队棋子'
 return
 }
 send(op,{subject:who.value,record:pair.value,phase:q('.phase').value.trim(),condition:q('.condition').value.trim(),down:q('.down').checked,damage:q('.damage').value.trim(),knock:q('.knock').checked})
 }
 }
}
