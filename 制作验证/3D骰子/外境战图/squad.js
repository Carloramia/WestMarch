function squad(obr,buildLabel,curve,legacy){
 const offline=!obr,passengerDemo=offline&&new URLSearchParams(location.search).has('player'),root=document.createElement('article'),key='cn.westmarch/formation2',marker=key+'/result',tag=key+'/arrows'
 const learning=offline&&!passengerDemo&&new URLSearchParams(location.search).has('learn')
 root.classList.toggle('learning',learning)
 root.id='squad'
 root.innerHTML=`<div class="bar"><b>外境　/　调度台</b><span id="network"></span><button id="mine">我的能力</button><button id="recap">战报</button><button id="backPair">双人模式</button></div>
 <div class="bar" id="admin"><button id="assign">棋子编队</button><button id="saveTeam">发布编队</button><label><input id="live" type="checkbox">实时共享</label><button id="removeMarks">清除结果</button><button id="settle" class="primary">拼点并标记</button></div>
 <div class="bar"><span id="activity" role="status"></span><button id="lines">隐藏交锋箭头</button><button id="practice">试掷</button></div>
 <div class="columns"><section><h3>◆　甲方　Ⅰ</h3><div class="camp" id="camp0"></div></section><section><h3>◆　乙方　Ⅱ</h3><div class="camp" id="camp1"></div></section></div>
 <div class="bar" id="match"></div><div class="felt"><canvas width="1800" height="460"></canvas></div>
 <dialog id="sheet"><form method="dialog"><button style="float:right">关闭</button></form><h2></h2><div id="sheetBody"></div></dialog>`
 document.body.prepend(root)
 let state={units:[],log:[],round:0},items=[],host=offline,chosen='',playing=false,epoch=0,seq=0,saved='',timer,preview=true,focus=[],unsub,uid='',sending=Promise.resolve()
 const ctx=root.querySelector('canvas').getContext('2d'),note=s=>$('activity').textContent=s
 const token=id=>items.find(x=>x.id===id),unit=id=>state.units.find(u=>u.id===id)
 const title=id=>{let it=token(id);return (unit(id)?.alias||it?.text?.plainText||it?.name||'棋子').slice(0,18)}
 const act=(text,fn)=>{let b=document.createElement('button');b.textContent=text;b.onclick=fn;return b}
 const stage=offline?rehearsalStage(token,()=>preview):mapStage(obr,token,()=>preview,note)
 let inspected='',trials=[],hideWeather=false,aimKey='',aimActive=false
 let show=null
 function climate(){
 let visual=show?{layers:show.layers||villagePresets[show.preset]||[0,0,0,0],speed:1,show}:weatherSpec(state.weather)
 stage.climate(hideWeather||root.hidden?null:visual)
 }
 function hintArrow(from,to=''){
 if(playing||remote||trials.length||tactical.moving())return

 let match=ordered().find(p=>p.a.id===from&&p.b.id===to||p.b.id===from&&p.a.id===to)
 if(!match&&!to)match=ordered().find(p=>p.a.id===from&&p.dir!=='b'||p.b.id===from&&p.dir!=='a')||ordered().find(p=>p.a.id===from||p.b.id===from)
 let ids=match?[match.a.id,match.b.id]:[from,to]
 if(to&&!match&&unit(from)&&unit(to)&&tactical.issue(unit(from),unit(to)))return endArrow()
 if(!preview||root.hidden||!ids.every(token)||ids[0]===ids[1]){
 endArrow();return
 }
 let dir=match?.dir||(unit(from)?.side?'b':'a')
 if(!match&&dir==='b')ids.reverse()
 markFocus(ids);if(offline)return
 let sig=JSON.stringify([ids,dir]);if(aimActive&&sig===aimKey)return;aimKey=sig;aimActive=true
 stage.play({preview:true,ids,dir,start:Date.now()})
 
 }
 function markFocus(ids){root.querySelectorAll('.unit').forEach(row=>row.classList.toggle('previewed',ids.includes(row.dataset.id)))}
 function endArrow(close=true){markFocus([]);if(aimActive)stage.stop(close);aimActive=false}
 const dock=splitView(obr,root,personal,command)
// Local decisions and room proposals. Only the GM commits them to scene metadata.
 const dispatch=document.createElement('section')
 dispatch.className='dispatch'
 dispatch.innerHTML=`<div class="bar"><button id="declare">声明行动</button><button id="order">行程</button><button id="inbox">提案</button><button id="undoRound">回退</button><button id="bells">音效关</button><button id="scenery">场景</button><button id="hold">组后暂停</button><button id="release" hidden>原骰继续</button><button id="skipFilm">快进本组</button></div><div class="tickets"></div>`
 root.querySelector('.columns').before(dispatch)
 let proposals=[],undo=null,hold=false,resume=null,fast=false,remote=false,sounds=[],currentStep=0,totalSteps=0
 const channel='cn.westmarch/intent3',motifs=['素描','雷霆','余音','烛火','墨迹','蝶翼'],kinds=['交锋','拦截','援护','保护','仪轨','场景','防御'],themes=['常夜','婚礼','聚巢','余烬']
 const ticketBar=dispatch.querySelector('.tickets')
 function field(area,label,options,value){
 let row=document.createElement('label'),sel=document.createElement('select')
 row.className='formLine';row.append(label,sel);area.append(row)
 for(let item of options){let [key,name]=Array.isArray(item)?item:[item,item];sel.add(new Option(name,key))}
 if([...sel.options].some(o=>o.value===value))sel.value=value
 return sel
 }
 function optionList(list){return list.map(u=>[u.id,title(u.id)+' · '+u.id.slice(-4)])}
 function pairKey(p){return JSON.stringify([p.a.id,p.b.id])}
 function ordered(){
 let rank=p=>state.order?.indexOf(pairKey(p))??-1
 return pairs().sort((a,b)=>(rank(a)<0?Infinity:rank(a))-(rank(b)<0?Infinity:rank(b)))
 }
 function describe(u){
 return [u?.kind,u?.move,u?.motif&&u.motif!=='素描'?u.motif:'',u?.object?'→ '+title(u.object):''].filter(Boolean).join(' · ')
 }
 function intentOf(u){
 let threats=state.units.filter(v=>v.target===u.id&&token(v.id)).map(v=>title(v.id))
 return [describe(u),threats.length?'指向此人　'+threats.join('、'):''].filter(Boolean).join('\n')
 }
 function castArt(ids){
 return {theme:['','聚巢','月夜','干花'][styleIndex()]||state.theme||themes[0],arts:ids.map(id=>{
 let u=unit(id);if(!u?.target||!ids.includes(u.target))return {label:'应对',kind:'应对',motif:'素描'};return {label:(u?.move||u?.kind||'交锋').slice(0,22),motif:u?.motif||'素描',kind:u?.kind||'交锋'}
 })}
 }
 function updateBoard(){
 tactical.paint()
 drawGuide()
 let busy=playing||remote
 for(let id of ['inbox','undoRound'])$(id).hidden=!host
 $('inbox').textContent='提案 '+proposals.length
 $('undoRound').disabled=!undo||busy
 for(let id of ['inbox','declare','order','scenery'])$(id).disabled=busy
 $('declare').disabled=busy||!state.units.length
 $('hold').hidden=$('skipFilm').hidden=!playing
 $('hold').textContent=hold?'继续':'组后暂停'
 $('skipFilm').disabled=!!resume
 $('scenery').textContent=state.weather?'病村 · 舞台':state.theme||'场景';paintRole()
 ticketBar.replaceChildren()
 if(busy){
 ticketBar.textContent=(remote?'同步交锋':currentStep+' / '+totalSteps)+'　'+focus.map(title).join('　×　')+(resume?'　· 已暂停':'')
 return
 }
 let list=ordered()
 $('order').textContent='行程 '+list.length
 list.forEach((p,i)=>{
 let text=String(i+1).padStart(2,'0')+'　'+title(p.a.id)+(p.dir==='both'?' ↔ ':p.dir==='a'?' → ':' ← ')+title(p.b.id)
 let chip=act(text,()=>{inspected=p.dir==='b'?p.b.id:p.a.id;inspect();hintArrow(p.a.id,p.b.id,true)});chip.title=text;ticketBar.append(chip)
 })
 if(!list.length)ticketBar.textContent='待发车　·　拖动头像指向对手，或声明行动'
 }
 function planOrder(){
 if(tactical.moving())return tactical.open()
 const draft=structuredClone(state.units),area=box('交锋图 · 指定目标与顺序')
 const info=document.createElement('p'),board=document.createElement('div'),footer=document.createElement('div'),sequence=document.createElement('div')
 let picked=null,list=[],order=ordered().map(pairKey)
 const version=revision
 function chooseDraft(a){
 if(!host||playing||!a)return
 if(!picked||picked.side===a.side){picked=picked===a?null:a}
 else{
 if(picked.kind==='防御'){info.textContent='防御无需连线；请先更换行动。';return}
 if(picked.kind&&!['拦截','交锋'].includes(picked.kind))Object.assign(picked,{kind:'交锋',object:'',move:'',motif:'素描'})
 const err=tactical.issue(picked,a)
 if(err){info.textContent=err;return}
 picked.target=a.id;picked=null
 }
 paint()
 }
 function paint(){
 info.textContent=picked?'已选 '+title(picked.id)+'，点另一侧头像指定目标。':'先点行动者，再点对手。双向箭头表示双方互相指定。'
 list=pairs(draft).sort((a,b)=>{const rank=p=>order.includes(pairKey(p))?order.indexOf(pairKey(p)):Infinity;return rank(a)-rank(b)})
 drawAssignments(board,draft,list,picked?.id,photo,title,token,chooseDraft)
 sequence.replaceChildren();footer.replaceChildren()
 if(picked&&host){
 const actor=picked,menu=tactical.r.actions(actor)
 if(actor.move&&!menu.some(m=>m.name===actor.move))menu.push(tactical.spec(actor))
 const pick=field(footer,'先选行动',menu.map(m=>[m.name,m.name+' · '+(m.range?m.range+' 格':'自身')]),actor.move)
 pick.onchange=()=>{Object.assign(actor,{move:pick.value,kind:pick.value==='防御'?'防御':'交锋',object:'',target:''});paint()}
 if(actor.kind==='防御')info.textContent='已选防御，无需连线，直接应用编排。'
 }
 if(!list.length)sequence.textContent='尚未指定目标'
 list.forEach((p,i)=>{
 let line=document.createElement('div');line.className='formLine'
 let name=document.createElement('span')
 name.textContent=(i+1)+'　'+title(p.a.id)+(p.dir==='both'?' ↔ ':p.dir==='a'?' → ':' ← ')+title(p.b.id)
 line.append(name)
 for(let d of [-1,1]){
 let btn=act(d<0?'↑':'↓',()=>{[list[i],list[i+d]]=[list[i+d],list[i]];order=list.map(pairKey);paint()})
 btn.title=d<0?'提前':'延后';btn.disabled=!list[i+d];line.append(btn)
 }
 sequence.append(line)
 })
 if(picked?.target)footer.append(act('撤销该目标',()=>{picked.target='';picked=null;paint()}))
 let applyOrder=act($('live').checked?'应用并共享':'应用编排',()=>{
 if(!host||playing||version!==revision||draft.some(u=>!unit(u.id)||u.target&&!token(u.target))){info.textContent='编队已改变，请关闭后重开交锋图。';return}
 const error=tactical.problem(draft);if(error){info.textContent=error;return}
 for(let u of draft)if(unit(u.id).target!==u.target||unit(u.id).move!==u.move||u.kind==='防御')Object.assign(unit(u.id),{target:u.target,kind:u.kind||'',move:u.move||'',object:u.object||'',motif:u.motif||''})
 state.order=list.map(pairKey);chosen='';$('sheet').close();changed()
 })
 applyOrder.className='primary';footer.append(applyOrder)
 }
 area.append(info,board,footer,sequence)
 bindDrag(board,'button[data-id]','button[data-id]',(a,b)=>{
 let actor=draft.find(u=>u.id===a.dataset.id),to=draft.find(u=>u.id===b.dataset.id)
 if(actor&&to&&actor.side!==to.side){picked=actor;chooseDraft(to)}
 })
 paint()
 }
 function validProposal(p){
 if(p?.walk)return !!unit(p.actor)&&tactical.moving()&&tactical.r.point(p.walk)
 if(tactical.moving()||p?.kind==='防御'&&p.target)return false
 return !!p&&!!unit(p.actor)&&!!token(p.actor)&&(!p.target||!!token(p.target))&&p.actor!==p.target&&kinds.includes(p.kind)&&motifs.includes(p.motif)&&typeof p.move==='string'&&p.move.length<=96&&typeof p.target==='string'&&typeof p.actor==='string'&&(!['交锋','拦截'].includes(p.kind)||(unit(p.target)&&unit(p.target).side!==unit(p.actor).side))
 }
 function accept(p){
 if(!host||playing||!validProposal(p)){note('行动已失效，请核对角色与目标');return}
 if(p.walk){tactical.walk(unit(p.actor),p.walk).then(()=>{$('sheet').close();note('已移动')}).catch(e=>note(e.message));return}
 let u=unit(p.actor),duel=['交锋','拦截'].includes(p.kind)
 if(u.down)return note('倒地无法行动')
 if(duel){
 const issue=tactical.issue(u,unit(p.target),tactical.r.option(u,p.move))
 if(issue){note(issue);return}
 }
 if(p.kind==='防御')p.move='防御'
 Object.assign(u,{kind:p.kind,motif:p.motif,move:p.move,target:duel?p.target:'',object:duel?'':p.target})
 inspected=p.actor;chosen='';$('sheet').close();changed()
 if(p.kind==='防御')note('防御 · 本轮受到的每次伤害 −1');else if(!duel)note('已记录声明 · 由主持人裁定，不自动掷骰')
 }
 function declare(actor,target,ability){
 if(tactical.moving())return tactical.open(actor)
 if(ability?.kind==='交锋'&&!target)return tactical.open(actor,ability.move)
 let area=box(host?'声明行动':'提交公开行动'),mine
 try{mine=localStorage.getItem(key+'/private/'+uid+'/@mine')}catch{}
 let who=field(area,'行动者',optionList(state.units.filter(u=>token(u.id))),actor||mine||inspected)
 let type=field(area,'性质',kinds),aim=field(area,'对象',[]),skill=field(area,'秘仪',[]),fx=field(area,'演出',motifs)
 let move=document.createElement('textarea');move.placeholder='临时行动 · 描述你想做什么';move.maxLength=96
 let info=document.createElement('p')
 function targets(pick){
 let opposed=['交锋','拦截'].includes(type.value)
 aim.replaceChildren()
 if(!opposed)aim.add(new Option('不指定对象',''))
 if(type.value==='防御'){info.textContent='本轮放弃攻击，受伤 −1';return}
 for(let [id,label] of optionList((opposed?state.units.filter(v=>v.side!==unit(who.value)?.side):items).filter(v=>v.id!==who.value&&token(v.id))))aim.add(new Option(label,id))
 if([...aim.options].some(o=>o.value===pick))aim.value=pick
 info.textContent=(opposed?'仅指定对方，顺序由主持人安排。':'记录行动和场景对象，效果由主持人裁定。')+(host?'':'提案会广播到房间，请勿填写秘密。')
 }
 function sync(){
 let u=unit(who.value);if(!u)return
 type.value=target?'交锋':u.kind||'交锋';fx.value=u.motif||'素描';targets(target||u.target||u.object)
 skill.replaceChildren(new Option('默认攻击 · 1.5 格',''),new Option('远程攻击 · 8 格','远程攻击'))
 for(let name of (u.skill||'').split('\n').map(s=>s.trim()).filter(Boolean))skill.add(new Option(name.slice(0,30),name.slice(0,96)))
 let draft=drafts.get(u.id)
 if(draft&&!target){type.value=draft.kind;fx.value=draft.motif;targets(draft.target);move.value=draft.move}
 else move.value=u.move||''
 }
 function remember(){drafts.set(who.value,{move:move.value,kind:type.value,motif:fx.value,target:aim.value});if(!host)paintRole()}
 who.onchange=()=>{target='';sync()};type.onchange=()=>{targets(aim.value);remember()};skill.onchange=()=>{move.value=skill.value;remember()}
 move.oninput=aim.onchange=fx.onchange=remember
 sync();if(ability){type.value=ability.kind;targets(target);move.value=ability.move;remember()}area.append(move,info,act(host?'确认行动':'提交给主持人',async()=>{
 let p={actor:who.value,target:aim.value,kind:type.value,motif:fx.value,move:move.value.trim()}
 if(['交锋','拦截'].includes(p.kind)&&unit(p.target)){
 let error=tactical.issue(unit(p.actor),unit(p.target),tactical.r.option(unit(p.actor),p.move))
 if(error){info.textContent=error;return}
 }
 if(!validProposal(p)){info.textContent='请重新选择行动者与有效目标';return}
 if(remote||playing){info.textContent='正在结算，请稍后再提交';return}
 if(host){drafts.delete(p.actor);return accept(p)}
 if(offline){drafts.delete(p.actor);paintRole();$('sheet').close();note('乘客演示 · 已模拟提交，未发送');return}
 try{await obr.broadcast.sendMessage(channel,{stamp:saved,proposal:p},{destination:'REMOTE'});drafts.delete(p.actor);paintRole();$('sheet').close();note('已广播提案，等待主持人确认')}catch{info.textContent='提案发送失败，请重试'}
 }))
 }
 if(obr?.broadcast)obr.broadcast.onMessage(channel,({data,connectionId})=>{
 if(!host||playing||!saved||data?.stamp!==saved||!validProposal(data.proposal))return
 let {actor,target,kind,motif,move,walk}=data.proposal;if(walk){kind='移动';target='';move='落点 '+Math.round(walk.x)+' / '+Math.round(walk.y);motif='';walk={x:walk.x,y:walk.y}}proposals=proposals.filter(v=>v.sender!==connectionId||v.actor!==actor);proposals.push({actor,target,kind,motif,move,walk,sender:connectionId,by:String(connectionId).slice(-5)});proposals=proposals.slice(-30);updateBoard()
 })
 $('inbox').onclick=()=>{
 let area=box('待确认 · 公开行动')
 if(!proposals.length)area.textContent='暂无玩家提案'
 for(let p of proposals){
 let line=document.createElement('p');line.textContent='连接 '+p.by+'　'+title(p.actor)+' → '+(p.target?title(p.target):'场景')+'　'+p.kind+' · '+p.move+' · '+p.motif
 function discard(){proposals=proposals.filter(v=>v!==p);line.remove();updateBoard()}
 line.append(act('采纳',()=>{discard();accept(p)}),act('略过',discard));area.append(line)
 }
 }
 $('order').onclick=planOrder
 $('declare').onclick=()=>declare()
 $('hold').onclick=()=>{if(boothBusy&&resume)return;hold=!hold;if(!hold)resume?.();updateBoard()}
 $('release').onclick=()=>{if(proceed){Object.assign(review,review.initial);proceed();inspect()}}
 $('skipFilm').onclick=()=>fast=true
 $('scenery').onclick=()=>{
 let area=box('场景 · 演出与标记');if(show)area.append('导演台正在演出，收场后恢复这里设置的持续动效。')
 villageDesk(area,host,state.weather,v=>{
 revision++;dirty=true;state.weather=v;hideWeather=false;climate();$('sheet').close();updateBoard()
 if($('live').checked)publish().catch(e=>note(e.message))
 else note((v?'病村动效已开启':'持续动效已关闭')+' · 发布编队后同步')
 },()=>{hideWeather=!hideWeather;climate();$('sheet').close();note(hideWeather?'已隐藏本机动效':'已恢复本机动效')})
 let theme=field(area,'交锋氛围',themes,state.theme)
 theme.disabled=!host
 let tip=document.createElement('p');tip.textContent='氛围只影响交锋演出。可把公开说明附着到一枚可见棋子或场景物件。';area.append(tip)
 if(!host)return
 area.append(act('应用氛围',()=>{revision++;dirty=true;state.theme=theme.value;$('sheet').close();render();if($('live').checked)publish().catch(e=>note(e.message))}))
 if(offline)return
 let pick=field(area,'物件',optionList(items),inspected),memo=document.createElement('textarea')
 memo.placeholder='公开标记 · 留空移除此物件上的外境标记';memo.maxLength=80
 let edge=field(area,'范围边缘',[['','仅说明，不画范围'],...optionList(items)],'')
 let explain=document.createElement('p');explain.textContent='选另一枚可见物件标示半径。圆心跟随物件，半径取写入时的距离。';area.append(explain)
 area.append(memo,act('写入地图',async()=>{
 let it=token(pick.value),k=key+'/scene-note'
 if(!it)return
 try{
 let prev=(await obr.scene.items.getItems()).filter(v=>v.metadata?.[k]===it.id&&['CURVE','LABEL'].includes(v.type))
 let add=[]
 if(memo.value.trim())add.push(buildLabel().plainText(memo.value.trim()).attachedTo(it.id).position({x:it.position.x,y:it.position.y+124}).fontSize(18).fillColor('#ffdfa2').backgroundColor('#151217').backgroundOpacity(.92).metadata({[k]:it.id}).build())
 if(add.length&&edge.value){
 let end=token(edge.value)
 if(!end||end.id===it.id){tip.textContent='请指定另一枚物件作为范围边缘';return}
 let radius=Math.hypot(it.position.x-end.position.x,it.position.y-end.position.y)
 if(!radius||!Number.isFinite(radius)){tip.textContent='圆心和边缘不能重合';return}
 const points=Array.from({length:64},(_,j)=>({x:radius*Math.cos(j*Math.PI/32),y:radius*Math.sin(j*Math.PI/32)}))
 add.push(curve().name('外境 · 场景范围').layer('DRAWING').position(it.position).attachedTo(it.id).locked(true).points(points).closed(true).tension(0).strokeColor('#e6ba71').strokeWidth(3).fillColor('#e6ba71').fillOpacity(.09).metadata({[k]:it.id}).build())
 }
 if(add.length)await obr.scene.items.addItems(add)
 if(prev.length)await obr.scene.items.deleteItems(prev.map(v=>v.id))
 $('sheet').close();note('场景标记已更新')
 }catch(e){tip.textContent=e.message}
 }))
 }
 $('undoRound').onclick=()=>{
 let area=box('恢复上一轮前的编排')
 area.append('这会替换当前编排、公开战报与结果标签。',act('确认恢复',async()=>{
 if(!host||!undo||playing)return
 let previous=state;state=structuredClone(undo);climate();$('sheet').close()
 let published=false;try{await clearPractice();await publish();published=true;await marks(false);undo=null;dock.roll(null);note('已恢复上一轮前的编排')}catch(e){if(!published){state=previous;climate()}note('回退未完成 · '+(e.message||e))}
 render()
 }))
 }
 $('bells').onclick=()=>{
 try{audio??=new AudioContext();audio.resume();muted=!muted;$('bells').textContent=muted?'音效关':'音效开';sound(false)}catch{note('音效不可用')}
 }
 function cue(start){
 sounds.forEach(clearTimeout);sounds=[]
 if(muted)return
 for(let ms of [185,385,660,1130,1430,1515]){
 let delay=ms+start-Date.now();if(delay<0)continue
 sounds.push(setTimeout(()=>{if(!fast)sound(ms===1430||ms===385)},delay))
 }
 }


 const roles=document.createElement('section')
 roles.className='roleDesk'
 roles.innerHTML='<div class="musicBar"><button id="openScore">留声机</button><span data-song></span><button id="localWeather">隐藏舞台</button><button id="directorDesk">导演台</button><button id="workbench">面板设置</button></div><div class="gmCue"><b>场记</b><button id="gmMemo">私密提词</button><span id="roundTag"></span><span id="pendingTag"></span></div><div class="myTicket"><b></b><p></p><button id="pickSelf">选择角色</button><button id="myTurn">我的行动</button><button id="aimAt">对选中单位行动</button></div>'
 root.querySelector('.columns').before(roles)
 const music=conductor({obr,host:()=>host,box,act,root,owner:()=>uid})
 let boothReply="",boothBusy=false,boothMessage='',armed=false,review=null,proceed=null
 function library(){
 let prefix=uid,external=[],slots=Object.keys(villagePresets).map((preset,i)=>({name:preset,preset,slot:[0,1,2,2,3][i],bed:[1,2,3,1,3][i],caption:'',actor:'',memo:''}))
 try{
 let data=JSON.parse(localStorage.getItem('wm:cue-sheet/'+prefix)||'[]')
 if(Array.isArray(data)&&data.length)slots=data
 external=JSON.parse(localStorage.getItem('wm:music-library/'+prefix)||'[]').filter(x=>typeof x.url==='string'&&x.url.startsWith('https://')&&typeof x.title==='string')
 }catch{}
 return {slots,external}
 }
 // Local production notes are deliberately separate from the public formation.
 const toolsBar=document.createElement('div')
 toolsBar.className='toolsBar';roles.after(toolsBar)
 let sessionBook={},scope=''
 function loadBook(){
 scope='wm:campaign/'+uid
 try{sessionBook=JSON.parse(localStorage.getItem(scope)||'{}')||{}}catch{sessionBook={}}
 }
 function persistBook(next){
 if(!uid)throw Error('请等待身份就绪')
 localStorage.setItem(scope,JSON.stringify(next));sessionBook=next;paintStudio()
 }
 function control(parent,text,value='',max=48,lines=false){
 let label=document.createElement('label'),el=document.createElement(lines?'textarea':'input')
 label.className='formLine';el.value=value;el.maxLength=max;label.append(text,el);parent.append(label);return el
 }
 function work(title){
 const area=box(title);area.classList.add('stationForm')
 let status=document.createElement('p');status.className='boothNotice';area.append(status)
 const stamp=epoch
 function button(label,run){
 const b=act(label,async()=>{
 if(stamp!==epoch||b.disabled)return
 b.disabled=true
 try{status.textContent=await run()||''}catch(err){status.textContent=err.message}finally{b.disabled=false}
 })
 return b
 }
 return {area,button,status}
 }
 function historyFor(id){return (sessionBook.history||[]).filter(r=>r.id===id)}
 function keepHit(l,k){
 const id=l.ids[k],hit=l.hits[k],ref=l.record||recordKey(l,state.log.indexOf(l))
 let entry={id,ref,round:state.round,opponent:title(l.ids[1-k]),name:title(id),time:Date.now(),...hit}
 persistBook({...sessionBook,history:[entry,...(sessionBook.history||[]).filter(x=>x.ref!==ref||x.id!==id)]})
 }
 function phaseDesk(id){
 const {area,button,status}=work('怪物档案 · 阶段与伤害')
 const choose=field(area,'单位',optionList(state.units.filter(u=>token(u.id))),id||inspected)
 choose.onchange=()=>phaseDesk(choose.value)
 let u=unit(choose.value)
 if(!u){area.append('先将棋子编入队伍');return}
 const list=(sessionBook.profiles||[]).filter(x=>x.id===u.id)
 const select=field(area,'阶段档案',[['','从当前状态新建'],...list.map(p=>[p.key,p.phase])])
 const alias=control(area,'公开名称',u.alias||'',24),phase=control(area,'阶段',u.phase||'',22),condition=control(area,'状态',u.condition||'',56)
 const mod=control(area,'拼点加值',u.mod),skill=control(area,'公开能力',u.skill||'',360,true),fx=control(area,'公开效果',u.fx||'',160)
 const face=field(area,'头像来源',[['','原头像'],...optionList(items)],u.face),size=field(area,'头像尺寸',['小','标准','大'],u.size||'标准')
 const cue=field(area,'联动开演',[['','不联动'],...library().slots.map((s,i)=>[String(i),s.name])])
 const history=document.createElement('section')
 function fill(p){
 for(let [key,input] of Object.entries({alias,phase,condition,mod,skill,fx,face,size,cue}))input.value=p[key]??(key==='size'?'标准':'')
 }
 select.onchange=()=>fill(list.find(p=>p.key===select.value)||u)
 function collect(){
 if(!phase.value.trim()||!mod.value.trim()||!Number.isInteger(+mod.value)||Math.abs(+mod.value)>99)throw Error('请填写阶段与有效整数加值')
 return {id:u.id,key:select.value||crypto.randomUUID(),phase:phase.value.trim(),alias:alias.value.trim(),condition:condition.value,mod:+mod.value,skill:skill.value,fx:fx.value,face:face.value,size:size.value,cue:cue.value}
 }
 area.append(button('保存阶段到本机',()=>{
 let p=collect()
 persistBook({...sessionBook,profiles:[...(sessionBook.profiles||[]).filter(x=>x.key!==p.key),p]})
 if(!select.value){list.push(p);select.add(new Option(p.phase,p.key))}
 else{Object.assign(list.find(x=>x.key===p.key),p);select.selectedOptions[0].textContent=p.phase}
 select.value=p.key;return '已保存，可在快捷栏绑定'
 }),button('切换并公开',async()=>{await applyPhase(collect());$('sheet').close()}))
 history.append('受伤履历 · 本机')
 for(let r of historyFor(u.id)){let p=document.createElement('p');p.textContent=new Date(r.time).toLocaleDateString()+'　轮 '+r.round+' 对 '+r.opponent+'　'+outcomeText(r);history.append(p)}
 area.append(history)
 }
 async function applyPhase(p){
 if(!host||!p||!token(p.id)||!unit(p.id))throw Error('请检查阶段绑定与棋子')
 if(blockRuling())throw Error(blockRuling())
 let u=unit(p.id),old={...u},version=epoch
 const {alias,phase,condition,mod,skill,fx,face,size}=p
 Object.assign(u,{alias,phase,condition,mod,skill,fx,face,size})
 try{await publish()}catch(err){for(let key of Object.keys(u))if(!(key in old))delete u[key];Object.assign(u,old);throw err}
 if(epoch!==version)return
 render();await marks(false,version)
 if(p.cue!==''&&p.cue!=null)await playSlot(p.cue)
 note(title(p.id)+' · '+phase)
 }
 async function playSlot(index){
 let {slots,external}=library(),s=slots[Number(index)]
 if(!s)throw Error('场次已移除')
 let source=s.link?external.find(x=>x.url===s.link):null
 if(s.link&&!source)throw Error('曲库中缺少该曲目')
 await perform({preset:s.preset,slot:s.slot,bed:s.bed,actor:s.actor,caption:s.caption,effect:s.effect||'',layers:s.layers,source})
 }
 let reel=null
 function stopReel(){
 if(reel)clearTimeout(reel.timer)
 reel=null;paintStudio()
 }
 function clockReel(delay){
 const r=reel
 if(!r||r.paused)return
 r.left=delay;r.until=Date.now()+delay
 r.timer=setTimeout(()=>{if(r===reel)advanceReel()},delay)
 }
 async function advanceReel(){
 const r=reel
 if(!r||r.busy||!host)return
 clearTimeout(r.timer);r.paused=false
 if(!r.lines[r.index]){stopReel();note('时间轴结束 · 保持当前舞台');return}
 const line=r.lines[r.index]
 r.busy=true;paintStudio()
 try{
 if(boothBusy)throw Error('上一条指令尚未完成，请稍后继续')
 let [op,id]=line.key.split(':')
 if(op==='show')await playSlot(id)
 else if(op==='phase')await applyPhase(sessionBook.profiles?.find(x=>x.key===id))
 else if(op==='fx')await perform({...manualBase(),actor:line.actor,effect:id,onlyEffect:true},true)
 else if(op==='sting')await strike(+id)
 else if(op==='song')await music.manual('song',id)
 else if(op==='stop')await music.manual('stop')
 else if(op==='end')await perform(null)
 else if(op==='camera'){
 let p=token(line.actor)?.position
 if(!p)throw Error('找不到取景单位')
 if(obr){
 let half=Number(id)
 await obr.viewport.animateToBounds({min:{x:p.x-half,y:p.y-half},max:{x:p.x+half,y:p.y+half},center:{x:p.x,y:p.y},width:half*2,height:half*2})
 }else{inspected=line.actor;inspect();markFocus([line.actor]);note('本机预演 · 取景 '+title(line.actor))}
 }else if(op!=='wait')throw Error('未识别的指令')
 if(reel!==r)return
 r.index++;r.paused=op==='wait';r.left=0
 if(!r.paused)clockReel(line.delay*1000)
 }catch(e){r.paused=true;r.left=0;note('时间轴暂停 · '+e.message)}
 finally{r.busy=false;paintStudio()}
 }
 function reelButtons(){
 const r=reel
 if(!r)return
 let state=document.createElement('strong')
 state.textContent=r.name+'　'+Math.min(r.index+Number(r.busy),r.lines.length)+' / '+r.lines.length+(r.paused?'　等待':'')
 let pause=act(r.paused?'继续演出':'暂停演出',()=>{
 if(r.paused){r.paused=false;clockReel(r.left)}
 else{r.paused=true;clearTimeout(r.timer);r.left=Math.max(0,r.until-Date.now())}
 paintStudio()
 })
 let skip=act('跳过下一条',()=>{r.index++;advanceReel()})
 pause.disabled=skip.disabled=r.busy
 toolsBar.append(state,pause,skip,act('终止序列',stopReel))
 }
 function timelineDesk(){
 const {area,button}=work('场记 · 演出时间轴')
 const all=sessionBook.reels||[]
 const pick=field(area,'剧目',[['','新剧目'],...all.map(x=>[x.id,x.name])])
 const name=control(area,'名称','新剧目',30)
 const list=document.createElement('section')
 let lines=[]
 const opts=[['wait','等待主持人'],['camera:240','近景 · 本机'],['camera:700','全景 · 本机'],...quickOptions().filter(x=>!['pause','arm'].includes(x[0])),...stationCues.map(([n],i)=>['song:'+i,'配乐 · '+n]),['stop','停止配乐']]
 const who=field(area,'特效 / 取景棋子',[['','舞台中心'],...optionList(items)],inspected)
 const what=field(area,'演出指令',opts)
 const delay=control(area,'执行后等待秒数','2')
 function draw(){
 list.replaceChildren()
 lines.forEach((line,i)=>{
 let row=document.createElement('div');row.className='formLine'
 row.append((i+1)+'　'+(new Map(opts).get(line.key)||'已失效')+' '+(line.actor?title(line.actor):'')+'　'+line.delay+'s',
 act('↑',()=>{if(i){[lines[i-1],lines[i]]=[line,lines[i-1]];draw()}}),act('移除',()=>{lines.splice(i,1);draw()}))
 list.append(row)
 })
 }
 pick.onchange=()=>{let v=all.find(x=>x.id===pick.value);lines=structuredClone(v?.lines||[]);name.value=v?.name||'新剧目';draw()}
 function save(){
 if(!lines.length||!name.value.trim())throw Error('请填写名称并添加指令')
 let entry={id:pick.value||crypto.randomUUID(),name:name.value.trim(),lines:structuredClone(lines)}
 persistBook({...sessionBook,reels:[...all.filter(x=>x.id!==entry.id),entry]})
 return entry
 }
 area.append(button('加入序列',()=>{
 if(!Number.isFinite(+delay.value)||+delay.value<0||+delay.value>86400)throw Error('请核对等待时间')
 if(what.value.startsWith('camera')&&!who.value)throw Error('取景需要指定棋子')
 lines.push({key:what.value,actor:/^(camera|fx):/.test(what.value)?who.value:'',delay:+delay.value});draw()
 }),list,button('保存剧目',()=>{save();$('sheet').close()}),button('保存并开演',()=>{
 if(reel)throw Error('请先终止当前序列')
 let entry=save();$('sheet').close();reel={...entry,index:0,paused:false,busy:false};advanceReel()
 }))
 }

 function characterDesk(){
 let {area,button}=work('乘客证 · 仅保存在本机')
 let savedCards=sessionBook.cards||[]
 let who=field(area,'绑定棋子',optionList(state.units.filter(u=>token(u.id))),own()?.id||inspected)
 let pick=field(area,'读取档案',[['','新建'],...savedCards.map(c=>[c.id,c.name])],sessionBook.links?.[who.value])
 let inputs={}
 for(let [k,t] of Object.entries({name:'姓名',rank:'位格',aspect:'性相',resource:'资源与层数',skills:'秘仪 · 每行一项',rituals:'仪轨 · 每行一项',notes:'私人笔记'})){
 inputs[k]=control(area,t,'',k==='name'?40:1200,['skills','rituals','notes'].includes(k))
 }
 pick.onchange=()=>{
 let v=savedCards.find(c=>c.id===pick.value)
 for(let [k,n] of Object.entries(inputs))n.value=v?.[k]??(k==='name'&&who.value?title(who.value):'')
 }
 who.onchange=()=>{pick.value=sessionBook.links?.[who.value]||'';pick.onchange()}
 pick.onchange()
 area.append('同一房间换图后可选择新棋子，重新绑定已保存的乘客证。只有确认声明的文字会被公开。',button('保存并绑定',()=>{
 if(!who.value||!inputs.name.value.trim())throw Error('请选择棋子并填写姓名')
 let c={id:pick.value||crypto.randomUUID()}
 for(let [k,n] of Object.entries(inputs))c[k]=n.value.trim()
 persistBook({...sessionBook,cards:[...savedCards.filter(v=>v.id!==c.id),c],links:{...sessionBook.links,[who.value]:c.id}})
 localStorage.setItem(key+'/private/'+uid+'/@mine',who.value)
 $('sheet').close();render()
 }))
 }
 function playerTools(){
 const u=own()
 if(!u)return
 const c=sessionBook.cards?.find(x=>x.id===sessionBook.links?.[u.id])
 const strip=document.createElement('div');strip.className='cardStrip'
 const incoming=state.units.filter(x=>x.target===u.id).map(x=>title(x.id))
 strip.textContent=[c?.name,c?.rank,c?.aspect,c?.resource,unitCondition(u),incoming.length?'指向我 · '+incoming.join('、'):''].filter(Boolean).join('　')
 toolsBar.append(strip)
 for(let [kind,text] of [['交锋',[u.skill,c?.skills].filter(Boolean).join('\n')],['仪轨',c?.rituals||'']]){
 for(let skill of new Set(text.split('\n').map(s=>s.trim()).filter(Boolean))){
 let b=act((kind==='仪轨'?'◇ ':'◆ ')+skill.slice(0,20),()=>useSkill(b.dataset,targetPick))
 b.className='ritual';b.title=skill;b.disabled=playing||remote
 Object.assign(b.dataset,{actor:u.id,kind,move:skill.slice(0,96),caption:skill.slice(0,24)})
 toolsBar.append(b)
 }
 }
 }
 async function useSkill(data,target,point){
 if(!own()||own().id!==data.actor||playing||remote||host)return
 if(point&&obr){
 let choices=items.filter(it=>it.id!==data.actor&&(data.kind==='仪轨'||unit(it.id)&&unit(it.id).side!==own().side))
 let near=await Promise.all(choices.map(async it=>{
 try{let p=await obr.viewport.transformPoint(it.position);return {id:it.id,d:Math.hypot(point.x-p.x,point.y-p.y)}}catch{return {d:Infinity}}
 }))
 let hit=near.sort((a,b)=>a.d-b.d)[0]
 if(!hit||hit.d>52){note('未命中棋子，可拖至头像或选中地图目标再点能力');return}
 target=hit.id
 }
 if(playing||remote||own()?.id!==data.actor)return
 declare(data.actor,target,data)
 }
 root.addEventListener('skilldrop',e=>useSkill(...e.detail))
 bindSkillDrag(root,{x:20,y:56},detail=>root.dispatchEvent(new CustomEvent('skilldrop',{detail})))

 function archiveDesk(){
 const {area,button,status}=work('历石 · 战役存档')
 area.dataset.private='true'
 const prefix=key+'/private/'+uid+'/'
 function collect(){
 let {slots,external}=library()
 const notes=Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith(prefix)).map(k=>[k.slice(prefix.length),localStorage.getItem(k)]))
 const data={format:'westmarch/3.5',gm:host,book:sessionBook,notes}
 if(host)Object.assign(data,{slots,songs:external})
 return data
 }
 function restore(file){
 const data=validateArchive(file,host)
 if(reel||playing||boothBusy)throw Error('请先结束演出与战斗')
 let edits=[[scope,JSON.stringify(data.book)],...Object.entries(data.notes).map(([k,v])=>[prefix+k,v])]
 if(host)edits.push(['wm:cue-sheet/'+uid,JSON.stringify(data.slots)],['wm:music-library/'+uid,JSON.stringify(data.songs)])
 let prev=edits.map(([k])=>[k,localStorage.getItem(k)])
 localStorage.setItem(scope+'/previous',JSON.stringify(collect()))
 try{for(let [k,v] of edits)localStorage.setItem(k,v)}catch(err){
 for(let [k,v] of prev)if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)
 throw err
 }
 loadBook();render();archiveDesk()
 }
 if(host){
 const label=control(area,'存档名','第 '+state.round+' 轮 · '+new Date().toLocaleDateString())
 area.append(button('记录当前战局',()=>{
 if(playing||reel||!label.value.trim())throw Error('请先结束演出、结算并填写名称')
 let save=structuredClone({name:label.value,units:state.units.map(u=>({...u,label:title(u.id)})),log:state.log,skin:styleIndex(),theme:state.theme,weather:state.weather,round:state.round,order:state.order})
 persistBook({...sessionBook,saves:[save,...sessionBook.saves||[]]});archiveDesk()
 }))
 const saves=sessionBook.saves||[]
 if(saves.length){
 let pick=field(area,'战局',saves.map((s,i)=>[String(i),s.name]))
 let mapping=document.createElement('div');area.append(mapping)
 pick.onchange=()=>{
 mapping.replaceChildren()
 let save=saves[+pick.value]
 let rows=save.units.map(u=>field(mapping,u.label||u.id,[['','请选择棋子'],...optionList(items)],u.id))
 mapping.append(button('还原为未发布草稿',()=>{
 if(playing||reel||boothBusy||pending.size)throw Error('请先完成当前操作')
 let ids=rows.map(s=>s.value)
 if(ids.some(x=>!token(x))||new Set(ids).size!==ids.length)throw Error('请为每个角色指定不同的在场棋子')
 let links=new Map(save.units.map((u,i)=>[u.id,ids[i]])),map=x=>links.get(x)||''
 let src=structuredClone(save)
 let units=src.units.map(u=>({...u,id:map(u.id),target:map(u.target),face:map(u.face),object:map(u.object)}))
 let log=src.log.filter(l=>l.ids.every(x=>links.has(x))).map(l=>({...l,ids:l.ids.map(map)}))
 let order=(Array.isArray(src.order)?src.order:[]).flatMap(k=>{try{return [JSON.stringify(JSON.parse(k).map(map))]}catch{return []}})
 clearTimeout(timer);undo=structuredClone(state);endArrow();clearPractice()
 state={units,log,skin:src.skin||0,round:src.round,weather:weatherSpec(src.weather),theme:themes.includes(src.theme)?src.theme:themes[0],order}
 revision++;dirty=true;chosen='';focus=[];dock.roll(null);$('sheet').close();climate();render();note('已恢复草稿 · 请核对后手动发布')
 }))
 }
 pick.onchange()
 }
 }
 const file=document.createElement('input');file.type='file';file.accept='.json'
 let pendingFile
 const restoreBtn=button('确认恢复本机档案',()=>{if(!pendingFile)throw Error('请先选择存档');restore(pendingFile)})
 file.onchange=async()=>{
 pendingFile=null
 try{
 let f=file.files[0];if(!f||f.size>12000000)throw Error('请使用小于 12 MB 的 JSON 文件')
 let raw=JSON.parse(await f.text(),(k,v)=>['__proto__','prototype','constructor'].includes(k)?undefined:v)
 pendingFile=validateArchive(raw,host);status.textContent='将替换本机档案 · 乘客证 '+(pendingFile.book.cards||[]).length+' 张，战局 '+(pendingFile.book.saves||[]).length+' 份'
 }catch(e){status.textContent=e.message}
 }
 area.append(document.createElement('hr'),'备份含私密资料，仅供本人保存。恢复会替换档案并合并同名笔记，不自动发布。',button('导出 JSON',()=>archiveFile(collect())),file,restoreBtn)
 if(localStorage.getItem(scope+'/previous'))area.append(button('撤销上次导入',()=>restore(JSON.parse(localStorage.getItem(scope+'/previous')))))
 }

 const accents=['暮钟车站','黑章 · 聚巢','月章 · 夜访','病村 · 干花']
 const stings=['到站钟','票钳','碎裂','低鸣','倒转']
 const strikeChannel='cn.westmarch/sting1'
 let lastSting=0
 async function strike(i){
 if(!host||!stings[i])return
 if(obr)await obr.broadcast.sendMessage(strikeChannel,{i},{destination:'REMOTE'})
 music.sting(i,true)
 }
 if(obr)obr.broadcast.onMessage(strikeChannel,({data})=>{
 if(!Number.isInteger(data?.i)||!stings[data.i]||Date.now()-lastSting<350)return
 lastSting=Date.now();music.sting(data.i,false)
 })
 function accentsDesk(){
 let {area,button}=work('车站印记 · 主题与音效')
 const style=field(area,'全桌主题',accents,accents[state.skin||0])
 area.append(button('应用主题',async()=>{
 if(playing||dirty&&!offline||boothBusy)throw Error('请先完成结算并发布编队')
 let prev=state.skin;state.skin=style.selectedIndex
 try{await publish()}catch(e){state.skin=prev;throw e}
 render();$('sheet').close()
 }))
 area.append(document.createElement('hr'),'现场音效 · 发送给开启收听的成员')
 stings.forEach((s,i)=>area.append(button(s,()=>strike(i))))
 area.append(document.createElement('hr'),'在快捷栏绑定常用声音，或将声音作为时间轴指令。')
 }
 function styleIndex(){return Number.isInteger(state.skin)&&accents[state.skin]?state.skin:0}

 function quickOptions(){
 return [['pause','组后暂停'],['arm','复核'],['end','收场'],...stings.map((s,i)=>['sting:'+i,s]),...motifs.slice(1).map(m=>['fx:'+m,m]),...library().slots.map((s,i)=>['show:'+i,s.name]),...(sessionBook.profiles||[]).map(p=>['phase:'+p.key,title(p.id)+' · '+p.phase])]
 }
 function bindKeys(){
 let {area,button}=work('调度快捷栏 · 当前布景')
 let theme=show?.preset||state.weather?.preset||'常态',opts=[['','空位'],...quickOptions()]
 let cells=Array.from({length:8},(_,i)=>field(area,'车票 '+(i+1),opts,sessionBook.keys?.[theme]?.[i]||''))
 for(let [i,s] of cells.entries()){
 s.draggable=true;s.ondragstart=e=>e.dataTransfer.setData('text/plain',String(i))
 s.ondragover=e=>e.preventDefault()
 s.ondrop=e=>{e.preventDefault();let other=cells[e.dataTransfer.getData('text/plain')];if(other instanceof HTMLSelectElement)[s.value,other.value]=[other.value,s.value]}
 }
 area.append(button('保存 · '+theme,()=>{persistBook({...sessionBook,keys:{...sessionBook.keys,[theme]:cells.map(s=>s.value)}});$('sheet').close()}))
 }
 async function runQuick(key){
 if(!host||boothBusy)return
 let [op,id]=key.split(':')
 if(op==='pause'){if(playing)$('hold').click();else note('请在连战中使用组后暂停');return}
 if(op==='arm')return command({op,request:crypto.randomUUID()})
 boothBusy=true;inspect()
 try{
 if(op==='show')await playSlot(id)
 if(op==='sting')await strike(+id)
 if(op==='phase')await applyPhase(sessionBook.profiles?.find(x=>x.key===id))
 if(op==='end')await perform(null)
 if(op==='fx')await perform({...manualBase(),actor:token(inspected)?inspected:'',effect:id,onlyEffect:true},true)
 }catch(e){note(e.message)}finally{boothBusy=false;inspect();paintStudio()}
 }
 function paintStudio(){
 root.dataset.skin=styleIndex();toolsBar.replaceChildren();toolsBar.hidden=!uid
 if(!uid)return
 toolsBar.append(act('乘客证',characterDesk),act('历石存档',archiveDesk))
 toolsBar.firstChild.className='openCard';toolsBar.lastChild.className='openArchive'
 if(!host)playerTools()
 if(host){
 reelButtons();toolsBar.append(act('印记与音效',accentsDesk),act('时间轴',timelineDesk),act('怪物档案',()=>phaseDesk()),act('快捷栏',bindKeys))
 for(let b of toolsBar.children)if(['印记与音效','时间轴','怪物档案','快捷栏'].includes(b.textContent))b.className='catalogueItem'
 const opts=new Map(quickOptions()),keys=sessionBook.keys?.[show?.preset||state.weather?.preset||'常态']||['arm','pause']
 for(let [i,k] of keys.entries())if(opts.has(k)){
 let b=act((i+1)+' '+(k==='arm'&&armed?'已预约复核':opts.get(k)),()=>runQuick(k));b.className='fastKey';toolsBar.append(b)
 }
 }
 }

 const guide=document.createElement('section')
 guide.className='routeCard'
 const heading=root.querySelector('.bar')
 heading.after(guide)
 const tactical=battleField({obr,curve,bar:guide,read:()=>({state,host,blocked:playing||remote}),token,title,act,box,field,note,publish,tag:key,own,skills:id=>sessionBook.cards?.find(c=>c.id===sessionBook.links?.[id])?.skills||'',inspectId:()=>chosen||inspected,
 close:()=>$('sheet').close(),
 commit:(edit,moved)=>{if(moved)undo=null;edit?changed():render()},
 declareMove:async p=>{
 if(host)return accept(p)
 if(!offline)await obr.broadcast.sendMessage(channel,{stamp:saved,proposal:p},{destination:'REMOTE'})
 $('sheet').close();note(offline?'已模拟提案':'已提交主持人')
 }})
 let simple=true
 try{simple=localStorage.getItem('wm:guide')!=='full'}catch{}
 if(learning)simple=true
 const switchView=act('',()=>{
 simple=!simple
 try{localStorage.setItem('wm:guide',simple?'simple':'full')}catch{}
 drawGuide()
 })
 const catalogue=act('找工具',openCatalogue)
 catalogue.prepend(stationIcon('tools'))
 catalogue.className='findTool';switchView.className='switchView'
 heading.append(catalogue,switchView)
 if(offline&&!passengerDemo){let demo=act(learning?'退出练习':'跟做一次',()=>location.search=learning?'?team':'?team&learn');demo.className='learnEntry';heading.append(demo)}
 function openCatalogue(){
 const area=box('要做什么？')
 const groups=host?[
 ['team','带团准备',[['棋子编队','从地图分出两队','assign'],['怪物档案','存阶段、改头像、查伤害'],['乘客证','绑定人物和能力'],['历石存档','换图、备份与恢复']]],
 ['clash','处理交锋',[['声明行动','指定行动与目标','declare'],['交锋图','连线指定目标与顺序','order'],['战报','查看原骰与伤害','recap'],['回退','恢复上一轮前的编排','undoRound'],['保存编队',offline?'保留在本机':'同步给全桌','saveTeam']]],
 ['stage','现场演出',[['场景','地图标记与氛围','scenery'],['留声机','曲库与收听音量','openScore'],['导演台','编辑场次与字幕','directorDesk'],['时间轴','串联镜头、音乐与转场'],['印记与音效','换主题、播放音效'],['私密提词','只有本机可见','gmMemo']]],
 ['tools','个人设置',[['快捷栏','绑定常用操作'],['面板设置','调整左栏显示','workbench'],['我的能力','个人备忘','mine'],['双人模式','退出群战','backPair']]]
 ]:[
 ['team','我的角色',[['选择角色','绑定地图棋子','pickSelf'],['乘客证','记录秘仪、仪轨和资源'],['我的能力','个人备忘','mine'],['历石存档','导出或恢复角色卡']]],
 ['clash','本轮行动',[['声明行动','提交给主持人','myTurn'],['战报','查看双方的原骰和伤害','recap'],['收听设置','开启音乐与环境声','openScore']]]
 ]
 const grid=document.createElement('div');grid.className='toolGrid'
 for(let [icon,title,rows] of groups){
 const h=document.createElement('h3');h.append(stationIcon(icon),title);grid.append(h)
 for(let [label,sub,id] of rows){
 const target=id?$(id):[...toolsBar.children].find(x=>x.textContent===label)
 if(!target||target.hidden&&id==='backPair')continue
 const b=act(label,()=>{$('sheet').close();target.click()})
 b.disabled=target.disabled
 let detail=document.createElement('small');detail.textContent=sub;b.append(detail);grid.append(b)
 }
 }
 area.append(grid)
 }
 function drawGuide(){
 root.classList.toggle('simple',simple);switchView.textContent=simple?'全部功能':'简洁模式'
 guide.replaceChildren();guide.hidden=!simple
 if(!simple)return
 const ready=state.units.filter(u=>token(u.id)),n=ordered().length,done=state.log.length
 const teams=ready.some(u=>u.side===0)&&ready.some(u=>u.side===1)
 let step=!teams?0:n||playing?2:done?3:1
 let mine=own()
 const hero=document.createElement('div');hero.className='routeHero'
 let index=document.createElement('small'),titleLine=document.createElement('strong'),tip=document.createElement('span')
 index.textContent=(host?'调度台':'乘客席')+'　/　'+(playing||done&&!n?'第 '+state.round+' 轮':'第 '+(state.round+1)+' 轮')+(offline?'　·　单机演练':'')
 if(host){
 titleLine.textContent=review?'等待复核':resume?'交锋暂停':playing?'交锋 '+currentStep+' / '+totalSteps:chosen?'选择 '+title(chosen)+' 的目标':trials.length?'试掷完成':!teams?'先把棋子分成两队':n?n+' 组交锋待结算':done?'本轮已结算':'指定第一组交锋'
 tip.textContent=review?'右栏点骰调整，或使用「原骰继续」。':playing?'可以在组后暂停，记录伤害或切换阶段。':chosen?'点击另一队的头像。再点自己可取消。':trials.length?'试掷只在本机显示，正式结算会重新掷骰。':!teams?'点「棋子编队」，将双方分别放入甲、乙两队。':n?'拖头像改目标。先试掷看效果，再正式结算。':done?'在右侧「战况」记录伤害，或拖头像开始下一轮。':'从一方头像拖向对手，或依次点击双方头像。'
 }else{
 titleLine.textContent=mine?title(mine.id):'选一枚棋子作为自己'
 tip.textContent=mine?'点能力或拖到目标头像，确认后才会发送。':'先选角色，再用乘客证记录能力。私人笔记仅保存在本机。'
 }
 if(learning){
 const logged=state.log.some(l=>l.hits?.some(Boolean))
 const part=logged?4:done?3:n||playing?2:1
 index.textContent='练习　'+part+' / 4　 ·　不会写入战局'
 titleLine.textContent=logged?'完成 · 去战报查看这次交锋':done?'给受伤方记一笔伤害':playing?'看双方保留的两颗骰':n?'点亮起的「本机结算」':chosen?'再点另一队的头像':'点击甲方「落选者」的头像'
 tip.textContent=logged?'点「退出练习」返回原战局。':done?'在战况里选棋子，填写伤害，点「记入战报」。击倒由你决定。':n||playing?'骰子总分决定这次拼点胜负，伤害需要单独记录。':'两次点击就能指定目标，也可以拖动头像。'
 root.dataset.lesson=part
 const aside=root.querySelector('.inspector')
 if(aside){
 let tutorial=aside.querySelector('.lessonPath')
 if(!tutorial){tutorial=document.createElement('div');tutorial.className='lessonPath';aside.querySelector('.dockTitle').after(tutorial)}
 tutorial.replaceChildren()
 let cast=document.createElement('div');cast.className='lessonScene'
 let ids=chosen?[chosen,ready.find(u=>u.id!==chosen)?.id]:n?[ordered()[0].a.id,ordered()[0].b.id]:ready.map(u=>u.id)
 for(let [i,id] of ids.entries()){
 if(!token(id))continue
 if(i)cast.append(n||done?'→':'···')
 let person=act('',()=>choose(unit(id)));person.disabled=playing||!!done;person.className='side'+unit(id).side;person.append(photo(token(id)),title(id));cast.append(person)
 }
 tutorial.append(cast)
 for(let [i,text] of ['指定目标','拼点结算','记录伤害','查看战报'].entries()){
 let row=document.createElement('div');row.className=i+1<part?'passed':i+1===part?'present':''
 let icon=document.createElement('b');icon.textContent=i+1<part?'✓':String(i+1)
 row.append(icon,text);tutorial.append(row)
 }
 }

 if(done&&!logged)hero.append(act('去记伤害',()=>{let tab=root.querySelector('.sceneTabs [data-index="4"]');tab.click();tab.scrollIntoView({block:'center'})}))
 }
 if(tactical.moving()){
 titleLine.textContent='攻击结束 · 战后移动'
 tip.textContent=host?'选择落点，核对受限状态后确认。完成后点「结束移动」。':'选择落点，提交给主持人。'
 }
 hero.prepend(index,titleLine,tip);guide.append(hero)
 if(!host)return
 const steps=document.createElement('div');steps.className='routeSteps'
 for(let [i,[icon,label,id]] of [['team','棋子编队','assign'],['clash','交锋图','order'],['dice','正式结算','settle'],['book','战报','recap']].entries()){
 let action=act(offline&&i===2?'本机结算':label,()=>{

 $(id).click()
 })
 action.prepend(stationIcon(icon))
 action.dataset.step=i;action.classList.toggle('next',i===step&&!playing&&(!learning||step===2||root.dataset.lesson==='4'))
 action.disabled=i===3?!done:i===2?!n||playing:i===1?!teams||playing||tactical.moving():playing
 steps.append(action)
 }
 guide.append(steps)
 }

 function recordKey(l,i){return l.record||JSON.stringify([state.round,i,l.ids,l.pools])}
 function report(l){
 let extra=l.ids.map((id,k)=>l.hits?.[k]?title(id)+' '+outcomeText(l.hits[k]):'').filter(Boolean)
 return [l.summary,...extra].join('　')
 }
 function blockRuling(){
 return playing&&!resume?'请在组后暂停或结算完成时裁定':dirty&&!offline?'请先发布编队，再同步战况':trials.length?'请先清除试掷，再裁定正式交锋':''
 }
 function rulingState(){
 return {busy:boothBusy,playing,block:blockRuling(),pick:inspected,
 units:state.units.filter(u=>token(u.id)).map(u=>({id:u.id,label:(u.side?'乙':'甲')+' · '+title(u.id)+' · '+u.id.slice(-4),phase:u.phase,condition:u.condition,down:u.down})),
 logs:state.log.map((l,i)=>({key:recordKey(l,i),ids:l.ids,names:l.ids.map(title),win:l.win,tot:l.tot,hits:l.hits,label:'第 '+(i+1)+' 组　'+l.ids.map(title).join(' / '),summary:report(l)}))}
 }
 async function adjudicate(b){
 let u=unit(b.subject),l=state.log.find((v,i)=>recordKey(v,i)===b.record),k=l?.ids.indexOf(b.subject),id=epoch
 if(!u||!token(b.subject))throw Error('棋子不在场')
 if(b.op!=='status'&&(!l||k<0))throw Error('请选择正式交锋')
 if(b.op==='replay'){
 if(playing||!l.ids.every(token))throw Error('请等待本组结束，并确认双方在场')
 let e=reviewedRoll(l.pools,l.mods,l.broken,l.override)
 e.labels=l.ids.map(title);endArrow(false)
 e.direct=l.direct;stage.play({...castArt(l.ids),direct:l.direct,replay:true,arts:l.arts||castArt(l.ids).arts,ids:l.ids,pools:l.pools,mods:l.mods,broken:l.broken,override:l.override,labels:e.labels,dir:l.dir||'both',hits:l.hits||l.estimate,start:Date.now()})
 dock.roll(e);return '仅本机回放 · 沿用原骰'
 }
 if(blockRuling())throw Error(blockRuling())
 let before={...u},old=l?.hits
 if(b.op==='status'){
 u.phase=b.phase.slice(0,22);u.condition=b.condition.slice(0,56);u.down=!!b.down
 }else{
 if(b.damage!==''&&!/^\d+(?:\.\d+)?$/.test(b.damage))throw Error('请填写非负伤害值，或留空表示未定')
 l.hits=old?old.slice():[null,null]
 l.hits[k]={damage:b.damage,down:!!b.knock}
 if(b.knock)u.down=true
 }
 let wasDirty=dirty
 try{await publish()}catch(err){
 if(id===epoch){for(let field of ['phase','condition','down'])u[field]=before[field];if(l)l.hits=old;dirty=wasDirty;render()}
 throw err
 }
 if(id!==epoch)return ''
 if(b.op==='damage'&&!learning)try{keepHit(l,k)}catch{note('本机履历保存失败')}
 render()
 if(state.log.length)$('match').textContent=report(state.log.at(-1))
 try{await marks(false,id)}catch{return '已保存，地图标签更新失败，请重试'}
 return offline?'战况已保存在本机':'已同步战况与地图标记'
 }
 function boothState(){
 let {slots,external}=library(),m=music.current()
 return {ruling:rulingState(),slots:slots.map((s,j)=>({key:String(j),name:s.name,detail:[s.preset,s.effect,s.link?external.find(v=>v.url===s.link)?.title||'曲目已移除':stationCues[s.slot]?.[0]||'无音乐',soundscapes[s.bed],s.actor&&token(s.actor)?title(s.actor):'',s.caption].filter(Boolean).join(' · ')})),
 songs:[...stationCues.map(([name],i)=>[String(i),name]),...external.map((v,i)=>['web'+i,'外链 · '+v.title])],
 reply:boothReply,review,arm:armed,pick:inspected,busy:boothBusy,message:boothMessage,paused:m.paused,label:[show?.preset||state.weather?.preset||'常态',m.title,show?.bed?soundscapes[show.bed]:''].filter(Boolean).join(' / ')}
 }
 function manualBase(){
 return {preset:show?.preset||state.weather?.preset||'无动效',layers:show?.layers||state.weather?.layers,bed:show?.bed||0,slot:-1,caption:'',actor:''}
 }
 async function command(b){
 if(!host||root.hidden)return
 const {op}=b
 if(op==='arm'){boothReply=b.request;armed=!armed;note(armed?'下一组等待复核':'已取消下一组复核');paintStudio();inspect();return}
 if(['break','undo','confirm','mode','delta','extra','override','step','interrupt'].includes(op)){
 if(!review||review.nonce!==b.nonce)return
 if(op==='break'){
 let n=Number(b.die);if(!Number.isInteger(n)||n<0||n>5)return
 let i=Math.floor(n/3),j=n%3,mode=review.mode
 if(mode==='lock')review.locked=review.locked.includes(n)?review.locked.filter(x=>x!==n):[...review.locked,n]
 else if(!review.locked.includes(n)){
 if(mode==='break')review.broken[i]=review.broken[i]===j?-1:j
 else if(mode==='roll')review.pools[i][j]=trayRoll().pools[i][j]
 else if(/^[1-6]$/.test(mode))review.pools[i][j]=+mode
 }
 }
 let v=Number(b.value)
 if(op==='mode')review.mode=b.value
 if(op==='delta'&&[0,1,2,3].includes(v)){let j=v>>1;review.mods[j]=Math.max(-99,Math.min(99,review.mods[j]+(v%2?1:-1)))}
 if(op==='step')review.step=(review.step+1)%3
 if(op==='override')review.override=v===-2?null:v
 if(op==='extra'&&[0,1].includes(v))review.extra[v]=review.extra[v]?0:trayRoll().pools[v][0]
 if(op==='interrupt'){review.cancel=true;proceed?.()}
 boothReply=b.request;if(op==='undo')Object.assign(review,structuredClone(review.initial))
 if(op==='confirm')proceed?.()
 inspect();return
 }
 if(boothBusy)return
 let version=epoch
 boothBusy=true;boothMessage='正在切换…';inspect()
 try{
 if(['status','damage','replay'].includes(op)){boothMessage=await adjudicate(b);return}
 let {slots,external}=library(),s=slots[Number(b.slot)],link=String(b.song).startsWith('web')?external[Number(b.song.slice(3))]:null,base=manualBase()
 if(op==='edit'){openDirector(Number(b.slot));boothMessage='已打开场次编辑';return}
 if(op==='mix'){music.open();boothMessage='已打开留声机';return}
 if(op==='end')await perform(null)
 else if(op==='fire'){
 if(!s)throw Error('请重新选择场次')
 let source=s.link?external.find(x=>x.url===s.link):null
 if(s.link&&!source)throw Error('该外链已从曲库移除')
 await perform({effect:s.effect||"",preset:s.preset,layers:s.layers,slot:s.slot,bed:s.bed,caption:s.caption,actor:s.actor,source})
 }else if(op==='store'){
 let name='手动 '+(slots.length+1)+' · '+b.preset
 slots.push({name,effect:b.effect||'',preset:b.preset,layers:b.layers,slot:link?-1:Number(b.song),link:link?.url||'',bed:b.bed,actor:b.actor,caption:b.caption,memo:''})
 localStorage.setItem('wm:cue-sheet/'+uid,JSON.stringify(slots));boothMessage='已另存　'+name;return
 }else if(['song','pause','stop'].includes(op)){
 await music.manual(op,b.song,link)
 }else{
 if(op==='scene'){base.preset=b.preset;base.layers=b.layers}
 else if(op==='clear'){base.preset='无动效';base.layers=[0,0,0,0]}
 else if(op==='bed'){base.bed=b.bed}
 else if(op==='intro'){base.caption=b.caption;base.actor=b.actor;if(!base.caption&&!base.actor)throw Error('请选择登场人物或填写字幕')}
 else if(op==='fx'){base.effect=b.fx;base.onlyEffect=true;base.actor=b.actor}
 else return
 await perform(base,true)
 }
 boothMessage=offline?'已应用 · 单机':'已发送至当前场景'
 }catch(e){boothMessage=e.message||'操作失败，请检查连接'}
 finally{if(version===epoch){boothReply=b.request;boothBusy=false;inspect()}}
 }
 function reviewOnce(e){
 armed=false;paintStudio()
 let initial={step:0,mode:'break',locked:[],extra:[0,0],mods:e.mods,pools:e.pools,override:null,broken:[-1,-1]}
 review={...structuredClone(initial),initial,base:e.mods,original:e.pools,names:focus.map(title),nonce:crypto.randomUUID()}
 return new Promise(ok=>{
 $('release').hidden=false;proceed=()=>{$('release').hidden=true;let picked=review.cancel?null:arbiterPreview(review);review=null;proceed=null;ok(picked)}
 inspect();drawGuide();note('等待主持人复核 · 在右栏点骰或直接确认')
 })
 }


 let layout={},dirty=false,targetPick='',drafts=new Map(),revision=0,pending=new Set()
 try{layout=JSON.parse(localStorage.getItem('wm:dmLayout')||'{}')||{}}catch{}
 function own(){
 let id
 try{id=localStorage.getItem(key+'/private/'+uid+'/@mine')}catch{}
 return token(id)&&unit(id)
 }
 function paintRole(){
 root.classList.toggle('passenger',!host)
 root.classList.toggle('director',host)
 root.classList.toggle('hasInbox',!!proposals.length);root.querySelector('.bar b').textContent=host?'外境　/　调度台':'外境　/　乘客席'
 $('localWeather').hidden=host||!(state.weather||show);$('localWeather').textContent=hideWeather?'恢复动效':'隐藏动效'
 $('workbench').hidden=$('directorDesk').hidden=!host
 $('directorDesk').textContent=show?'导演台 · 演出中':'导演台'
 roles.querySelector('.gmCue').hidden=!host||!!layout.noCue
 roles.querySelector('.myTicket').hidden=host
 $('practice').hidden=!host||!!layout.noTrial
 $('backPair').hidden=!host||!!layout.noLegacy
 $('order').hidden=!host
 $('scenery').hidden=!host
 $('declare').hidden=!host
 $('myTurn').disabled=remote||playing||!state.units.length
 $('roundTag').textContent='第 '+((state.round||0)+(playing||tactical.moving()?0:1))+' 轮 · '+ordered().length+' 组待发'
 $('pendingTag').textContent=playing?'交锋中':dirty?(offline?'未保存':'未发布'):saved?(offline?'已保存':'已同步'):'待编排'
 $('pendingTag').classList.toggle('unsent',dirty)
 $('inbox').classList.toggle('unsent',!!proposals.length)
 $('openScore').textContent=host?'留声机':'收听设置'
 if(!host){
 let u=own()
 $('aimAt').hidden=!u||!unit(targetPick)||unit(targetPick).side===u.side||remote
 $('aimAt').textContent=unit(targetPick)?'对 '+title(targetPick)+' 行动':'对选中单位行动'
 roles.querySelector('.myTicket b').textContent=u?title(u.id):'请选择本次扮演的角色'
 roles.querySelector('.myTicket p').textContent=u?[u.skill,u.fx,intentOf(u),u.target?'当前目标 · '+title(u.target):''].filter(Boolean).join('\n')||'暂无公开记录':'选定后可查看公开能力和行动意图，私人笔记仅留在本机。'
 $('myTurn').textContent=u?(drafts.has(u.id)?'继续草稿':'声明我的行动'):'选择角色并行动'
 $('pickSelf').textContent=u?'切换角色':'选择角色'
 }
 root.classList.toggle('denseRows',host&&!!layout.dense)
 ticketBar.hidden=(!host&&!playing&&!remote)||(host&&!!layout.noRail&&!playing&&!remote)
 music.status()
 }
 $('localWeather').onclick=()=>{hideWeather=!hideWeather;climate();paintRole()}
 function readShow(meta){
 if(!meta||!Object.hasOwn(meta,showKey))return
 let v=meta[showKey]
 if(v!==null){
 if(!v||typeof v.id!=='string'||!Number.isFinite(v.start)||typeof v.caption!=='string'||v.caption.length>44||typeof v.actor!=='string'||!Number.isInteger(v.bed)||v.bed<0||v.bed>3||![...Object.keys(villagePresets),'无动效'].includes(v.preset))return
 if(v.id===show?.id)return
 show={id:v.id,start:v.start,caption:v.caption,actor:v.actor,name:token(v.actor)?title(v.actor):'',preset:v.preset,bed:v.bed,layers:weatherSpec(v)?.layers,onlyEffect:v.onlyEffect===true,effect:motifs.includes(v.effect)?v.effect:''}
 }else show=null
 music.setBed(show?.bed||0);climate();paintRole();paintStudio()
 }
 async function perform(data,keep=false){
 if(!host)throw Error('仅主持人可控制舞台')
 if(data?.actor&&!token(data.actor))throw Error('登场单位已离场，请重新选择')
 let id=epoch,v=data?{...data,id:crypto.randomUUID(),start:Date.now()}:null
 if(v&&!v.layers)delete v.layers;await music.perform(v,keep)
 if(epoch!==id)throw Error('已切换场景，演出未继续');hideWeather=false;readShow({[showKey]:v});climate()
 }
 $('directorDesk').onclick=()=>openDirector(0)
 function openDirector(initial){if(host)showDesk({initial,owner:uid,actors:optionList(items),title,box,act,field,run:perform,current:()=>show})}
 $('sheet').addEventListener('close',()=>inspect())
 $('openScore').onclick=music.open
 $('aimAt').onclick=()=>{if(own()&&unit(targetPick)&&own().side!==unit(targetPick).side)declare(own().id,targetPick)}
 $('gmMemo').onclick=()=>{
 if(!host)return
 let area=box('主持人提词 · 仅本机'),text=document.createElement('textarea')
 text.placeholder='场景提示、出场时机、备用对白…';text.dataset.private='true'
 let k=key+'/private/'+uid+'/director'
 try{text.value=localStorage.getItem(k)||''}catch{}
 area.append('同一房间共用此记录。不会发给其他成员。',text,act('保存提词',()=>{try{localStorage.setItem(k,text.value);$('sheet').close()}catch{note('本机存储不可用')}}))
 }
 $('workbench').onclick=()=>{
 if(!host)return
 let area=box('调度台 · 本机布局')
 for(let [k,text] of [['dense','紧凑编队'],['noRail','收起行程票'],['noCue','收起场记快捷栏'],['noTrial','隐藏试掷'],['noLegacy','隐藏双人模式']]){
 let row=document.createElement('label'),input=document.createElement('input');row.className='formLine';input.type='checkbox';input.checked=!!layout[k]
 input.onchange=()=>{layout[k]=input.checked;try{localStorage.setItem('wm:dmLayout',JSON.stringify(layout))}catch{};paintRole()}
 row.append(input,text);area.append(row)
 }
 }
 function pickActor(next){
 let area=box('我的乘客 · 仅作本机选择')
 for(let u of state.units.filter(u=>token(u.id)))area.append(act(title(u.id)+' · '+u.id.slice(-4),()=>{
 try{localStorage.setItem(key+'/private/'+uid+'/@mine',u.id)}catch{note('无法保存角色选择')}
 inspected=u.id;$('sheet').close();render();if(next)declare(u.id)
 }))
 if(!area.childElementCount)area.textContent='等待主持人发布编队'
 }
 $('pickSelf').onclick=()=>pickActor(false)
 $('myTurn').onclick=()=>own()?declare(own().id):pickActor(true)
 window.addEventListener('storage',e=>{if(e.key?.endsWith('/@mine')&&!host)paintRole()})
 const clearTrial=act('清试掷',()=>clearPractice())
 $('practice').before(clearTrial);clearTrial.hidden=true
 function clearPractice(){
 trials=[];clearTrial.hidden=true;inspect();if(ordered().length)hintArrow(ordered()[0].a.id,ordered()[0].b.id,true)
 if(!offline)return marks(true,epoch,[]).catch(e=>note(e.message))
 }
 function inspect(){
 let u=unit(inspected)
 dock.set({host,skin:styleIndex(),booth:host?boothState():null,prefix:uid?key+'/private/'+uid+'/':'',choices:state.units.filter(u=>token(u.id)).map(u=>[u.id,title(u.id)+' · '+u.id.slice(-4),[u.skill,u.fx].filter(Boolean).join('\n')]),name:token(inspected)?title(inspected):'',detail:!token(inspected)?'':u?'拼点 '+sign(u.mod)+'　'+(token(u.target)?'→ '+title(u.target):'待命')+'\n'+(intentOf(u)?intentOf(u)+'\n':'')+(u.skill||'未记录公开能力')+'\n效果 · '+(u.fx||'无')+(unitCondition(u)?'\n'+unitCondition(u):''):'尚未编队',log:trials.length?trials.map(l=>"试掷 · "+l.summary):state.log.map(report),match:focus.map(title).join(' / ')})
 }
 if(obr)obr.player.onChange(p=>{if(p.role&&host!==(p.role==='GM')){init();return}if(p.selection?.length===1&&token(p.selection[0])){inspected=p.selection[0];if(!host){targetPick=inspected;paintRole()}inspect();hintArrow(inspected,'',true)}})
 function assignDrag(from,to){
 if(tactical.moving())return note('请先结束移动')
 if(!from||!to)return
 if(playing||remote)return
 if(!host){if(unit(from.dataset.id)?.side===unit(to.dataset.id)?.side)return note('请拖到对方或使用声明行动');return declare(from.dataset.id,to.dataset.id)}
 let a=unit(from.dataset.id),b=unit(to.dataset.id)
 if(!a||!b||a.side===b.side){note('请拖到对方的棋子上');return}
 if(a.kind==='防御')return tactical.open(a.id)
 let err=tactical.issue(a,b);if(err){note(err);return tactical.open(a.id)}
 if(!['拦截','交锋'].includes(a.kind)&&a.kind)Object.assign(a,{kind:'交锋',object:'',move:'',motif:'素描'})
 a.target=b.id;inspected=b.id;chosen='';changed();hintArrow(a.id,b.id,true)
 }
 bindDrag(root.querySelector('.columns'),'.head','.unit',assignDrag)
 root.addEventListener('hoverdrop',e=>{let [a,b]=e.detail;if(a&&b&&unit(a)?.side!==unit(b)?.side)hintArrow(a,b)})
 root.addEventListener('floatdrop',e=>assignDrag(...e.detail.map(id=>[...root.querySelectorAll('.unit')].find(v=>v.dataset.id===id))))
 function box(name){
 $('sheetBody').classList.remove('stationForm');delete $('sheetBody').dataset.preserveMusic;let d=$('sheet');d.querySelector('h2').textContent=name;$('sheetBody').replaceChildren();if(!d.open)d.showModal();return $('sheetBody')
 }
 function photo(it){
 let actor=unit(it.id);it=token(actor?.face)||it
 let tile=document.createElement('span');tile.className='tile';tile.dataset.size=actor?.size||'标准'
 tile.textContent=title(it.id)[0]
 if(offline){tile.style.backgroundImage='url(portraits.png)';tile.style.backgroundPosition=(it.index%3)*50+'% '+(it.index>2?100:0)+'%';tile.textContent=''}
 else if(/^https:\/\//.test(it.image?.url)){let pic=new Image();pic.alt='';pic.src=it.image.url;pic.onload=()=>tile.replaceChildren(pic)}
 return tile
 }
 function chooser(){
 let area=box('棋子编队 · '+items.length+' 枚可选'),draft=new Map(state.units.map(u=>[u.id,u.side]))
 let tip=document.createElement('p');tip.textContent='拖动头像到甲方、乙方或未编入，也可以点击或用下拉框。'
 let grid=document.createElement('div');grid.className='roster'
 let board=document.createElement('div'),zones=document.createElement('div')
 zones.className='zones'
 for(let j of [0,-1,1]){let z=document.createElement('div');z.dataset.side=j;z.textContent=['甲方','未编入','乙方'][[0,-1,1].indexOf(j)];z.className='side'+j;zones.append(z)}
 board.append(zones,grid);area.append(tip,board)
 bindDrag(board,'.roster button','[data-side]',(from,to)=>{draft.set(from.dataset.id,+to.dataset.side);paint()})
 function paint(){
 grid.replaceChildren()
 for(let it of items){
 let card=document.createElement('div'),select=document.createElement('select')
 let side=draft.get(it.id)??-1
 let face=act(title(it.id),()=>{select.value=side===1?-1:side+1;select.onchange()})
 face.dataset.id=it.id;face.dataset.caption=title(it.id);face.prepend(photo(it));face.title=it.id
 for(let i=-1;i<2;i++)select.add(new Option(['未编入','甲方','乙方'][i+1],i,false,i===side))
 function color(){card.className='side'+side}
 select.onchange=()=>{side=+select.value;draft.set(it.id,side);color()}
 color();card.append(face,select);grid.append(card)
 }
 }
 paint()
 let foot=document.createElement('p')
 for(let side of [0,1])foot.append(act('将地图选中项编入'+(side?'乙':'甲'),async()=>{
 let ids=offline?items.filter(i=>+(i.index>=3)===side).map(i=>i.id):await obr.player.getSelection()
 if(!ids?.length){tip.textContent='地图未选择棋子，可直接点头像。';return}
 ids.forEach(id=>draft.set(id,side));paint()
 }))
 foot.append(act('应用编队',()=>{
 state.units=items.filter(it=>draft.get(it.id)>=0).map(it=>({...unit(it.id)||{id:it.id,mod:0,fx:'',target:''},side:draft.get(it.id)}))
 for(let u of state.units)if(!unit(u.target)||u.side===unit(u.target).side)u.target=''
 chosen='';$('sheet').close();changed()
 }))
 area.append(foot)
 }
 function detail(u){
 inspected=u.id;inspect()
 let body=box(title(u.id)+' · 公开效果'),mod=document.createElement('input'),fx=document.createElement('textarea')
 mod.type='number';mod.min=-99;mod.max=99;mod.value=u.mod
 fx.maxLength=160;fx.placeholder='如 潮湿、隐秘、护骰… 仅记录，不自动叠加';fx.value=u.fx
 mod.disabled=fx.disabled=!host||playing
 let skill=document.createElement('textarea')
 skill.placeholder='公开秘仪 · 每行一项，可在声明行动时选用';skill.value=u.skill||'';skill.maxLength=360;skill.disabled=fx.disabled
 const bind=document.createElement('input');bind.type='checkbox';bind.checked=!!u.bound;bind.disabled=fx.disabled
 body.append('拼点加值　',mod,bind,' 受限 · 禁止移动',skill,'公开秘仪每行一个，名称后可写「射程 6」或「远程」；未标时按近战。',fx)
 if(host&&!playing)body.append(act('应用',()=>{
 let m=mod.valueAsNumber;if(!Number.isInteger(m)||Math.abs(m)>99){mod.reportValidity();return}
 u.bound=bind.checked;u.mod=m;u.skill=skill.value.trim();u.fx=fx.value.trim();$('sheet').close();changed()
 }))
 }
 function personal(which){
 if(typeof which!=='string')which=''
 if(!uid){note('未取得玩家身份，个人属性暂不可用');return}
 let body=box('乘客档案 · 仅本机'),s=document.createElement('select'),memo=document.createElement('textarea')
 s.add(new Option('个人记录','self'))
 for(let u of state.units)if(token(u.id))s.add(new Option(title(u.id)+' · '+u.id.slice(-5),u.id))
 const prefix=key+'/private/'+uid+'/',storage=()=>prefix+s.value
 let hint=document.createElement('p');hint.textContent='每个棋子可单独记一张自己的属性卡。只写入当前浏览器，不上传，不代表获得该棋子的控制权。'
 memo.dataset.private='true';memo.placeholder='位格 / 主性相 / 实相 / 秘仪 / 状态…'
 function load(){try{memo.value=localStorage.getItem(storage())??''}catch{hint.textContent='浏览器禁止本地存储'}}
 try{let pick=which||localStorage.getItem(prefix+'@mine');if([...s.options].some(o=>o.value===pick))s.value=pick}catch{}
 s.onchange=load;load()
 body.append(hint,s,memo,act('保存到本机',()=>{try{if(memo.value)localStorage.setItem(storage(),memo.value);else localStorage.removeItem(storage());localStorage.setItem(prefix+'@mine',s.value);paintStudio();inspect();hint.textContent='已保存 · '+s.selectedOptions[0].text}catch{hint.textContent='未保存，请检查本地存储设置'}}))
 }
 function pairs(units=state.units){
 let result=[]
 for(let u of units){
 let v=units.find(x=>x.id===u.target)
 if(!v||u.side===v.side||!token(u.id)||!token(v.id))continue
 if(v.target===u.id&&u.side===1)continue
 result.push({a:u.side?v:u,b:u.side?u:v,dir:v.target===u.id?'both':u.side?'b':'a'})
 }
 return result
 }
 function choose(u){
 if(tactical.moving()&&!playing&&!remote)return tactical.open(u.id)
 inspected=u.id;if(!host){targetPick=u.id;paintRole()}inspect();hintArrow(u.id,'',true);if(!host||playing)return
 let a=unit(chosen)
 if(!a||a.side===u.side){chosen=chosen===u.id?'':u.id;render();note(chosen?'已选 '+title(chosen)+'，点对方头像指定目标':'已取消选中');return}
 if(a.kind==='防御')return tactical.open(a.id)
 let err=tactical.issue(a,u);if(err){note(err);return tactical.open(a.id)}
 if(!['拦截','交锋'].includes(a.kind)&&a.kind)Object.assign(a,{kind:'交锋',object:'',move:'',motif:'素描'})
 a.target=u.id;chosen='';changed();hintArrow(a.id,u.id,true)
 }
 function render(){
 paintStudio()
 $('admin').hidden=!host
 $('network').textContent=offline?'单机演示':(host?'主持人':'玩家')+' · '+items.length+' 枚棋子'
 for(let i of [0,1]){
 let list=$('camp'+i);list.replaceChildren()
 for(let u of state.units.filter(u=>u.side===i&&token(u.id))){
 let row=document.createElement('div');row.className='unit side'+i+(chosen===u.id?' pick':'')+(focus.includes(u.id)?' current':'')
 let f=act('',()=>choose(u));f.className='head';f.prepend(photo(token(u.id)))
 row.dataset.id=f.dataset.id=u.id;f.dataset.caption=title(u.id);f.title='点击查看或拖到对方指定目标';let info=document.createElement('div'),name=document.createElement('b'),fx=document.createElement('small'),intent=document.createElement('span')
 name.textContent=title(u.id)+'  '+sign(u.mod)
 let last=state.log.filter(l=>l.ids.includes(u.id)).at(-1)
 let result=last?(last.win<0?'平局':last.ids[last.win]===u.id?'胜出':'失败'):''
 intent.className='targetText';intent.textContent=(token(u.target)?title(u.target):'待命')+(result?'　'+result:'');if(token(u.target))intent.classList.add('aimed')
 if(result==='失败')intent.style.color='#ff8267'
 fx.textContent=[unitCondition(u),describe(u),u.fx].filter(Boolean).join('　')||'无公开效果';fx.title=u.fx
 info.append(name,intent,fx);f.append(info);row.append(f,act('能力',()=>detail(u)))
 const pick=act(tactical.moving()?(u.walked?'已移':'移动'):'选招',()=>tactical.open(u.id))
 pick.disabled=playing||remote||u.down||!!(tactical.moving()&&u.walked)
 row.append(pick)
 if(u.bound)fx.textContent='受限 · '+fx.textContent
 if(token(u.target)&&unit(u.target)){
 const result=tactical.check(u,unit(u.target))
 intent.textContent+=' · '+tactical.desc(result)
 if(result.error)intent.style.color='#ff8267'
 }
 if(host&&(u.target||u.kind)&&!playing)row.append(act('撤',()=>{Object.assign(u,{target:'',kind:'',move:'',motif:'',object:''});changed()}))
 row.onmouseenter=()=>{if(!playing&&!remote&&!chosen){inspected=u.id;inspect();hintArrow(u.id)}};list.append(row)
 }
 if(!list.childElementCount)list.textContent=host?'从「棋子编队」加入角色':'等待主持人编队'
 }
 $('admin').querySelectorAll('button,input').forEach(el=>el.disabled=playing)
 updateBoard()
 $('practice').disabled=remote||playing||!pairs().length
 $('settle').disabled=playing||!pairs().length
 $('backPair').disabled=playing
 inspect();
 }
 function changed(){
 revision++;dirty=true
 endArrow(!ordered().length);if(trials.length)clearPractice()
 state.log=state.log.filter(l=>l.ids.every(unit));state.order=(state.order||[]).filter(k=>pairs().some(p=>pairKey(p)===k));state.stamp='';render();if(ordered().length)hintArrow(ordered()[0].a.id,ordered()[0].b.id,true);note('已指定 '+pairs().length+' 组 · '+($('live').checked?'等待同步':'本机草稿，发布后全桌可见'))
 if($('live').checked){clearTimeout(timer);timer=setTimeout(()=>publish().catch(err=>note(err.message)),250)}
 }
 function publish(cast=null){
 clearTimeout(timer)
 let payload=structuredClone({step:state.step||'attack',ground:offline?state.ground||[]:[],units:state.units,log:state.log,round:state.round,weather:weatherSpec(state.weather),order:state.order||[],theme:state.theme||themes[0],skin:styleIndex(),cast,stamp:crypto.randomUUID()}),id=epoch
 let edit=revision,waiting=pending
 waiting.add(payload.stamp)
 sending=sending.catch(()=>{}).then(async()=>{
 if(id!==epoch)return
 if(offline){if(!learning)localStorage.setItem(key,JSON.stringify(payload))}
 else{
 if(!host||await obr.player.getRole()!=='GM')throw Error('仅主持人可以发布')
 if(new TextEncoder().encode(JSON.stringify(payload)).length>14500)throw Error('战局记录过大，请精简编队或状态')
 if(id!==epoch)return
 await obr.scene.setMetadata({[key]:payload})
 }
 if(id!==epoch)return
 saved=payload.stamp
 if(revision===edit){dirty=false;paintRole()
 if(!playing)note(offline?'已保存到本机':'已发布 · 场景内共享')}
 }).catch(e=>{
 if(id===epoch){dirty=true;paintRole()}
 throw e
 }).finally(()=>waiting.delete(payload.stamp))
 return sending
 }
 let animation=0
 function apply(meta){
 let x=meta?.[key]
 if(!x||pending.has(x.stamp)||x.stamp===saved||!Array.isArray(x.units)||!Array.isArray(x.log))return
 if(playing&&host)return
 if(playing)playing=false
 if(!x.units.every(u=>u&&typeof u.id==='string'&&[0,1].includes(u.side)&&Number.isInteger(u.mod)&&Math.abs(u.mod)<=99&&typeof u.target==='string'&&typeof u.fx==='string'))return
 if(x.order&&!Array.isArray(x.order)||x.units.some(u=>['move','motif','kind','skill','object'].some(k=>u[k]!=null&&typeof u[k]!=='string')))return
 if(x.units.some(u=>['alias','face','size'].some(k=>u[k]!=null&&typeof u[k]!=='string')))return
 if(!x.log.every(v=>Array.isArray(v?.ids)&&v.ids.length===2&&[-1,0,1].includes(v.win)&&typeof v.summary==='string'))return
 if(x.units.some(u=>['phase','condition'].some(k=>u[k]!=null&&typeof u[k]!=='string')||u.down!=null&&typeof u.down!=='boolean'))return
 if(x.log.some(v=>v.hits!=null&&(!Array.isArray(v.hits)||v.hits.length!==2||v.hits.some(h=>h!=null&&(typeof h.damage!=='string'||typeof h.down!=='boolean')))))return
 if(trials.length)clearPractice();dirty=false;saved=x.stamp;state=structuredClone(x);climate();chosen='';let run=++animation
 if(!$('sheetBody').dataset.preserveMusic&&!$('sheetBody').querySelector('[data-private]'))$('sheet').close()
 remote=false;focus=[];render()
 if(x.cast&&Math.abs(Date.now()-x.cast.start)>=2300)endArrow();if(!x.cast){if(!x.log.length&&ordered().length)hintArrow(ordered()[0].a.id,ordered()[0].b.id);else{endArrow();stage.stop(!x.log.length||!pairs().length)}}
 if(!host&&x.cast&&Math.abs(Date.now()-x.cast.start)<2300&&Array.isArray(x.cast.ids)&&x.cast.ids.length===2&&x.cast.ids.every(id=>token(id))){
 try{
 let roll=reviewedRoll(x.cast.pools,x.cast.mods,x.cast.broken,x.cast.override);roll.direct=x.cast.direct
 endArrow(false);remote=true;focus=x.cast.ids;render();cue(x.cast.start);setTimeout(()=>{if(run===animation&&remote){remote=false;focus=[];stage.stop();render();note('等待主持人同步结果')}},4600);$('match').textContent=focus.map(title).join('　↔　')
 note('主持人正在结算 · 同步骰面')
 roll.labels=focus.map(title);stage.play({...x.cast,arts:castArt(focus).arts,theme:x.cast.theme||state.theme,labels:roll.labels});dock.roll(roll,Math.max(0,Date.now()-x.cast.start));runTray(ctx,roll,()=>run===animation,Math.max(0,Math.min(1700,Date.now()-x.cast.start)))
 return
 }catch{}
 }
 if(x.log.length){
 let last=x.log.at(-1)
 $('match').textContent=report(last)
 try{let ev=reviewedRoll(last.pools,last.mods,last.broken,last.override);ev.direct=last.direct;ev.labels=last.ids.map(title);dock.roll(ev,2200);paintTray(ctx,ev,2200)}catch{}
 }else{$('match').textContent='';dock.roll(null);paintTray(ctx,null,0)}
 note(x.log.length?'第 '+x.round+' 轮 · '+x.log.length+' 组已结算，点战报查看':'已读取场景编队')
 }
 async function marks(clear,id=epoch,practice=null){
 if(offline)return
 if(!practice&&await obr.player.getRole()!=='GM')throw Error('需要主持人权限')
 let api=practice?obr.scene.local:obr.scene.items,all=await obr.scene.items.getItems()
 if(id!==epoch)return
 let prev=(practice?await api.getItems():all).filter(x=>x.type==='LABEL'&&x.metadata?.[marker]===true).map(x=>x.id)
 let labels=[]
 if(!clear)for(let u of state.units){
 let actor=all.find(x=>x.id===u.id&&visible(x))
 if(!actor)continue
 let rows=(practice||state.log).filter(l=>l.ids.includes(u.id)).map(l=>{
 let k=l.ids.indexOf(u.id),out=l.win<0?'平局':k===l.win?'胜出':'失败',v=all.find(x=>x.id===l.ids[1-k]&&visible(x))
 if(!v)return ''
 
 let dice=l.pools?.[k]?.map((n,j)=>l.broken?.[k]===j?'×'+n:n).join(' ')
 if(l.direct===k)return ['单向受击 · '+title(v.id),l.hits?.[k]?outcomeText(l.hits[k]):'预计受伤 '+(l.estimate?.[k]?.damage||0)].join('　')
 if(l.direct===1-k)return '单向命中 '+l.tot[k]+' · '+title(v.id)+' ['+dice+']'
 return [out+' '+l.tot[k]+' ∶ '+l.tot[1-k]+' 对 '+title(v.id).slice(0,8),dice?'['+dice+'] '+sign(l.mods[k]):'',l.hits?.[k]?outcomeText(l.hits[k]):l.estimate?.[k]?'预计受伤 '+l.estimate[k].damage:''].filter(Boolean).join('　')
 }).filter(Boolean)
 if(!practice&&unitCondition(u))rows.push(unitCondition(u))
 if(rows.length)labels.push(buildLabel().plainText((practice?'试掷 · ':'')+rows.join('\n')).attachedTo(u.id).position({x:actor.position.x,y:actor.position.y+(practice?84:-84)}).fontSize(19).fillColor(u.down||rows.some(x=>x.startsWith('失败'))?'#ff846c':'#ffe0a0').backgroundColor('#130f0b').backgroundOpacity(.95).metadata({[marker]:true}).build())
 }
 if(labels.length)await api.addItems(labels)
 if(id===epoch&&prev.length)await api.deleteItems(prev)
 }
 async function play(write){
 if(playing||write&&!host||boothBusy)return
 let queue=ordered(),id=epoch
 if(!queue.length||tactical.moving())return
 const invalid=tactical.problem(state.units);if(invalid){note(invalid);return}
 endArrow(false);hold=fast=false;currentStep=0;totalSteps=queue.length;playing=true;chosen='';clearTimeout(timer);const run=++animation
 let log=[]
 try{
 if(trials.length)await clearPractice()
 if(write){undo=structuredClone(state);state.log=[];state.round=(state.round||0)+1}
 for(let {a,b,dir} of queue){
 if(id!==epoch)return
 if(!token(a.id)||!token(b.id))continue
 let error=tactical.problem([a,b].map(u=>({...u,target:focusTarget(u)})))
 function focusTarget(u){return u===a&&dir!=='b'?b.id:u===b&&dir!=='a'?a.id:''}
 if(error){note(error);continue}
 let e=trayRoll();e=resolve({...e,mods:[a.mod,b.mod]})
 fast=false;currentStep++;focus=[a.id,b.id];render()
 if(armed){let picked=await reviewOnce(e);if(id!==epoch||run!==animation)return;if(!picked){note('已中断本组');continue}e=picked;drawGuide()}
 if(dir!=='both'&&e.override==null){e.override=dir==='a'?0:1;e.win=e.override}
 let ties=0
 while(e.win<0&&e.override==null&&ties<100){ties++;e=reviewedRoll(trayRoll().pools,e.mods,e.broken)}
 const impact=tactical.impact(a,b,e,dir)
 if(dir!=='both'&&e.win===(dir==='a'?0:1))e.direct=1-e.win
 $('match').textContent=title(a.id)+'　'+(dir==='both'?'↔':dir==='a'?'→':'←')+'　'+title(b.id)
 note((write?'正式':'试掷')+'　'+(log.length+1)+' / '+queue.length)
 await stage.open()
 if(id!==epoch||run!==animation)return
 let cast={...castArt(focus),direct:e.direct,hits:impact.hits,ids:focus.slice(),mods:e.mods,pools:e.pools,override:e.override??null,broken:e.broken||[-1,-1],dir,start:Date.now()}
 if(write&&!offline)await publish(cast)
 if(id!==epoch||run!==animation)return
 cue(Date.now());stage.play({...cast,labels:focus.map(title),start:Date.now()})
 e.labels=focus.map(title);dock.roll(e);if(!await runTray(ctx,e,()=>epoch===id&&run===animation&&!fast)){if(epoch!==id||run!==animation)return;dock.roll(e,2200);paintTray(ctx,e,2200)}
 stage.stop(false)
 if(!token(a.id)||!token(b.id))continue
 let summary=(e.audit||'')+focus.map((i,k)=>e.direct===k?title(i)+' · 未对拼':title(i)+(unit(i)?.target===focus[1-k]&&unit(i)?.move?'〈'+unit(i).move.slice(0,24)+'〉':'')+' ['+e.pools[k].map((v,j)=>e.broken?.[k]===j?'×'+v:v).join(' ')+'] '+equation(e,k,2000)).join('　/　')+'　'+(e.win<0?'平局':title(focus[1-e.win])+' 失败')
 summary+=(ties?' · 再投 '+ties+' 次':'')+(impact.text?' · '+impact.text:'')
 log.push({direct:e.direct,estimate:impact.hits,record:crypto.randomUUID(),dir,arts:cast.arts,ids:focus.slice(),win:e.win,tot:e.tot,summary,mods:e.mods,pools:e.pools,override:e.override??null,broken:e.broken||[-1,-1]})
 if(write){
 state.log=log
 if(a.target===b.id){a.target='';a.kind='';a.move='';a.motif=''}
 if(b.target===a.id){b.target='';b.kind='';b.move='';b.motif=''}
 if(currentStep===totalSteps&&!pairs().length&&!learning)tactical.step('move')
 render()
 await publish();await marks(false,id)
 }else{trials=log;clearTrial.hidden=false;inspect();await marks(false,id,trials)}
 if(id!==epoch)return
 $('match').textContent=summary
 if(hold&&currentStep<totalSteps){await new Promise(ok=>{resume=ok;updateBoard();inspect()});resume=null;if(run!==animation)return}
 }
 if(write&&!log.length&&undo){state.round=undo.round;state.log=undo.log;undo=null;note('本轮未结算 · 保留原编排');return}
 note(write?'结算完成 · '+log.length+' 组'+(offline?' · 单机':' · 已标记地图'):'试掷完成 · 未发布')
 }catch(err){note('结算中断 · '+err.message)}
 finally{if(run===animation){stage.stop();playing=false;hold=false;resume=null;focus=[];render()}}
 }
 function visible(it){return it.type==='IMAGE'&&it.visible!==false&&!['MAP','FOG'].includes(it.layer)}
 function sceneItems(all){
 tactical.collect(all)
 items=all.filter(visible);render()
 }
 async function init(){
 stopReel()
 targetPick='';drafts.clear();revision=0;pending=new Set();dirty=false;proceed?.();armed=false;boothBusy=false;boothMessage='';show=null;music.reset();let id=++epoch;animation++;aimActive=false;stage.climate(null);resume?.();resume=null;proposals=[];undo=null;sounds.forEach(clearTimeout);sounds=[];remote=hold=fast=false;stage.stop();clearTimeout(timer);unsub?.();unsub=null
 playing=false;saved='';chosen='';state={units:[],log:[],round:0};items=[];uid='';host=offline;focus=[];$('live').checked=false
 trials=[];clearTrial.hidden=true;inspected='';dock.roll(null);$('sheet').close();render();paintTray(ctx,null,0)
 try{
 if(offline){
 host=!passengerDemo;uid=learning?'demo-training':host?'demo':'demo-player';loadBook();items=people.map((p,index)=>({id:'demo'+index,index,name:p.name,position:{x:p.x,y:p.y}}))
 state.units=items.map((p,i)=>({id:p.id,mod:people[i].mod,side:+(i>=3),target:'demo'+(i+3)%6,fx:'',motif:motifs[[1,2,3,4,5,0][i]],move:['持握雷霆 · 远程','余音 · 远程','远程攻击','远程攻击','远程攻击','远程攻击'][i]}))
 if(learning){items[3].position.x=items[0].position.x+140;items=items.filter(p=>[0,3].includes(p.index));state.units=state.units.filter(x=>token(x.id));for(let u of state.units){u.target='';u.move=''}}
 render();note(host?'独立演示 · 先选招再连线，试掷不改记录':'乘客演示 · 选择自己的角色后声明行动')
 if(!learning)try{apply({[key]:JSON.parse(localStorage.getItem(key))})}catch{}
 if(learning)note('练习场 · 随时可以退出')
 const screen=new URLSearchParams(location.search).get('view')
 if(screen==='plan'&&host)planOrder()
 if(screen==='tools')openCatalogue()
 return
 }
 if(!await obr.scene.isReady()){note('等待场景');return}
 let [role,all,pid,m]=await Promise.all([obr.player.getRole(),obr.scene.items.getItems(),obr.player.getId(),obr.scene.getMetadata()])
 if(id!==epoch)return
 host=role==='GM';if(pid&&obr.room.id)uid=obr.room.id+'/'+pid;loadBook()
 try{let stale=(await obr.scene.local.getItems()).filter(x=>x.type==='CURVE'&&x.metadata?.[tag]===true)
 if(stale.length)await obr.scene.local.deleteItems(stale.map(x=>x.id))}catch{}
 if(id!==epoch)return
 await tactical.grid();if(id!==epoch)return
 sceneItems(all);note(host?'先点棋子编队，再点己方和目标头像':'等待主持人发布编队')
 music.receive(m);readShow(m);apply(m)
 unsub=obr.scene.onMetadataChange(meta=>{if(epoch===id){music.receive(meta);readShow(meta);apply(meta)}})
 }catch(e){note('场景读取失败 · '+e.message)}
 }
 $('assign').onclick=chooser;$('mine').onclick=personal
 $('saveTeam').onclick=()=>publish().then(()=>marks(false)).catch(e=>note(e.message))
 $('live').onchange=()=>{clearTimeout(timer);if($('live').checked)publish().catch(e=>note(e.message))}
 $('lines').onclick=()=>{preview=!preview;$('lines').textContent=preview?'隐藏箭头':'显示箭头';if(!preview)endArrow();else hintArrow(ordered().find(p=>p.a.id===inspected||p.b.id===inspected)?inspected:ordered()[0]?.a.id);}
 $('practice').onclick=()=>play(false);$('settle').onclick=()=>play(true)
 $('removeMarks').onclick=()=>marks(true).then(()=>note('已清除群战标签')).catch(e=>note(e.message))
 $('recap').onclick=()=>{
 let area=box('最近一轮 · 公开结果')
 for(let l of state.log){let row=document.createElement('p');row.textContent=report(l);area.append(row)}
 if(!state.log.length){area.textContent='暂无结算';return}
 let msg=['【外境 · 第 '+state.round+' 轮】',...state.log.map((l,j)=>(j+1)+'. '+report(l))].join('\n')
 let copy=act('复制 QQ 战报',async()=>{
 try{await navigator.clipboard.writeText(msg);copy.textContent='已复制，可粘贴到 QQ'}
 catch{let field=document.createElement('textarea');field.readOnly=true;field.value=msg;area.append(field);field.select();copy.textContent='请按 Ctrl+C 复制';copy.disabled=true}
 })
 area.append(copy)
 }
 if(offline){$('removeMarks').hidden=true;$('saveTeam').textContent='本机保存';$('settle').textContent='本机结算';$('live').parentNode.hidden=true;$('lines').hidden=true}
 else{
 obr.scene.items.onChange(sceneItems);obr.scene.onReadyChange(init)
 
 }
 $('backPair').textContent=offline?'返回轮战':'双人模式'
 $('backPair').onclick=()=>{stopReel();root.hidden=true;stage.climate(null);stage.stop();legacy.hidden=false}
 let go=act('群战',()=>{if(offline)seek(t,false);legacy.hidden=true;root.hidden=false;climate();render()})
 ;(offline?document.querySelector('.tools'):legacy.querySelector('.top')).append(go)
 legacy.hidden=true;init()
}




