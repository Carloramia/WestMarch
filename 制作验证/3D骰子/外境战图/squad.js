function squad(obr,buildLabel,curve,legacy,buildImage,buildEffect){
 const params=new URLSearchParams(location.search),arena=!obr&&(params.has('arena')||!location.search)&&!params.has('learn')
 const villageRun=arena&&params.get('view')==='village'&&!params.has('player')
 // A fresh rehearsal URL keeps the previous take's local cues, party and log intact.
 const take=villageRun&&/^[0-9a-f]{32}$/.test(params.get('take'))?'/'+params.get('take'):''
 const offline=!obr,passengerDemo=offline&&params.has('player'),root=document.createElement('article'),key=villageRun?'cn.westmarch/village-exercise'+take:arena?'cn.westmarch/arena':'cn.westmarch/formation2',marker=key+'/result',tag=key+'/arrows'
 const learning=offline&&!passengerDemo&&new URLSearchParams(location.search).has('learn')
 root.classList.toggle('learning',learning)
 root.id='squad'
 root.classList.add('wj-popover')
 root.innerHTML=`<div class="bar roomHeader wj-head wj-double-rule"><div class="roomIdentity"><b class="wj-title">外境调度台</b><span class="wj-meta" id="network"></span></div><div class="wj-inline-tools"></div><button id="readClashes" hidden>交锋图</button><button id="mine">我的能力</button><button id="recap">战报</button></div>
 <div class="bar wj-compact-bar" role="group" aria-label="同步与快捷操作"><label title="实时共享"><input id="live" class="wj-check" type="checkbox" aria-label="实时共享">同步</label><button id="lines" title="隐藏地图箭头" aria-label="地图箭头" aria-pressed="true">箭头</button><div class="wj-quick"></div></div>
 <div class="bar wj-room-status"><div id="admin"><button id="assign">棋子编队</button><button id="saveTeam" class="wj-micro-btn">发布编队</button><button id="removeMarks">清除结果</button><button id="settle" class="primary">拼点并标记</button></div><span id="activity" role="status" tabindex="0"></span><button id="practice">试掷</button></div>
 <div class="columns"><section><h3 class="wj-faction-rail wj-double-rule">甲方 <span class="wj-meta wj-faction-count"></span></h3><div class="camp" id="camp0"></div></section><section><h3 class="wj-faction-rail wj-double-rule">乙方 <span class="wj-meta wj-faction-count"></span></h3><div class="camp" id="camp1"></div></section></div>
 <div class="bar" id="match"></div><div class="felt"><canvas width="1800" height="460"></canvas></div>
 <dialog id="sheet"><form method="dialog"><button style="float:right">关闭</button></form><h2></h2><div id="sheetBody"></div></dialog>`
 document.body.prepend(root)
 let state={units:[],log:[],round:0},items=[],host=offline,chosen='',playing=false,epoch=0,seq=0,saved='',timer,preview=true,focus=[],unsub,uid='',sending=Promise.resolve()
 const ctx=root.querySelector('canvas').getContext('2d'),note=s=>{$('activity').textContent=s;$('activity').title=s}
 const token=id=>items.find(x=>x.id===id),unit=id=>state.units.find(u=>u.id===id)
 const title=id=>{let it=token(id);return (unit(id)?.alias||it?.text?.plainText||it?.name||'棋子').slice(0,18)}
 const act=(text,fn)=>{let b=document.createElement('button');b.textContent=text;b.onclick=fn;return b}
 const stage=arena?practiceMap({root,villageRun,exerciseHint,token,title,select:mapSelect,refresh:render,enabled:()=>preview,
   read:()=>({field:tactical,state,inspection:inspected,blocked:playing||remote,paused:!!resume})})
   :offline?rehearsalStage(token,()=>preview):mapStage(obr,token,()=>preview,note)
 const mapRoot=arena?document.querySelector('.practiceMap'):null
 const updateMapRecap=mapRoot?wjRoundPanel(mapRoot,'map'):null
 const mapPause=mapRoot?act('暂停本击',()=>$('hold').click()):null
 if(mapPause){mapPause.hidden=true;mapPause.className='mapPause';mapRoot.querySelector('footer').append(mapPause)}
 let openGraph=null,aimIds=[]

 let inspected='',trials=[],hideWeather=false,aimKey='',aimActive=false
 let show=null
 const subtitles=wjSubtitleBus(obr,stage,()=>({host,show,hidden:root.hidden||hideWeather,
  allowed:workspace==='live'&&!learning&&!deskOnly()}),inspect)
 window.addEventListener('pagehide',subtitles.clear)
 const fronts=obr&&buildEffect?localClimate(obr,buildEffect,note):null
 const playheads=new Map()
 let rehearsalTimer,rehearsal=null,cueRetry=null,cuePreview=null,cuePlan,cueIndex=0,cueVersion=0,cueLast="",cueHistory=[]
 function previewFor(label,duration,message){
  const id=epoch
  clearTimeout(rehearsalTimer)
  cuePreview=label
  rehearsalTimer=setTimeout(()=>{
   if(id!==epoch)return
   climate();boothMessage=message;inspect()
  },duration)
 }
 function climate(){
 rehearsal=null;cuePreview=null
 clearTimeout(rehearsalTimer)
 let visual=show?{layers:show.layers||villagePresets[show.preset]||[0,0,0,0],speed:1,show}:null
 const front=skyConfig(show?.front)
 fronts?.set(hideWeather||root.hidden?null:front)
 if(visual&&front&&(front.screen||!fronts))visual.front=front
 const intro=show&&(show.actor||show.caption||show.effect||show.cinemaTail||show.cinema?.kind==='tension')&&(show.persist||Date.now()-show.start<(show.span||7500))
 const animated=visual?.front||visual?.layers.some(n=>n>0)||visual?.show?.cinema?.tension>1
 stage.climate(hideWeather||root.hidden||!animated&&!intro?null:visual)
 if(intro&&!animated&&!show.persist)rehearsalTimer=setTimeout(climate,Math.max(50,show.start+(show.span||7500)+10-Date.now()))
 }
 let routing=false
 function hintArrow(from,to='',explicit){
 if(routing)return
 if(playing||remote||trials.length&&!explicit?.range)return

 let match=explicit?.range?null:currentLinks().find(p=>p.a.id===from&&p.b.id===to||p.b.id===from&&p.a.id===to)
 if(!match&&!to)match=currentLinks().find(p=>p.a.id===from&&p.dir!=='b'||p.b.id===from&&p.dir!=='a')||currentLinks().find(p=>p.a.id===from||p.b.id===from)
 let ids=match?[match.a.id,match.b.id]:[from,to]
 if(to&&!match&&unit(from)&&unit(to)&&tactical.issue(unit(from),unit(to),explicit?.range?explicit:undefined))return endArrow()
 if(!preview||root.hidden||!ids.every(token)||ids[0]===ids[1]){
 endArrow();return
 }
 const draft=!host&&exchange.sent.get(from)
 const waiting=!!draft&&draft.target===to&&turns.open(draft)
 let dir=match?.dir||(unit(to)?.target===from?'both':unit(from)?.side?'b':'a')
 if(!match&&unit(from)?.side)ids.reverse()
 markFocus(ids);if(offline&&!arena)return
 const pending=!host&&draft&&turns.open(draft)
 const targetEdit=!!to&&!match&&!pending&&!!explicit?.range
 const draftEdge=targetEdit?{from:pid(from,''),to:pid(to,'')}:null
 let sig=JSON.stringify([ids,dir,waiting,draftEdge]);if(aimActive&&sig===aimKey)return;aimKey=sig;aimActive=true
 aimIds=ids;syncClashMap()
 stage.play({preview:true,ids,dir,waiting,draft:draftEdge,start:Date.now()})

 }
 function markFocus(ids){root.querySelectorAll('.unit').forEach(row=>row.classList.toggle('previewed',ids.includes(row.dataset.id)))}
 function endArrow(close=true){markFocus([]);if(aimActive){stage.stop(close);aimIds=[];syncClashMap()}aimActive=false}
 const dock=splitView(obr,root,personal,command)
// Local decisions and room proposals. Only the GM commits them to scene metadata.
 const dispatch=document.createElement('section')
 dispatch.className='dispatch'
 dispatch.innerHTML=`<div class="bar"><button id="declare">声明行动</button><button id="order">行程</button><button id="inbox">提案</button><button id="undoRound">回退</button><button id="bells">音效关</button><button id="scenery">场景</button><button id="hold">组后暂停</button><button id="release" hidden>原骰继续</button><button id="skipFilm">快进本组</button></div><div class="tickets"></div>`
 root.querySelector('.columns').before(dispatch)
 let undo=null,hold=false,resume=null,fast=false,remote=false,sounds=[],currentStep=0,totalSteps=0
 let playerId='',connection='',reviewing=null
 const turns=roundTools()
 const channel='cn.westmarch/intent3',motifs=['素描','雷霆','余音','烛火','墨迹','蝶翼'],kinds=['交锋','拦截','援护','保护','仪轨','场景','防御'],themes=['常夜','婚礼','聚巢','余烬']
 const ticketBar=dispatch.querySelector('.tickets')
 const exchange=actionExchange({obr,tools:turns,channel,note,context:()=>({
  privateOrder:m=>clues.order(m),state,host,user:playerId,connection,stamp:saved,token,valid:validProposal,blocked:playing||remote||resetBusy,
  check:(a,b,name)=>tactical.issue(a,b,tactical.r.option(a,name))
 }),update:()=>{
  render()
  if(!host&&!orders.aiming()&&!remote&&!playing){
   const p=currentOrder(own()?.id)
   if(p&&turns.open(p)&&p.target&&['交锋','拦截'].includes(p.kind))hintArrow(p.actor,p.target,tactical.r.option(unit(p.actor),p.move))
   else if(p&&['withdrawn','returned','expired'].includes(p.status))endArrow()
  }
 }})
 const proposals=exchange.inbox
 const controls=u=>!!u&&(host||offline||!!playerId&&turns.controller(u,state)===playerId)
 const controlled=()=>state.units.filter(u=>token(u.id)&&controls(u))
 function turnSummary(){
  return turns.summary(state,state.units.filter(u=>token(u.id)),u=>tactical.problem([u],state.units),proposals)
 }
 function currentOrder(id){
  const guard=exchange.bySlot(id,'@guard')
  return guard&&['pending','unconfirmed','sending'].includes(guard.status)?guard:exchange.sent.get(id)
 }
 function playerStatus(u){
  const p=exchange.sent.get(u.id)
  return p?[turns.receipt(p),p.move||p.kind,p.target?'→ '+title(p.target):''].filter(Boolean).join('　'):''
 }
 function field(area,label,options,value){
 let row=document.createElement('label'),sel=document.createElement('select')
 row.className='formLine';row.append(label,sel);area.append(row)
 for(let item of options){let [key,name]=Array.isArray(item)?item:[item,item];sel.add(new Option(name,key))}
 if([...sel.options].some(o=>o.value===value))sel.value=value
 return sel
 }
 function optionList(list){return list.map(u=>[u.id,title(u.id)+' · '+u.id.slice(-4)])}
 function pairKey(p){return JSON.stringify(p.points?[p.a.id,p.b.id,...p.points]:p.extra?[p.a.id,p.b.id,p.extra.id]:[p.a.id,p.b.id])}
 function actionLabel(p,i){
  if(p.result)return knownArts(p.result)?.[i]?.label||((i?'a':'b')===p.dir?'应对':'交锋')
  if((i?'a':'b')===p.dir)return '应对'
  const action=pointAction(p,i)
  const actor=i?p.b:p.a,index=actionSlots(actor).indexOf(action)
  return (action.move&&index>=0?visibleMove(actor,index):action.move||action.kind||'交锋').slice(0,22)
 }
 function actionText(p){return [0,1].map(i=>title((i?p.b:p.a).id)+'〈'+actionLabel(p,i)+'〉').join(p.dir==='both'?' ↔ ':p.dir==='b'?' ← ':' → ')}
 function appendMove(u,target,move,kind='交锋',motif='素描'){
  u.extra??=[]
  u.extra.push({id:crypto.randomUUID(),target,move,kind,motif})
 }
 function ordered(){
 let rank=p=>state.order?.indexOf(pairKey(p))??-1
 return pairs().sort((a,b)=>(rank(a)<0?Infinity:rank(a))-(rank(b)<0?Infinity:rank(b)))
 }
 function describe(u){
 return [u?.guard&&guardText(u),u?.kind,u?.move,u?.motif&&u.motif!=='素描'?u.motif:'',u?.object?'→ '+title(u.object):''].filter(Boolean).join(' · ')
 }
 function intentOf(u){
 let threats=state.units.filter(v=>(v.target===u.id||v.extra?.some(a=>a.target===u.id))&&token(v.id)).map(v=>title(v.id))
 return [describe({...u,move:u.move?visibleMove(u,0):''}),...(u.extra||[]).map((a,i)=>'追加 · '+visibleMove(u,i+1)+' → '+title(a.target)),threats.length?'指向此人　'+threats.join('、'):''].filter(Boolean).join('\n')
 }
 function castArt(ids,p){
 return {theme:['','聚巢','月夜','干花'][styleIndex()]||state.theme||themes[0],arts:ids.map((id,i)=>{
 let u=unit(id)
 if(p?.dir===(i?'a':'b'))return {label:'应对',kind:'应对',motif:'素描'}
 if(p?.points)u={...pointAction(p,i),target:ids[1-i]}
 else if(p?.extra){
  if((p.dir==='a'?p.a:p.b).id!==id)return {label:'应对',kind:'应对',motif:'素描'}
  u=p.extra
 }
 if(!u?.target||!ids.includes(u.target))return {label:'应对',kind:'应对',motif:'素描'};return {...(u.move?.length>22?{fullMove:u.move}:{}),label:(u?.move||u?.kind||'交锋').slice(0,22),motif:(show?.lead===id&&show.signature)||u?.motif||'素描',kind:u?.kind||'交锋'}
 })}
 }
 function updateBoard(){
 tactical.paint()
 drawGuide()
 paintProgress()
 let busy=playing||remote
 for(let id of ['inbox','undoRound'])$(id).hidden=!host
 $('inbox').textContent='提案 '+proposals.length
 $('undoRound').disabled=!undo||busy
 for(let id of ['inbox','declare','scenery'])$(id).disabled=busy
 $('declare').disabled=busy||!state.units.length
 $('hold').hidden=$('skipFilm').hidden=!playing
 $('hold').textContent=resume?'继续':hold?'取消暂停':'组后暂停'
 if(mapPause){
  mapPause.hidden=!playing||!host||!sequence
  mapPause.textContent=resume?'继续执行':hold?'取消暂停':'暂停本击'
  mapPause.title=resume?'本击保留待裁，继续处理后续行动':'本击拼点后暂停，保留预伤，等待手动裁定'
  mapPause.setAttribute('aria-pressed',String(hold))
 }
 $('skipFilm').disabled=!!resume
 $('scenery').textContent=state.weather?'病村 · 舞台':state.theme||'场景';paintRole()
 ticketBar.replaceChildren()
 if(busy){
 ticketBar.textContent=(remote?'同步交锋':currentStep+' / '+totalSteps)+'　'+focus.map(title).join('　×　')+(resume?'　· 已暂停':'')
 return
 }
 let list=ordered()
 $('order').textContent='交锋图'
 list.forEach((p,i)=>{
 let text='组'+String(i+1).padStart(2,'0')+'　'+actionText(p)
 let chip=act(text,()=>{inspected=p.dir==='b'?p.b.id:p.a.id;inspect();hintArrow(p.a.id,p.b.id,true)});chip.title=text;ticketBar.append(chip)
 })
 if(!list.length)ticketBar.textContent=mapAim?mapAim.target?'点「换目标」可改选，也可直接点另一名敌人':mapAim.range?'点地图上的敌人或浮窗里的名字':'点「确认防御」完成行动':offline&&!arena?'待发车　·　拖动头像指向对手，或声明行动':'待命　·　点棋子选招，再点目标'
 }
 function graphLinks(planned){
 if(planned.length)return planned
 return state.log.flatMap(result=>{
  const [a,b]=result.ids.map(unit)
  return a&&b&&token(a.id)&&token(b.id)?[{a,b,dir:result.dir,result}]:[]
 })
 }
 // Historical results belong to the report diagram only. They must never
 // synthesize a fresh target on the live map when an actor is selected.
 function currentLinks(){return openGraph?.active()&&openGraph.draft||ordered()}
 function mapEndpoint(id,it=token(id)){
  if(!it?.position)return null
  const diameter=Math.max(it.image?.width*Math.abs(it.scale?.x??1),it.image?.height*Math.abs(it.scale?.y??1))
  const cells=diameter/it.grid?.dpi
  return {...it.position,cells:Number.isFinite(cells)&&cells>0?cells:2/3}
 }
 function groupClashes(links){
  const unique=new Map()
  links.forEach((p,i)=>{
   const key=JSON.stringify([p.a.id,p.b.id]),prior=unique.get(key)
   if(!prior)unique.set(key,{...p,steps:[i+1]})
   else{
    prior.steps.push(i+1)
    if(prior.dir!==p.dir)prior.dir='both'
   }
  })
  return [...unique.values()]
 }
 let hoverUnit=''
 function syncClashMap(){
 if(!stage.routes)return
 // The map is a read-only projection of the same endpoints as the editor.
 // Never forward move names, controls, choices or private proposals to it.
 const hidden=routing||root.hidden||playing||remote
 const roster=openGraph?.active()&&openGraph.units||state.units
 const rows=hidden?[]:pointRows(roster,true)
 stage.routes({rows,hover:hoverUnit,enabled:preview})
 }
 function planOrder(){
 const edit=host&&!playing&&!remote
 const draft=edit?structuredClone(state.units):null,area=box(edit?'交锋图 · 指定目标与顺序':'交锋图')
 const info=document.createElement('p'),board=document.createElement('div'),footer=document.createElement('div'),sequence=document.createElement('div')
 let picked=null,extraMove='',adding=false,list=[],order=ordered().map(pairKey)
 const version=revision
 const carry=edit&&sequenceDraft?.stamp===sequenceStamp()?sequenceDraft:null
 function chooseDraft(a){
 if(!edit||!host||playing||!a)return
 if(!picked||picked.side===a.side){extraMove='';picked=picked===a?null:a}
 else{
 if(adding){
  const err=tactical.issue(picked,a,tactical.r.option(picked,extraMove))
  if(err){info.textContent=err;return}
  appendMove(picked,a.id,extraMove);picked=null;adding=false;extraMove='';paint();return
 }

 if(picked.kind&&!['拦截','交锋'].includes(picked.kind))Object.assign(picked,{kind:'交锋',object:'',move:'',motif:'素描'})
 if(hasDeck(picked)&&!pointChoices(picked,0).some(c=>c.name===picked.move&&c.card===picked.card)){const m=pointChoices(picked,0)[0];Object.assign(picked,{card:m.card,move:m.name,kind:'交锋'})}
 const err=tactical.issue(picked,a)
 if(err){info.textContent=err;return}
 delete picked.aim;picked.target=a.id;picked=null
 }
 paint()
 }
 function paint(){
 info.textContent=edit?(picked?'已选 '+title(picked.id)+'，点另一侧头像指定目标。':'先点行动者，再点对手。双向箭头表示双方互相指定。'):host?'查看当前交锋和顺序。':'查看主持人已共享的交锋。'
 if(adding)info.textContent='追加动作 · 选行动者和对手，可重复指定同一对手。'
 list=edit?pairs(draft).sort((a,b)=>{const rank=p=>order.includes(pairKey(p))?order.indexOf(pairKey(p)):Infinity;return rank(a)-rank(b)}):ordered()
 const shown=graphLinks(list)
 drawAssignments(board,draft||state.units,groupClashes(shown),picked?.id,photo,title,token,edit?chooseDraft:null)
 sequence.replaceChildren();footer.replaceChildren()
 if(picked&&adding){
  const menu=pointChoices(picked,actionSlots(picked).length)
  const pick=field(footer,'追加招式',menu.map(m=>[m.name,m.name+' · '+m.range]),extraMove)
  extraMove=pick.value;pick.onchange=()=>extraMove=pick.value
 }else  if(picked&&host){
 const actor=picked,menu=tactical.options(actor).filter(m=>m.range)
 if(menu.some(m=>m.face)){
  const hand=seqNode(footer,'div','draftHand')
  for(const m of menu.filter(c=>c.face)){
   const b=act(m.face+'击 · 0'+(m.card+1)+' '+m.name,()=>{Object.assign(actor,{move:m.name,card:m.card,kind:'交锋',object:'',target:''});paint()})
   b.className='sixPick';b.setAttribute('aria-pressed',String(actor.card===m.card));hand.append(b)
  }
 }else{
 if(actor.move&&!menu.some(m=>m.name===actor.move))menu.push(tactical.spec(actor))
 const pick=field(footer,'先选行动',menu.map(m=>[m.name,m.name+' · '+(m.range?m.range:'自身')]),actor.move)
 pick.onchange=()=>{Object.assign(actor,{move:pick.value,kind:'交锋',object:'',target:''});paint()}
 }
 if(actor.guard)info.textContent=guardText(actor)
 }
 const heading=document.createElement('h3')
 heading.textContent=list.length?'待结算':shown.length?'最近一轮已结算':'尚未指定目标'
 sequence.append(heading)
 shown.forEach((p,i)=>{
 let line=document.createElement('div');line.className='formLine'
 let name=document.createElement('span')
 name.textContent=(i+1)+'　'+actionText(p)
 if(p.result)name.textContent+=' · '+(p.result.win<0?'平局':title(p.result.ids[p.result.win])+(p.result.direct!=null?' 单向命中':' 胜出'))
 line.append(name)
 if(edit&&!p.result)for(let d of [-1,1]){
 let btn=act(d<0?'↑':'↓',()=>{[list[i],list[i+d]]=[list[i+d],list[i]];order=list.map(pairKey);paint()})
 btn.title=d<0?'提前':'延后';btn.disabled=!list[i+d];line.append(btn)
 }
 if(edit&&p.extra){
  line.append(act('删',()=>{
   const actor=p.dir==='a'?p.a:p.b
   actor.extra=actor.extra.filter(x=>x.id!==p.extra.id);paint()
  }))
 }
 sequence.append(line)
 if(edit&&!p.result){
  for(const [k,actor] of [p.a,p.b].entries()){
   if(p.dir===(k?'a':'b'))continue
   const field=document.createElement('input'),move=pointAction(p,k)
   field.type='text';field.maxLength=96;field.value=move.move||''
   field.placeholder=title(actor.id)+' · 动作名（默认'+(move.kind||'交锋')+'）'
   field.setAttribute('aria-label',field.placeholder);field.className='wj-action-name'
   field.oninput=()=>{move.move=field.value.trim();name.textContent=(i+1)+'　'+actionText(p)}
   sequence.append(field)
  }
 }
 })
 if(!edit)return
 const addMove=act(adding?'取消追加':'＋追加动作',()=>{adding=!adding;paint()})
 addMove.className='wj-add-move';addMove.setAttribute('aria-pressed',String(adding));footer.append(addMove)
 openGraph.draft=list
 syncClashMap()
 if(picked?.target)footer.append(act('撤销该目标',()=>{delete picked.aim;picked.target='';picked.move='';picked.kind='';picked=null;paint()}))
 function applyDraft(previewNext){
 if(!host||playing||remote||resetBusy||placing||!openGraph?.active()||version!==revision||draft.some(u=>!unit(u.id)||u.target&&!token(u.target))){info.textContent='编队已改变，请关闭后重开交锋图。';return}
 const error=tactical.problem(draft);if(error){info.textContent=error;return}
 for(let u of draft)Object.assign(unit(u.id),{card:u.card,aim:u.aim,extra:u.extra,target:u.target,kind:u.kind||'',move:u.move||'',object:u.object||'',motif:u.motif||''})
 state.order=list.map(pairKey);chosen='';$('sheet').close();changed()
 if(carry?.items&&carry===sequenceDraft&&(carry.before.size||carry.after.size)){
  // Keep a pause on the same action, never on an unrelated replacement in that slot.
  const directions=new Map(carry.items.map(x=>[x.key,x.dir]))
  const items=projectedActions()
  const keys=new Set(items.filter(x=>directions.get(x.key)===x.dir).map(x=>x.key))
  const preserved=set=>new Set([...set].filter(k=>keys.has(k)))
  sequenceDraft={stamp:sequenceStamp(),before:preserved(carry.before),after:preserved(carry.after),items}
 }
 if(previewNext)showSequence()
 }
 const sharing=$('live').checked
 const applyOrder=act(sharing?'应用并共享':'应用编排',()=>applyDraft(false))
 const actions=seqNode(footer,'div','graphActions')
 actions.append(applyOrder)
 if(list.length&&!picked&&!adding&&!learning){
  const view=act(sharing?'共享并预演':'应用并预演',()=>applyDraft(true))
  view.title=(sharing?'编排将共享给玩家':'保留本机草稿')+'，查看攻击、反应和效果，不掷骰'
  view.className='nextAction';actions.append(view)
 }else applyOrder.className='primary'
 }
 const mapToggle=act('',()=>toggleClashMap())
 mapToggle.className='graphMapToggle'
 mapToggle.hidden=offline
 function paintToggle(){mapToggle.textContent=preview?'隐藏地图箭头':'显示地图箭头';mapToggle.setAttribute('aria-pressed',String(preview))}
 openGraph={active:()=>board.isConnected&&$('sheet').open,paint,paintToggle,editable:edit,units:draft}
 area.append(info,mapToggle,board,footer,sequence)
 if(edit)bindDrag(board,'button[data-id]','button[data-id]',(a,b)=>{
 let actor=draft.find(u=>u.id===a.dataset.id),to=draft.find(u=>u.id===b.dataset.id)
 if(actor&&to&&actor.side!==to.side){picked=actor;chooseDraft(to)}
 })
 paintToggle();paint()
 }
 function validProposal(p){
 if(p?.walk)return false
 if(p&&(p.slot!=null||p.aim!=null)){
  if(typeof p.slot!=='string'||typeof p.aim!=='string'||!['交锋','拦截'].includes(p.kind))return false
  if(!pointSlot(unit(p.actor),p.slot)||!pointSlot(unit(p.target),p.aim))return false
 }
 if(p?.kind==='防御'&&p.target)return false
 return !!p&&!!unit(p.actor)&&!!token(p.actor)&&(!p.target||!!token(p.target))&&p.actor!==p.target&&kinds.includes(p.kind)&&motifs.includes(p.motif)&&typeof p.move==='string'&&p.move.length<=96&&typeof p.target==='string'&&typeof p.actor==='string'&&(!['交锋','拦截'].includes(p.kind)||(unit(p.target)&&unit(p.target).side!==unit(p.actor).side))
 }
 function accept(p,queued=null,batch=false,append=false){
 if(!host||playing||!validProposal(p)){note('行动已失效，请核对角色与目标');return}
 let u=unit(p.actor),duel=['交锋','拦截'].includes(p.kind)
 if(u.down)return note('倒地无法行动')
 if(duel&&p.card!=null){
  const slot=actionSlots(u).indexOf(pointSlot(u,p.slot||''))
  if(!pointChoices(u,slot).some(m=>m.card===p.card&&m.name===p.move))return note('备选牌已变化，请重新选择')
 }
 if(duel){
 const issue=tactical.issue(u,unit(p.target),tactical.r.option(u,p.move))
 if(issue){note(issue);return}
 }
 if(p.kind==='防御'){
  const row=reactionRows().find(r=>r.id===u.id)
  if(row&&partyOpportunity(row).blocked)return note(partyOpportunity(row).blocked)
  p.move='防御';u.guard=true
 }else if(p.aim!=null){
  try{wirePoint(u,p.slot||'',unit(p.target),p.aim,p.move,p.motif)}catch(e){note(e.message);return}
 }
 else if(append&&duel)appendMove(u,p.target,p.move,p.kind,p.motif)
 else Object.assign(u,{aim:undefined,kind:p.kind,motif:p.motif,move:p.move,target:duel?p.target:'',object:duel?'':p.target})
 if(!append&&duel)pointSlot(u,p.slot||'').card=p.card
 if(queued)exchange.remove(queued,'accepted','',p)
 inspected=p.actor;chosen=''
 if(batch)return true
 if(!queued||!proposals.length)$('sheet').close()
 changed()
 if(p.kind==='防御')note(guardText(u));else if(!duel)note('已记录声明 · 由主持人裁定，不自动掷骰')
 return true
 }
 function declare(actor,target,ability,editing=null){
 if(!host&&actor&&!controls(unit(actor)))return note('只能为获授权的角色提交行动')
 if(!controlled().length)return note('请主持人在「控制权」中分配棋子并发布')
 if(ability?.kind==='交锋'&&!target)return tactical.open(actor,ability.move)
 let area=box(host?'声明行动':'提交公开行动'),mine
 try{mine=localStorage.getItem(key+'/private/'+uid+'/@mine')}catch{}
 let who=field(area,'行动者',optionList(controlled()),actor||mine||inspected)
 if(editing)who.disabled=true
 let type=field(area,'性质',kinds),aim=field(area,'对象',[]),skill=field(area,'秘仪',[]),fx=field(area,'演出',motifs)
 let move=document.createElement('textarea');move.placeholder='临时行动 · 描述你想做什么';move.maxLength=96
 let info=document.createElement('p')
 function targets(pick){
 let opposed=['交锋','拦截'].includes(type.value)
 aim.replaceChildren()
 if(!opposed)aim.add(new Option('不指定对象',''))
 if(type.value==='防御'){info.textContent=guardText(unit(who.value));return}
 for(let [id,label] of optionList((opposed?state.units.filter(v=>v.side!==unit(who.value)?.side):items).filter(v=>v.id!==who.value&&token(v.id))))aim.add(new Option(label,id))
 if([...aim.options].some(o=>o.value===pick))aim.value=pick
 info.textContent=(opposed?'仅指定对方，顺序由主持人安排。':'记录行动和场景对象，效果由主持人裁定。')+(host?'':'提案会广播到房间，请勿填写秘密。')
 }
 function sync(){
 let u=unit(who.value);if(!u)return
 type.value=target?'交锋':u.kind||'交锋';fx.value=u.motif||'素描';targets(target||u.target||u.object)
 const options=pointChoices(u,0)
 skill.replaceChildren(...options.map(m=>new Option(m.face?m.face+'击 0'+(1+m.card)+' · '+m.name:m.name,m.name)))
 let draft=drafts.get(u.id)
 if(draft&&!target){type.value=draft.kind;fx.value=draft.motif;targets(draft.target);move.value=draft.move}
 else move.value=u.move||(['交锋','拦截'].includes(type.value)?skill.value:'')
 }
 function remember(){drafts.set(who.value,{move:move.value,kind:type.value,motif:fx.value,target:aim.value});if(!host)paintRole()}
 who.onchange=()=>{target='';sync()};type.onchange=()=>{targets(aim.value);remember()};skill.onchange=()=>{move.value=skill.value;remember()}
 move.oninput=aim.onchange=fx.onchange=remember
 sync();if(ability){type.value=ability.kind;targets(target);move.value=ability.move;fx.value=ability.motif||fx.value;remember()}area.append(move,info,act(host?'确认行动':'提交给主持人',async()=>{
 let p={actor:who.value,target:aim.value,kind:type.value,motif:fx.value,move:move.value.trim()}
 if(['交锋','拦截'].includes(p.kind)&&unit(p.target)){
 const hand=pointChoices(unit(p.actor),0)
 if(!host&&hasDeck(unit(p.actor))&&!hand.some(c=>c.name===p.move)){info.textContent='请从本槽两张备选牌中选择攻击';return}
 if(!editing&&hand[skill.selectedIndex]?.name===p.move)p.card=hand[skill.selectedIndex].card
 let error=tactical.issue(unit(p.actor),unit(p.target),tactical.r.option(unit(p.actor),p.move))
 if(error){info.textContent=error;return}
 }
 if(!validProposal(p)){info.textContent='请重新选择行动者与有效目标';return}
 if(remote||playing){info.textContent='正在结算，请稍后再提交';return}
 if(host){
  if(editing?.aim!=null){
   if(p.target!==editing.target||p.actor!==editing.actor||!['交锋','拦截'].includes(p.kind)){info.textContent='更换行动点请退回后重新连线';return}
   Object.assign(p,{slot:editing.slot,aim:editing.aim})
  }
  if(editing&&(!proposals.includes(editing)||exchange.issue({...editing,...p}))){info.textContent='提案已变化，请重新查看';return}
  drafts.delete(p.actor)
  if(accept(p,editing)&&editing){$('sheet').close();if(proposals.length)openInbox()}
  return
 }
 try{await submitOrder(p)}catch(err){info.textContent=err.message}
 }))
 }
 function openInbox(){
  if(!host||playing)return
  const area=box('待确认 · 公开行动')
  reviewing=document.createElement('div');area.append(reviewing);refreshInbox()
 }
 function refreshInbox(){
  if(!reviewing?.isConnected||!$('sheet').open||!host)return
  const area=reviewing;area.replaceChildren()
  if(!proposals.length){area.textContent='暂无玩家提案';return}
  const good=proposals.filter(p=>!exchange.issue(p))
  const all=act('采纳全部有效提案（'+good.length+'）',()=>{
   let count=0
   for(const p of good)if(proposals.includes(p)&&!exchange.issue(p)&&accept(p,p,true))count++
   if(count)changed()
   if(!proposals.length)$('sheet').close()
   else refreshInbox()
  })
  all.disabled=!good.length||playing;area.append(all)
  for(const p of proposals){
   const line=document.createElement('p'),error=exchange.issue(p)
   line.textContent=exchange.name(p.user)+'　'+title(p.actor)+(p.aim!=null?' · 第 '+(actionSlots(unit(p.target)).indexOf(pointSlot(unit(p.target),p.aim))+1)+' 点':'')+(p.target?' → '+title(p.target):'')+'　'+p.kind+' · '+p.move+(error?'　'+error:'')
   if(p.kind==='拦截')line.append(' · 采纳即确认能接触攻击者并挡住去路 ')
   const acceptBtn=act('采纳',()=>{
    if(!proposals.includes(p)||exchange.issue(p)){refreshInbox();return}
    accept(p,p);refreshInbox()
   })
   const see=act('地图预览',()=>{inspected=p.actor;inspect();hintArrow(p.actor,p.target,tactical.r.option(unit(p.actor),p.move))})
   see.disabled=!!error||!p.target||!['交锋','拦截'].includes(p.kind)
   acceptBtn.disabled=!!error||playing
   const edit=act('修改',()=>declare(p.actor,p.target,p,p))
   edit.disabled=!token(p.actor)||!unit(p.actor)||issueControl(p)
   if(p.aim==null&&['交锋','拦截'].includes(p.kind)&&unit(p.actor)?.target){
    const extra=act('追加',()=>{
     if(!proposals.includes(p)||exchange.issue(p)){refreshInbox();return}
     accept(p,p,false,true);refreshInbox()
    })
    extra.disabled=acceptBtn.disabled;line.append(extra)
   }
   line.append(see,acceptBtn,edit,act('退回',()=>{exchange.remove(p,'returned',exchange.issue(p)||'主持人请你重新选择');render()}))
   area.append(line)
  }
 }
 function issueControl(p){return turns.controller(unit(p.actor),state)!==p.user}
 $('inbox').onclick=openInbox
 const progress=document.createElement('div')
 progress.className='bar roundProgress'
 dispatch.before(progress)
 const countText=document.createElement('span')
 const checkTurn=act('核对本轮',()=>preflight(false))
 const pilots=act('控制权',()=>assignPilots())
 progress.append(countText,checkTurn,pilots)
 function paintProgress(){
  progress.hidden=!host||learning
  if(progress.hidden)return
  const info=turnSummary()
  const pending=allResults().flatMap(turns.pendingSides).length
  const invalid=info.invalid.length+proposals.filter(p=>exchange.issue(p)).length
  const counts=[['玩家',info.players],['主持',info.gm],['提案',proposals.length],['无效',invalid],['待裁定',pending]]
  countText.replaceChildren(...counts.filter(([,value])=>value||!simple).map(([label,value])=>{
   const tag=label==='待裁定'&&value&&!playing?act('',pendingDesk):document.createElement('span')
   tag.textContent=label+' '+value
   if(tag.tagName==='BUTTON'){tag.className='pendingLink';tag.title='定位最近待裁伤害'}
   if(typeof value==='number'&&value)tag.classList.add('attention')
   return tag
  }))
  checkTurn.disabled=pilots.disabled=playing||resetBusy
  pilots.hidden=offline
 }
 async function assignPilots(){
  if(!host||playing||offline)return
  const version=epoch
  await exchange.connect()
  if(version!==epoch||!host||playing)return
  const area=box('分配控制权 · 第 '+turns.next(state)+' 轮'),rows=[]
  area.append('同一玩家可以控制多枚棋子。临时授权在本轮优先生效，下一轮恢复常驻控制。')
  const players=exchange.roster()
  if(!players.length)area.append('　尚无在线玩家，请在玩家进房后重新打开。')
  for(const u of state.units.filter(u=>token(u.id))){
   const current=u.delegate?.round===turns.next(state)?u.delegate.id:''
   const ids=new Set([...players.map(p=>p.id),u.pilot,current].filter(Boolean))
   const choices=[...ids].map(id=>[id,exchange.name(id)])
   const row=document.createElement('div');row.className='bar';area.append(row)
   const pilot=field(row,title(u.id),[['','主持人'],...choices],u.pilot)
   const delegate=field(row,'仅本轮',[['','沿用常驻'],...choices],current)
   rows.push({u,pilot,delegate})
  }
  area.append(act('应用并发布编队',async()=>{
   if(!host||playing||version!==epoch||rows.some(r=>!state.units.includes(r.u)))return
   const before=structuredClone(state.units),wasDirty=dirty
   for(const {u,pilot,delegate} of rows){
    if(pilot.value)u.pilot=pilot.value;else delete u.pilot
    if(delegate.value)u.delegate={id:delegate.value,round:turns.next(state)}
    else delete u.delegate
   }
   try{
    await publish()
    if(version!==epoch)return
    for(const p of proposals.slice())if(issueControl(p))exchange.remove(p,'returned','控制权已变更')
    exchange.changed();$('sheet').close();render();note('控制权和编队已发布')
   }catch(e){if(version===epoch){state.units=before;dirty=wasDirty;$('sheet').close();render();note(e.message)}}
  }))
 }
 function preflight(start){
  if(!host||playing)return
  const area=box('本轮核对'),info=turnSummary()
  const line=t=>{const el=document.createElement('p');el.textContent=t;area.append(el)}
  line('玩家就绪 '+info.players+'　主持就绪 '+info.gm+'　待处理提案 '+proposals.length)
  if(info.idle.length)line('待命　'+info.idle.map(r=>title(r.id)).join('、'))
  for(const r of info.invalid)line(r.error)
  for(const p of proposals)line('提案　'+title(p.actor)+' · '+p.move+'　'+exchange.issue(p))
  for(const l of allResults())for(const i of turns.pendingSides(l))line('待裁定　第 '+(l.round??state.round)+' 轮 · '+resultNames(l)[i]+' · 预计受伤 '+l.estimate[i].damage)
  if(proposals.length)area.append(act('处理提案',openInbox))
  if(info.invalid.length)area.append(act('修正指令',()=>tactical.open(info.invalid[0].id)))
  if(proposals.length)line('继续结算会将尚未采纳的提案标为过期，待裁定伤害保留。')
  if(ordered().length&&!info.invalid.length)area.append(act(proposals.length?'跳过提案并结算':'开始结算',()=>{$('sheet').close();play(true,true)}))
  else if(!info.invalid.length&&!ordered().length&&state.units.length)area.append(act(proposals.length?'跳过提案并结束本轮':'结束本轮（无交锋）',finishQuietRound))
 }
 $('order').onclick=$('readClashes').onclick=planOrder
 $('declare').onclick=()=>declare()
 $('hold').onclick=()=>{if(boothBusy&&resume)return;hold=!hold;if(!hold)resume?.();updateBoard();paintLayers()}
 $('release').onclick=()=>{if(proceed){Object.assign(review,review.initial);proceed();inspect()}}
 $('skipFilm').onclick=()=>fast=true
 $('scenery').onclick=()=>{
 let area=box('场景 · 演出与标记');area.append('这里设置下次开战的初始氛围。战斗中请使用右栏舞台布景。')
 villageDesk(area,host,state.weather,v=>{
 revision++;dirty=true;state.weather=v;hideWeather=false;climate();$('sheet').close();updateBoard()
 if($('live').checked)publish().catch(e=>note(e.message))
 else note((v?'已备好开战氛围':'已取消开战氛围')+' · 发布编队后同步')
 },()=>{hideWeather=!hideWeather;if(hideWeather)subtitles.clear();climate();$('sheet').close();note(hideWeather?'已隐藏本机动效':'已恢复本机动效')})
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
 area.append('这会替换当前编排与公开战报。',act('确认恢复',async()=>{
 if(!host||!undo||playing)return
 let previous=state;state=structuredClone(undo);climate();$('sheet').close()
 let published=false;try{await clearPractice();await publish();published=true;stage.announce?.();const result=(restoreBossBook(undo)||'')+restoreReactions(undo)+restoreRoundHits(previous);undo=null;dock.roll(null);note('已恢复上一轮前的编排'+(result||''))}catch(e){if(!published){state=previous;climate()}note('回退未完成 · '+(e.message||e))}
 render()
 }))
 }
 $('bells').onclick=()=>{
 try{audio??=new AudioContext();audio.resume();muted=!muted;$('bells').textContent=muted?'音效关':'音效开';sound(false)}catch{note('音效不可用')}
 }
 function cue(start,beat){
 sounds.forEach(clearTimeout);sounds=[]
 if(muted)return
 for(let ms of [185,385,660,1130,1430,1515]){
 let delay=ms+start-Date.now()+(ms>=1430?wjClashCinema.before(beat):0);if(delay<0)continue
 sounds.push(setTimeout(()=>{if(!fast)sound(ms===1430||ms===385)},delay))
 }
 }


 const roles=document.createElement('section')
 roles.className='roleDesk'
 roles.innerHTML='<div class="musicBar"><button id="openScore">留声机</button><span data-song></span><button id="localWeather">隐藏舞台</button><button id="directorDesk">导演台</button><button id="workbench">面板设置</button></div><div class="gmCue"><b>场记</b><button id="gmMemo">私密提词</button><span id="roundTag"></span><span id="pendingTag"></span></div><div class="myTicket"><b></b><p></p><button id="pickSelf">选择角色</button><button id="myTurn">我的行动</button><button id="aimAt">对选中单位行动</button></div>'
 root.querySelector('.columns').before(roles)
 const withdraw=act('撤回提案',async()=>{
  try{const p=currentOrder(own()?.id);if(p)await exchange.send(p,true)}catch(e){note(e.message)}
 })
 const revise=act('修改提案',()=>{
  const p=currentOrder(own()?.id)
  if(p)declare(p.actor,p.target,p)
 })
 roles.querySelector('.myTicket').append(revise,withdraw)
 const music=conductor({obr,inBattle:()=>!!show,host:()=>host,box,act,root,owner:()=>uid})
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
 const quickBar=root.querySelector('.wj-quick')
 let sessionBook={},scope='',bookSource=null
 const cloud=campaignCloud({obr,host:()=>host,volume:handoffVolume,snapshot:cloudSnapshot,validate:file=>unpackHandoff(file,{},motifs),notify:t=>note(t)})
 let lens=null,intelTimer,publishedPoints,sharedKnowledge={},remoteArts=null
 function currentLens(){return !host&&lens&&lens.stamp===saved&&lens.viewer===own()?.id?lens:null}
 function knownArts(l,cast=false){
  const view=currentLens(),known=cast?view?.cast:view?.log?.find(([id])=>id===l.record)?.[1]
  return l.arts?.map((art,i)=>art?.label==='未知技能'&&known?.[i]?{...art,...known[i]}:art)
 }
 function refreshArts(){
  if(remoteArts&&state.cast?.arts)remoteArts.splice(0,remoteArts.length,...knownArts(state.cast,true))
 }
 function readSummary(l){
  let i=0
  const arts=knownArts(l)?.filter((_,k)=>l.arts[k]?.label==='未知技能'&&l.direct!==k)
  return l.summary?.replace(/〈未知技能〉/g,m=>{const a=arts?.[i++];return a?'〈'+a.label+'〉':m})
 }
 function intel(user,viewer,stamp){
  const s=publishedPoints
  if(!host||!user||!s||stamp!==saved||s.stamp!==stamp||turns.controller(s.units.find(u=>u.id===viewer),s)!==user)return
  return {viewer,stamp,...pointReadout(s,viewer,sharedKnowledge)}
 }
 function learn(data){
  if(host||data.stamp!==saved||!controls(unit(data.viewer))||own()?.id!==data.viewer)return
  lens=data;refreshArts();clearTimeout(intelTimer)
  for(const row of data.rows)if(row.id===data.viewer)unit(row.id).skill=row.skill
  render()
 }
 function askIntel(){
  clearTimeout(intelTimer)
  if(host||offline)return
  if(lens&&unit(lens.viewer)?.hasSkills)delete unit(lens.viewer).skill
  lens=null;refreshArts()
  const request=()=>{
   const viewer=own()?.id
   if(viewer&&!currentLens()&&(state.units.some(u=>u.hasSkills||actionSlots(u).some(a=>a.move==='未知技能'))||[state.cast,...state.log].some(l=>l?.arts?.some(a=>a.label==='未知技能'))))clues.observe(viewer,saved).catch(()=>note('情报未送达，请重新打开行动点'))
  }
  intelTimer=setTimeout(()=>{request();intelTimer=setTimeout(request,950)},state.cast?55:180)
 }
 function visibleMove(u,i){
  const a=actionSlots(u)[i]
  return currentLens()?.rows.find(r=>r.id===u.id)?.moves[i]||(a.move==='未知技能'&&own()?.id===u.id?'招式同步中':a.move)||a.kind||'待命'
 }
 function wirePoint(u,slot,v,aim,move,motif){
  const a=pointSlot(u,slot),b=pointSlot(v,aim)
  if(!a||!b||u.side===v.side||typeof aim!=='string'||typeof slot!=='string')throw Error('行动点已失效')
  const name=move||'默认攻击',err=tactical.issue(u,v,tactical.r.option(u,name))
  if(err)throw Error(err)
  const intercept=b.target&&b.target!==u.id&&b.kind!=='拦截'
  if(intercept){
   const reach=tactical.issue(u,v,tactical.r.option(u,'默认攻击'))
   if(reach)throw Error(reach)
   // Multiple challengers compete at lock-in.
   if(!pointClaim(state.units,{u,a:{...a,target:v.id,aim,kind:'拦截'},key:slot}))throw Error('当前行动无法拦截')
  }
  Object.assign(a,{target:v.id,aim,move:name,kind:intercept?'拦截':'交锋',object:'',motif:motif||a.motif||'素描'})
 }
 const pid=(id,slot)=>JSON.stringify([id,slot])
 function pointRows(units=state.units,project=false){
  const links=new Map()
  for(const p of pairs(units))if(p.dir==='both'){
   const first=pid(p.a.id,p.points?.[0]||''),second=pid(p.b.id,p.points?.[1]||'')
   links.set(first,second);links.set(second,first)
  }
  return actionRows(units).filter(r=>token(r.u.id)&&!r.u.down).map(({u,a,i,key})=>{
   const link=links.get(pid(u.id,key)),q=!host&&exchange.bySlot(u.id,key)
   const pending=q&&q.slot===key&&['pending','accepted','sending','unconfirmed'].includes(q.status)
   const pin={unit:u.id,slot:key,n:i+1,count:actionSlots(u).length,side:u.side,
    danger:!!a.danger||skillMarks(a.move).includes('高危'),paired:!!link&&!pending,pending:!!pending,
    to:pending?pid(q.target,q.aim||''):link||(a.target?pid(a.target,a.aim||''):'')}
   if(project)return pin
   return {...pin,gm:host,attack:a.kind!=='拦截'?a.target||'':'',name:title(u.id),can:controls(u),
    choices:controls(u)&&!u.down?pointChoices(u,i).map(m=>m.name):[],
    cards:controls(u)&&!u.down?pointChoices(u,i).map(m=>m.card??null):[],
    pos:token(u.id).position,move:visibleMove(u,i),
    status:pending?'待主持人确认':link?(a.kind==='拦截'?'申请截获':'互相指定'):a.target?'单向':'待命'}
  })
 }
 const points=pointTransport(obr,pointRows,async m=>{
  const [id,slot]=JSON.parse(m.from),u=unit(id),a=pointSlot(u,slot)
  if(!a||!controls(u)||playing||remote||u.down)throw Error('当前无法操作此点')
  if(m.clear){
   if(!host){
    const p=exchange.bySlot(id,slot)
    if(p?.slot!==slot)return '已确认的连线请由主持人撤回'
    await exchange.send(p,true);return '已申请撤回'
   }
   if(slot)u.extra=u.extra.filter(x=>x!==a)
   else{Object.assign(a,{target:'',kind:'',move:'',motif:'',object:''});delete a.aim}
   changed();return '已撤回该行动'
  }
  const [target,aim]=JSON.parse(m.to),v=unit(target),b=pointSlot(v,aim)
  if(!b||u.side===v.side||v.down)throw Error('目标无效')
  const entry=pointRows().find(r=>r.unit===id&&r.slot===slot)
  const move=m.move||'默认攻击'
  if(!entry?.choices.some((v,i)=>v===move&&(entry.cards[i]??null)===(m.card??null)))throw Error('招式或控制权已变化，请重新选择')
  if(['未知技能','招式同步中'].includes(move))return '请等待自己的技能情报同步'
  if(!host){
   await exchange.send({actor:id,target,slot,aim,move,card:m.card,kind:b.target&&b.target!==id?'拦截':'交锋',motif:a.motif||'素描'})
   return '已提交 · 虚线待确认'
  }
  const expected=b.target&&b.target!==u.id&&b.kind!=='拦截'?b.target:undefined
  if(m.confirmed!==expected)throw Error('目标已变化，请重新连线')
  wirePoint(u,slot,v,aim,move);a.card=m.card;changed()
  return title(id)+' → '+title(target)+' · '+(pointRows().find(r=>r.unit===id&&r.slot===slot).status)
 },active=>{
  routing=active
  if(active){orders.clear();endArrow(false)}
  syncClashMap();inspect()
 },stage.projected)
 function openPoints(){
  if(playing||remote)return
  if(!state.units.some(u=>token(u.id)))return note('请先编入参战棋子')
  if(!lens||lens.stamp!==saved||lens.viewer!==own()?.id)askIntel()
  points.open().catch(e=>note(e.message))
 }
 function knowledge(){
  if(!host||!state.units.length)return
  const {area,button}=work('行动情报 · 主持人')
  const who=field(area,'观察者',optionList(state.units),inspected)
  const tags=control(area,'拥有标签（空格分隔）','',256)
  const list=document.createElement('div');area.append(list)
  function fill(){
   const info=sessionBook.pointKnowledge?.[who.value]||{}
   tags.value=(info.tags||[]).join(' ');list.replaceChildren()
   for(const {u,a} of actionRows(state.units).filter(r=>hiddenMove(r.a))){
    const label=document.createElement('label'),c=document.createElement('input')
    c.type='checkbox';c.value=JSON.stringify([u.id,a.move]);c.checked=!!info.seen?.includes(c.value)
    label.append(c,' 已洞察 · '+title(u.id)+' '+a.move);list.append(label,document.createElement('br'))
   }
  }
  who.onchange=fill;fill()
  area.append(button('保存此观察者 · 发布后生效',()=>{
   const info={tags:tags.value.split(/[、，,\s]+/).filter(Boolean),seen:[...list.querySelectorAll(':checked')].map(c=>c.value)}
   persistBook({...sessionBook,pointKnowledge:{...sessionBook.pointKnowledge,[who.value]:info}})
   return '已保存 · 招式内用【风暴】等标明标签，【高危】始终公开'
  }))
 }
 const pointBar=document.createElement('div'),insight=act('情报',knowledge)
 const fixedKey=key+'/fixed-on-stage'
 const fixed=t=>t.metadata?.[fixedKey]===t.id
 const fixStage=act('固定阵容',async()=>{
  if(offline||!host||playing||resetBusy||fixStage.disabled)return
  fixStage.disabled=true
  const unlock=items.some(fixed),revision=epoch
  try{
   const all=await obr.scene.items.getItems()
   if(epoch!==revision||!host||playing||resetBusy||await obr.player.getRole()!=='GM')return
   const list=all.filter(t=>visible(t)&&(unlock?fixed(t):unit(t.id)&&!t.locked))
   if(!list.length)return note('没有可调整的棋子，已锁定的棋子保持原状')
   await obr.scene.items.updateItems(list,draft=>{
    for(const t of draft){
     t.metadata??={}
     if(unlock){if(fixed(t)){delete t.metadata[fixedKey];t.locked=false}}
     else if(!t.locked){t.locked=true;t.metadata[fixedKey]=t.id}
    }
   })
   note((unlock?'已恢复布景 · ':'已固定 · ')+list.length+' 枚棋子')
  }catch(e){note('固定阵容操作失败 · '+e.message)}
  finally{fixStage.disabled=false}
 })
 fixStage.title='只解锁本扩展在当前场景固定的可见棋子。布景时可随时解除。'
 pointBar.className='pointBar';pointBar.append(act('行动点 · 拖线',openPoints),insight,fixStage)
 root.querySelector('.roomHeader').after(pointBar)
 const trigger=document.querySelector('.pointTrigger')
 if(trigger)trigger.onclick=openPoints
 const clues=privateClues({obr,host:()=>host,uid:()=>uid,scope:()=>scope,work,act,note,intel,learn,submit:event=>exchange.receivePrivate(event)})
 let confirmCue=-1,autoQueue=null,bossLink=null
 const bossBackups=new WeakMap(),reactionBackups=new WeakMap()
 // Public undo remains a normal tabletop state. Private budgets never enter it.
 // A 5v5 drill reuses real token IDs. Never read or debit their campaign balances.
 function drillReactionKey(id=state.drill){return scope+'/drill-reactions/'+id}
 function writeReactionRows(rows){
  if(state.drill)sessionStorage.setItem(drillReactionKey(),JSON.stringify(rows))
  else persistBook({...sessionBook,reactions:rows})
 }
 function reactionRows(){
  const rows=state.drill?JSON.parse(sessionStorage.getItem(drillReactionKey())||'[]'):sessionBook.reactions||[]
  if(!validReactionRoster(rows))throw Error('反应名册异常，请先核对主持人存档')
  return rows
 }
 function saveReactionTurn(original,next){
  const rows=reactionRows()
  if(!validReactionRoster(next))throw Error('反应记录异常')
  const backup=reactionBackups.get(original)||{before:rows}
  writeReactionRows(next)
  backup.after=JSON.stringify(next);reactionBackups.set(original,backup)
 }
 function restoreReactions(original){
  const backup=reactionBackups.get(original)
  if(!backup)return ''
  try{
   if(original.drill!==state.drill||JSON.stringify(reactionRows())!==backup.after)return ' · 反应名册另有修改，未回退'
   writeReactionRows(backup.before);return ' · 反应点已回退'
  }
  catch{return ' · 反应点未能回退，请复核'}
 }
 function completeReactions(original){
  const rows=reactionRows()
  if(!rows.length||learning)return ''
  const present=new Set(state.units.filter(u=>token(u.id)).map(u=>u.id))
  const active=rows.filter(r=>present.has(r.id))
  if(!active.length)return ''
  const count=active.reduce((n,r)=>n+r.responded,0)
  const next=rows.map(r=>present.has(r.id)?changeReaction(r,'round'):r)
  saveReactionTurn(original,next)
  const report='接招 '+count+' 次 · '+active.length+' 位已换轮'
  if(!state.drill)logPerformance('反应点',report)
  return ' · '+report
 }
 function restoreRoundHits(previous){
  const records=new Set(previous.log.map(l=>l.record).filter(Boolean))
  const history=(sessionBook.history||[]).filter(x=>!records.has(x.ref))
  if(history.length!==(sessionBook.history||[]).length){
   try{persistBook({...sessionBook,history})}catch{return ' · 本机伤害履历未恢复，请复核'}
  }
  return ''
 }
 function restoreBossBook(previous){
  const entry=bossBackups.get(previous)
  if(!entry)return
  const plan=selectedEncounter()
  if(plan!==entry.plan||JSON.stringify(plan.bossState)!==entry.after)return ' · 首领进度另有修改，未回退'
  const history=(sessionBook.history||[]).filter(x=>!entry.hits.has(x.ref))
  const prior=sessionBook
  sessionBook={...prior,history}
  try{rememberBoss(plan,plan.boss,entry.before)}
  catch{sessionBook=prior;return ' · 首领本机进度未恢复，请复核'}
  return ' · 首领进度已回退，请重新预约'
 }
 function stopGroup(){
  if(!autoQueue)return
  clearTimeout(autoQueue.timer);autoQueue=null
 }
 function resetTransport(){
 points.close()
  stopGroup();confirmCue=-1
 }
 function validTransport(){
  return host&&!root.hidden&&workspace==='live'&&!playing&&!resetBusy&&!placing&&!review&&!reel&&!cuePreview&&!$('sheet').open
 }
 function queueNext(plan,index){
  const s=plan.steps[index],next=plan.steps[index+1]
  if(!s.group||s.hold||!next||next.group!==s.group||next.flagged||next.clue&&!next.hold||next.profile)return
  const delay=durationOf(s),stamp=epoch,version=cueVersion,showId=show?.id
  const q=autoQueue={until:Date.now()+delay}
  q.timer=setTimeout(()=>{
   if(autoQueue!==q)return
   autoQueue=null
   if(stamp!==epoch||version!==cueVersion||!validTransport()||boothBusy||plan!==selectedEncounter()||showId!==show?.id){
    boothMessage='连播已停 · 请核对待播步骤';inspect();return
   }
   command({op:'playGroup',encounter:plan.id,cueVersion:version,step:String(index+1),request:crypto.randomUUID()})
  },delay)
 }
 function durationOf(s){
  return (s.seconds||Math.max(3,Math.ceil(s.caption.length/5)+1))*1000
 }
 function limited(plan=selectedEncounter()){return handoffVolume(plan)?.stagePolicy==='battle'}
 function deskOnly(plan=selectedEncounter()){return limited(plan)&&plan?.route?.mode!=='battle'}
 function guardScene(next){
  if(show&&next.encounterId!==sessionBook.encounterId&&(limited()||next.scriptBooks?.some(v=>v.stagePolicy==='battle'&&v.scenes.includes(next.encounterId))))
   throw Error('请先结束当前全桌演出，再切换场次')
 }
 function configureBoundary(){
  if(!host||workspace!=='config'||playing)return
  const current=handoffVolume(),prior=sessionBook
  if(!current)return
  const {area,status,button}=work('演出边界 · 本剧')
  const pick=field(area,'全桌演出',[['battle','仅战斗'],['free','自由演出']],current.stagePolicy||'free')
  area.append('仅战斗时，主持人可以私下读完所有场次。只有标明「交锋」的场次能开战和播映。自由演出保留战斗外的公开对白与布景。')
  area.append(button('保存边界',()=>{
   if(!host||show||sessionBook!==prior||current!==handoffVolume()||playing||privateWait(selectedEncounter()))return '请先结束演出或等待，再重新打开设置'
   persistBook({...prior,scriptBooks:prior.scriptBooks.map(v=>v===current?{...v,stagePolicy:pick.value}:v)})
   resetTransport();savePlayhead();inspect();return '已保存 · '+pick.selectedOptions[0].textContent
  }))
  status.textContent='更改仅作用于已选剧本，默认不播出'
 }
 function playDetails(plan,current){
  const context=storyContext(sessionBook,plan)
  const fromFile=privateWait(plan)
  const waiting=!!(show?.persist||fromFile)
  return {limited:limited(plan),deskOnly:deskOnly(plan),waiting,request:fromFile?(deskOnly(plan)?'':'本机交接 · ')+incomingLine.caption:waiting?show.caption:'',mode:plan.route?.mode,blocked:context.label(plan),
   caption:current?.caption,confirming:confirmCue===cueVersion,clue:current?.clue?.title,group:current?.group,seconds:current?.seconds,
   autoUntil:autoQueue?.until,willHold:current?.hold,hasChoices:!!(plan.route?.options?.length||context.fields.size)}
 }
 function openChoices(){
  const plan=selectedEncounter(),prior=sessionBook,stamp=epoch
  if(!plan)return
  storyChoices({work,field,book:prior,plan,transitionSummary,activeBatches:activeCasts(),apply:async(id,facts,target,hide)=>{
   const check=()=>{
    if(stamp!==epoch||!host||prior!==sessionBook||!$('sheet').open||playing||reel||boothBusy||placing)throw Error('场景或状态已变化，请重新打开')
   }
   check()
   if(target&&(show?.persist||privateWait(plan)))throw Error('请先在右栏结束等待，或只保存记录')
   resetTransport()
   if(target)guardScene({...prior,encounterId:target.id})
   if(target&&hide&&target!==plan){await concealCasts(plan.id);check()}
   const scriptBooks=prior.scriptBooks.map(s=>s.id===id?{...s,facts}:s)
   persistBook({...prior,scriptBooks,encounterId:target?.id||plan.id})
   boothMessage=target?'已选定 · '+target.name+' · 尚未播出':'已更新本剧记录'
   logPerformance('剧情记录',target?.name||plan.name)
   $('sheet').close();inspect();savePlayhead();return boothMessage
  }})
 }
 function loadBook(){
 padOpen=padKeys=false;workspace="live";historyFilter='all';historyPick=null;historyQuery='';layerStamp=null
 scope='wm:campaign/'+uid
 bookSource=null
 try{bookSource=localStorage.getItem(scope);sessionBook=JSON.parse(bookSource||'{}')||{}}catch{sessionBook={}}
 if(sessionBook.pauseRule){
  sessionBook.pauseRules={...sessionBook.pauseRules,[pauseKey()]:sessionBook.pauseRule}
  delete sessionBook.pauseRule
 }
 }
 // Compare with the copy loaded into this tab, even if the other save came
 // before opening the editor. Advance the baseline only after durable writes.
 function checkBookSource(){
  if(localStorage.getItem(scope)!==bookSource)throw Error('其他窗口已保存配置。请刷新后重开草稿核对。')
 }
 function writeBook(book){
  checkBookSource()
  const raw=JSON.stringify(book)
  localStorage.setItem(scope,raw)
  bookSource=raw
 }
 function persistBook(next){
 guardScene(next)
 if(!uid)throw Error('请等待身份就绪')
 writeBook(next)
 if(closedScene&&(next.encounterId||'')!==closedScene.plan){closedScene=null;boothMessage=''}
 sessionBook=next;paintStudio();cloud.mark()
 }
 function control(parent,text,value='',max=48,lines=false){
 let label=document.createElement('label'),el=document.createElement(lines?'textarea':'input')
 label.className='formLine';el.value=value;el.maxLength=max;label.append(text,el);parent.append(label);return el
 }
 function work(title){
 const area=box(title);area.classList.add('stationForm')
 let status=document.createElement('p');status.className='boothNotice';status.setAttribute('role','status');area.before(status)
 const stamp=epoch
 function button(label,run){
 const b=act(label,async()=>{
 if(stamp!==epoch||b.disabled)return
 b.disabled=true
 status.textContent='处理中…'
 try{status.textContent=await run()||''}catch(err){status.textContent=err.message}finally{b.disabled=false}
 })
 return b
 }
 return {area,button,status}
 }
 function historyFor(id){return (sessionBook.history||[]).filter(r=>r.id===id)}
 function keepHit(l,k){
 const id=l.ids[k],hit=l.hits[k],ref=l.record||recordKey(l,state.log.indexOf(l))
 let entry={id,ref,round:l.round??state.round,opponent:resultNames(l)[1-k],name:resultNames(l)[k],time:Date.now(),...hit}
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
 }))
 if(workspace==='live')area.append(button('切换并公开',async()=>{await applyPhase(collect());$('sheet').close()}))
 history.append('受伤履历 · 本机')
 for(let r of historyFor(u.id)){let p=document.createElement('p');p.textContent=new Date(r.time).toLocaleDateString()+'　轮 '+r.round+' 对 '+r.opponent+'　'+outcomeText(r);history.append(p)}
 area.append(history)
 }
 async function applyPhase(p){
 if(!host||!p||!token(p.id)||!unit(p.id))throw Error('请检查阶段绑定与棋子')
 if(blockRuling())throw Error(blockRuling())
 let u=unit(p.id),old={...u},version=epoch
 if(show?.persist&&p.cue!==''&&p.cue!=null)throw Error('请先结束等待')
 if(!show&&p.cue!==''&&p.cue!=null)throw Error('阶段带有演出，请先开战')
 const {alias,phase,condition,mod,skill,fx,face,size}=p
 Object.assign(u,{alias,phase,condition,mod,skill,fx,face,size})
 try{await publish()}catch(err){for(let key of Object.keys(u))if(!(key in old))delete u[key];Object.assign(u,old);throw err}
 if(epoch!==version)return
 render()
 if(p.cue!==''&&p.cue!=null)await playSlot(p.cue)
 note(title(p.id)+' · '+phase)
 }
 async function playSlot(index){
 let {slots,external}=library(),s=slots[Number(index)]
 if(!s)throw Error('场次已移除')
 let source=s.link?external.find(x=>x.url===s.link):null
 if(s.link&&!source)throw Error('曲库中缺少该曲目')
 await perform({preset:s.preset,slot:s.slot,bed:s.bed,actor:s.actor,caption:s.caption,effect:s.effect||'',layers:s.layers,front:s.front,source})
 }
 let reel=null,reelTick
 async function executeLine(line){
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
 return op
 }
 const localRail=mapRoot?eventRibbon(mapRoot):null
 let pendingCues=[],railRows=[],flash=null,flashTimer,railSerial=''
 function sceneChoices(){
  return [...Object.keys(villagePresets).map(k=>['scene:'+k,'布景 · '+k]),
   ...reelOptions().filter(([k])=>/^(show:|song:|fx:|sting:|stop$)/.test(k)).map(([k,label])=>[k,k.startsWith('show:')?'场次 · '+label:k.startsWith('fx:')?'特效 · '+label:label]),
   ...[1,2,3,5].map(n=>['delay:'+n,'等待 '+n+' 秒'])]
 }
 function markEvent(id,key,label){
  const type=({scene:'布景',show:'场次',phase:'阶段',fx:'特效',song:'配乐',stop:'停乐',camera:'镜头',wait:'等待',delay:'等待',sting:'提示',end:'收场'})[key.split(':')[0]]||'演出'
  return {id,type,label}
 }
 function syncRail(){
  const rows=[]
  if(host&&!root.hidden){
   if(flash)rows.push(flash)
   if(reel){
    const names=new Map(reelOptions())
    reel.lines.slice(reel.index).forEach((l,i)=>rows.push(markEvent('reel'+(reel.index+i),l.key,names.get(l.key)||l.key)))
   }
   rows.push(...railRows)
   if(show&&cuePlan?.steps&&!deskOnly(cuePlan)){
    cuePlan.steps.slice(cueIndex).forEach((s,i)=>rows.push({id:'cue'+cuePlan.id+(cueIndex+i),type:s.hold?'等待':s.phase?'阶段':s.cue?'场次':'步骤',label:[s.title,s.cue?.name,s.effect,s.cue&&stationCues[s.cue.slot]?.[0]].filter(Boolean).join(' · ')}))
   }
  }
  const visible=rows.slice(0,7),sig=JSON.stringify(visible)
  if(sig===railSerial)return
  railSerial=sig;stage.rail?.(visible);localRail?.(visible)
 }
 function flashEvent(type,label){
  if(!host||!type||reel||railRows[0]?.id.startsWith('cue-'))return
  clearTimeout(flashTimer)
  flash={id:crypto.randomUUID(),type,label:label||type};syncRail()
  flashTimer=setTimeout(()=>{flash=null;syncRail()},1050)
 }
 function planRail(items){
  const rows=[],todo=new Set(pendingCues)
  for(const item of items){
   for(const c of pendingCues)if(c.before===item.key){rows.push(c);todo.delete(c)}
   rows.push({id:item.key,type:item.clock?'速 '+item.clock.speed+' · '+item.clock.label:'追加',label:item.label})
  }
  railRows=[...rows,...todo];syncRail()
 }
 function cueEditor(panel,items,refresh){
  const bar=seqNode(panel,'div','seqTools cueComposer')
  const select=(name,opts)=>{
   const el=seqNode(bar,'select','');el.setAttribute('aria-label',name)
   for(const [v,t] of opts)seqNode(el,'option','',t).value=v
   return el
  }
  const opts=sceneChoices(),pick=select('演出事件',opts)
  const anchor=select('插入位置',[...items.filter(x=>x.clock).map((r,i)=>[r.key,'第 '+(i+1)+' 组前 · '+r.label]),['','队尾']])
  seqButton(bar,'＋ 插入事件',()=>{
   const key=pick.value
   pendingCues.push({...markEvent('cue-'+crypto.randomUUID(),key,new Map(opts).get(key)),key,before:anchor.value})
   refresh()
  })
  if(reactionRows().some(row=>unit(row.id)?.guard&&!unit(row.id)?.guardPaid&&partyOpportunity(row).blocked)){status.textContent='已声明防御的单位反应点不足，请撤销防御或调整反应名册';return}
    if(pendingCues.length&&!show)seqNode(bar,'small','seqReason','已有演出事件，请先在表现层开战。')
  for(const c of pendingCues){
   const row=seqNode(panel,'div','seqTools cueScheduled')
   const i=items.findIndex(r=>r.key===c.before)
   seqNode(row,'span','',(i<0?(c.before?'原行动已改变':'队尾'):(i+1)+' 前')+' · '+c.label)
   const siblings=pendingCues.filter(x=>x.before===c.before)
   const prev=siblings[siblings.indexOf(c)-1]
   if(prev)seqButton(row,'上移',()=>{pendingCues.splice(pendingCues.indexOf(c),1);pendingCues.splice(pendingCues.indexOf(prev),0,c);refresh()})
   seqButton(row,'移除',()=>{pendingCues=pendingCues.filter(x=>x!==c);refresh()})
  }
 }
 async function drainCues(before,version,run){
  for(const c of pendingCues.slice()){
   if(before!==null&&before!==c.before)continue
   if(!host||epoch!==version||run!==animation)throw Error('场景已变化')
   const [op,id]=c.key.split(':')
   if(!show)throw Error('请先开战')
   if(new Map(sceneChoices()).get(c.key)!==c.label)throw Error('演出预设已改变，请重新添加')
   if(op==='delay')await new Promise(ok=>setTimeout(ok,Number(id)*1000))
   else if(op==='scene')await perform({...manualBase(),preset:id,layers:villagePresets[id],front:null},true,true)
   else await executeLine(c)
   if(epoch!==version||run!==animation)throw Error('场景已变化')
   logPerformance(c.type,c.label)
   pendingCues=pendingCues.filter(x=>x!==c)
   railRows=railRows.filter(r=>r.id!==c.id);syncRail()
   if(op!=='delay')await new Promise(ok=>setTimeout(ok,450))
  }
 }

 function stopReel(){
 clearTimeout(reelTick)
 if(reel)clearTimeout(reel.timer)
 reel=null;paintStudio()
 }
 function clockReel(delay){
 const r=reel
 if(!r||r.paused)return
 r.left=delay;r.until=Date.now()+delay
 r.timer=setTimeout(()=>{if(r===reel&&!r.paused)advanceReel()},delay)
 }
 async function advanceReel(){
 const r=reel
 if(!r||r.busy||!host)return
 if(!show){stopReel();note('时间轴仅在战斗中可用');return}
 clearTimeout(r.timer);r.paused=false
 if(!r.lines[r.index]){stopReel();note('时间轴结束 · 保持当前舞台');return}
 const line=r.lines[r.index]
 r.busy=true;r.error='';paintStudio()
 try{
 if(boothBusy)throw Error('上一条指令尚未完成，请稍后继续')
 const op=await executeLine(line)
 if(reel!==r)return
 logPerformance('剧目',r.name+' · '+(r.index+1)+' / '+r.lines.length+' · '+(new Map(reelOptions()).get(line.key)||op))
 r.index++;r.paused=r.paused||op==='wait'||!!review
 r.left=r.duration=op==='wait'?0:line.delay*1000
 if(!r.paused)clockReel(r.left)
 }catch(e){r.paused=true;r.left=0;r.error=e.message;note('时间轴暂停 · '+e.message)}
 finally{r.busy=false;paintStudio()}
 }
 function pauseReel(){
  if(!reel||reel.paused)return
  reel.paused=true;clearTimeout(reel.timer)
  reel.left=Math.max(0,(reel.until||0)-Date.now())
 }
 function reelButtons(container){
 const r=reel
 if(!r)return
 let state=document.createElement('strong')
 state.textContent=r.name+'　'+Math.min(r.index+Number(r.busy),r.lines.length)+' / '+r.lines.length+(r.paused?'　等待':'')
 if(r.error)state.textContent+=' · '+r.error
 else if(!r.busy&&r.lines[r.index])state.textContent+=' · 下一条 '+(new Map(reelOptions()).get(r.lines[r.index].key)||'指令失效')
 clearTimeout(reelTick)
 if(!r.busy&&r.duration&&r.left>0){
  const clock=document.createElement('span'),meter=document.createElement('progress')
  clock.className='reelCountdown';clock.setAttribute('role','timer')
  meter.max=r.duration;meter.setAttribute('aria-label','本条等待进度')
  function update(){
   if(reel!==r)return
   const remaining=r.paused?r.left:Math.max(0,r.until-Date.now())
   clock.textContent=(r.paused?'暂停 · ':'')+(r.index===r.lines.length?'结束前 ':'剩余 ')+(Math.ceil(remaining/100)/10).toFixed(1)+' 秒'
   meter.value=r.duration-remaining
   if(!r.paused&&remaining>0)reelTick=setTimeout(update,100)
  }
  state.append(clock,meter);update()
 }
 let pause=act(r.paused?'继续演出':'暂停演出',()=>{
 if(r.paused){r.paused=false;clockReel(r.left)}
 else pauseReel()
 paintStudio()
 })
 let skip=act('跳过下一条',()=>{r.index++;advanceReel()})
 pause.disabled=r.busy||!!review
 skip.disabled=pause.disabled||r.index>=r.lines.length
 const stop=act('终止序列',stopReel);stop.disabled=r.busy
 container.append(state,pause,skip,stop)
 }
 function reelOptions(){
  return [['wait','等待主持人'],['camera:240','近景 · 本机'],['camera:700','全景 · 本机'],...quickOptions().filter(x=>!['pause','arm'].includes(x[0])),...stationCues.map(([n],i)=>['song:'+i,'配乐 · '+n]),['stop','停止配乐']]
 }
 function inspectReel(entry){
  const labels=new Map(reelOptions()),{slots,external}=library()
  return entry.lines.map((line,i)=>{
   const [op,id]=line.key.split(':')
   const phase=op==='phase'&&sessionBook.profiles?.find(p=>p.key===id)
   const slot=op==='show'?id:phase&&phase.cue!==''?phase.cue:null
   const scene=slot!=null?slots[Number(slot)]:null
   const warnings=[]
   if(!labels.has(line.key))warnings.push('指令失效')
   if(line.actor&&!token(line.actor)||op==='camera'&&!line.actor)warnings.push('取景或特效棋子缺失')
   if(phase&&(!token(phase.id)||!unit(phase.id)))warnings.push('阶段单位不在编队')
   if(slot!=null&&!scene)warnings.push('场次已移除')
   if(scene?.actor&&!token(scene.actor))warnings.push('登场棋子已离场')
   if(scene?.link&&!external.some(v=>v.url===scene.link))warnings.push('曲目已移除')
   if(op==='end'&&i!==entry.lines.length-1)warnings.push('收场后还有指令')
   const description=[labels.get(line.key)||'未知指令',line.actor&&token(line.actor)&&title(line.actor),op!=='wait'&&line.delay+' 秒'].filter(Boolean).join(' · ')
   return {description,error:warnings.join('、')}
  })
 }
 function startReel(entry){
  if(show?.persist)throw Error('请先结束等待')
  if(!host||workspace!=='live'||!show)throw Error('请先在表现层开战')
  if(reel||boothBusy||review||cuePreview||playing&&!resume)throw Error('请先结束当前演出或等到组后暂停')
  if(!entry?.lines?.length)throw Error('剧目为空')
  const issues=inspectReel(entry),bad=issues.findIndex(l=>l.error)
  if(bad>=0)throw Error('第 '+(bad+1)+' 条 · '+issues[bad].error)
  $('sheet').close();reel={...structuredClone(entry),index:0,paused:false,busy:false};advanceReel()
 }
 function callReel(){
  const {area,button,status}=work('调用剧目 · 全桌演出')
  area.dataset.private='true'
  const all=sessionBook.reels||[]
  const pick=field(area,'已保存剧目',all.map((r,i)=>[String(i),r.name]))
  const list=document.createElement('ol')
  const start=button('开始全桌演出',()=>startReel(all[+pick.value]))
  function preview(){
   list.replaceChildren()
   const lines=inspectReel(all[+pick.value]),invalid=lines.filter(l=>l.error).length
   start.disabled=!show||!!invalid||!lines.length
   status.textContent=[!show&&'只读核对 · 开战后才能播放',invalid&&invalid+' 条需回配置层修复',!lines.length&&'空剧目'].filter(Boolean).join(' · ')
   for(const {description,error} of lines){
    const row=document.createElement('li')
    row.textContent=description+(error?'　⚠ '+error:'')
    list.append(row)
   }
  }
  pick.onchange=preview;preview()
  area.append(list,start)
 }
 function timelineDesk(){
 const {area,button}=work('场记 · 演出时间轴')
 const all=sessionBook.reels||[]
 const pick=field(area,'剧目',[['','新剧目'],...all.map(x=>[x.id,x.name])])
 const name=control(area,'名称','新剧目',30)
 const list=document.createElement('section')
 let lines=[]
 const opts=reelOptions()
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
 }),list,button('保存剧目',()=>{save();$('sheet').close()}))
 if(workspace==='live')area.append(button('保存并开演',()=>startReel(save())))
 else area.append('保存后从「表现 → 演出键 → 调用剧目」开演。')
 }

 function characterDesk(){
 let {area,button}=work('乘客证 · 仅保存在本机')
 let savedCards=sessionBook.cards||[]
 let who=field(area,'绑定棋子',optionList(controlled()),own()?.id||inspected)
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
 strip.textContent=[c?.name,c?.rank,c?.aspect,c?.resource,unitCondition(u)].filter(Boolean).join('　')
 // Only render clues already authorized by this observer's lens.
 for(const r of currentLens()?.rows||[])r.clues?.forEach((clue,i)=>{
  if(!clue)return
  const entry=document.createElement('span'),label=document.createElement('span')
  entry.className='lensClue'
  label.textContent=clue+' · '+title(r.id)+' 点'+(i+1)
  entry.append(label,' '+r.moves[i])
  if(strip.textContent)strip.append('　')
  strip.append(entry)
 })
 if(strip.textContent)toolsBar.append(strip)
 let group=''
 for(let [kind,text] of [['交锋',pointChoices(u,0).map(m=>m.name).join('\n')],['仪轨',c?.rituals||'']]){
 for(let skill of new Set(text.split('\n').map(s=>s.trim()).filter(Boolean))){
 if(group!==kind){group=kind;const label=document.createElement('strong');label.className='ownSkills';label.textContent=kind==='交锋'?'我的招式':'我的仪轨';toolsBar.append(label)}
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

 function cueCard(target){
  const scene=document.createElement('canvas'),caption=document.createElement('p')
  scene.width=600;scene.height=220;scene.setAttribute('aria-label','本机布景示意')
  target.append(scene,caption)
  return (s,base,actorNames)=>{
    const c=s.cue
    base=c||base||manualBase()
    const ctx=scene.getContext('2d')
    ctx.clearRect(0,0,600,220)
    const layers=weatherSpec(base)?.layers||villagePresets[base.preset]||[0,0,0,0]
    const atmosphere=layers.map((n,i)=>n?['湿雾','干花','余火','血色'][i]+' '+n+'%':'').filter(Boolean).join(' · ')
    paintVillage(ctx,600,220,{layers,speed:1},2400)
    paintFront(ctx,600,220,skyConfig(base.front),2400)
    const id=s.actor||c?.actor
    const actor=id?actorNames.get(id)||(token(id)?title(id):'待重绑棋子'):'全场'
    stageTitle(ctx,600,220,{start:Date.now()-850,name:id?actor:'',caption:s.caption||c?.caption||'',effect:s.fx||c?.effect||''})
    const music=c?.link?(c.link.startsWith('@rebind-')?'外链需重选':'外链配乐'):!c||c.stage?'保留配乐':stationCues[c.slot]?.[0]||'停止配乐'
    caption.textContent=[actor,atmosphere||base.preset,base.front?.kind,s.fx||c?.effect,music].filter(Boolean).join(' · ')+'\n字幕　'+(s.caption||c?.caption||'无')
  }
 }
 // Snapshot the current desk for the host. Previewing a destination never runs its cues.
 function transitionSummary(target){
  const live=manualBase(),n=target===cuePlan?cueIndex:storedCursor(target)?.index||0
  const at=target.steps[n],cue=at?.cue
  const sky=data=>{
   const layers=data.layers||villagePresets[data.preset]||[]
   const active=layers.map((v,i)=>v&&['湿雾','干花','余火','血色'][i]+' '+v+'%').filter(Boolean)
   return [data.front?.kind||'无天气',active.join('、')||'无图层'].join(' · ')
  }
  const result=['现场　'+sky(live),'声音　'+[music.current().title||'无配乐',soundscapes[live.bed]||'无环境声'].join(' · ')]
  try{
   const all=casts().views(items).filter(v=>v.live.length)
   const current=all.filter(v=>v.b.plan===(sessionBook.encounterId||'@free'))
   const other=all.filter(v=>!current.includes(v))
   if(current.length)result.push('本场投放　'+current.map(v=>'第 '+v.number+' 批 × '+v.live.length).join('、'))
   if(other.length)result.push('另有在场　'+other.map(v=>v.b.name+' × '+v.live.length).join('、')+'，可到「投放批次」管理')
  }catch{result.push('投放记录不可用，请核对地图')}
  if(!at)result.push('目标场次已播完，需要重新选步。')
  else{
   result.push('待播 '+(n+1)+'　'+at.title)
   result.push(cue?'布景　'+sky(cue):'天气与图层沿用现场')
   result.push(!cue||cue.stage?'声音沿用现场':'声音　'+(cue.link?'外链配乐':stationCues[cue.slot]?.[0]||'停止配乐')+' · '+(soundscapes[cue.bed]||'无环境声'))
  }
  return result.join('\n')
 }
 function openScript(sample=false){
  const stamp=epoch
  const priorBook=sessionBook
  scriptDesk({work,transitionSummary,browse:sample==='browse',batches:activeCasts(),buttonFactory:act,book:sessionBook,motifs,active:sessionBook.encounterId,config:workspace==='config',cueCard,pauseTypes,check:readiness,sample:sample===true,
   editRoute:(p,route)=>{
    if(stamp!==epoch||!host||sessionBook!==priorBook||!$('sheet').open||workspace!=='config'||playing||placing||boothBusy||cuePreview||reel||show?.persist||privateWait(selectedEncounter()))throw Error('请先结束试演，核对当前剧本再修改')
    const changed={...p}
    if(route)changed.route=route
    else delete changed.route
    const updated={...sessionBook,encounters:sessionBook.encounters.map(v=>v===p?changed:v)}
    const {fields,volume}=storyContext(updated,changed)
    if(volume?.facts?.some(f=>!fields.get(f.key)?.has(f.value)))throw Error('本团已记录这个值，请先在剧情走向里清除对应记录')
    const saved=storedCursor(p)
    writeBook(updated)
    if(route)p.route=route
    else delete p.route
    if(saved)saved.plan=handoffCursorKey(p)
    resetTransport();paintLayers();inspect();savePlayhead()
   },
   position:p=>{
    const cursor=storedCursor(p)
    if(!cursor)return ''
    return cursor.retry?'待补播':cursor.index>=p.steps.length?'已播完':'待播 '+(cursor.index+1)
   },
   apply:async(prior,next,id,op,stepIndex,hide)=>{
    if(stamp!==epoch||!host||sessionBook!==prior||!$('sheet').open)throw Error('配置已变化，请重新打开剧本')
    if(boothBusy||resetBusy||playing||placing||reel)throw Error('请等待当前操作结束')
    if(op!=='pick'&&workspace!=='config')throw Error('请回到配置层')
    if(show?.persist||privateWait(selectedEncounter()))throw Error('请先结束等待')
    guardScene({...next,encounterId:id})
    resetTransport()
    if(hide){
     await concealCasts(sessionBook.encounterId||'@free')
     if(stamp!==epoch||!host||prior!==sessionBook||!$('sheet').open)throw Error('配置已变化，请重新打开剧本')
    }
    if(cuePreview)climate()
    persistBook({...next,encounterId:id})
    const plan=selectedEncounter()
    boothMessage=(op==='import'?'剧本已导入':'已选定')+' · '+plan.name
    inspect();savePlayhead()
    if(op==='edit'){editEncounter(stepIndex);return}
    if(op==='import'){
     openScript('browse')
     $('sheet').querySelector('.boothNotice').textContent='已新增 '+next.scriptBooks.at(-1).scenes.length+' 场 · 可试演或开场检查'
    }else{
     $('sheet').close()
     if(op==='test')rehearsePlan(plan,{stopFlagged:true})
    }
   }
  })
 }
 function acceptEncounter(raw){
  if(!host||playing||reel||boothBusy||placing)throw Error('请先结束当前操作')
  const result=mergeEncounter(raw,sessionBook)
  persistBook(result.next);inspect()
  return result
 }
 function packageDesk(sample=false){
  const {area,button,status}=work('单场遭遇包')
  area.dataset.private='true'
  const plans=sessionBook.encounters||[]
  const tip=document.createElement('p')
  tip.textContent='仅供主持人。可单独带走战斗名单，或带出演出步骤与关联模板。保留棋子引用。需要反应规则、首领和提词，请用战役存档。'
  if(plans.length)area.append(tip)
  if(plans.length){
   const pick=field(area,'导出方案',plans.map(p=>[p.id,p.name]),sessionBook.encounterId)
   area.append(button('导出遭遇包',()=>{
    const book=sessionBook,plan=book.encounters.find(p=>p.id===pick.value)
    const data=portableEncounter(plan,book.packs?.find(p=>p.key===plan.id),book.monsters,book.profiles)
    mergeEncounter(data,{})
    archiveFile(data)
    return '已生成单场包 · 外链曲目需在目标场次重选'
   }))
  }
  let pending,request=0
  const preview=document.createElement('div')
  preview.className='packagePreview'
  function showPackage(raw,result){
   const book=result.next,plan=book.encounters.at(-1),pack=book.packs.at(-1)
   const actorNames=new Map(castOptions(pack))
   const roster=document.createElement('p')
   const pick=document.createElement('select')
   pick.setAttribute('aria-label','导入前查看步骤')
   roster.textContent=plan.name+' · '+(pack.rows.map(r=>r.name+' × '+r.count).join('、')||'未配置怪物')
   if(!plan.steps.length){preview.replaceChildren(roster,'仅战斗名单 · 不含演出步骤');pending=raw;return}
   preview.replaceChildren(roster,pick)
   const draw=cueCard(preview)
   plan.steps.forEach((s,i)=>pick.add(new Option((i+1)+' / '+plan.steps.length+' · '+timedStepTitle(s),i)))
   pick.onchange=()=>{
    const n=pick.selectedIndex,s=plan.steps[n],c=s.cue
    const base=c||plan.steps.slice(0,n).reverse().find(v=>v.cue)?.cue||manualBase()
    draw(s,base,actorNames)
   }
   pick.onchange();pending=raw
  }
  const file=document.createElement('input')
  file.type='file';file.accept='.json';file.setAttribute('aria-label','选择遭遇包')
  file.onchange=async()=>{
   const ticket=++request;pending=null;status.textContent='';preview.replaceChildren()
   const f=file.files[0];if(!f)return
   try{
    if(f.size>12000000)throw Error('文件过大，请使用 12 MB 以内的 JSON 文件')
    const raw=JSON.parse(await f.text())
    if(ticket!==request)return
    const result=mergeEncounter(raw,sessionBook)
    showPackage(raw,result);status.textContent='将新增 · '+result.description
   }catch(e){if(ticket===request)status.textContent=e.message}
  }
  function example(){
   request++;file.value='';pending=null;preview.replaceChildren()
   const raw=exampleEncounter()
   showPackage(raw,mergeEncounter(raw,sessionBook))
   return '示例待导入 · 3 步，2 枚占位单位。导入后可直接整场试演。'
  }
  if(plans.length)area.append(document.createElement('hr'))
  area.append('导入前可逐步查看布景示意。导入不会投放棋子或播出。',file,button('载入三步示例',example),preview,button('导入为新遭遇',()=>{
   if(!pending)throw Error('请先选择有效的遭遇包')
   const result=acceptEncounter(pending)
   pending=null;preview.replaceChildren();file.value=''
   return '已选中 · '+result.description+'。请做开场检查。'
  }),button('开场检查',()=>{readiness()}))
  if(sample===true)try{status.textContent=example()}catch(e){status.textContent=e.message}
 }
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
 let save=structuredClone({name:label.value,units:state.units.map(u=>({...u,label:title(u.id)})),log:state.log,past:state.past||[],skin:styleIndex(),theme:state.theme,weather:state.weather,round:state.round,order:state.order})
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
 let units=src.units.map(u=>({...u,id:map(u.id),extra:u.extra?.map(x=>({...x,target:map(x.target)})),target:map(u.target),face:map(u.face),object:map(u.object)}))
 const remap=l=>({...l,ids:l.ids.map(id=>map(id)||id)})
 let log=src.log.map(remap),past=(src.past||[]).map(remap)
 let order=(Array.isArray(src.order)?src.order:[]).flatMap(k=>{try{return [JSON.stringify(JSON.parse(k).map((id,i)=>i<2?map(id):id))]}catch{return []}})
 clearTimeout(timer);undo=structuredClone(state);endArrow();clearPractice()
 state={units,log,past,resetId:crypto.randomUUID(),skin:src.skin||0,round:src.round,weather:weatherSpec(src.weather),theme:themes.includes(src.theme)?src.theme:themes[0],order}
 exchange.clear();drafts.clear()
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
 if(!show)throw Error('请先在演出席开战')
 if(obr)await obr.broadcast.sendMessage(strikeChannel,{i},{destination:'REMOTE'})
 music.sting(i,true)
 }
 if(obr)obr.broadcast.onMessage(strikeChannel,({data})=>{
 if(!show||!Number.isInteger(data?.i)||!stings[data.i]||Date.now()-lastSting<350)return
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
 let padOpen=false,padKeys=false
 const padTheme=()=>show?.preset||state.weather?.preset||'常态'
 const padBindings=()=>sessionBook.keys?.[padTheme()]??sessionBook.keys?.['常态']??['arm','pause']
 function bindKeys(){
 let {area,button}=work('调度快捷栏 · 当前布景')
 let theme=padTheme(),opts=[['','空位'],...quickOptions()]
 const current=field(area,'预设布景',[...new Set(['常态',theme,...Object.keys(villagePresets),'无动效'])],theme)
 const hint=document.createElement('small');hint.textContent='未单独配置的布景使用常态。拖动两个选择框可交换位置。';area.append(hint)
 const drafts=new Map()
 let cells=Array.from({length:8},(_,i)=>field(area,'车票 '+(i+1),opts,sessionBook.keys?.[theme]?.[i]||''))
 current.onchange=()=>{
  drafts.set(theme,cells.map(s=>s.value));theme=current.value
  const saved=drafts.get(theme)||sessionBook.keys?.[theme]||[]
  cells.forEach((s,i)=>s.value=saved[i]||'');save.textContent='保存 · '+theme
 }
 for(let [i,s] of cells.entries()){
 s.draggable=true;s.ondragstart=e=>e.dataTransfer.setData('text/plain',String(i))
 s.ondragover=e=>e.preventDefault()
 s.ondrop=e=>{e.preventDefault();let other=cells[e.dataTransfer.getData('text/plain')];if(other instanceof HTMLSelectElement)[s.value,other.value]=[other.value,s.value]}
 }
 const save=button('保存 · '+theme,()=>{persistBook({...sessionBook,keys:{...sessionBook.keys,[theme]:cells.map(s=>s.value)}});$('sheet').close()})
 area.append(save,button('恢复默认绑定',()=>{
  const keys={...sessionBook.keys};delete keys[theme];persistBook({...sessionBook,keys});$('sheet').close()
 }))
 }
 async function runQuick(key){
 if(!host||boothBusy||resetBusy||root.hidden)return
 let [op,id]=key.split(':')
 if(op==='end'&&playing)return note('请等待本轮交锋结束')
 if(op==='end'&&show){
  const {area,button}=work('确认收场')
  area.append('将撤下现场舞台并停止时间轴，战况保留。',button('确认收场',async()=>{
   if(playing||boothBusy||!host)return '请等待当前操作结束'
   boothBusy=true
   try{await perform(null);$('sheet').close()}finally{boothBusy=false;inspect()}
  }))
  return
 }
 if(op==='pause'){if(playing)$('hold').click();else note('请在连战中使用组后暂停');return}
 if(op==='arm')return command({op,request:crypto.randomUUID()})
 boothBusy=true;inspect()
 try{
 if(op==='show')await playSlot(id)
 if(op==='sting')await strike(+id)
 if(op==='phase')await applyPhase(sessionBook.profiles?.find(x=>x.key===id))
 if(op==='end')await perform(null)
 if(op==='fx')await perform({...manualBase(),actor:token(inspected)?inspected:'',effect:id,onlyEffect:true},true)
 if(op!=='end')logPerformance('演出键',new Map(quickOptions()).get(key))
 }catch(e){note(e.message)}finally{boothBusy=false;inspect();paintStudio()}
 }
 function paintStudio(){
 syncRail()
 paintLayers()
 syncTestButtons()
 root.dataset.skin=styleIndex();toolsBar.replaceChildren();quickBar.replaceChildren();toolsBar.hidden=!uid
 if(!uid)return
 toolsBar.append(act('乘客证',characterDesk),act('历石存档',archiveDesk))
 toolsBar.firstChild.className='openCard';toolsBar.lastChild.className='openArchive'
 if(!host){toolsBar.append(act('个人线索册',()=>clues.open()));playerTools()}
 if(host){
 toolsBar.append(act('印记与音效',accentsDesk),act('时间轴',timelineDesk),act('怪物档案',()=>phaseDesk()),act('快捷栏',bindKeys))
 for(let b of toolsBar.children)if(['印记与音效','时间轴','怪物档案','快捷栏'].includes(b.textContent))b.className='catalogueItem'
 const opts=new Map(quickOptions()),keys=padBindings().slice(0,8)
 const expanded=workspace==='live'&&padOpen&&!learning
 quickBar.classList.toggle('padExpanded',expanded)
 if(workspace==='live'&&!learning){
  const toggle=act(expanded?'收起':'演出键',()=>{padOpen=!padOpen;padKeys=false;paintStudio()})
  toggle.className='padToggle';toggle.setAttribute('aria-expanded',String(expanded))
  quickBar.append(toggle)
  if(expanded){
   if(sessionBook.reels?.length){const invoke=act('调用剧目',callReel);invoke.disabled=!!reel||!!review;invoke.title=show?'选择已保存的时间轴':'开战前可核对剧目';quickBar.append(invoke)}
   const keysBtn=act(padKeys?'数字键已开':'数字键已关',()=>{padKeys=!padKeys;paintStudio()})
   keysBtn.setAttribute('aria-pressed',String(padKeys));quickBar.append(keysBtn)
  }
 }
 let shown=0
 for(let [i,k] of keys.entries())if(opts.has(k)){
 const b=act((i+1)+' '+(k==='arm'&&armed?'已预约复核':opts.get(k)),()=>runQuick(k))
 b.className='fastKey';b.title=b.textContent
 b.dataset.pad=String(i+1)
 if(expanded){
  b.disabled=(!show&&/^(end|sting:|fx:|show:)/.test(k))||(k==='pause'&&!playing)||(k==='end'&&playing)
  quickBar.append(b)
 }else if(shown++<2)quickBar.append(b)
 else toolsBar.append(b)
 }
 }
 }

 const guide=document.createElement('section')
 guide.className='routeCard'
 const heading=root.querySelector('.bar')
 heading.after(guide)
 let workspace='live',historyFilter='all',historyPick=null,historyQuery='',layerStamp=null,closedScene=null
 bindPerformanceKeys(root)
 const modes=document.createElement('section')
 modes.className='bar gmLayers'
 heading.after(modes)
 // Transient GM intent stays in this controller, outside public booth messages and saves.
 let sequence=null,sequenceDraft=null,timingRound='',timingClock
 function privateTiming(){
  const id=JSON.stringify([epoch,state.resetId,state.round])
  if(id!==timingRound){timingRound=id;timingClock=newTiming()}
  return timingClock
 }
 function plannedReply(p,pair,clock){
  const choice=clock?.reply.get(attackKey(pair))
  if(!p.blocked&&choice&&choice!=='auto'){
   p.selected=choice==='take';p.mode='auto'
   p.reason='主持人指定'
  }
 }
 function attackKey(pair){
  if(pair.clock?.split)return pair.clock.group+'#'+pair.dir
  return pair.generated?'follow:'+JSON.stringify([pair.a.id,pair.b.id,pair.generated]):pairKey(pair)
 }
 function partyCheck(party,actors,pair){
  const actor=actors[party.side],incoming=actors[1-party.side],hp=readDurability(actor.durability)
  const reach=tactical.check(actor,incoming,tactical.r.option(actor,'默认攻击')).error
  const p=partyOpportunity(party.row,{down:actor.down||hp?.value===0,hp,reach,extra:!!pair.extra,
   ownRank:tactical.rank(actor),attackerRank:tactical.rank(incoming),
   ranged:tactical.r.option(incoming,pair.extra?.move||incoming.move)?.range==='远程'})
  p.name=title(actor.id);return p
 }
 function sequenceStamp(){
  const rows=reactionRows()
  // Moving a token can change a configured reaction without changing its public unit record.
  const ranks=rows.some(row=>row.rules?.some(rule=>rankReactionKeys.includes(rule.when))&&unit(row.id))?state.units.map(tactical.rank):null
  return JSON.stringify([epoch,state.round,state.resetId,state.units,state.order,ordered().map(attackKey),bossLink?.actor,bossLink?.opponent,bossLink?.cap,bossLink?.plan?.bossState,rows,ranks,proposals])
 }
 function projectedActions(start=0,tail=ordered(),reservation=bossLink,clock=sequence?.clock){
  const queue=tail.slice(),rows=reactionRows().map(row=>unit(row.id)?.guard&&!unit(row.id)?.guardPaid?{...row,spent:row.spent+1}:{...row}),out=[]
  const link=reservation&&{...reservation}
  if(link){
   const {boss,bossState}=link.plan
   link.count=Math.min(link.cap,bossFollowCount(boss,bossState,unit(link.actor)?.extra?.length||0).count)
  }
  let fired=link?.fired||link?.stop,spent=0
  for(const [i,pair] of queue.entries()){
   const {a,b,dir}=pair,actors=[a,b],key=attackKey(pair),ids=actors.map(u=>u.id)
   const match=pendingBoss(pair,link),auto=match&&bossAuto(match.plan.boss)
   if(auto&&!match.passive&&!fired){
    fired=true;queue.splice(i+1,0,...followActions(link,pair,match.side))
   }
   let response=dir==='both'?'互相指定 · 不扣点':'单向命中',ask=false
   const party=!pair.clock?.split&&partyDefender(pair,rows,link?.plan.boss.reaction?link.actor:'')
   let p
   if(party)p=partyCheck(party,actors,pair)
   else if(!pair.clock?.split&&auto&&match.passive&&match.plan.boss.reaction){
    const u=actors[match.side],from=actors[1-match.side]
    p=reactionOpportunity(match.plan.boss,match.plan.bossState,{down:u.down||readDurability(u.durability)?.value===0,
     reach:tactical.check(u,from,tactical.r.option(u,'默认攻击')).error})
    p.name=title(u.id)+' · 首领'
    p.left=Math.max(0,p.left-spent)
    if(!p.left){p.blocked||='反应点不足';p.selected=false}
   }
   if(p){
    plannedReply(p,pair,clock)
    ask=!p.blocked&&p.mode==='manual'
    const decision=p.blocked||(ask?'自动执行留点 · 可指定接招':p.selected?'接招 '+p.left+' → '+(p.left-1):'保留 '+p.left+' 点')
    response=[p.name,p.reason,decision,p.bonus&&!p.blocked?'接招修正 '+sign(p.bonus):''].filter(Boolean).join(' · ')
    if(p.selected){
     if(party)Object.assign(party.row,changeReaction(party.row,'respond'))
     else spent++
    }
   }
   const attacks=actors.flatMap((u,k)=>dir===(k?'a':'b')?[]:[actionLabel(pair,k)+' '+sign(u.mod)])
   const effects=[]
   if(auto){
    const boss=match.plan.boss,s=boss.settlement||bossRuleSpec.defaults
    const def=bossDefense(s,bossValues(boss,match.plan.bossState))
    effects.push('首领护甲 '+def.armor+' · 承伤 ×'+def.ratio,bossRuleSpec.settlement.damage.options[s.damage])
   }else effects.push('拼点后自动扣耐久 · 暂停或无血条待裁')
   for(const [k,u] of actors.entries()){
    if(u.down)effects.push(title(u.id)+' 已倒地 · 跳过')
    if(guardAmount(u))effects.push(title(u.id)+' '+guardText(u))
    if(tactical.check(actors[1-k],u).cover)effects.push(title(u.id)+' 掩体 −1')
    if(u.condition)effects.push(title(u.id)+' · '+u.condition)
    const art=pointAction(pair,k)
    if(dir!==(k?'a':'b')&&art.motif&&art.motif!=='素描')effects.push(art.motif)
   }
   const rule=pauseRule()
   const stop=['nth','actor'].includes(rule?.type)&&turns.shouldPause(rule,start+i+1,[0,0],ids,pauseActor)
   const reviewNeeded=match&&(!auto||match.plan.boss.settlement?.review!==false)
   if(pair.clock)for(const s of pair.clock.slots)s.name=title(s.actor)
   out.push({key,dir,reviewNeeded,clock:pair.clock,canReply:p&&!p.blocked,attack:attacks.join(' / '),response,effect:effects.join(' · '),ask,
    note:[!i&&armed&&'已预约复核',stop&&'命中暂停条件',reviewNeeded&&'可按预约复核'].filter(Boolean).join(' · '),
    label:(pair.extra?'追加 · ':'')+title(a.id)+(dir==='a'?' → ':dir==='b'?' ← ':' ↔ ')+title(b.id)})
  }
  return out
 }
 function quickDecision(){
  const d=review
  if(!d||!host)return
  const {area}=work('即时裁定')
  area.dataset.private='true'
  const send=(op,value,die)=>{if(d===review)return command({op,value,die,nonce:d.nonce})}
  sequenceQuick(area,d,currentStep,totalSteps,send,[
   ['余下自动',()=>{if(sequence)sequence.each=false;send('confirm')},!sequence?.each],
   ['临时插演',special,!show],['暂停条件',pauseDesk],
   ['组后停',()=>{hold=true;paintLayers();inspect();note('已预约组后暂停');quickDecision()},hold]
  ])
 }
 function showSequence(checked=false){
  if(!host||resetBusy||placing||remote||learning)return
  if(review)return quickDecision()
  if(playing&&!sequence)return note('本机试掷不消耗反应点')
  const {area,status}=work('介入序列')
  area.dataset.private='true'
  try{
   const stamp=sequence?'':sequenceStamp()
   if(!sequence&&sequenceDraft?.stamp!==stamp)sequenceDraft={stamp,before:new Set(),after:new Set()}
   const draft=sequence||sequenceDraft
   if(!sequence){
    draft.clock=privateTiming()
    draft.queue=draft.clock.queue(state.units,token,attackKey,new Map(ordered().map((pair,i)=>[attackKey(pair),i])))
    draft.items=projectedActions(0,draft.queue,bossLink,draft.clock)
   }
   else if(resume&&sequence.tail){
    const next=sequence.index+1
    draft.items.splice(next,Infinity,...projectedActions(next,sequence.tail,sequence.link||bossLink))
   }
   const rule=pauseRule()
   const tools=[
    [rule?.type==='actor'?'指定单位':rule?.only?'限定暂停':'条件暂停',pauseDesk,false,!!rule],
    [armed?'取消预约':'下组复核',()=>{command({op:'arm'});$('sheet').close()},false,armed],
    ['临时插演',special,!show||playing&&!resume]
   ]
   if(!sequence)tools.unshift([draft.items.length?'调整编排':'去交锋图',planOrder])
   if(sequence){
    if(resume){
     tools.unshift(['继续执行',()=>{if(!boothBusy){$('sheet').close();$('hold').click()}}])
     if(turns.pending(state.log.at(-1))>=0)tools.push(['裁定本击',()=>{
      $('sheet').close();workspace='live'
      historyPick={key:state.log.at(-1).record,nonce:crypto.randomUUID(),paused:true}
      mapRoot?.querySelector('[data-panel="right"][aria-expanded="false"]')?.click()
      inspect();note('在右栏「战况」核对本击，继续执行不会补扣。')
     }])
     tools.push(['修改场况',editPausedUnit])
    }else tools.unshift([hold?'取消组后停':'本组后暂停',()=>{$('hold').click();showSequence()},false,hold])
    tools.push([sequence.each?'改为自动':'改为逐组',()=>{sequence.each=!sequence.each;showSequence()}])
   }
   const run=sequence?null:async each=>{
    if(!host||playing||!$('sheet').open||draft!==sequenceDraft||stamp!==sequenceStamp()){
     showSequence();return note('现场有变动，请重新确认序列')
    }
    if(pendingCues.length&&!show){status.textContent='先开战，再执行演出事件';return}
    if(pendingCues.some(c=>c.before&&!draft.queue.some(p=>attackKey(p)===c.before))){status.textContent='有事件的原行动已改变，移除并重新插入后再执行';return}
    $('sheet').close()
    if(!draft.queue.length){
     const version=epoch,run=++animation
     playing=true
     try{await drainCues(null,version,run)}
     catch(err){note(err.message)}
     finally{if(epoch===version){playing=false;railRows=[];syncRail();render()}}
     return
    }
    return play(true,checked,{...draft,each:each===true,manualReview:each==='policy',dockReview:each==='policy'})
   }
   const reason=[!sequence&&dirty&&!offline&&!$('live').checked&&'本机草稿 · 确认执行才结算并同步',rule&&pauseLabel(),armed&&'下一组等待复核',sequence?.each&&'逐组确认',
    resume&&'本击保留待裁，继续执行不会补扣。可先核定伤害或修改场况'].filter(Boolean).join(' · ')
   const editor=!sequence&&{clock:draft.clock,refresh:()=>{
    const scroll=$('sheet').scrollTop,body=$('sheetBody').scrollTop
    showSequence(checked)
    $('sheet').scrollTop=scroll;$('sheetBody').scrollTop=body
   }}
   if(editor){
    editor.compose=panel=>cueEditor(panel,draft.items,editor.refresh)
    editor.hasCues=pendingCues.length>0
    planRail(draft.items)
    $('sheet').addEventListener('close',()=>{if(!playing&&!$('sheet').open){railRows=[];syncRail()}},{once:true})
   }
   sequencePreview({area,editor,items:draft.items,draft,run,tools,reason,paused:!!resume,active:sequence?.active,index:sequence?.index||0})
  }catch(e){status.textContent=e.message}
 }
 function editPausedUnit(){
  if(!resume||!host)return
  const paused=resume,{area,button}=work('暂停 · 修改场况')
  area.dataset.private='true'
  const choose=field(area,'单位',optionList(state.units.filter(u=>token(u.id))),focus[0])
  const phase=control(area,'阶段','',22),condition=control(area,'状态','',56),health=control(area,'耐久','',36)
  const down=field(area,'行动状态',[['no','可行动'],['yes','倒地']],'no')
  choose.onchange=()=>{
   const u=unit(choose.value)
   phase.value=u?.phase||'';condition.value=u?.condition||'';health.value=u?.durability||'';down.value=u?.down?'yes':'no'
  }
  choose.onchange()
  area.append(button('同步场况',async()=>{
   if(!host||paused!==resume||boothBusy)return '暂停已结束或正在同步'
   if(health.value&&!readDurability(health.value))return '耐久示例 6/9 或 3｜3'
   boothBusy=true
   try{
    await adjudicate({op:'status',subject:choose.value,phase:phase.value,condition:condition.value,down:down.value==='yes',durability:health.value})
    if(paused===resume){showSequence();note('场况已更新 · 仍在暂停')}
   }finally{boothBusy=false;inspect()}
  }),button('返回序列',()=>showSequence()))
 }
 const pauseTypes={off:'关闭',nth:'第 N 组',tie:'双方同点',gap:'点差 ≤ N',low:'任一总点 ≤ N',actor:'指定单位参与'}
 function pauseKey(){return selectedEncounter()?.id||'@free'}
 function pauseRule(){return sessionBook.pauseRules?.[pauseKey()]??null}
 function setPause(rule){
  const pauseRules={...sessionBook.pauseRules}
  if(rule&&rule.type!=='off')pauseRules[pauseKey()]=rule
  else delete pauseRules[pauseKey()]
  persistBook({...sessionBook,pauseRules})
 }
 function pauseActors(){
  const plan=selectedEncounter()
  return [...(plan?castOptions(sessionBook.packs?.find(p=>p.key===plan.id)):[]),...optionList(state.units.filter(u=>token(u.id)))]
 }
 function pauseTarget(rule){return rule?.type==='actor'?rule.actor:rule?.only}
 function pauseActor(actor){
  if(actor?.startsWith('@spawn:')&&!pauseActors().some(([id])=>id===actor))return ''
  try{return castActor(actor)}catch{return ''}
 }
 function pauseLabel(rule=pauseRule()){
  if(!rule||rule.type==='off')return '条件暂停'
  const target=pauseTarget(rule)
  return pauseTypes[rule.type].replace('N',rule.n)+(target?' · '+(pauseActors().find(([id])=>id===target)?.[1]||'单位缺失'):'')
 }
 function pauseMatch(e){
  return turns.shouldPause(pauseRule(),currentStep,e.tot,focus,pauseActor)
 }
 function pauseDesk(){
  const {area,button}=work('公布前暂停')
  area.append('仅用于「'+(selectedEncounter()?.name||'自由遭遇')+'」')
  const rule=pauseRule()||{}
  const type=field(area,'正式投掷 · 每组首掷',Object.entries(pauseTypes),rule.type||'off')
  const n=control(area,'N',rule.n??1,4);n.type='number'
  const actors=pauseActors(),target=pauseTarget(rule)
  if(target&&!actors.some(([id])=>id===target))actors.unshift([target,'原单位缺失，请重选'])
  const actor=field(area,'参与者',[['','不限参与者'],...actors],target)
  const freq=field(area,'命中后',[['once','仅一次，随后关闭'],['repeat','每次命中都暂停']],rule.repeat?'repeat':'once')
  type.onchange=()=>{
   n.parentNode.hidden=!['nth','gap','low'].includes(type.value)
   actor.parentNode.hidden=freq.parentNode.hidden=type.value==='off'
   actor.options[0].text=type.value==='actor'?'请选择单位或本批怪物':'不限参与者'
  }
  type.onchange()
  area.append(button('保存条件',()=>{
   const value=Number(n.value)
   if(!n.parentNode.hidden&&(!n.value||!Number.isInteger(value)||value<(type.value==='nth'?1:type.value==='gap'?0:-99)||value>999))return '请检查 N 的整数范围'
   if(type.value==='actor'&&!actor.value)return '请选择单位或本批怪物'
   if(type.value!=='off'&&actor.value&&!pauseActors().some(([id])=>id===actor.value))return '原单位缺失，请重选参与者'
   setPause({type:type.value,n:n.parentNode.hidden?1:value,actor:type.value==='actor'?actor.value:'',only:type.value==='actor'?'':actor.value,repeat:freq.value==='repeat'})
   $('sheet').close();inspect();note('已设置 · '+pauseTypes[type.value])
  }))
 }
 function special(){
  if(playing&&!review&&!resume){
   if(currentStep<totalSteps&&!hold)$('hold').click()
   note(currentStep<totalSteps?'已预约组后暂停 · 停稳后点临时插演':'最后一组播报中，结束后可插演')
   return
  }
  const {area,button}=work('临时插演 · 不改骰点')
  const actor=field(area,'焦点',[['','全场'],...optionList(state.units.filter(u=>token(u.id)))],inspected)
  const fx=field(area,'特效',[['','仅字幕'],...motifs],'')
  const caption=control(area,'公开字幕','',44)
  area.append(button('立即播给全桌',async()=>{
   if(!show)return '请先开战'
   if(boothBusy)return '请等待当前演出指令完成'
   if(playing&&!review&&!resume)return '请先等到组后暂停或复核'
   if(!fx.value&&!caption.value.trim())return '请选择特效或输入字幕'
   boothBusy=true
   try{
    await perform({...manualBase(),effect:fx.value,actor:actor.value,caption:caption.value.trim(),onlyEffect:!!fx.value},true)
    logPerformance('临时插演',[actor.value&&title(actor.value),fx.value,caption.value.trim()].filter(Boolean).join(' · '))
    $('sheet').close();note('已插演 · 保留原交锋进度')
   }finally{boothBusy=false;inspect()}
  }))
 }
 function callPlan(){
  const {area,button}=work('调用遭遇')
  area.dataset.private='true'
  const plans=sessionBook.encounters||[]
  const search=control(area,'查找遭遇','',60)
  search.type='search';search.placeholder='遭遇名、步骤名或怪物名'
  const choice=field(area,'当前方案',[],'')
  const description=document.createElement('p')
  choice.onchange=()=>{
   apply.disabled=choice.selectedIndex<0
   deploy.hidden=true
   if(apply.disabled){description.textContent='未找到匹配的遭遇';return}
   const plan=plans.find(p=>p.id===choice.value),rows=pack(plan)
   deploy.hidden=workspace!=='live'||!rows.length
   const cursor=plan===cuePlan?captureCursor():storedCursor(plan)
   const n=cursor?.index||0
   const step=!plan?'自由遭遇 · 不使用步骤':!plan.steps.length?'只使用名单 · 没有演出步骤':!plan.steps[n]?'已播完 · 可重新选步':
    (cursor?.retry?'仅补播':'待播')+' '+(n+1)+' / '+plan.steps.length+' · '+plan.steps[n].title
   const rule=sessionBook.pauseRules?.[plan?.id||'@free']
   description.textContent=[step,rows.length&&'名单 · '+rows.map(r=>r.name+' × '+r.count).join('、'),
    rule&&'暂停 · '+(rule.type==='actor'?'指定单位':pauseTypes[rule.type].replace('N',rule.n)+(rule.only?' · 限定参与者':''))].filter(Boolean).join('\n')
   description.style.whiteSpace='pre-line'
  }
  function pack(plan){return sessionBook.packs?.find(p=>p.key===(plan?.id||'@free'))?.rows||[]}
  const batchCount=workspace==='live'?activeCasts():0
  const hide=batchCount?batchToggle(area,batchCount):null
  async function selectPlan(prepareCast){
   if(boothBusy||reel||placing||playing)return '请等待当前操作结束'
   if(show?.persist||privateWait(selectedEncounter()))return '请先结束等待'
   const prior=sessionBook,target=choice.value
   resetTransport()
   if(hide?.checked&&target!==prior.encounterId)await concealCasts(prior.encounterId||'@free')
   if(prior!==sessionBook||!host||!$('sheet').open)return '请重新选择场次'
   persistBook({...prior,encounterId:target});inspect();savePlayhead();$('sheet').close()
   if(prepareCast&&workspace==='live')monsters('pack',true)
  }
  const apply=button('切换方案',()=>selectPlan(false))
  const deploy=button('切换并核对名单',()=>selectPlan(true))
  search.oninput=()=>{
   const current=choice.value||selectedEncounter()?.id,term=search.value.trim().toLowerCase()
   const matches=[null,...plans].filter(plan=>[plan?.name||'自由遭遇',...(plan?.steps||[]).map(s=>s.title),...pack(plan).map(r=>r.name)].join(' ').toLowerCase().includes(term))
   choice.replaceChildren(...matches.map(p=>new Option(p?.name||'自由遭遇',p?.id||'')))
   if(current&&matches.some(p=>p?.id===current))choice.value=current
   choice.onchange()
  }
  search.oninput();area.append(description,apply,deploy)
 }
 function prepare(edit=false){
  const prior=sessionBook,stamp=epoch,editing=edit===true?selectedEncounter():null
  const initial=editing&&editablePreparation(prior,editing,villagePresets,motifs)
  if(edit===true&&!initial)return editEncounter()
  preparationDesk({work,field,control,book:prior,editing,initial,inPlay:editing?activeCasts():0,
   units:optionList(state.units.filter(u=>token(u.id))),
   motifs,presets:villagePresets,cacheKey:scope+'/manual-prep'+(editing?'/'+editing.id:''),save:({next,total,replace},live)=>{
    if(!host||!uid||epoch!==stamp||!$('sheet').open||playing||placing||boothBusy||resetBusy||reel||workspace!=='config')throw Error('请在配置层等待当前操作结束')
    if(sessionBook!==prior)throw Error('本机配置已变化，请关闭后重开备场草稿')
    checkBookSource()
    if(show?.persist||privateWait(selectedEncounter()))throw Error('请先结束正在等待的对白')
    const inPlay=replace&&activeCasts(replace)
    const resumeAt=replace&&show&&cuePlan===editing?captureCursor():null
    if(cuePreview)climate()
    resetTransport()
    persistBook(next)
    if(resumeAt){
     const plan=selectedEncounter()
     playheads.set(plan.id,{plan:handoffCursorKey(plan),index:Math.min(resumeAt.index,plan.steps.length),last:resumeAt.last})
     setCursor(plan)
    }
    bossLink=null
    if(live){workspace='live';padKeys=false}
    $('sheet').close();render();inspect();savePlayhead()
    if(live&&total&&!inPlay)monsters('pack',true)
    note(inPlay?'已保存 · 在场棋子不变':live?(total?'已保存 · 核对名单后投放':'已保存 · 可在演出席试演或开战'):'已保存 · 可在配置页继续编排')
   }})
 }
 function monsters(mode,ready=false){
  const u=unit(inspected),plan=selectedEncounter()
  return monsterDesk({work,field,control,book:sessionBook,plan,mode,ready,activeCount:activeCasts(),artwork:optionList(items.filter(t=>t.type==='IMAGE'&&t.layer==='CHARACTER'&&t.image?.url&&t.grid)),
   waiting:waitingCast(plan),drill:()=>!!state.drill,
   restoreDrill:async()=>{
    if(!state.drill)return ''
    if(playing||boothBusy||remote||resetBusy||placing||reel)return '请等待当前操作完成，再还原现场'
    await testFormation(true)
    return state.drill?$('activity').textContent:''
   },
   importEncounter:raw=>{
    const result=acceptEncounter(raw)
    monsters('pack').textContent='已选中 · '+result.description+' · 尚未投放'
   },
   source:u&&{...u,name:title(u.id),art:token(u.id)?.image?.url?u.id:''},
   save:changes=>{
    if(!host||playing||placing||plan!==selectedEncounter())throw Error('请在原遭遇备战时操作')
    persistBook({...sessionBook,...changes});return sessionBook
   },goLive:workspace==='config'?()=>{
    if(placing||playing||!host||plan!==selectedEncounter())throw Error('请先等待当前操作完成')
    if(cuePreview)climate()
    workspace='live';padKeys=false;paintStudio();inspect()
   }:null,place:placeMonsters,preview:obr?previewMonsters:null,clearPreview:clearSpawnPreview})
 }
 let placing=false,spawnPreview=null,spawnVersion=0
 const spawnTag='cn.westmarch/spawn-preview'
 function clearSpawnPreview(){
  spawnVersion++
  const old=spawnPreview;spawnPreview=null
  if(old)obr.scene.local.deleteItems(old.ids).catch(()=>note('落点标记清理失败，重载可清理'))
 }
 window.addEventListener('pagehide',clearSpawnPreview)
 async function previewMonsters(rows,shape){
  clearSpawnPreview()
  return placeMonsters(rows,shape,true)
 }
 function castKey(id){return scope+'/cast/'+id}
 function casts(){return castBatchStore(scope,key,offline)}
 function liveCastIds(planId){
  return casts().views(items).filter(v=>v.live.length&&v.b.plan===(planId||'@free')).map(v=>v.b.id)
 }
 function exerciseHint(){
  const plan=selectedEncounter()
  if(!villageRun||state.drill||plan?.name!==villageExercise.scenes[0].plan.name)return ''
  if(!show&&state.log.length&&cueIndex>=plan.steps.length)return '收场核对 · 可新开演练'
  if(!state.units.some(u=>u.side)&&!waitingCast(plan))return '调用怪物 → 按步骤登场'
  if(!show)return '右栏「开战」开启舞台'
  if(cueIndex<4)return '执行 · '+plan.steps[cueIndex].title
  if(cueIndex===4){
   if(!state.log.length)return '点甲方选招 → 点守卫'
   if(state.log.some(l=>l.pending>=0))return '右栏核对伤害并记录'
   return '核对战报 → 复核仪式'
  }
  return cueIndex===5?'执行 · 雾散':'结束战斗 → 收场核对'
 }
 function waitingCast(plan){
  if(!plan)return false
  try{return !!casts().waiting(plan.id)}catch{return false}
 }
 function activeCasts(planId=selectedEncounter()?.id){
  try{return host?liveCastIds(planId).length:0}catch{return 0}
 }
 async function concealCasts(planId=selectedEncounter()?.id){
  const ids=liveCastIds(planId)
  if(!ids.length)return ''
  return changeCasts(ids,false)
 }
 async function batchDesk(message){
  if(!host||learning)return
  const id=epoch
  await castBatchPanel({work,plan:selectedEncounter()?.id||'@free',plans:sessionBook.encounters,
   dirty:dirty&&!offline,change:changeCasts,reopen:batchDesk,guard:()=>id===epoch&&host,
   records:async()=>casts().views(obr?await obr.scene.items.getItems():items)})
  if(typeof message==='string'&&id===epoch&&$('sheetBody').querySelector('.castBatches'))
   $('sheet').querySelector('.boothNotice').textContent=message
 }
 async function changeCasts(ids,restore,only=null){
  if(!host||learning||state.drill||playing||placing||resetBusy||(!only&&boothBusy)||reel||review||pending.size||rehearsal)
   throw Error('请等待同步并结束交锋、试演或 5v5 测试')
  if(dirty&&!offline)throw Error('请先核对并发布编队，再管理投放批次')
  const id=epoch,previous=state,edit=revision,wasDirty=dirty
  const current=()=>id===epoch&&host,guard=()=>current()&&state===previous&&edit===revision
  resetBusy=true;root.inert=true
  try{
   const message=await casts().set({obr,state,items,ids,restore,guard,current,stamp:saved,only,
    commit:async(next,scene,affected)=>{
     if(!guard())throw Error('现场已变化，请重新核对')
     state=next
     try{await publish()}catch(e){if(current()&&state===next){state=previous;dirty=wasDirty}throw e}
     if(!current())return
     items=offline?scene:scene.filter(visible)
     if(affected.has(inspected))inspected=''
     if(affected.has(targetPick))targetPick=''
     if(affected.has(chosen))chosen=''
     if(affected.has(lastSelected))lastSelected=''
     if(aimIds.some(x=>affected.has(x)))endArrow()
     undo=null;revision++;layerStamp=null
    }})
   if(current())note(message)
   return message
  }finally{
   if(current()){resetBusy=false;root.inert=false;render()}
  }
 }
 function castActor(actor,id=sessionBook.encounterId){
  if(!actor?.startsWith('@spawn:'))return actor
  let slots={}
  try{slots=JSON.parse(localStorage.getItem(castKey(id))||'{}')}catch{}
  let found=slots?.[actor]
  if(!token(found))try{found=casts().actor(id,actor,items)||found}catch{}
  if(!found||!token(found)||!unit(found))throw Error('本批怪物未投放或已离场，请核对遭遇名单')
  return found
 }
 async function placeMonsters(rows,shape,preview=false,staged=false){
  if(!preview&&workspace!=='live')throw Error('请在表现层投放')
  const version=spawnVersion
  const stamp=epoch,plan=selectedEncounter(),available=()=>host&&!playing&&!resetBusy&&stamp===epoch&&!state.drill&&plan===selectedEncounter()
  if(placing||!available())throw Error('请先结束交锋或退出 5v5 测试')
  placing=true
  try{
   let center={x:910,y:260},gap=82
   if(obr){
    const vp=obr.viewport,[w,h,dpi,role]=await Promise.all([vp.getWidth(),vp.getHeight(),obr.scene.grid.getDpi(),obr.player.getRole()])
    if(role!=='GM')throw Error('仅主持人可投放')
    center=await vp.inverseTransformPoint({x:w/2,y:h/2});gap=dpi||150
   }
   if(!available()||!Number.isFinite(center?.x+center?.y))throw Error('请重新确认场景')
   // Same scale and image DPI as the clash arrows. Labels keep the original fallback footprint.
   const radius=(id,it)=>gap*Math.max(.425,(mapEndpoint(id,it)?.cells||0)/2)
   const radii=rows.map(m=>radius(m.art))
   const occupied=items.filter(t=>offline||t.layer==='CHARACTER').map(t=>({
    ...((offline&&unit(t.id)?.localPos)||t.position),radius:radius(t.id,t)
   })).filter(p=>Number.isFinite(p.x+p.y))
   if(version!==spawnVersion||!$('sheet').open)throw Error('投放窗口已变化，请重试')
   const slots=spawnNames(rows)
   if(!preview&&plan&&casts().waiting(plan.id))throw Error('本场还有待登场的棋子，请先核对「投放批次」')
   if(staged){
    if(!plan||deskOnly(plan)||!slots.length||!slots.every(({slot})=>plan.steps.some(s=>(s.actor||s.cue?.actor)===slot)))
     throw Error('请为每枚怪物设置本场登场步骤')
    if(dirty&&!offline)throw Error('请先发布现有编队，再安排分步登场')
    if(activeCasts(plan.id))throw Error('本场已有待登场或在场的批次，请先核对「投放批次」')
    if(show?.persist||reel||rehearsal||review||boothBusy)throw Error('请先完成当前操作')
   }
   const signature=JSON.stringify([shape,rows.map(m=>m.name),gap,radii])
   const pinned=spawnPreview
   if(pinned&&(pinned.signature!==signature||!spawnClear(pinned.positions,occupied,gap,radii))){
    throw Error('落点已被占用、棋子尺寸或名单变化，请重新预览')
   }
   const positions=pinned?.positions||spawnPositions(rows,shape,center,gap,occupied,radii),pieces=[],units=[]
   if(preview){
    const markers=positions.map((p,i)=>buildLabel().id(crypto.randomUUID()).position(p).layer('POINTER').locked(true).disableHit(true)
     .name('落点预览').plainText('◇ '+(i+1)).fontSize(Math.max(12,Math.round(gap*.23))).padding(6)
     .fillColor('#ffdfa2').backgroundColor('#201719').backgroundOpacity(.9).metadata({[spawnTag]:true}).build())
    const ids=markers.map(m=>m.id)
    await obr.scene.local.addItems(markers)
    if(version!==spawnVersion||!available()||!$('sheet').open){
     await obr.scene.local.deleteItems(ids);return
    }
    spawnPreview={positions,signature,ids}
    return '仅本机 · 落点已固定，平移地图后可重新预览'
   }
   const batch=crypto.randomUUID(),registry=casts()
   const metadata={[key+'/monster']:true,[registry.tag]:batch}
   for(const [i,m] of rows.entries()){
    const id=crypto.randomUUID(),name=slots[i].name
    const position=positions[i],art=token(m.art)
    if(obr){
     const builder=art?.type==='IMAGE'&&art.layer==='CHARACTER'&&art.image?.url&&art.grid?
      buildImage(art.image,art.grid).scale(art.scale||{x:1,y:1}):
      buildLabel().fontSize(Math.max(12,Math.round(gap*.17))).padding(8).fillColor('#ffdfa2').backgroundColor('#201719').backgroundOpacity(1)
     pieces.push(builder.id(id).position(position).layer('CHARACTER').name(name).plainText(name).metadata(metadata).build())
    }else pieces.push({id,name,index:(items.length+i)%6,position,metadata})
    units.push({id,side:1,mod:m.mod,skill:m.skill,fx:m.fx,durability:m.durability,target:'',row:'自动',...(offline?{localPos:position}:{})})
   }
   if(staged&&obr)for(const piece of pieces)piece.visible=false
   try{registry.register(batch,plan,pieces,slots,staged?units:null,state.units.length)}catch{throw Error('未投放 · 无法保存批次，请检查本机存储')}
   try{if(obr)await obr.scene.items.addItems(pieces)}catch(e){
    // Scene events can race the response. Keep ownership if the host did receive it.
    const present=await obr.scene.items.getItems().catch(()=>null)
    if(present&&!present.some(p=>p.metadata?.[registry.tag]===batch))registry.discard(batch)
    throw e
   }
   clearSpawnPreview()
   if(!available())throw Error('现场变化，已投放的名牌可从棋子编队选择')
   if(!staged){
    items.push(...pieces.filter(p=>!token(p.id)));state.units.push(...units)
    clearTimeout(timer);$('live').checked=false;revision++;dirty=true;undo=null;chosen='';state.stamp=''
   }
   let warning=''
   if(rows.some(m=>m.reaction)){
    try{persistBook(withSpawnReactions(sessionBook,rows,units))}
    catch{warning+=' · 反应点未保存，请核对名册'}
   }
   if(plan){
    const cast=Object.fromEntries(slots.map(({slot},i)=>[slot,units[i].id]))
    try{localStorage.setItem(castKey(plan.id),JSON.stringify(cast))}
    catch{warning+=' · 绑定未保存，请检查存储';try{localStorage.removeItem(castKey(plan.id))}catch{}}
   }
   if(staged)boothMessage='已安排 '+units.length+' 枚 · 执行主角步骤时逐个登场'+warning
   $('sheet').close();workspace='live';render();note(staged?boothMessage:'待发布编队 · 乙方新增 '+units.length+' 枚 · 同步已关'+warning)
  }finally{placing=false}
 }
 function paintLayers(){
  modes.hidden=!host||learning||!uid
  // Token motion must not tear down the focused controls or a Chinese IME composition.
  const records=!modes.hidden&&workspace==='log'?rulingState().logs.reverse():null
  const planForLayer=modes.hidden?null:selectedEncounter()
  const model=modes.hidden?null:records?[historyFilter,records,cueHistory]:
   workspace==='config'?[planForLayer,pauseRule(),sessionBook.encounters?.length,sessionBook.packs,sessionBook.monsters?.length,state.units.filter(u=>token(u.id)).length]:
   [planForLayer?.name,!!show,!!lastScene(),pauseRule(),pauseLabel(),armed,hold,!!review,!!resume]
  const transferHold=!!privateWait(planForLayer)
  const stamp=reel?null:JSON.stringify([uid,modes.hidden,workspace,playing,bossLink?.actor,!!show?.persist,transferHold,model,planForLayer?.id,sessionBook.scriptBooks])
  if(stamp!==null&&layerStamp===stamp)return
  layerStamp=stamp
  modes.replaceChildren()
  for(const id of ['config','live','log'])root.classList.toggle('layer-'+id,!modes.hidden&&workspace===id)
  if(modes.hidden)return
  const group=cls=>{const div=document.createElement('div');div.className=cls;modes.append(div);return div}
  const nav=group('gmNav'),tools=group('gmActions')
  for(const [id,label] of [['config','配置'],['live','表现'],['log','记录']]){
   const b=act(label,()=>{if(cuePreview&&workspace!==id){climate();boothMessage='试演结束 · 已恢复现场'}resetTransport();workspace=id;padKeys=false;paintStudio();inspect()})
   b.setAttribute('aria-pressed',String(workspace===id));b.disabled=(playing||!!reel)&&id!=='live'
   if(id==='config'&&(show?.persist||transferHold)){b.disabled=true;b.title='请先在表现层结束等待'}
   nav.append(b)
  }
  if(reel)reelButtons(group('reelTransport'))
  function add(label,run,disabled=false){const b=act(label,run);b.title=label;b.disabled=disabled;tools.append(b);return b}
  const scripts=scriptShelf(sessionBook),volume=scripts.find(s=>s.scenes.includes(planForLayer?.id))
  if(workspace==='config'){
   const plan=selectedEncounter(),pack=sessionBook.packs?.find(p=>p.key===(plan?.id||'@free'))
   const summary=document.createElement('div'),name=document.createElement('b'),meta=document.createElement('span')
   summary.className='prepSummary'
   name.textContent=plan?.name||'自由遭遇'
   meta.textContent=(plan?.steps.length||0)+' 步演出　/　名单 '+(pack?.rows.reduce((n,r)=>n+r.count,0)||0)+' 枚　/　'+state.units.filter(u=>token(u.id)).length+' 枚在场'
   const rubric=document.createElement('small')
   rubric.textContent=volume?volume.name+'　/　第 '+(volume.scenes.indexOf(plan.id)+1)+' 场':'备场手册　/　'+(plan?'已选遭遇':'待编排')
   if(editablePreparation(sessionBook,plan,villagePresets,motifs)){
    const edit=act('修改本场',()=>prepare(true))
    edit.title='修改名单和开场演出，或另存为新场'
    const top=seqNode(summary,'div','prepEditHead');top.append(rubric,edit)
   }else summary.append(rubric)
   summary.append(name,meta);tools.append(summary)
   const desk=document.createElement('div')
   desk.className='scriptTools'
   const manual=act('手动备场',()=>prepare())
   manual.title='新建遭遇、安排怪物与开场演出'
   desk.classList.add('prepStart')
   desk.append(manual,act('导入剧本',openScript),act('单场遭遇包',packageDesk))
   tools.append(desk)
   if(scripts.length)summary.append(act('场次目录',()=>openScript('browse')))
   if(!sessionBook.encounters?.length){
    const demo=act('预览三步遭遇示例',()=>packageDesk(true))
    demo.title='查看占位布景和字幕，确认导入后才会保存'
    summary.append(demo)
   }
   seqNode(tools,'h3','areaTitle','遭遇与编队')
   add('切换遭遇',callPlan);add('遭遇编排',()=>editEncounter());add('编队',chooser)
   const inventory=sessionBook.monsters?.length||0
   seqNode(tools,'h3','areaTitle',inventory?'参战单位　·　库中 '+inventory+' 种':'参战单位')
   add('怪物库',()=>monsters('edit'));add('导入怪物',()=>monsters('import'));add('遭遇名单',()=>monsters('pack'))
   if(plan)add('首领机制',openBoss)
   if(volume)add('演出边界 · '+(limited()?'仅战斗':'自由演出'),configureBoundary,!!show)
   const extended=seqNode(tools,'details','prepExtra')
   extended.open=!simple||prepExpanded
   extended.ontoggle=()=>{if(extended.isConnected&&simple)prepExpanded=extended.open}
   seqNode(extended,'summary','','演出设置、反应与存档')
   const options=seqNode(extended,'div','prepOptions')
   for(const [label,run] of [['导演台',()=>openDirector()],['时间轴',timelineDesk],['快捷栏',bindKeys],
    ['阶段档案',()=>phaseDesk()],['暂停条件',pauseDesk],['反应点',openReactions],
    ['投放批次',batchDesk],['战役存档',archiveDesk],['进度交接',openHandoff]]){
    options.append(add(label,run,playing))
   }
   if(!plan)options.append(add('首领机制',openBoss,true))
   const agenda=group('prepAgenda')
   agenda.append(act('开场检查',readiness))
   for(const [i,step] of (plan?.steps||[]).entries()){
    const row=act('',()=>editEncounter(i))
    row.className='agendaTitle'
    const number=document.createElement('i'),title=document.createElement('b'),clock=document.createElement('small')
    number.textContent=String(i+1).padStart(2,'0')
    title.textContent=step.title
    clock.textContent=step.rehearseSeconds===0?'手动':step.rehearseSeconds?step.rehearseSeconds+' 秒':''
    row.append(number,title)
    if(step.flagged){const flag=document.createElement('strong');flag.textContent='复查';row.append(flag)}
    if(clock.textContent)row.append(clock)
    row.title='编辑第 '+(i+1)+' 步 · '+step.title;agenda.append(row)
   }
   if(!plan)agenda.append('手动备场可一起保存怪物和演出。')
   else if(!plan.steps.length)agenda.append('仅战斗名单。可在「遭遇编排」补加演出。')
  }else if(workspace==='log'){
   add('本轮战报',()=>$('recap').click());add('战役存档',archiveDesk);add('个人记录',personal);add('进度交接',openHandoff)
   const filters=group('gmNav historyNav'),search=group('historySearch'),log=group('gmHistory')
   const entries=records,pending=entries.flatMap(l=>l.due.map(i=>({...l,pending:i})))
   const query=document.createElement('input'),count=document.createElement('span')
   query.type='search';query.placeholder='搜轮次、角色或演出';query.value=historyQuery
   query.setAttribute('aria-label','搜索记录');count.setAttribute('role','status')
   const clear=act('清空搜索',()=>{query.value='';filterRows();query.focus()})
   const texts=new Map()
   const save=act('导出筛选结果',()=>{
    const lines=Array.from(texts,([row,line])=>row.hidden?'':line).filter(Boolean)
    if(!host||!lines.length)return
    const kind={cues:'演出',all:'交锋',pending:'待裁'}[historyFilter]
    const head='外境 · 主持人记录 · '+kind+' · '+lines.length+' 条（最近在前）'
    const file=new Blob(['\ufeff',[head,...lines].join('\r\n')],{type:'text/plain;charset=utf-8'})
    const link=document.createElement('a')
    link.download='外境-'+kind+'-'+Date.now()+'.txt'
    link.href=URL.createObjectURL(file);link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),30000)
   })
   save.title='下载本栏匹配的记录为纯文本，包含主持人可见内容'
   search.append(query,clear,count)
   function appendLine(row,...parts){
    texts.set(row,parts.filter(Boolean).join('　').replace(/[\r\n]+/g,' '))
    log.append(row)
   }
   function filterRows(){
    historyQuery=query.value
    const terms=historyQuery.trim().toLowerCase().split(/\s+/)
    let hits=0
    for(const [row,line] of texts){
     const text=line.toLowerCase().replace(/\s/g,'')
     row.hidden=!terms.every(term=>text.includes(term))
     if(!row.hidden)hits++
    }
    count.hidden=!historyQuery.trim()
    count.textContent=hits?'匹配 '+hits+' 条':'本栏无匹配记录'
    clear.disabled=!historyQuery
    save.disabled=!hits;save.textContent='导出本栏 · '+hits+' 条'
   }
   query.oninput=filterRows
   for(const [id,label] of [['all','交锋 '+entries.length],['pending','待裁 '+pending.length],['cues','演出 '+cueHistory.length]]){
    const b=act(label,()=>{historyFilter=id;paintLayers()})
    b.setAttribute('aria-pressed',String(id===historyFilter));filters.append(b)
   }
   if(historyFilter==='cues'){
    log.append(cueHistory.length?'本次演出 · 仅主持人可见':'本次尚无演出记录')
    for(const event of cueHistory){
     const row=document.createElement('p'),time=document.createElement('span')
     time.textContent=event.time;row.append(time,event.name);appendLine(row,event.time,event.name)
    }
   }else{
    for(const l of historyFilter==='pending'?pending:entries){
     const p=document.createElement('p'),score=document.createElement('span')
     const target=l.pending>=0?l.pending:l.direct??(l.win===0?1:0)
     const b=act(l.label,()=>{historyPick={key:l.key,side:target,nonce:crypto.randomUUID()};inspect()})
     b.title='在战况定位 · '+l.label
     score.textContent=l.tot?.map((v,i)=>i===l.direct?'—':v).join(' ∶ ')||''
     const summary=l.pending>=0?'待裁 · '+l.names[target]+' 预伤 '+l.estimate[target].damage:l.win<0?'平局':l.names[l.win]+(l.direct!=null?' 单向命中':' 胜')
     p.append(b,score,summary);appendLine(p,l.label,score.textContent,summary)
    }
    if(!log.childElementCount)log.textContent=historyFilter==='pending'?'没有待裁定的交锋':'暂无正式交锋记录'
   }
   filterRows()
   modes.append(save)
  }else{
   const plan=selectedEncounter()
   if(scripts.length){
    const turn=act('场次目录',openScript)
    turn.className='scriptTurn';turn.disabled=playing||!!reel||transferHold
    const label=document.createElement('span')
    label.textContent=volume?(volume.scenes.indexOf(plan.id)+1)+' / '+volume.scenes.length+'　'+plan.name:'选择已导入剧本'
    turn.prepend(label);turn.title=label.textContent
    turn.setAttribute('aria-label','场次目录')
    modes.insertBefore(turn,tools)
   }
   tools.setAttribute('aria-label','现场调度')
   add(plan?'切换遭遇':'调用遭遇',callPlan,playing||transferHold).title=plan?.name||'调用遭遇'
   add('调用怪物',()=>monsters('pack'),playing)
   add('反应点',openReactions,playing)
   if(plan?.boss)add(bossLink?.plan===plan?'首领台 · 已预约':'首领台',openBoss,playing).classList.toggle('active',bossLink?.plan===plan)
   add('投放批次',batchDesk,playing)
   cloud.indicator(add('进度交接',openHandoff,playing))
   add('线索册',()=>clues.open())
   if(volume)add('剧情走向',openChoices,playing||transferHold)
   const entry=add('介入序列',()=>showSequence(),playing&&!sequence&&!review)
   entry.className='seqEntry'
   entry.title=[armed&&'下组复核',pauseRule()&&pauseLabel(),review&&'即时裁定',resume&&'组后暂停'].filter(Boolean).join(' · ')||'预演行动、暂停裁定或临时插演'
   entry.classList.toggle('active',!!(pauseRule()||armed||review||resume))
   if(playing)add(resume?'继续':hold?'取消暂停':'组后暂停',()=>$('hold').click(),!!review)
   else if(lastScene())add('收场核对',wrapDesk).classList.add('wrapEntry')
   else add('开场检查',readiness)
  }
 }

 function hasDeck(u){return !learning&&u.id!==bossLink?.actor&&(!u.side||u.pilot)}
 function handFor(u,i,all){
  if(!hasDeck(u)||i>=3)return null
  return sixCards(u,state.resetId,all,i).hand
 }
 function pointChoices(u,i){return tactical.options(u,i).filter(m=>m.range)}
 const tactical=battleField({handFor,obr,curve,bar:guide,read:()=>({state,host,blocked:playing||remote}),token,title,act,box,field,note,publish,tag:key,own,controls,skills:id=>currentLens()?.rows.find(u=>u.id===id)?.skill||sessionBook.cards?.find(c=>c.id===sessionBook.links?.[id])?.skills||'',inspectId:()=>chosen||inspected,
 close:()=>$('sheet').close(),
 commit:(edit,moved)=>{if(moved)undo=null;edit?changed():render()},
 declareMove:submitOrder})
 async function submitOrder(p){
 if(p.kind==='防御')p.move='防御'
 if(host)return accept(p)
 if(!controls(unit(p.actor)))throw Error('未获得该棋子的控制权')
 if(!offline)await exchange.send(p)
 drafts.delete(p.actor);$('sheet').close();paintRole()
 note(offline?'已模拟提案':turns.receipt(exchange.bySlot(p.actor,p.kind==='防御'?'@guard':p.slot)))
 }
 let mapAim=null,resetBusy=false
 const resetFive=act('重置 5v5',()=>testFormation(false))
 const restoreFive=act('还原现场',()=>testFormation(true))
 resetFive.id='resetFive';restoreFive.id='restoreFive'
 resetFive.title='全桌测试 · 以当前视野为中心重排，保留角色与能力，清空战斗状态并补齐至每方五人'
 restoreFive.title='恢复第一次重置前的战局和位置，只移除本次测试补入的棋子'
 $('admin').append(resetFive,restoreFive)
 function syncTestButtons(){
  resetFive.hidden=!host||learning||offline&&!arena
  restoreFive.hidden=resetFive.hidden||!state.drill
  resetFive.disabled=restoreFive.disabled=playing||remote||boothBusy||resetBusy||!!reel
 }
 function clearBattleView(){
  clearTimeout(deselectTimer);clearTimeout(timer);orders.clear();endArrow()
  stage.announce?.();stage.report?.([]);stage.stop()
  focus=[];chosen=inspected=targetPick=lastSelected='';undo=null
  exchange.clear();drafts.clear();trials=[];clearTrial.hidden=true
  armed=false;hold=fast=false;boothMessage='';currentStep=totalSteps=0
  $('match').textContent='';dock.roll(null);paintTray(ctx,null,0)
 }
 async function testFormation(restore){
  if(!host||resetBusy||boothBusy||playing||remote||learning||reel)return
  const id=epoch,guard=()=>id===epoch&&host
  resetBusy=true;clearTimeout(timer);render()
  root.inert=true
  note(restore?'正在还原现场…':'正在重置 5v5…')
  try{
   await sending.catch(()=>{})
   if(!guard())return
   await fiveAside({obr,buildImage,buildLabel,key,uid,items,state,dirty,restore,guard,
    commit:async(next,all,backup)=>{
     const resetId=crypto.randomUUID(),previous=state,wasDirty=dirty
     // Restore an unpublished draft locally without sending it to other players.
     const privateDraft=backup?.dirty&&!offline
     const shared=privateDraft?(backup.shared||{units:[],log:[],round:0}):next
     state={...shared,resetId,cast:null}
     try{await publish()}catch(e){state=previous;dirty=wasDirty;throw e}
     if(!guard())return
     state={...next,resetId,cast:null};dirty=!!privateDraft
     if(previous.drill)try{sessionStorage.removeItem(drillReactionKey(previous.drill))}catch{}
     bossLink=null
     clearBattleView()
     if(offline)items=all
     else{items=all.filter(visible);tactical.collect(all);obr.player.deselect(previous.units.map(u=>u.id)).catch(()=>{})}
     climate();mapResults()
     const last=state.log.at(-1)
     if(last)$('match').textContent=report(last)
    }})
   if(guard())note(restore?'已还原测试前的位置和战况'+(dirty?' · 本机草稿未发布':''):'5v5 已就位 · 每方三前两后 · 可还原现场')
  }catch(e){
   if(guard()){
    if(obr)try{const all=await obr.scene.items.getItems();if(guard())sceneItems(all)}catch{}
    if(guard())note('布阵未完成 · '+e.message)
   }
  }finally{
   if(id===epoch){resetBusy=false;root.inert=false;render()}
  }
 }
 function guideAim(next){
  const different=JSON.stringify(mapAim)!==JSON.stringify(next)
  mapAim=next
  if(different)updateBoard()
  const actor=unit(next?.actor)
  for(const row of root.querySelectorAll('.unit')){
   const target=unit(row.dataset.id)
   let badge=row.querySelector('.reach')
   row.classList.remove('eligible')
   if(!actor||!target||!next.range||actor.side===target.side){badge?.remove();continue}
   const x=tactical.check(actor,target,tactical.r.option(actor,next.move))
   if(!badge){badge=document.createElement('span');row.querySelector('.targetText').after(badge)}
   row.classList.toggle('eligible',!x.error)
   badge.className='reach'+(x.error?' blocked':'')
   badge.textContent='　'+(next.target===target.id?'已选 · ':'')+tactical.desc(x)
  }
 }
 const orders=mapOrders({obr,stage,tactical,read:()=>({units:state.units,host,blocked:playing||remote||root.hidden||resetBusy}),unit,title,token,own,note,submit:submitOrder,changed,highlight:hintArrow,endArrow,guideAim,
  pickTarget:id=>{mapSelect([id],true);obr?.player.select([id],true).catch(()=>{})}})
 const throwBar=document.createElement('div'),throwHint=document.createElement('small')
 throwBar.className='wj-throw-bar';throwBar.hidden=true
 $('settle').textContent=offline?'本机投掷':'正式投掷'
 $('practice').textContent='本机试掷'
 throwBar.append($('settle'),$('practice'),throwHint)
 guide.after(throwBar)
 let simple=true,prepExpanded=false
 try{simple=localStorage.getItem('wm:guide')!=='full'}catch{}
 if(learning)simple=true
 const switchView=act('',()=>{
 simple=!simple
 try{localStorage.setItem('wm:guide',simple?'simple':'full')}catch{}
 if(workspace==='config'){layerStamp=null;paintLayers()}
 drawGuide()
 })
 const catalogue=act('找工具',openCatalogue)
 catalogue.className='findTool';switchView.className='switchView'
 heading.querySelector('.wj-inline-tools').append(catalogue,switchView)
 if(offline&&!passengerDemo){let demo=act(learning?'退出练习':'跟做一次',()=>location.search=learning?'?team':'?team&learn');demo.className='learnEntry';heading.append(demo)}
 function openCatalogue(){
 const area=box('要做什么？')
 const groups=host?[
 ['team','带团准备',[['棋子编队','从地图分出两队','assign'],['怪物档案','存阶段、改头像、查伤害'],['乘客证','绑定人物和能力'],['历石存档','换图、备份与恢复']]],
 ['clash','处理交锋',[['声明行动','指定行动与目标','declare'],['交锋图','连线指定目标与顺序','order'],['战报','查看原骰与伤害','recap'],['回退','恢复上一轮前的编排','undoRound'],['保存编队',offline?'保留在本机':'同步给全桌','saveTeam']]],
 ['stage','现场演出',[['场景','地图标记与氛围','scenery'],['留声机','曲库与收听音量','openScore'],['导演台','编辑场次与字幕','directorDesk'],['时间轴','串联镜头、音乐与转场'],['印记与音效','换主题、播放音效'],['私密提词','只有本机可见','gmMemo']]],
 ['tools','个人设置',[['快捷栏','绑定常用操作'],['面板设置','调整左栏显示','workbench'],['我的能力','个人备忘','mine']]]
 ]:[
 ['team','我的角色',[['选择角色','绑定地图棋子','pickSelf'],['乘客证','记录秘仪、仪轨和资源'],['我的能力','个人备忘','mine'],['历石存档','导出或恢复角色卡']]],
 ['clash','本轮行动',[['交锋图','查看主持人共享的目标与顺序','readClashes'],['声明行动','提交给主持人','myTurn'],['战报','查看双方的原骰和伤害','recap'],['收听设置','开启音乐与环境声','openScore']]]
 ]
 const grid=document.createElement('div');grid.className='toolGrid'
 for(let [icon,title,rows] of groups){
 const h=document.createElement('h3');h.append(stationIcon(icon),title);grid.append(h)
 for(let [label,sub,id] of rows){
 const target=id?$(id):[...toolsBar.children].find(x=>x.textContent===label)
 if(!target)continue
 const b=act(label,()=>{$('sheet').close();target.click()})
 b.disabled=target.disabled
 let detail=document.createElement('small');detail.textContent=sub;b.append(detail);grid.append(b)
 }
 }
 area.append(grid)
 }
 let guideExpanded=false
 function drawGuide(){
 root.classList.toggle('simple',simple);switchView.textContent=simple?'全部功能':'简洁模式'
 guide.replaceChildren()
 const ready=state.units.filter(u=>token(u.id)),n=ordered().length,done=state.log.length
 const teams=ready.some(u=>u.side===0)&&ready.some(u=>u.side===1)
 let step=!teams?0:n||playing?2:done?3:1
 throwBar.hidden=!host||learning
 throwHint.textContent=playing?'投掷中 · '+currentStep+' / '+totalSteps:!teams?'先编队，再指定目标':!n?'先在交锋图指定目标':trials.length?'试掷仅在战况显示，正式投掷会重新掷骰':n+' 组待投 · 正式投掷将'+(offline?'保存结果':'公开结果')
 let mine=own()
 const hero=document.createElement('div');hero.className='routeHero wj-phase-strip';hero.hidden=!simple
 let index=document.createElement('small'),titleLine=document.createElement('strong'),tip=document.createElement('span')
 index.textContent=(host?'调度台':'乘客席')+'　/　'+(playing||done&&!n?'第 '+state.round+' 轮':'第 '+(state.round+1)+' 轮')+(offline?'　·　单机演练':'')
 if(host){
 titleLine.textContent=review?'等待复核':resume?'交锋暂停':playing?'交锋 '+currentStep+' / '+totalSteps:chosen?'选择 '+title(chosen)+' 的目标':trials.length?'试掷完成':!teams?'先把棋子分成两队':n?n+' 组交锋待结算':done?'本轮已结算':'指定第一组交锋'
 const liveClock=playing&&sequence?.items[sequence.index]?.clock
 tip.textContent=review?'右栏点骰调整，或使用「原骰继续」。':liveClock?'速度 '+liveClock.speed+' · '+liveClock.label+(liveClock.parallel?' · 同速一起扣血':'')+' · 可组后暂停':playing?'点组后暂停可保留预伤，等你裁定。':chosen?'点击另一队的头像。再点自己可取消。':trials.length?'试掷只在本机显示，正式结算会重新掷骰。':!teams?'点「棋子编队」，将双方分别放入甲、乙两队。':n?'点「正式结算」预览并调整时序，确认后自动执行。':done?'点本轮统计查看实扣和击倒。待裁伤害可在「战况」补记。':'点地图棋子选招，再点对方确认。也可从侧栏选招。'
 }else{
 titleLine.textContent=mine?title(mine.id):controlled().length?'选择已授权的棋子':'等待主持人分配棋子'
 tip.textContent=mine?'点能力或拖到目标头像，确认后才会发送。':controlled().length?'先选角色，再用乘客证记录能力。私人笔记仅保存在本机。':'可点棋子查看公开信息。主持人在「控制权」分配并发布后就能行动。'
 }
 if(mapAim&&!playing&&!remote){
  const a=mapAim
  index.textContent=(host?'调度台':'乘客席')+'　/　第 '+(state.round+1)+' 轮　·　'+a.move
  titleLine.textContent=title(a.actor)+(a.target?' → '+title(a.target):a.range?' · '+a.count+' 个可选目标':' · 防御')
  tip.textContent=a.error||(a.target?(host?'确认攻击后加入交锋队列。':'提交给主持人后等待采纳。'):!a.range?guardText(unit(a.actor)):a.count?'点地图上亮起的敌人，棋子重叠时可点浮窗里的名字。':'没有可达目标。可重选招式，或在浮窗查看原因。')
  step=a.target?2:1
 }
 if(learning){
 const logged=state.log.some(l=>l.hits?.some(Boolean))
 const part=logged?4:done?3:n||playing?2:1
 index.textContent='练习　'+part+' / 4　 ·　不会写入战局'
 titleLine.textContent=logged?'完成 · 去战报查看这次交锋':done?'给受伤方记一笔伤害':playing?'看双方保留的两颗骰':n?'点亮起的「本机结算」':chosen?'再点另一队的头像':'点击甲方「落选者」的头像'
 tip.textContent=logged?'点「退出练习」返回原战局。':done?'在战况里选棋子，填写伤害，点「记入战报」。击倒由你决定。':n||playing?'本次练习手动记伤。正式结算会自动扣除已设血量，暂停时可手动裁定。':'两次点击就能指定目标，也可以拖动头像。'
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
 hero.prepend(index,titleLine,tip);guide.append(hero)
 if(host&&!learning&&!mapAim&&simple){
  hero.classList.add('liveGuide')
  index.textContent='第 '+(playing||done&&!n?state.round:state.round+1)+' 轮'
  const hintButton=act('提示',()=>{
   guideExpanded=!guideExpanded
   tip.hidden=!guideExpanded
   hintButton.setAttribute('aria-expanded',String(guideExpanded))
  })
  hintButton.setAttribute('aria-expanded',String(guideExpanded))
  tip.hidden=!guideExpanded;hero.append(hintButton)
 }
 throwHint.hidden=!!(host&&simple&&!learning&&!playing&&!n&&!mapAim)
 const steps=document.createElement('nav');steps.className='routeSteps wj-seg-rail';steps.setAttribute('aria-label','交锋操作')
 const actions=[[0,'编队','assign','棋子编队'],[1,'交锋',host?'order':'readClashes','交锋图'],
  [2,'掷骰','settle',offline?'本机结算':'正式结算'],[3,'战报','recap','战报']]
 for(const [i,label,id,hint] of actions){
 if(!host&&(i===0||i===2))continue
 const action=act('',()=>$(id).click())
 segmentLabel(action,'0'+(i+1),label)
 action.title=hint
 action.setAttribute('aria-label',hint)
 const next=host&&simple&&i===step&&!playing&&(!learning||step===2||root.dataset.lesson==='4')
 if(next)action.classList.add('next','active')
 action.dataset.step=i
 action.disabled=i===3?!done:i===2?!n||playing:i===0&&playing
 steps.append(action)
 }
 guide.append(steps,throwBar)
 }

 function recordKey(l,i){return l.record||JSON.stringify([state.round,i,l.ids,l.pools])}
 function allResults(){return [...(state.past||[]),...state.log]}
 function resultNames(l){return l.ids.map((id,k)=>l.names?.[k]||title(id))}
 function report(l){
 const names=resultNames(l)
 let extra=l.ids.map((id,k)=>l.hits?.[k]?names[k]+' '+outcomeText(l.hits[k]):'').filter(Boolean)
 let prior=readSummary(l)||('第 '+l.round+' 轮 · '+names.join(' / ')+'　'+(l.tot||[]).map((v,i)=>i===l.direct?'—':v).join(' ∶ '))
 if(l.direct!=null){
  const old='　'+names[l.direct]+' 失败'
  prior=prior.replace(old,()=> '　'+names[1-l.direct]+' 单向命中').replace('单向命中 · 单向命中','单向命中')
 }
 if(extra.length&&l.win>=0&&l.hits?.[1-l.win]){
  const target=names[1-l.win]+' ',at=prior.lastIndexOf(target)
  if(at>=0&&/^(?:预计)?受伤 \d+(?: · 击倒)?$/.test(prior.slice(at+target.length)))prior=prior.slice(0,at).replace(/[ ·]+$/,'')
 }
 const reply=l.estimate?.[l.win]
 if(reply?.floorPower!=null)extra.unshift(names[1-l.win]+' 保底威力 '+reply.floorPower+(!l.hits?.[l.win]?' · 预伤 '+reply.damage:''))
 return [prior,...extra].join('　')
 }
 function reportEntry(l,trial=false){
 const {ids,win,tot,pools,mods,broken,override,hits}=l
 const notes=[],noteKinds=[]
 const note=(text,kind='')=>{notes.push(text);noteKinds.push(kind)}
 if(Array.isArray(l.arts)&&l.arts.length===2)note(knownArts(l).map((art,i)=>title(ids[i])+' · '+(art?.label||'交锋')).join(' / '))
 ids.forEach((id,i)=>{
  const hit=hits?.[i]
  if(hit)note(title(id)+' '+outcomeText(hit),hit.estimate?'preview':hit.damage!==''?'recorded':'')
 })
 if(l.estimate?.[win]?.floorPower!=null)note(resultNames(l)[1-win]+' 保底威力 '+l.estimate[win].floorPower)
 if(l.direct!=null)note('单向命中 · '+resultNames(l)[l.direct]+' 未对拼')
 if(l.estimate)l.estimate.forEach((hit,i)=>{if(hit&&!hits?.[i])note(resultNames(l)[i]+' 预计受伤 '+hit.damage,'preview')})
 return {names:resultNames(l),direct:l.direct,win,tot,pools,mods,broken,override,notes,noteKinds,trial,summary:(trial?'试掷 · ':'')+report(l)}
 }
 function blockRuling(){
 return playing&&!resume?'请在组后暂停或结算完成时裁定':dirty&&!offline?'请先发布编队，再同步战况':trials.length?'请先清除试掷，再裁定正式交锋':''
 }
 function rulingState(){
 const units=state.units.filter(u=>token(u.id)).map(u=>({id:u.id,label:(u.side?'乙':'甲')+' · '+title(u.id)+' · '+u.id.slice(-4),phase:u.phase,condition:u.condition,down:u.down,durability:u.durability,tier:u.tier,
  profiles:(sessionBook.profiles||[]).filter(p=>p.id===u.id).map(p=>[p.key,p.phase+(p.cue!==''&&p.cue!=null?' · 含演出':'')])}))
 const results=allResults()
 // A departed combatant can still be adjudicated, without rejoining the map.
 for(const l of results)l.ids.forEach((id,k)=>{
  if(!units.some(u=>u.id===id)&&(l.estimate?.[k]||l.hits?.[k]))units.push({id,gone:true,label:'离场 · '+resultNames(l)[k]+' · '+id.slice(-4)})
 })
 return {historyPick:historyPick?.paused?(resume?historyPick:null):workspace==='log'?historyPick:null,busy:boothBusy||resetBusy,resetId:state.resetId,playing,block:blockRuling(),pick:inspected,mapPick:lastSelected,units,
 logs:results.map(l=>{
  const index=l.index??state.log.indexOf(l),old=l.round!=null
  const names=resultNames(l)
  return {entry:old?null:reportEntry(l),key:recordKey(l,index),ids:l.ids,names,win:l.win,direct:l.direct,tot:l.tot,hits:l.hits,estimate:l.estimate,pending:turns.pending(l),due:turns.pendingSides(l),old,
   label:'第 '+(l.round??state.round)+' 轮 · '+(index+1)+' 组　'+names.join(' / '),summary:report(l)}
 })}
 }
 async function adjudicate(b){
 let u=unit(b.subject),l=allResults().find(v=>recordKey(v,state.log.indexOf(v))===b.record),k=l?.ids.indexOf(b.subject),id=epoch
 if(!token(b.subject))u=null
 if(!u&&b.op!=='damage')throw Error('棋子不在场')
 if(b.op==='profile'){
  const p=sessionBook.profiles?.find(p=>p.id===u.id&&p.key===b.profile)
  if(!p)throw Error('请先选择此棋子的阶段档案')
  await applyPhase(p);flashEvent('阶段',title(p.id)+' · '+p.phase);return '已切换至 '+p.phase
 }
 if(b.op!=='status'&&(!l||k<0))throw Error('请选择正式交锋')
 if(b.op==='replay'){
 if(playing||!l.pools||!l.ids.every(token))throw Error('仅本轮可回放，请等待本组结束并确认双方在场')
 let e=reviewedRoll(l.pools,l.mods,l.broken,l.override)
 e.labels=l.ids.map(title);endArrow(false)
 e.direct=l.direct;e.beat=l.beat
 stage.play({...castArt(l.ids),direct:l.direct,beat:l.beat,replay:true,pointFrame:l.pointFrame,arts:knownArts(l)||castArt(l.ids).arts,ids:l.ids,pools:l.pools,mods:l.mods,broken:l.broken,override:l.override,labels:e.labels,dir:l.dir||'both',hits:l.hits||l.estimate,start:Date.now()})
 dock.roll(e);return '仅本机回放 · 沿用原骰'
 }
 if(blockRuling())throw Error(blockRuling())
 let before={...u},old=l?.hits
 if(b.op==='status'){
 if([6,7,8,9].includes(b.tier))u.tier=b.tier
 u.phase=b.phase.slice(0,22);u.condition=b.condition.slice(0,56);u.down=!!b.down
 u.durability=(b.durability??u.durability??'').slice(0,36)
 }else{
 if(!b.damage&&!b.knock)throw Error('请填写实际伤害，零伤害填 0，稍后再记可点「暂缓」')
 if(b.damage!==''&&!/^\d+(?:\.\d+)?$/.test(b.damage))throw Error('请填写非负伤害值，或留空表示未定')
 if(b.deduct){
  if(!u||old?.[k]&&old[k].damage!=='')throw Error('此项已裁定或目标已离场，未重复扣血')
  if((u.durability||'').trim()!==b.durability)throw Error('耐久已变化，请核对再提交')
  const next=spendDurability(u.durability,Number(b.damage))
  if(next==null||!b.damage)throw Error('需要有效血条与整数伤害')
  u.durability=next
  if(readDurability(next).value===0)b.knock=true
 }
 l.hits=old?old.slice():[null,null]
 const applied=b.deduct?readDurability(before.durability).value-readDurability(u.durability).value:old?.[k]?.applied
 l.hits[k]={damage:b.damage,down:!!b.knock,...(applied!=null?{applied}:{})}
 if(b.knock&&u)u.down=true
 }
 let wasDirty=dirty
 try{await publish()}catch(err){
 if(id===epoch){if(u)for(let field of ['phase','condition','down','durability','tier'])u[field]=before[field];if(l)l.hits=old;dirty=wasDirty;render()}
 throw err
 }
 if(id!==epoch)return ''
 if(b.op==='damage'&&u&&typeof wjVitalsCinema!=='undefined')wjVitalsCinema.commit([before],[u],l,old)
 if(b.op==='damage'&&!learning&&!state.drill)try{keepHit(l,k)}catch{note('本机履历保存失败')}
 render()
 if(state.log.length)$('match').textContent=report(state.log.at(-1))
 return offline?'战况已保存在本机':'已同步战况与战报'
 }
 function selectedEncounter(){
  return sessionBook.encounters?.find(p=>p.id===sessionBook.encounterId)
 }
 // Keep combat state with the host's script, never attach a rule or a binding to a public unit.
 function rememberBoss(plan,boss,progress){
  if(!host||plan!==selectedEncounter()||!uid)throw Error('请重新打开当前首领')
  if(!validBoss(boss)||progress!=null&&!validBossState(boss,progress))throw Error('请核对首领和进度')
  const copy={...plan,boss}
  if(progress)copy.bossState=structuredClone(progress)
  else delete copy.bossState
  const book={...sessionBook,encounters:sessionBook.encounters.map(p=>p===plan?copy:p)}
  writeBook(book)
  plan.boss=boss
  if(progress)plan.bossState=copy.bossState
  else delete plan.bossState
  bossLink=null;layerStamp=null;paintLayers();savePlayhead()
 }
 function openReactions(){
  if(!host||playing||placing||resetBusy)return
  resetTransport();inspect()
  const stamp=epoch,reset=state.resetId,drill=state.drill
  const units=state.units.filter(u=>token(u.id))
  reactionDesk({work,field,control,title,units,drill,read:reactionRows,reserved:bossLink?.plan?.boss?.reaction?bossLink.actor:'',
   save:(prior,reactions)=>{
    if(!host||stamp!==epoch||reset!==state.resetId||drill!==state.drill||playing||placing||resetBusy||!$('sheet').open||
      units.some(u=>!token(u.id)||unit(u.id)?.side!==u.side)||JSON.stringify(prior)!==JSON.stringify(reactionRows()))
     throw Error('现场已变化，请重新打开反应点')
    writeReactionRows(reactions)
   }
  })
 }
 function openBoss(){
  const plan=selectedEncounter(),stamp=epoch
  if(!host||!plan)return note('请先选定场次')
  const config=workspace==='config'
  if(!config&&!plan.boss)return note('请先配置首领机制')
  resetTransport();inspect()
  const available=state.units.filter(u=>token(u.id)&&!u.down)
  function check(){
   if(stamp!==epoch||!host||resetBusy||playing||placing||plan!==selectedEncounter()||!$('sheet').open)throw Error('现场已变化，请重新打开首领台')
  }
  bossDesk({work,control,field,act,config,plan,actors:optionList(available),players:available.filter(u=>!u.side).length,
   armed:bossLink?.plan===plan?bossLink.actor:'',opponent:bossLink?.plan===plan?bossLink.opponent:'',
   save:(boss,progress)=>{check();rememberBoss(plan,boss,progress)},
   existing:actor=>unit(actor)?.extra?.length||0,
   healthWarning:(actor,opponent)=>{
    const boss=unit(actor)
    if(!boss)return ''
    const missing=available.filter(u=>(u===boss||u.side!==boss.side&&(!opponent||opponent===u.id))&&!readDurability(u.durability))
    return missing.length?'血条未设或格式无效 · '+missing.slice(0,3).map(u=>title(u.id)).join('、')+(missing.length>3?' 等 '+missing.length+' 位':'')+'。受击时将保留待裁。':''
   },
   bind:(actor,opponent,cap)=>{
    check()
    if(actor&&(!token(actor)||!unit(actor)||unit(actor).down))throw Error('指定棋子已离场')
    if(actor&&storyContext(sessionBook,plan).missing(plan).length)throw Error('请先核对剧情走向')
    if(actor&&opponent&&(!unit(opponent)||unit(opponent).down||unit(opponent).side===unit(actor).side))throw Error('请指定在场的敌对单位')
    bossLink=actor?{actor,opponent,plan,epoch,cap,reset:state.resetId}:null
    layerStamp=null;paintLayers()
   }
  })
 }
 function pendingBoss(pair,link=bossLink){
  if(!link)return
  const plan=selectedEncounter()
  if(link.epoch!==epoch||link.plan!==plan||link.reset!==state.resetId||!token(link.actor)||!unit(link.actor)){
   bossLink=null;return
  }
  const side=[pair.a.id,pair.b.id].indexOf(link.actor)
  const passive=pair.dir===(side?'a':'b')
  if(side<0||passive&&!bossAuto(plan.boss)||link.opponent&&link.opponent!==(side?pair.a:pair.b).id)return
  if(storyContext(sessionBook,plan).missing(plan).length)throw Error('请先核对首领场次前置')
  return {plan,side,passive}
 }
 // Generated attacks are private until their individual casts are approved.
 function followActions(link,pair,side){
  const actor=side?pair.b:pair.a,first=side?pair.a:pair.b
  const action=pair.extra||actor,mode=link.plan.boss.settlement?.extras||'manual'
  const eligible=state.units.filter(u=>(!link.opponent||link.opponent===u.id)&&!tactical.check(actor,u,tactical.r.option(actor,action.move)).error)
  return bossFollowTargets(mode,link.count,first,eligible).map((target,i)=>({
   a:side?target:actor,b:side?actor:target,dir:side?'b':'a',generated:i+1,
   extra:{id:crypto.randomUUID(),target:target.id,move:action.move||'',kind:action.kind||'交锋',motif:action.motif||'素描'}
  }))
 }
 function protection(plan,side,actors,upcoming){
  const policy=plan?.boss.settlement||bossRuleSpec.defaults
  const defense=plan?bossDefense(policy,bossValues(plan.boss,plan.bossState)):{armor:0,ratio:1,rosterOnly:true}
  const penalty=actors.map((to,k)=>Number(!!tactical.check(actors[1-k],to).cover) )
  const same=upcoming.every(p=>p.extra.target===upcoming[0].extra.target)
  const follow=upcoming.slice(0,same?1:4).map(p=>title(p.extra.target)).join('、')+(!same&&upcoming.length>4?'…':'')
  return {side,policy,...defense,penalty,guards:actors.map(guardAmount),health:actors.map(u=>u.durability||''),remaining:upcoming.length,follow}
 }
 function lastScene(){
  return !show&&closedScene&&closedScene.plan===(selectedEncounter()?.id||'')&&closedScene.round===state.round?closedScene:null
 }
 function pendingDesk(){
  if(!host||playing||remote||learning)return
  const row=rulingState().logs.reverse().find(l=>l.pending>=0)
  if(!row)return note('没有待裁定的交锋')
  if(cuePreview)climate()
  $('sheet').close()
  workspace='log';historyFilter='pending';historyQuery=''
  historyPick={key:row.key,nonce:crypto.randomUUID()}
  layerStamp=null;render()
 }
 function wrapDesk(){
  const closed=lastScene()
  if(!closed||!host||playing)return
  const {area,button,status}=work('收场核对')
  area.dataset.private='true'
  const plan=selectedEncounter(),batches=activeCasts()
  const outstanding=rulingState().logs.filter(l=>l.pending>=0)
  const card=seqNode(area,'section','closeSummary')
  seqNode(card,'b','',plan?.name||'自由遭遇')
  seqNode(card,'small','',[(closed.total?'收场时进度 '+closed.step+' / '+closed.total:'舞台已停'),state.log.length&&'最近一轮 '+state.log.length+' 组'].filter(Boolean).join(' · '))
  const next=(title,detail,label,run)=>{
   const row=seqNode(card,'div','closeItem')
   seqNode(row,'b','',title)
   seqNode(row,'small','',detail)
   if(run)row.append(button(label,()=>{run()}))
  }
  const latest=outstanding.at(-1)
  if(latest)next('全部战报 · '+outstanding.flatMap(l=>l.due).length+' 笔待裁',latest.label+' · '+latest.names[latest.pending]+' 预伤 '+latest.estimate[latest.pending].damage,'定位待裁伤害',pendingDesk)
  else next('战报 · 无待裁伤害','可在记录层查看交锋与演出。')
  if(batches)next('本场 · '+batches+' 批棋子在场','收场保留棋子。需要暂藏时可在批次里操作。','管理投放批次',()=>batchDesk())
  if(handoffVolume(plan))next('下一场','按当前剧本的分支与条件核对。','剧情走向',openChoices)
  else next('下一场','切换遭遇不会自动投放或播出。','切换遭遇',callPlan)
  card.append(button('开场检查',()=>{readiness()}))
  status.textContent='收场核对仅供主持人查看，不追加扣血或移除棋子'
 }
 function readiness(){
  const {area,button,status}=work('开场检查 · 仅主持人')
  area.dataset.private='true'
  const plan=selectedEncounter(),pack=sessionBook.packs?.find(p=>p.key===(plan?.id||'@free'))
  const units=state.units.filter(u=>token(u.id)),count=pack?.rows.reduce((n,v)=>n+v.count,0)||0
  const summary=document.createElement('p')
  summary.textContent=[plan?.name||'自由遭遇',(plan?.steps.length||0)+' 步','在场 '+units.length+' 枚','预设怪物 '+count+' 枚'].join(' · ')
  area.append(summary)
  const flow=seqNode(area,'section','readyFlow')
  seqNode(flow,'b','','接下来')
  function next(message,label,action){
   seqNode(flow,'span','',message)
   if(action)flow.append(button(label,()=>{action()}))
  }
  if(dirty&&!offline)next('编队有改动。先核对名单，再发布给玩家。','去核对编队',()=>{workspace='live';$('sheet').close();render()})
  else if(count&&state.drill)next('5v5 测试中。先还原现场，才能投放正式名单。','核对名单',()=>monsters('pack',true))
  else if(waitingCast(plan))next('已安排逐个登场。'+(show?'在右栏执行对应主角步骤。':'点「开战」，再按顺序执行步骤。'),'回到现场',()=>{$('sheet').close();workspace='live';render()})
  else if(count&&!activeCasts())next('当前有预设怪物，尚无在场批次。','核对名单',()=>monsters('pack',true))
  else if(ordered().length)next('已安排 '+ordered().length+' 组行动，先看攻击和反应。','查看序列',()=>{
   if(cuePreview)climate()
   workspace='live';paintStudio();inspect();showSequence()
  })
  else if(plan&&(privateWait(plan)||show?.persist))next('正在等玩家回应，先回到演出席结束等待。','回到现场',()=>{$('sheet').close();workspace='live';render()})
  else if(plan?.steps.length&&plan===cuePlan&&cueIndex>=plan.steps.length)next('本场已播完。可在演出席重选步骤，或换一场。','切换遭遇',callPlan)
  else if(plan?.steps.length)next(deskOnly(plan)?'仅主持人可见。去表现层推进提词。':show?'在演出席点「执行」播出本步。':'先在演出席试演。开战后点「执行」播出本步。',workspace==='config'?'去表现层':'回到现场',()=>{if(cuePreview)climate();workspace='live';$('sheet').close();render()})
  else if(!plan&&workspace==='config')next('可把怪物和演出一起配置。','手动备场',prepare)
  else next('点交锋图，先选行动者，再点目标。','打开交锋图',()=>{$('sheet').close();workspace='live';render();$('order').click()})
  let errors=0,warnings=0
  function issue(level,message,label,fix){
   if(level==='错误')errors++;else warnings++
   const row=document.createElement('div'),msg=document.createElement('span')
   row.className='readyIssue';msg.textContent=level+' · '+message
   row.append(msg,button(label,()=>{fix()}));area.append(row)
  }
  plan?.steps.forEach((step,i)=>{
   if(step.flagged)issue('提示','第 '+(i+1)+' 步 '+step.title+' · 待复查','复查该步',()=>editEncounter(i))
   try{resolveStep(step)}catch(e){
    issue('错误','第 '+(i+1)+' 步 '+step.title+' · '+e.message,'编辑该步',()=>editEncounter(i))
   }
  })
  for(const row of pack?.rows||[]){
   const m=sessionBook.monsters?.find(v=>v.name===row.name),t=token(m?.art)
   if(!m)issue('错误',row.name+' · 模板缺失','导入怪物',()=>monsters('import'))
   else if(m.art&&!(t?.type==='IMAGE'&&t.layer==='CHARACTER'&&t.image?.url&&t.grid))
    issue('提示',row.name+' · 原图已离场，投放将改用名牌','怪物库',()=>monsters('edit'))
  }
  const rule=pauseRule()
  if(pauseTarget(rule)&&!units.some(u=>u.id===pauseActor(pauseTarget(rule))))
   issue('提示','暂停条件指定的单位不在场','修改条件',pauseDesk)
  if(state.units.length!==units.length)issue('提示','部分编队棋子已离场','检查编队',chooser)
  if(dirty&&!offline)warnings++
  if(proposals.length||turnSummary().invalid.length)issue('提示','有待处理提案或无效行动','本轮核对',()=>preflight(false))
  status.textContent=errors||warnings?errors+' 处错误 · '+warnings+' 条提示':'检查通过 · 未发现失效引用'
  area.append(button('重新检查',()=>{readiness()}))
 }
 function editEncounter(startIndex=0){
  if(show?.persist||privateWait(selectedEncounter()))return note('请先在表现层结束等待')
  let stages=[]
  try{stages=JSON.parse(localStorage.getItem(key+'/private/'+uid+'/stages')||'[]')}catch{}
  encounterEditor({work,control,field,cueCard,book:sessionBook,
   monitor:(shot,select)=>{if(host&&$('sheet').open)dock.preview(shot,select)},baseScene:manualBase,deskOnly,draftPrefix:scope+'/encounter-draft/',units:optionList(state.units.filter(u=>token(u.id))),
   maps:fronts?.choices()||[],stages,slots:library().slots,external:library().external,motifs,startIndex,initial:sessionBook.encounterId,
   save:(encounters,encounterId,copyFrom)=>{
    const packs=(sessionBook.packs||[]).filter(p=>p.key==='@free'||encounters.some(e=>e.id===p.key))
    const original=copyFrom&&packs.find(p=>p.key===copyFrom)
    if(original)packs.push({...structuredClone(original),key:encounterId})
    const pauseRules=Object.fromEntries(Object.entries(sessionBook.pauseRules||{}).filter(([id])=>id==='@free'||encounters.some(e=>e.id===id)))
    if(copyFrom&&pauseRules[copyFrom])pauseRules[encounterId]={...pauseRules[copyFrom]}
    const scriptBooks=scriptShelf({...sessionBook,encounters})
    persistBook({...sessionBook,encounters,encounterId,packs,pauseRules,scriptBooks})
    return sessionBook
   },
   inspect,resolve:resolveStep})
 }
 function resolveStep(step,planId=sessionBook.encounterId,previewRoster=false){
  if(!step)throw Error('请重新选择遭遇步骤')
  let standIn='',entrance=null
  if(!step.actor&&step.cue?.actor)step={...step,actor:step.cue.actor}
  if(step.actor?.startsWith('@spawn:')){
   const option=castOptions(sessionBook.packs?.find(p=>p.key===planId)).find(([id])=>id===step.actor)
   if(!option)throw Error('本批怪物已从名单移除，请重新指定主角')
   const waiting=casts().waiting(planId,step.actor)
   if(waiting&&!unit(waiting.id)){
    standIn='待登场 · '+waiting.name
    entrance=waiting
    step={...step,actor:''}
   }else try{step={...step,actor:castActor(step.actor,planId)}}catch(error){
    if(!previewRoster)throw error
    standIn='占位 · '+option[1].replace('本批 · ','')
    step={...step,actor:''}
   }
  }
  if(step.motif&&!motifs.includes(step.motif))throw Error('命中特效不可用')
  const p=step.profile?sessionBook.profiles?.find(v=>v.key===step.profile&&v.id===step.actor):null
  if(step.profile&&!p)throw Error('阶段档案失效，请重新绑定')
  if(p?.face&&!token(p.face))throw Error('阶段头像已离场')
  if(step.actor&&(!token(step.actor)||!unit(step.actor)))throw Error('主角未编队或已离场')
  const s=step.cue,live=manualBase(),keep=!s||s.stage
  const actor=standIn?'':step.actor||s?.actor||''
  if(actor&&!token(actor))throw Error('登场棋子已离场')
  const front=skyConfig(s?s.front:live.front)
  if(front&&!front.screen&&(!fronts||!fronts.choices().some(([id])=>id===front.map)))throw Error('天气地图已失效，请重新绑定')
  const source=s?.link?library().external.find(v=>v.url===s.link):null
  if(s?.link&&!source)throw Error('曲库中缺少该曲目')
  if(!keep&&!source&&s.slot>=0&&!stationCues[s.slot])throw Error('曲目不可用')
  const data={actor,front,source,preset:s?s.preset:live.preset,layers:s?s.layers:live.layers,bed:keep?live.bed:s.bed,slot:keep?-1:s.slot,
   caption:step.caption||s?.caption||'',effect:step.fx||s?.effect||'',signature:step.motif||''}
  return {data,keep,p,standIn,entrance}
 }
 // 本标签页的主持人游标，绝不以恢复为由重新发布阶段、音频或字幕。
 function logPerformance(kind,name){
  if(!['反应点','首领拼点','首领回合','遭遇','剧目'].includes(kind))flashEvent(kind,name)
  if(!host)return
  cueHistory.unshift({script:handoffVolume()?.id,time:new Date().toLocaleTimeString(),name:'第 '+state.round+' 轮 · '+kind+(name?' · '+name:'')})
  cueHistory.length=Math.min(100,cueHistory.length)
  savePlayhead()
  if(workspace==='log')paintLayers()
 }
 let incomingLine=null
 function privateWait(plan){
  return !!plan&&incomingLine?.id===plan.id&&incomingLine.index===cueIndex&&plan.steps[cueIndex]?.hold
 }
 function handoffVolume(plan=selectedEncounter()){
  return sessionBook.scriptBooks?.find(v=>v.scenes.includes(plan?.id))
 }
 function captureHandoff(prior,volume,selected){
    const track=music.current()
    const stage={id:show?.id||'',mode:show?show.story?'叙事':'交锋':'待机',
     atmosphere:[show?.preset,show?.front?.kind].filter(Boolean).join(' · '),
     music:[track.title,show?.bed?soundscapes[show.bed]:''].filter(Boolean).join(' · ').slice(0,180),
     count:state.units.filter(u=>token(u.id)).length,round:state.round}
    const waiting=show?.persist?show.caption:privateWait(selected)?incomingLine.caption:null
    return handoffSnapshot({book:prior,plan:selected,motifs,cursor:p=>p===cuePlan?captureCursor():storedCursor(p),
     history:cueHistory,stage,waiting})
 }
 function cloudScene(){
  return {scope,key,offline,room:obr?.room?.id,items,state,show,dirty,registry:casts(),saved,obr}
 }
 function cloudSnapshot(){
  if(state.drill)throw Object.assign(Error('5v5 演练中，已保留正式云档。还原现场后自动同步'),{drill:true})
  const volume=handoffVolume()
  if(!host||!volume||!uid)throw Error('请先选定完整剧本')
  if(playing||placing||review||remote||resetBusy||boothBusy||reel||cuePreview||autoQueue||pending.size||confirmCue===cueVersion||cueRetry||cuePlan!==selectedEncounter())
   throw Object.assign(Error('等待操作完成后同步'),{wait:true})
  checkBookSource()
  const file={...captureHandoff(sessionBook,volume,selectedEncounter()),format:'westmarch/handoff-2',source:transferCasts(volume,{...cloudScene(),book:sessionBook})}
  unpackHandoff(file,{},motifs)
  return file
 }
 function openHandoff(){
  if(!host||learning)return
  const prior=sessionBook,id=epoch,volume=handoffVolume(),selected=selectedEncounter(),stamp=show?.id,version=cueVersion
  function check(){
   if(!host||!uid||id!==epoch||sessionBook!==prior||stamp!==show?.id||version!==cueVersion||!$('sheet').open)
    throw Error('现场有变化，请重新打开交接')
   if(playing||review||remote||resetBusy||placing||boothBusy||reel||cuePreview||autoQueue||pending.size||confirmCue===cueVersion)
    throw Error('请先完成结算、补播或确认，停止试演和连播')
   if(cueRetry)throw Error('请先处理待补播的步骤')
   if(bossLink&&bossLink.plan===selected)throw Error('请先在首领台取消预约，或完成这次拼点')
  }
  handoffDesk({work,book:prior,motifs,volume,cloud,
   scene:cloudScene,
   read:()=>{
    check()
    return captureHandoff(prior,volume,selected)
   },apply:({file,next,volume,plan,cursors})=>{
    check();checkBookSource()
    if(!offline&&dirty)throw Error('请先处理当前编队草稿')
    if(show&&(show.id!==file.stage.id||!!show.persist!==(file.waiting!==null)||show.persist&&show.caption!==file.waiting))
     throw Error('房间正播出其他内容，请先核对并结束原演出')
    if(privateWait(selected))throw Error('请先在表现层结束已接续的等待')
    const history=file.history.map(e=>({...e,script:volume.id}))
    const waiting=!show&&file.waiting!==null?{id:plan.id,index:file.positions[file.active].index,caption:file.waiting}:null
    const progressKey=scope+'/received/'+volume.id
    // Store progress before changing the selected book. A failed write leaves its predecessor intact.
    try{
     localStorage.setItem(progressKey,JSON.stringify({cursors,history,waiting}))
     writeBook(next)
    }catch{
     try{localStorage.removeItem(progressKey)}catch{}
     throw Error('本机存储空间不足，未接续。请先备份后整理。')
    }
    resetTransport()
    if(cuePlan)playheads.set(cuePlan.id,captureCursor())
    sessionBook=next;incomingLine=waiting
    for(const [p,c] of cursors)playheads.set(p,c)
    cueHistory=[...history,...cueHistory].slice(0,100)
    setCursor(plan)
    workspace='live';padKeys=false
    boothMessage='已接续 · '+plan.name+(waiting?' · 等待仅在本机，结束后再开演':' · 尚未播出，请核对现场')
    $('sheet').close();paintStudio();inspect();savePlayhead();note(boothMessage)
   }
  })
 }
 function saveTransfer(){
  const volume=handoffVolume()
  if(!volume?.handoff&&!limited()||cuePlan!==selectedEncounter()||!cuePlan)return
  playheads.set(cuePlan.id,captureCursor())
  const cursors=handoffPlans(volume,sessionBook).filter(p=>storedCursor(p)).map(p=>[p.id,playheads.get(p.id)])
  const history=cueHistory.filter(e=>e.script===volume.id)
  const waiting=show?.persist?{id:cuePlan.id,index:cueIndex,caption:show.caption}:incomingLine
  const path=scope+'/received/'+volume.id
  localStorage.setItem(path,JSON.stringify({cursors,history,waiting}))
 }
 function restoreTransfer(plan){
  const volume=handoffVolume(plan)
  if(!volume?.handoff&&!limited(plan)||show&&volume?.handoff?.stage?.id!==show.id)return
  const data=JSON.parse(localStorage.getItem(scope+'/received/'+volume.id)||'null')
  if(!Array.isArray(data?.cursors))return
  for(const [id,cursor] of data.cursors)if(volume.scenes.includes(id))playheads.set(id,cursor)
  setCursor(plan)
  const s=plan.steps[cueIndex],wait=data.waiting
  if(!show&&wait?.id===plan.id&&wait.index===cueIndex&&s?.hold&&wait.caption===(s.caption||s.cue?.caption||''))incomingLine=wait
  if(Array.isArray(data.history))cueHistory=data.history.filter(e=>typeof e?.time==='string'&&typeof e.name==='string').slice(0,100)
  boothMessage=incomingLine?'交接已恢复 · 等待仅在本机，结束后再开演':'已恢复交接位置 · 请核对地图与声音'
  paintStudio();inspect()
 }
 function captureCursor(){
  return {plan:handoffCursorKey(cuePlan),index:cueIndex,retry:cueRetry,last:cueLast}
 }
 function storedCursor(plan){
  const v=plan&&playheads.get(plan.id)
  if(v&&v.plan===handoffCursorKey(plan)&&Number.isInteger(v.index)&&v.index>=0&&v.index<=plan.steps.length)return v
 }
 function setCursor(plan){
  bossLink=null
  const saved=storedCursor(plan)
  cuePlan=plan;cueIndex=saved?.index||0;cueLast=String(saved?.last||'')
  cueRetry=saved?.retry?.index===cueIndex&&plan?.steps[cueIndex]?saved.retry:null
  cueVersion++
 }
 function savePlayhead(){
  if(!host||!scope)return
  cloud.mark()
  try{saveTransfer()}catch{note('交接位置未能保存在本机，请导出交接包')}
  if(!obr)return
  try{
   const key=scope+'/playhead'
   if(!show||cuePlan!==selectedEncounter())sessionStorage.removeItem(key)
   else{
    if(cuePlan)playheads.set(cuePlan.id,captureCursor())
    const cursors=(sessionBook.encounters||[]).filter(p=>storedCursor(p)).map(p=>[p.id,playheads.get(p.id)])
    sessionStorage.setItem(key,JSON.stringify({show:show.id,cursors,history:cueHistory}))
   }
  }catch{}
 }
 function restorePlayhead(){
  incomingLine=null
  if(!host||!scope)return
  const plan=selectedEncounter()
  if(!show){try{restoreTransfer(plan)}catch{note('交接位置无法读取，请重新导入交接包')}return}
  let v
  try{v=JSON.parse(sessionStorage.getItem(scope+'/playhead'))}catch{return}
  if(v?.show!==show.id){try{restoreTransfer(plan)}catch{note('交接记录已变化，请核对')}return}
  if(Array.isArray(v.cursors)){
   for(const entry of v.cursors)if(Array.isArray(entry)&&typeof entry[0]==='string')playheads.set(entry[0],entry[1])
  }else if(plan&&v.plan)playheads.set(plan.id,v)
  setCursor(plan)
  if(Array.isArray(v.history))cueHistory=v.history.filter(e=>typeof e?.time==='string'&&typeof e.name==='string').slice(0,100)
  paintStudio();inspect()
 }
 function cueSummary(plan){
  const step=plan.steps[cueIndex]
  if(!step)return null
  try{
   const {data,p,keep,standIn}=resolveStep(step,plan.id)
   const who=standIn||p?.alias||(data.actor?title(data.actor):'全场')
   const song=keep?'沿用配乐':data.source?.title||stationCues[data.slot]?.[0]||'停止配乐'
   const lines=[
    '主角　'+who,
    p&&(cueRetry?'已发布阶段　':'切换阶段　')+p.phase,
    '布景　'+(step.cue?stageLabel(data):'沿用现场')+(data.front?' · '+data.front.kind:''),
    '声音　'+song+(keep?'':' · '+(soundscapes[data.bed]||'无环境声')),
    data.effect&&'登场　'+data.effect,
    data.signature&&'命中　'+data.signature,
    data.caption&&'公开字幕　'+data.caption,
    plan.steps[cueIndex+1]&&'随后　'+plan.steps[cueIndex+1].title
   ].filter(Boolean)
   return {title:[who,p&&!cueRetry?p.phase:'',data.caption?'有字幕':''].filter(Boolean).join(' · '),text:lines.join('\n')}
  }catch(e){return {error:e.message}}
 }
 function cueState(plan){
  if(cuePlan!==plan){
   if(cuePreview)climate()
   if(cuePlan&&(show||limited(cuePlan)))playheads.set(cuePlan.id,captureCursor())
   setCursor(plan)
  }
  if(!plan)return null
  const current=plan.steps[rehearsal?.index??cueIndex]
  return {id:plan.id,name:plan.name,steps:plan.steps.map(s=>(s.flagged?'⚑ ':'')+(workspace==='config'?timedStepTitle(s):s.title)),index:cueIndex,version:cueVersion,
   ...playDetails(plan,current),memo:current?.memo||'',flagged:!!current?.flagged,
   rehearsal:rehearsal&&{index:rehearsal.index,paused:rehearsal.paused,manual:rehearsal.manual,until:rehearsal.until,caption:rehearsal.caption},summary:rehearsal?null:cueSummary(plan),last:cueLast,preview:cuePreview,retry:cueRetry?.index===cueIndex}
 }
 function rehearsePlan(plan,options){
  const seconds=[1,3,6,10].includes(options.seconds)?options.seconds:3
  if(workspace!=='config'||playing||reel||!plan?.steps.length)throw Error('请在配置层选好遭遇，并先结束交锋或时间轴')
  const stamp=epoch
  const base=manualBase()
  function next(i,paused=false,automatic=true){
   if(stamp!==epoch)return
   climate()
   if(!host||root.hidden||workspace!=='config'||plan!==selectedEncounter()||playing||reel||i>=plan.steps.length){
    boothMessage='整场试演已结束 · 已恢复现场';inspect();return
   }
   const step=plan.steps[i]
   const checkpoint=automatic&&options.stopFlagged===true&&step.flagged
   const manual=step.rehearseSeconds===0||!!step.hold
   const duration=step.rehearseSeconds||seconds
   if(checkpoint||manual)paused=true
   try{
    const {data,p,standIn}=resolveStep(step,plan.id,true)
    if(!step.cue){
     const previous=plan.steps.slice(0,i).reverse().find(s=>s.cue)?.cue||base
     Object.assign(data,{front:skyConfig(previous.front),preset:previous.preset,layers:previous.layers})
    }
    clearTimeout(rehearsalTimer)
    stage.climate({layers:data.layers||villagePresets[data.preset]||[0,0,0,0],speed:1,front:data.front,
     show:{...data,persist:paused||manual,span:duration*1000,effect:data.effect||data.signature,start:Date.now(),name:standIn||p?.alias||(data.actor?title(data.actor):'')}})
    cuePreview=(i+1)+' / '+plan.steps.length+'　'+step.title+(standIn?' · '+standIn:'')
    rehearsal={index:i,paused,next,manual,caption:data.caption,until:paused?0:Date.now()+duration*1000}
    boothMessage=manual?(checkpoint?'待复查 · ':'')+'手动推进 · 仅本机画面':checkpoint?'待复查 · 已停步，确认后点「继续试演」':paused?'已停步 · 左右回看，继续时从本步重播':'整场试演 · 本步 '+duration+' 秒 · 选步会暂停'
    if(!paused)rehearsalTimer=setTimeout(()=>next(i+1),duration*1000)
   }catch(e){climate();boothMessage='试演中止 · 第 '+(i+1)+' 步 · '+e.message}
   inspect()
  }
  next(0)
 }
 async function runEncounter(b){
  const plan=selectedEncounter()
  if(!plan||plan.id!==b.encounter||plan!==cuePlan||b.cueVersion!==cueVersion)throw Error('方案已变化，请重新选择遭遇')
  const n=Number(b.step)
  if(!Number.isInteger(n)||!plan.steps[n])throw Error('请重新选择步骤')
  if(privateWait(plan)){
   if(b.op!=='releaseLine'||n!==cueIndex)throw Error('请先在表现层结束交接等待')
   incomingLine=null;cueIndex++;cueVersion++;savePlayhead();paintLayers()
   return deskOnly(plan)?'本机等待已结束 · 未向全桌播出':'已结束本机等待 · 下一步尚未播出'
  }
  if(show?.persist&&b.op!=='releaseLine')throw Error('请先结束等待')
  if(b.op==='releaseLine'){
   if(!show?.persist||n!==cueIndex)throw Error('等待状态已变化')
   const matched=plan.steps[n].hold&&show.caption===(plan.steps[n].caption||plan.steps[n].cue?.caption||'')
   await perform(manualBase(),true,false,false,true)
   if(matched)cueIndex++
   cueVersion++;savePlayhead()
   return '已结束等待 · 下一步尚未播出'
  }
  if(b.op==='pickStep'){
   if(cueRetry)return '请先补播演出或跳过补播'
   const wasPreviewing=!!cuePreview
   if(wasPreviewing)climate()
   cueIndex=n;cueVersion++;savePlayhead()
   return wasPreviewing?'已退出试演 · 待播 '+plan.steps[n].title:''
  }
  if(b.op==='skipRetry'){
   if(cueRetry?.index!==n)throw Error('当前没有待补播的步骤')
   if(cuePreview)climate()
   cueRetry=null;cueIndex=n+1;cueVersion++;logPerformance('跳过补播',plan.name+' · '+plan.steps[n].title)
   return '已跳过演出，保留已发布阶段'
  }
  if(n!==cueIndex)throw Error('待播步骤已变化，请核对后再执行')
  const step=plan.steps[n]
  if(deskOnly(plan)&&b.op!=='previewStep'){
   if(show||playing||reel)throw Error('请先结束战斗再推进私密提词')
   const reason=storyContext(sessionBook,plan).label(plan)
   if(reason)throw Error('前置未满足 · '+reason)
   if(b.op!=='playStep')throw Error('仅战斗模式下，请逐步推进本机提词')
   if(step.hold)incomingLine={id:plan.id,index:n,caption:step.caption||step.cue?.caption||''}
   else cueIndex++
   cueLast=step.title;cueVersion++;logPerformance('本机提词',plan.name+' · '+step.title)
   paintLayers()
   return step.hold?'本机等回应 · 未播出':'提词已推进 · 未播出'
  }
  const {data,keep,p,standIn,entrance}=resolveStep(step,plan.id,b.op==='previewStep')
  if(b.op==='previewStep'){
   if(playing)throw Error('请等待交锋结束')
   climate()
   stage.climate({layers:data.layers||villagePresets[data.preset]||[0,0,0,0],speed:1,front:data.front,
    show:{...data,effect:data.effect||data.signature,start:Date.now(),name:standIn||p?.alias||(data.actor?title(data.actor):'')}})
   previewFor(step.title+(standIn?' · '+standIn:''),6000,'试演结束 · 已恢复现场')
   return '本机试演 · 仅画面，6 秒后恢复'
  }
  if(!show)throw Error('请先开始演出或开战')
  const missing=storyContext(sessionBook,plan).label(plan)
  if(missing)throw Error('前置未满足 · '+missing+'，请打开剧情走向')
  if(step.flagged&&!cueRetry){
   if(b.op!=='confirmStep'||confirmCue!==cueVersion){
    confirmCue=cueVersion
    return '待复查 · 请核对提词与公开字幕'
   }
  }
  if(b.op==='playGroup'&&(!validTransport()||!step.group))throw Error('请先返回表现层，核对白组')
  confirmCue=-1
  if(step.hold)data.persist=true
  if(step.seconds||b.op==='playGroup')data.span=durationOf(step)
  if(blockRuling())throw Error(blockRuling())
  const version=epoch
  const retry=cueRetry?.index===n
  if(entrance){
   if(cueRetry||b.op==='playGroup')throw Error('请先单独执行待登场步骤')
   await changeCasts([entrance.batch],true,entrance.id)
   if(version!==epoch||plan!==selectedEncounter()||!token(entrance.id)||!unit(entrance.id))throw Error('登场未完成，请核对投放批次')
   data.actor=entrance.id
  }
  if(retry){
   if(!p||p.id!==cueRetry.actor||unit(p.id)?.phase!==cueRetry.phase||p.key!==cueRetry.key)
    throw Error('阶段或棋子已变化，请先检查遭遇并重新保存编排')
  }else if(p){
   if(cueRetry)throw Error('上一阶段尚未完成，请先补播或取消补播')
   await applyPhase({...p,cue:''})
  }
  if(version!==epoch||!show)throw Error('战斗已结束或地图已切换')
  try{
    const cueName=step.cue?step.cue.name:show?.cueName
    await perform(data,keep,!!step.cue)
    if(show&&cueName)show.cueName=cueName
   }catch(e){
   if(p&&epoch===version&&show&&plan===selectedEncounter()){
    cueRetry={index:n,actor:p.id,key:p.key,phase:p.phase}
    cueVersion++;savePlayhead()
   }
   throw Error((p?'阶段已更新，演出未完成 · 核对后仅补播演出 · ':entrance?'已登场 · 演出未完成，重试不会重复投放 · ':'')+e.message)
  }
  if(epoch!==version)return ''
  if(retry)cueRetry=null
  cueLast=step.title
  cueIndex=step.hold?n:n+1;cueVersion++
  if(b.op==='playGroup')queueNext(plan,n)
  logPerformance(retry?'补播':'遭遇',plan.name+' · '+step.title)
  return step.hold?'等待回应 · 字幕保留，结束等待后再推进':plan.name+' · 已执行 '+step.title
 }
 function stageLabel(scene){
  if(!scene)return '常态'
  if(scene.cueName)return scene.cueName
  if(scene.layers?.some(v=>v>0)&&(!scene.preset||scene.preset==='无动效'))return stageMixLabel(scene.layers)
  return scene.preset||'常态'
 }
 function boothState(){
 const plan=selectedEncounter()
 const selected=cueState(plan)
 const encounter=plan?.steps.length===0&&!handoffVolume(plan)?null:selected
 let {slots,external}=library(),m=music.current()
 return {workspace:learning?null:workspace,encounter,battle:!!show,stagePreview:cuePreview,subtitles:subtitles.state(),wrapped:!!lastScene(),story:!!show?.story,hold,pausedGroup:!!resume,mapPick:lastSelected,base:manualBase(),maps:fronts?.choices()||[],native:!!fronts,front:show?.front,ruling:rulingState(),slots:slots.map((s,j)=>({key:String(j),name:s.name,detail:[s.preset,s.front?.kind,s.effect,s.link?external.find(v=>v.url===s.link)?.title||'曲目已移除':stationCues[s.slot]?.[0]||'无音乐',soundscapes[s.bed],s.actor&&token(s.actor)?title(s.actor):'',s.caption].filter(Boolean).join(' · ')})),
 songs:[...stationCues.map(([name],i)=>[String(i),name]),...external.map((v,i)=>['web'+i,'外链 · '+v.title])],
 reply:boothReply,review:$('sheet').open&&$('sheetBody').querySelector('.seqQuick')?null:review,arm:armed,pick:inspected,busy:boothBusy,message:boothMessage,paused:m.paused,label:[stageLabel(show||state.weather),show?.front?.kind,m.title,show?.bed?soundscapes[show.bed]:''].filter(Boolean).join(' / ')}
 }
 function manualBase(){
 return {lead:show?.lead,signature:show?.signature,front:show?.front||null,preset:show?.preset||state.weather?.preset||'无动效',layers:show?.layers||state.weather?.layers,bed:show?.bed||0,slot:-1,caption:'',actor:''}
 }
 // Keep the same public endpoints for a local rehearsal and for the actual take.
 function stageCast(b){
  const actor=b.actor||'',fxTarget=b.fx&&b.target&&b.target!==actor?b.target:''
  for(const id of [actor,fxTarget]){
   const t=id&&token(id)
   if(id&&(!t||t.visible===false))throw Error('演出棋子已离场或不可见，请重新选择')
  }
  if(b.fx){
   if(!motifs.includes(b.fx)||b.fx==='素描')throw Error('未识别的棋子特效')
   return {actor:actor||fxTarget,...(actor&&fxTarget?{fxTarget}:{}),effect:b.fx,onlyEffect:true,caption:''}
  }
  if(!actor&&!b.caption?.trim())throw Error('请选择登场人物或填写台词')
  return {actor,caption:b.caption||''}
 }
 async function command(b){
 if(b.op==='localRole'&&!host&&!resetBusy){askIntel();render();return}
 if(!host||root.hidden||resetBusy)return
 const {op}=b
 if(deskOnly()&&stageBroadcastOps.has(op)&&!['end','playStep','releaseLine','stop'].includes(op)){
  boothReply=b.request;boothMessage='仅战斗 · 当前场次仅供主持人推进';inspect();return
 }
 if(op==='stopGroup'){stopGroup();boothReply=b.request;boothMessage='连播已停 · 保留待播位置';inspect();return}
 const cinematicOp=['cinema','cinemaPreview','cinemaStop'].includes(op)
 const subtitleOp=['subtitlePlay','subtitleStop','subtitlePreview','subtitleStopPreview'].includes(op)
 const localStageOp=['previewStage','previewCast','stopPreview','locate'].includes(op)
 if(!cinematicOp&&!subtitleOp&&!localStageOp&&op!=='playGroup')stopGroup()
 if(!cinematicOp&&!subtitleOp&&!localStageOp&&op!=='confirmStep')confirmCue=-1
 if(workspace!=='live'&&stageBroadcastOps.has(op)){
  boothMessage='请到表现层操作全桌演出';boothReply=b.request;inspect();return
 }
 if(op==='pauseGroup'||op==='skipGroup'){
  if(playing)$(op==='pauseGroup'?'hold':'skipFilm').click()
  boothReply=b.request;inspect();return
 }
 if(op==='reviewShow'&&review?.nonce===b.nonce&&review&&show){boothReply=b.request;special();inspect();return}
 if(op==='arm'){boothReply=b.request;armed=!armed;note(armed?'下一组等待复核':'已取消下一组复核');paintStudio();inspect();return}
 if(['break','undo','confirm','mode','delta','extra','override','step','interrupt','settleEdit'].includes(op)){
 if(!review||review.nonce!==b.nonce)return
 if(op==='settleEdit')bossRulingEdit(review,b.value)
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
 if(review?.settlement&&['break','delta','extra','override'].includes(op))review.ruling={stop:review.ruling.stop}
 boothReply=b.request;if(op==='undo'&&review)Object.assign(review,structuredClone(review.initial))
 if(op==='confirm')proceed?.()
 if(review)$('sheetBody').querySelector('.seqQuick')?.refresh()
 inspect();return
 }
 if(boothBusy)return
 let version=epoch
 boothBusy=true;boothMessage='正在切换…';inspect()
 try{
 if(subtitleOp){boothMessage=await subtitles.command(op,b.subtitle);if(['subtitlePlay','subtitleStop'].includes(op))flashEvent('字幕',op==='subtitleStop'?'停止字幕':b.subtitle?.text||'演出字幕');return}
 if(['status','damage','replay','profile'].includes(op)){boothMessage=await adjudicate(b);return}
 let {slots,external}=library(),s=slots[Number(b.slot)],link=String(b.song).startsWith('web')?external[Number(b.song.slice(3))]:null,base=manualBase()
 if(cinematicOp){
  if(op==='cinemaStop'){
   if(cuePreview==='剧场试演')climate()
   boothMessage='已停止本机剧场试演';return
  }
  const current=boothState().encounter
  if(b.encounter!==current?.id||b.cueVersion!==current?.version)throw Error('场次已变更，请核对')
  if(playing||review||autoQueue||reel||confirmCue===cueVersion||rehearsal||(cuePreview&&cuePreview!=='剧场试演'))throw Error('请先完成当前交锋、排练或待确认步骤')
  if(privateWait(selectedEncounter())||show?.persist)throw Error('请先结束等待')
  const {data,keep}=wjCineCommand(b.cinema,base,id=>token(id)&&token(id).visible!==false)
  if(data.actor&&!data.cinema.speaker)data.cinema.speaker=title(data.actor)
  if(op==='cinemaPreview'){
   if(cuePreview)climate()
   const sky=skyConfig(data.front)
   stage.climate({layers:data.layers||villagePresets[data.preset]||[0,0,0,0],speed:1,front:sky?{...sky,screen:true,official:false}:null,
    show:{...data,name:data.actor?title(data.actor):'',start:Date.now()}})
   previewFor('剧场试演',data.span+100,'本机试演结束')
   boothMessage='本机试演 · 不切换现场音乐';return
  }
  if(!show||show.story||deskOnly()||workspace!=='live')throw Error('请先在表现层开战')
  await perform(data,keep,false)
  if(version===epoch)logPerformance('剧场',data.cinema.phaseTag||data.cinema.speaker||'张力 '+data.cinema.tension)
  boothMessage=offline?'已应用 · 单机':'已提交全桌演出';return
 }
 if(op==='cancelStep'){boothMessage='已取消 · 未播出';return}
 if(op==='choices'){openChoices();boothMessage='在左栏核对去向';return}
 if(op==='sendClue'){
  const plan=selectedEncounter()
  if(!plan||plan.id!==b.encounter||cueVersion!==b.cueVersion)throw Error('请核对当前场次')
  if(storyContext(sessionBook,plan).missing(plan).length)throw Error('请先核对剧情走向')
  const clue=plan.steps[rehearsal?.index??cueIndex]?.clue
  if(!clue)throw Error('本步没有线索')
  clues.open(clue);boothMessage='在左栏选择收件人';return
 }
 if(op==='editEncounter'){editEncounter();boothMessage='已打开遭遇编排';return}
 if(op==='rehearsePlan'){
  const plan=selectedEncounter()
  if(plan?.id!==b.encounter||cueVersion!==b.cueVersion)throw Error('请重新选择遭遇')
  rehearsePlan(plan,b);return
 }
 if(op==='seekRehearsal'||op==='toggleRehearsal'){
  const n=Number(b.step),plan=selectedEncounter()
  if(!rehearsal||!plan||workspace!=='config'||plan.id!==b.encounter||cueVersion!==b.cueVersion||!Number.isInteger(n)||!plan.steps[n])throw Error('试演已变化，请重新试演')
  if(op==='toggleRehearsal'&&n!==rehearsal.index)throw Error('试演已换步，请核对当前画面')
  if(op==='toggleRehearsal'&&rehearsal.manual)rehearsal.next(n+1)
  else rehearsal.next(n,op==='seekRehearsal'||!rehearsal.paused,false)
  return
 }
 if(op==='stopStepPreview'){climate();boothMessage='已返回现场';return}
 if(rehearsal&&['pickStep','previewStep','playStep'].includes(op))throw Error('请先返回现场')
 if(reel&&!reel.paused&&op==='playStep')throw Error('请先暂停剧目，再执行遭遇步骤')
 if(['pickStep','skipRetry','playStep','playGroup','confirmStep','releaseLine','previewStep'].includes(op)){boothMessage=await runEncounter(b);return}
 if(op==='beginBattle'||op==='beginStory'){
  if(playing||reel||show?.persist)throw Error('请先结束本轮或等待')
  await openBattle(op==='beginStory')
  boothMessage=op==='beginStory'?'演出中 · 未启动交锋':'战斗中 · 可布景或播放场次';return
 }
 if(['scene','fire','bed','fx','intro','embers','clear'].includes(op)&&!show)throw Error('请先开战，备场可使用本机试演')
 if(localStageOp&&op!=='locate'){
  if(autoQueue||rehearsal||cuePreview&&!['布景与天气','临时特效','角色登场'].includes(cuePreview))throw Error('请先结束当前连播或试演')
  if(op==='stopPreview'&&!cuePreview){boothMessage='已在现场';return}
 }
 if(op==='previewCast'){
  if(cuePreview)climate()
  const take=stageCast(b),live=manualBase()
  stage.climate({layers:live.layers||villagePresets[live.preset]||[0,0,0,0],speed:1,
   front:live.front?.screen||!fronts?live.front:null,
   show:{...take,name:take.actor?title(take.actor):'',start:Date.now()}})
  boothMessage='排练中 · 仅主持人可见'
  previewFor(b.fx?'临时特效':'角色登场',b.fx?1900:7600,'排练结束')
  return
 }
 if(op==='previewStage'||op==='stopPreview'){
  climate()
  if(op==='stopPreview'){boothMessage='本机已恢复现场';return}
  const front=skyConfig(b.front)
  fronts?.set(null)
  stage.climate({layers:b.layers,speed:1,front:front?{...front,screen:true,official:false}:null})
  boothMessage='本机试演 · 天气为示意，6 秒后恢复'
  previewFor('布景与天气',6000,'本机已恢复现场')
  return
 }
 if(op==='locate'){
  if(!token(b.actor))throw Error('请先选择起点棋子')
  const p=token(b.actor).position
  if(obr)await obr.viewport.animateToBounds({min:{x:p.x-480,y:p.y-480},max:{x:p.x+480,y:p.y+480},center:p,width:960,height:960})
  inspected=b.actor;markFocus([b.actor])
  boothMessage='已定位 '+title(b.actor);return
 }
 if(op==='embers'){
  const packet=emberPacket(b.mode,token(b.actor)?.position,token(b.target)?.position)
  if(!obr)throw Error('Embers 需要在猫头鹰房间中启用')
  if(await obr.player.getRole()!=='GM'||version!==epoch)throw Error('请检查主持人权限')
  await obr.broadcast.sendMessage('eu.armindo.embers/effects',packet,{destination:'ALL'})
  boothMessage='已发出 '+b.mode+' · Embers 无播放回执';return
 }
 if(op==='edit'){openDirector(Number(b.slot));boothMessage='已打开场次编辑';return}
 if(op==='mix'){music.open();boothMessage='已打开留声机';return}
 if(op==='end')await perform(null)
 else if(op==='fire'){
 if(!s)throw Error('请重新选择场次')
 let source=s.link?external.find(x=>x.url===s.link):null
 if(s.link&&!source)throw Error('该外链已从曲库移除')
 await perform({effect:s.effect||"",preset:s.preset,layers:s.layers,front:s.front,slot:s.slot,bed:s.bed,caption:s.caption,actor:s.actor,source})
 }else if(op==='store'){
 let name='手动 '+(slots.length+1)+' · '+b.preset
 slots.push({name,effect:b.effect||'',preset:b.preset,layers:b.layers,front:skyConfig(b.front),slot:link?-1:Number(b.song),link:link?.url||'',bed:b.bed,actor:b.actor,caption:b.caption,memo:''})
 localStorage.setItem('wm:cue-sheet/'+uid,JSON.stringify(slots));boothMessage='已另存　'+name;return
 }else if(['song','pause','stop'].includes(op)){
 await music.manual(op,b.song,link)
 }else{
 if(op==='scene'){base.preset=b.preset;base.layers=b.layers;base.front=skyConfig(b.front)}
 else if(op==='clear'){base.preset='无动效';base.front=null;base.layers=[0,0,0,0]}
 else if(op==='bed'){base.bed=b.bed}
 else if(op==='intro')Object.assign(base,stageCast({...b,fx:''}))
 else if(op==='fx'){
  if(!b.fx||show.story)throw Error('请在战斗中选择特效')
  Object.assign(base,stageCast(b))
 }
 else return
 await perform(base,true,['scene','clear'].includes(op))
 }
 if(version===epoch&&op!=='end'){
  const action={fire:'场次',song:'播放配乐',pause:'切换配乐暂停',stop:'停止配乐',scene:'布景',clear:'清景',bed:'环境声',intro:'登场',fx:'特效'}
  logPerformance(action[op],({fire:s?.name,scene:b.preset,bed:soundscapes[base.bed],intro:b.caption,fx:b.fx})[op])
 }
 boothMessage=op==='end'?(lastScene()?'已收场 · 左栏「收场核对」查看遗留事项':'已收场 · 保留战况'):offline?'已应用 · 单机':'已发送至当前场景'
 }catch(e){boothMessage=e.message||'操作失败，请检查连接'}
 finally{if(version===epoch){boothReply=b.request;boothBusy=false;inspect()}}
 }
 function reviewOnce(e,reason,dir,settlement,options,quick=false){
 pauseReel();armed=false
 let initial={ruling:{},step:0,mode:'break',locked:[],extra:[0,0],mods:e.mods,pools:e.pools,override:null,broken:[-1,-1]}
 if(options)Object.assign(initial,options[+settlement.reaction.selected])
 review={...structuredClone(initial),settlement,reason,dir,initial,options,base:e.mods,original:e.pools,names:focus.map(title),nonce:crypto.randomUUID()}
 return new Promise(ok=>{
 paintLayers();$('release').hidden=false;proceed=()=>{if($('sheetBody').querySelector('.seqQuick'))$('sheet').close();$('release').hidden=true;let picked=review.cancel?null:arbiterPreview(review);if(picked&&review.settlement){picked.ruling=review.ruling;picked.respond=review.respond}review=null;proceed=null;paintLayers();ok(picked)}
 if(sequence&&(quick||!root.classList.contains('split')&&!offline))quickDecision()
 inspect();drawGuide();note($('sheet').open&&$('sheetBody').querySelector('.seqQuick')?'在即时裁定中确认本组 · 展开详情可以改骰':'等待主持人复核 · 在右栏点骰或直接确认')
 })
 }


 let layout={},dirty=false,targetPick='',drafts=new Map(),revision=0,pending=new Set()
 try{layout=JSON.parse(localStorage.getItem('wm:dmLayout')||'{}')||{}}catch{}
 function own(){
 let id
 try{id=localStorage.getItem(key+'/private/'+uid+'/@mine')}catch{}
 const u=token(id)&&unit(id)
 if(controls(u))return u
 if(!host&&!offline&&id!=='self'&&controlled().length===1)return controlled()[0]
 }
 function resultTally(entries,id){
  const duels=entries.filter(l=>l.direct==null)
  const wins=duels.filter(l=>l.ids[l.win]===id).length,draws=duels.filter(l=>l.win<0).length
  const lost=duels.length-wins-draws
  const incoming=entries.filter(l=>l.ids[l.direct]===id).length,outgoing=entries.length-duels.length-incoming
  return [wins&&wins+'胜',lost&&lost+'负',draws&&draws+'平',outgoing&&outgoing+'次单向命中',incoming&&incoming+'次单向受击'].filter(Boolean).join(' ')
 }
 function personalInfo(u){
  const card=sessionBook.cards?.find(c=>c.id===sessionBook.links?.[u.id])
  const local=[card?.rank,card?.aspect,card?.resource].filter(Boolean).join(' · ')
  const defense=exchange.bySlot(u.id,'@guard')
  const action=playerStatus(u)||[u.move?visibleMove(u,0):u.kind||'未选招',u.target?'→ '+title(u.target):''].filter(Boolean).join(' ')
  const incoming=actionRows(state.units).filter(r=>token(r.u.id)&&r.a.target===u.id).map(r=>title(r.u.id)+' · 点'+(r.i+1)+' '+visibleMove(r.u,r.i))
  const available=pointChoices(u,0).map(m=>m.face?m.face+'击 0'+(1+m.card)+' '+m.name:m.name).join('、')
  return [[tactical.label(u),'拼点 '+sign(u.mod),u.durability&&'耐久 '+u.durability,unitCondition(u),u.fx].filter(Boolean).join(' · '),
   local,'我的行动　'+action+(defense?' · 防御 '+turns.receipt(defense):u.guard?' · '+guardText(u):''),available&&'可用招式　'+available,incoming.length&&'指向我　'+incoming.join('、')].filter(Boolean).join('\n')
 }
 function paintRole(){
 $('saveTeam').classList.toggle('needsPublish',host&&dirty&&!offline&&!playing)
 root.classList.toggle('passenger',!host)
 root.classList.toggle('director',host)
 root.classList.toggle('hasInbox',!!proposals.length);root.querySelector('.roomIdentity b').textContent=host?'外境 / 调度台':'外境 / 乘客席'
 $('localWeather').hidden=host||!show;$('localWeather').textContent=hideWeather?'恢复动效':'隐藏动效'
 $('workbench').hidden=$('directorDesk').hidden=!host
 $('directorDesk').textContent=show?'导演台 · 演出中':'导演台'
 roles.querySelector('.gmCue').hidden=!host||!!layout.noCue
 roles.querySelector('.myTicket').hidden=host
 $('practice').hidden=!host||!!layout.noTrial

 $('readClashes').hidden=host
 $('live').parentElement.hidden=!host||offline
 root.querySelector('.wj-compact-bar').hidden=learning||offline&&!host
 $('order').hidden=!host
 $('scenery').hidden=!host
 $('declare').hidden=!host
 $('myTurn').disabled=remote||playing||!controlled().length
 const waiting=ordered().length
 $('roundTag').textContent=!playing&&!remote&&!waiting&&state.log.length?'第 '+state.round+' 轮 · 已结算 '+state.log.length+' 组':'第 '+((state.round||0)+(playing||remote?0:1))+' 轮 · '+waiting+' 组待发'
 $('pendingTag').textContent=playing?'交锋中':dirty?(offline?'未保存':'未发布'):saved?(offline?'已保存':'已同步'):'待编排'
 $('pendingTag').classList.toggle('unsent',dirty)
 $('inbox').classList.toggle('unsent',!!proposals.length)
 $('openScore').textContent=host?'留声机':'收听设置'
 if(!host){
 let u=own()
 const entry=currentOrder(u?.id)
 withdraw.hidden=!['pending','unconfirmed'].includes(entry?.status)
 revise.hidden=!['pending','unconfirmed','returned','accepted'].includes(entry?.status)
 withdraw.disabled=revise.disabled=playing||remote
 $('aimAt').hidden=!u||!unit(targetPick)||unit(targetPick).side===u.side||remote
 $('aimAt').textContent=unit(targetPick)?'对 '+title(targetPick)+' 行动':'对选中单位行动'
 const ownLog=u?state.log.filter(l=>l.ids.includes(u.id)):[]
 roles.querySelector('.myTicket b').textContent=u?title(u.id)+(ownLog.length?'　'+resultTally(ownLog,u.id):''):controlled().length?'请选择本次扮演的角色':'等待主持人分配棋子'
 roles.querySelector('.myTicket p').textContent=u?personalInfo(u):controlled().length?'请先选择已授权的棋子。私人笔记仅留在本机。':'可查看公开信息。请主持人分配并发布控制权。'
 $('myTurn').textContent=u?(drafts.has(u.id)?'继续草稿':'声明我的行动'):'选择角色并行动'
 $('pickSelf').textContent=u?'切换角色':'选择角色'
 }
 root.classList.toggle('denseRows',host&&!!layout.dense)
 ticketBar.hidden=(!host&&!playing&&!remote)||(host&&!!layout.noRail&&!playing&&!remote)
 music.status()
 }
 $('localWeather').onclick=()=>{hideWeather=!hideWeather;if(hideWeather)subtitles.clear();climate();paintRole()}
 function readShow(meta,initial=false){
 if(!meta||!Object.hasOwn(meta,showKey))return
 let v=meta[showKey]
 if(v===null&&!show)return
 if(v!==null){
 if(!v||typeof v.id!=='string'||!Number.isFinite(v.start)||typeof v.caption!=='string'||v.caption.length>44||typeof v.actor!=='string'||!Number.isInteger(v.bed)||v.bed<0||v.bed>3||![...Object.keys(villagePresets),'无动效'].includes(v.preset))return
 if(v.id===show?.id)return
 closedScene=null
 const tail=show?.persist&&v.releaseLine===true&&!v.caption&&!v.story?{caption:show.caption,name:show.name}:null
 const cinema=v.story?null:wjCinePublic(v.cinema)
 show={...(cinema?{cinema}:{}),...(tail?{cinemaTail:tail}:{}),story:v.story===true,persist:v.persist===true,span:Number.isInteger(v.span)&&v.span>=2000&&v.span<=60000?v.span:7500,lead:v.lead||'',signature:motifs.includes(v.signature)?v.signature:'',front:skyConfig(v.front),id:v.id,start:v.start,caption:v.caption,actor:v.actor,name:token(v.actor)?title(v.actor):'',preset:v.preset,bed:v.bed,layers:weatherSpec(v)?.layers,fxTarget:v.onlyEffect===true&&typeof v.fxTarget==='string'?v.fxTarget:'',onlyEffect:v.onlyEffect===true,effect:motifs.includes(v.effect)?v.effect:''}
 }else{
  if(host&&show&&!learning)closedScene={plan:selectedEncounter()?.id||'',step:cueIndex,total:cuePlan?.steps.length||0,round:state.round}
  show=null;if(reel)stopReel();if(!limited())playheads.clear();setCursor(selectedEncounter());stage.announce?.()
 }
 if(!show||show.story)subtitles.clear()
 music.setBed(show?.bed||0);climate();paintRole();paintStudio();inspect()
 if(!initial)savePlayhead()
 }
 async function openBattle(story=false){
  if(limited()){
   if(story||deskOnly())throw Error('本剧仅交锋场次可以开战演出')
   const reason=storyContext(sessionBook,selectedEncounter()).label(selectedEncounter())
   if(reason)throw Error('前置未满足 · '+reason)
  }
  if(show&&!!show.story===story)return
  if(show?.persist||privateWait(selectedEncounter()))throw Error('请先结束等待')
  const base=manualBase()
  await perform({...base,story,layers:base.layers||[0,0,0,0]},true,false,true)
 }
 async function perform(data,keep=false,weather=!keep,begin=false,release=false){
 if(data&&limited()&&(deskOnly()||data.story||show?.story&&!begin))throw Error('本剧仅在战斗中向全桌演出')
 if(data&&show?.persist&&!release)throw Error('请先结束等待')
 if(!host)throw Error('仅主持人可控制舞台')
 if(data&&!show&&!begin)throw Error('请先开始演出或开战')
 if(!data&&playing)throw Error('请等待本轮交锋结束')
 if(!data)stopReel()
 if(data?.actor&&!token(data.actor))throw Error('登场单位已离场，请重新选择')
 const retainedName=!weather?show?.cueName:null
 let id=epoch,v=data?{story:!!show?.story,...data,lead:data.lead??data.actor,id:crypto.randomUUID(),start:Date.now()}:null
 if(v){
  if(release)v.releaseLine=true
  if(!v.cinema&&!v.story&&!begin&&show?.cinema?.tension>1)v.cinema={kind:'tension',tension:show.cinema.tension}
  if(!v.layers)delete v.layers
  v.front=skyConfig(v.front)
  if(v.front&&!v.front.screen&&fronts&&!fronts.choices().some(([id])=>!v.front.map||id===v.front.map))throw Error('未找到对应底图，请改选地图或使用画面天气')
 }
 if(weather&&obr)await publishSky(obr,v?.front)
 if(epoch!==id)throw Error('场景已切换')
 await music.perform(v,keep)
 if(epoch!==id)throw Error('已切换场景，演出未继续');hideWeather=false;readShow({[showKey]:v});if(show&&retainedName)show.cueName=retainedName
 climate()
 }
 $('directorDesk').onclick=()=>openDirector(0)
 function openDirector(initial){if(host)showDesk({initial,planning:workspace!=='live',owner:uid,actors:optionList(items),title,box,act,field,run:perform,current:()=>show})}
 $('sheet').addEventListener('close',()=>{if(!$('sheet').open){clearSpawnPreview();dock.preview(null)}if(!openGraph?.active())openGraph=null;syncClashMap();inspect()})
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
 for(let [k,text] of [['dense','紧凑编队'],['noRail','收起行程票'],['noCue','收起场记快捷栏'],['noTrial','隐藏试掷']]){
 let row=document.createElement('label'),input=document.createElement('input');row.className='formLine';input.type='checkbox';input.checked=!!layout[k]
 input.onchange=()=>{layout[k]=input.checked;try{localStorage.setItem('wm:dmLayout',JSON.stringify(layout))}catch{};paintRole()}
 row.append(input,text);area.append(row)
 }
 }
 function pickActor(next){
 let area=box('我的乘客 · 已授权的棋子')
 for(let u of controlled())area.append(act(title(u.id)+' · '+u.id.slice(-4),()=>{
 try{localStorage.setItem(key+'/private/'+uid+'/@mine',u.id)}catch{note('无法保存角色选择')}
 inspected=u.id;$('sheet').close();askIntel();render();if(next)declare(u.id)
 }))
 if(!area.childElementCount)area.textContent='请主持人在「控制权」中分配棋子并发布。'
 }
 $('pickSelf').onclick=()=>pickActor(false)
 $('myTurn').onclick=()=>own()?declare(own().id):pickActor(true)
 window.addEventListener('storage',e=>{
  if(!host&&e.key===key+'/private/'+uid+'/@mine'){
   askIntel()
   render()
  }
 })
 const clearTrial=act('清除试掷',()=>{clearPractice();drawGuide()})
 throwHint.before(clearTrial);clearTrial.hidden=true
 function clearPractice(){
 trials=[];clearTrial.hidden=true;inspect();if(ordered().length)hintArrow(ordered()[0].a.id,ordered()[0].b.id,true)
 }
 function inspect(){
 syncRail()
 syncTestButtons()
 if(arena)stage.sync()
 stage.vitals?.(root.hidden?[]:state.units.filter(u=>token(u.id)).map(u=>{
  const hud=pawnVitals(u,u.id===lastSelected)
  if(!arena)hud.name=title(u.id)
  hud.dots=[]
  return hud
 }))
 root.querySelectorAll(".unit").forEach(row=>row.classList.toggle("mapSelected",row.dataset.id===inspected))
 let u=unit(inspected)
 const recap=wjRoundSummary(state,resultNames,{busy:!!(playing||remote||state.cast&&state.stamp===saved&&Date.now()-state.cast.start<2300),trial:!!trials.length})
 updateMapRecap?.(recap)
 dock.set({host,recap,watching:remote,skin:styleIndex(),booth:host?boothState():null,prefix:uid?key+'/private/'+uid+'/':'',choices:controlled().map(u=>[u.id,title(u.id)+' · '+u.id.slice(-4),personalInfo(u)]),mine:own()?.id,name:token(inspected)?title(inspected):'',detail:!token(inspected)?'':u&&!host&&u===own()?['本人 · '+tactical.label(u),'效果 · '+(u.fx||'无'),unitCondition(u)].filter(Boolean).join('　'):u?tactical.label(u)+(u.durability?' · 耐久 '+u.durability:'')+' · 拼点 '+sign(u.mod)+'　'+(token(u.target)?'→ '+title(u.target):'待命')+'\n'+(intentOf(u)?intentOf(u)+'\n':'')+(u.skill?(intentOf(u).split(' · ').includes(u.skill)?'':u.skill):'未记录公开能力')+'\n效果 · '+(u.fx||'无')+(unitCondition(u)?'\n'+unitCondition(u):''):'尚未编队',round:state.round,log:(trials.length?trials:state.log).map(l=>reportEntry(l,!!trials.length)),involved:state.log.map(l=>l.ids),match:focus.map(title).join(' / ')})
 }
 let lastSelected='',deselectTimer
 function mapSelect(ids,explicit=false){
  clearTimeout(deselectTimer)
  if(resetBusy)return
  const next=ids?.length===1?ids[0]:''
  if(next===lastSelected&&!arena&&!explicit&&!(mapAim?.range&&!mapAim.target&&next!==mapAim.actor))return
  lastSelected=next
  if(!token(next)){
   orders.clear()
   if(!playing&&!remote){
    inspected=targetPick=''
    endArrow()
    if(!host)paintRole()
    inspect()
   }
   return
  }
  inspected=next;chosen=''
  if(!host){targetPick=next;paintRole()}
  inspect()
  if(!unit(next)||root.hidden||$('sheet').open)return orders.clear()
  if(!playing&&!remote){
   if(!orders.aiming())hintArrow(next)
   orders.select(next)
   root.querySelector('.mapSelected')?.scrollIntoView({block:'nearest'})
  }
 }
 if(obr)obr.player.onChange(p=>{
  if(p.role&&host!==(p.role==='GM')){init();return}
  if('selection' in p){
   clearTimeout(deselectTimer)
   // Owlbear can report a transient empty selection while switching tokens.
   if(!p.selection?.length&&orders.aiming())deselectTimer=setTimeout(()=>mapSelect([]),130)
   else mapSelect(p.selection)
  }
 })
 function quickHand(a){
  if(!hasDeck(a))return
  const hand=pointChoices(a,0)
  if(hand.some(m=>m.card===a.card&&m.name===a.move))return
  const m=hand[0]
  Object.assign(a,{card:m.card,move:m.name,kind:'交锋',object:'',motif:'素描'})
  note('快捷连线 · '+m.face+'击 0'+(m.card+1)+' '+m.name+' · 点选招可更换')
 }
 function assignDrag(from,to){
 if(!from||!to)return
 if(playing||remote)return
 if(!host){if(unit(from.dataset.id)?.side===unit(to.dataset.id)?.side)return note('请拖到对方或使用声明行动');return declare(from.dataset.id,to.dataset.id)}
 let a=unit(from.dataset.id),b=unit(to.dataset.id)
 if(!a||!b||a.side===b.side){note('请拖到对方的棋子上');return}

 quickHand(a)
 let err=tactical.issue(a,b);if(err){note(err);return tactical.open(a.id)}
 if(!['拦截','交锋'].includes(a.kind)&&a.kind)Object.assign(a,{kind:'交锋',object:'',move:'',motif:'素描'})
 delete a.aim;a.target=b.id;inspected=b.id;chosen='';changed();hintArrow(a.id,b.id,true)
 }
 bindDrag(root.querySelector('.columns'),'.head','.unit',assignDrag)
 root.addEventListener('hoverdrop',e=>{let [a,b]=e.detail;if(a&&b&&unit(a)?.side!==unit(b)?.side)hintArrow(a,b)})
 root.addEventListener('floatdrop',e=>assignDrag(...e.detail.map(id=>[...root.querySelectorAll('.unit')].find(v=>v.dataset.id===id))))
 function box(name){
 dock.preview(null);$('sheetBody').classList.remove('cutDesk')
 if(autoQueue){stopGroup();boothMessage='打开工具 · 已停止连播';inspect()}
 $('sheet').querySelector(':scope > .boothNotice')?.remove()
 clearSpawnPreview()
 if(openGraph){openGraph=null;syncClashMap()}
 $('sheetBody').onkeydown=null;$('sheetBody').oninput=null;delete $('sheetBody').dataset.private;$('sheetBody').classList.remove('stationForm','monsterRoster');$('sheetBody').scrollTop=0;delete $('sheetBody').dataset.preserveMusic;let d=$('sheet');d.querySelector('h2').textContent=name;$('sheetBody').replaceChildren();if(!d.open)d.showModal();return $('sheetBody')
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
 if(workspace==='config'){clearTimeout(timer);$('live').checked=false}
 state.units=items.filter(it=>draft.get(it.id)>=0).map(it=>({...unit(it.id)||{id:it.id,mod:0,fx:'',target:''},side:draft.get(it.id)}))
 for(let u of state.units){if(!unit(u.target)||u.side===unit(u.target).side)u.target='';if(u.extra)u.extra=u.extra.filter(x=>unit(x.target)&&unit(x.target).side!==u.side)}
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
 const row=field(body,'阵线 · '+tactical.label(u),['自动','前排','后排'],u.row||'自动')
 row.disabled=fx.disabled
 const tier=field(body,'防御位格',[9,8,7,6].map(n=>[String(n),n+' 阶 · 挡 '+(12-n)]),String(u.tier||9))
 tier.disabled=fx.disabled
 if(host&&u.guard&&!playing)body.append(act('撤销防御',()=>{delete u.guard;delete u.guardPaid;$('sheet').close();changed()}))
 body.append('拼点加值　',mod,bind,' 受限 · 状态标记',skill,'每行一招，可标「远程」或「长柄」，默认近战。前后排仅供怪物策略使用。',fx)
 const entries=ordered().map((p,i)=>[p,i]).filter(([p])=>p.a===u||p.b===u)
 for(const [p,i] of entries){
  const line=document.createElement('p');line.textContent=(i+1)+'　'+actionText(p);body.append(line)
 }
 if(host&&!playing)body.append(act('应用',()=>{
 let m=mod.valueAsNumber;if(!Number.isInteger(m)||Math.abs(m)>99){mod.reportValidity();return}
 u.tier=Number(tier.value);u.row=row.value;u.bound=bind.checked;u.mod=m;u.skill=skill.value.trim();u.fx=fx.value.trim();$('sheet').close();changed()
 }))
 }
 function personal(which){
 if(typeof which!=='string')which=''
 if(!uid){note('未取得玩家身份，个人属性暂不可用');return}
 let body=box('乘客档案 · 仅本机'),s=document.createElement('select'),memo=document.createElement('textarea')
 s.add(new Option('个人记录','self'))
 for(let u of controlled())s.add(new Option(title(u.id)+' · '+u.id.slice(-5),u.id))
 const prefix=key+'/private/'+uid+'/',storage=()=>prefix+s.value
 let hint=document.createElement('p');hint.textContent='每个棋子可单独记一张自己的属性卡。只写入当前浏览器，不上传，不代表获得该棋子的控制权。'
 memo.dataset.private='true';memo.placeholder='位格 / 主性相 / 实相 / 秘仪 / 状态…'
 function load(){try{memo.value=localStorage.getItem(storage())??''}catch{hint.textContent='浏览器禁止本地存储'}}
 try{let pick=which||localStorage.getItem(prefix+'@mine');if([...s.options].some(o=>o.value===pick))s.value=pick}catch{}
 s.onchange=load;load()
 body.append(hint,s,memo,act('保存到本机',()=>{try{if(memo.value)localStorage.setItem(storage(),memo.value);else localStorage.removeItem(storage());localStorage.setItem(prefix+'@mine',s.value);paintStudio();inspect();hint.textContent='已保存 · '+s.selectedOptions[0].text}catch{hint.textContent='未保存，请检查本地存储设置'}}))
 }
 function pairs(units=state.units){return actionPairs(units,token)}
 function choose(u){
 if((arena||orders.aiming()||u.id===lastSelected&&!chosen)&&!playing&&!remote)return mapSelect([u.id],true)
 inspected=u.id;if(!host){targetPick=u.id;paintRole()}inspect();hintArrow(u.id,'',true);if(!host||playing)return
 let a=unit(chosen)
 if(!a||a.side===u.side){chosen=chosen===u.id?'':u.id;render();note(chosen?'已选 '+title(chosen)+'，点对方头像指定目标':'已取消选中');return}

 quickHand(a)
 let err=tactical.issue(a,u);if(err){note(err);return tactical.open(a.id)}
 if(!['拦截','交锋'].includes(a.kind)&&a.kind)Object.assign(a,{kind:'交锋',object:'',move:'',motif:'素描'})
 delete a.aim;a.target=u.id;chosen='';changed();hintArrow(a.id,u.id,true)
 }
 function render(){
 hoverUnit=''
 paintStudio()
 fixStage.hidden=offline||!host;fixStage.textContent=items.some(fixed)?'解除固定':'固定阵容'
 insight.hidden=!host;$('admin').hidden=!host
 pointBar.firstChild.disabled=playing||remote||resetBusy
 if(trigger)trigger.disabled=pointBar.firstChild.disabled
 insight.disabled=playing||resetBusy||!state.units.length
 $('network').textContent=(offline?'单机演示':host?'主持人':'玩家')+(state.drill?' · 5v5 测试':offline?'':' · '+items.length+' 枚')
 for(let i of [0,1]){
 let list=$('camp'+i);list.replaceChildren()
 const group=state.units.filter(u=>u.side===i&&token(u.id))
 list.previousElementSibling.querySelector('.wj-faction-count').textContent=String(group.length).padStart(2,'0')
 for(let u of group){
 let row=document.createElement('div');row.className='unit wj-unit-row side'+i+(u.down?' downed':'')+(chosen===u.id?' pick selected':'')+(focus.includes(u.id)?' current':'')
 let f=act('',()=>choose(u));f.className='head';const avatar=photo(token(u.id));avatar.classList.add('wj-unit-avatar');f.append(avatar)
 row.dataset.id=f.dataset.id=u.id;f.dataset.caption=title(u.id);f.title='点击查看或拖到对方指定目标';let info=document.createElement('div'),name=document.createElement('b'),fx=document.createElement('small'),intent=document.createElement('span')
 name.textContent=tactical.label(u)+' · '+title(u.id)+'  '+sign(u.mod)
 const entries=state.log.filter(l=>l.ids.includes(u.id)),last=entries.at(-1)
 let result=entries.length>1?resultTally(entries,u.id):last?(last.direct!=null?(last.ids[last.direct]===u.id?'单向受击':'单向命中'):last.win<0?'平局':last.ids[last.win]===u.id?'胜出':'失败'):''
 const request=host&&proposals.find(p=>p.actor===u.id)
 const status=host?(request?'有提案':''):turns.receipt(currentOrder(u.id))
 intent.className='targetText wj-unit-detail wj-meta'
 intent.textContent=[token(u.target)?title(u.target):u.kind||(!status&&!result&&!u.guard?'待命':''),u.guard&&'防御 · 挡 '+guardLimit(u),status,result].filter(Boolean).join('　')
 if(token(u.target))intent.classList.add('aimed')
 if(result==='失败'||result==='单向受击')intent.style.color='#ff8267'
 const observed=currentLens()?.rows.find(r=>r.id===u.id)
 const unlocked=observed?.clues?.flatMap((label,i)=>label?['点'+(i+1)+' '+label]:[]).join(' · ')
 fx.textContent=[unlocked,unitCondition(u),!u.target&&describe({...u,move:u.move?visibleMove(u,0):''}),u.fx].filter(Boolean).join('　');fx.hidden=!fx.textContent&&!u.bound;fx.title=u.fx
 const identity=document.createElement('div')
 identity.className='wj-unit-name';identity.append(name)
 const moves=ordered().flatMap(p=>{
  if(p.a!==u&&p.b!==u)return []
  const side=p.a===u?0:1
  if(p.dir===(side?'a':'b'))return []
  const n=actionSlots(u).indexOf(pointAction(p,side))+1
  return [(n?'点'+n+' · ':'')+actionLabel(p,side)+' → '+title(side?p.a.id:p.b.id)]
 })
 if(moves.length){
  const tags=document.createElement('span');tags.className='wj-unit-target'
  for(const move of moves)tags.append(clashTag(move,'action'))
  info.append(identity,tags)
 }else info.append(identity)
 info.append(intent,fx);f.append(info);row.append(f,act('能力',()=>detail(u)))
 const pick=act('选招',()=>tactical.open(u.id))
 pick.disabled=playing||remote||u.down||!controls(u)
 row.append(pick)
 if(request)row.append(act('提案',openInbox))
 if(u.bound)fx.textContent=['受限',fx.textContent].filter(Boolean).join(' · ')
 if(token(u.target)&&unit(u.target)){
 const result=tactical.check(u,unit(u.target))
 intent.textContent+=' · '+tactical.desc(result)
 if(result.error)intent.style.color='#ff8267'
 }
 if(host&&(u.target||u.kind)&&!playing)row.append(act('撤',()=>{delete u.aim;Object.assign(u,{target:'',kind:'',move:'',motif:'',object:''});changed()}))
 f.title=[name.textContent,...moves,intent.textContent,fx.textContent].filter(Boolean).join(' · ')
 if(moves.length===1&&token(u.target)&&!status&&!result&&intent.textContent.endsWith(' · 可达')&&moves[0].endsWith(' → '+title(u.target))){
  const tags=info.querySelector('.wj-unit-target')
  intent.title=intent.textContent
  intent.replaceChildren(tags)
 }
 row.classList.toggle('manyActions',row.childElementCount>3)
 row.onmouseleave=()=>{hoverUnit='';if(!playing&&!remote&&!chosen&&!orders.aiming()&&!lastSelected&&aimActive)endArrow();else syncClashMap()}
 row.onmouseenter=()=>{if(!playing&&!remote&&!chosen&&!orders.aiming()&&!lastSelected){hoverUnit=u.id;inspected=u.id;inspect();hintArrow(u.id);syncClashMap()}};list.append(row)
 }
 if(!list.childElementCount)list.textContent=host?'从「棋子编队」加入角色':'等待主持人编队'
 }
 $('admin').querySelectorAll('button,input').forEach(el=>el.disabled=playing)
 syncTestButtons()
 updateBoard()
 $('practice').disabled=remote||playing||!pairs().length
 $('settle').disabled=playing||!pairs().length
 $('live').disabled=playing
 orders.refresh()
 if(openGraph?.active()&&!openGraph.editable)openGraph.paint()
 syncClashMap()
 inspect();refreshInbox()
 }
 function changed(){
 exchange.changed()
 revision++;dirty=true
 endArrow(!ordered().length);if(trials.length)clearPractice()
 state.order=(state.order||[]).filter(k=>pairs().some(p=>pairKey(p)===k));state.stamp='';render();if(ordered().length)hintArrow(ordered()[0].a.id,ordered()[0].b.id,true);note('已指定 '+pairs().length+' 组 · '+($('live').checked?'等待同步':'本机草稿，发布后全桌可见'))
 if($('live').checked){clearTimeout(timer);timer=setTimeout(()=>publish().catch(err=>note(err.message)),250)}
 }
 function publish(cast=null){
 clearTimeout(timer)
 let payload=structuredClone({step:'attack',drill:state.drill||'',resetId:state.resetId||'',ground:offline?state.ground||[]:[],units:state.units,log:state.log,past:state.past||[],round:state.round,weather:weatherSpec(state.weather),order:state.order||[],theme:state.theme||themes[0],skin:styleIndex(),cast,stamp:crypto.randomUUID()}),id=epoch
 let edit=revision,waiting=pending
 const knowledgeSnapshot=structuredClone(sessionBook.pointKnowledge||{})
 waiting.add(payload.stamp)
 sending=sending.catch(()=>{}).then(async()=>{
 if(id!==epoch)return
 if(offline){if(!learning)localStorage.setItem(key,JSON.stringify(payload))}
 else{
 if(!host||await obr.player.getRole()!=='GM')throw Error('仅主持人可以发布')
 const safe=publicActions(payload)
 turns.fit(safe);payload.past=payload.past.slice(payload.past.length-safe.past.length)
 if(id!==epoch)return
  const vault=actionVault(uid);vault.stage({...payload,knowledgeSnapshot})
 try{await obr.scene.setMetadata({[key]:safe})}catch(e){vault.abort(payload.stamp);throw e}
 vault.commit(payload.stamp)
 }
 if(id!==epoch)return
 publishedPoints=payload;sharedKnowledge=knowledgeSnapshot;saved=payload.stamp;cloud.mark()
 exchange.afterPublish(payload)
 if(revision===edit){dirty=false;paintRole();inspect()
 if(!playing)note(offline?'已保存到本机':!show&&workspace==='live'&&selectedEncounter()?.steps.length&&!deskOnly()?'已发布 · 到右栏开战或试演':'已发布 · 场景内共享')}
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
 if(x.units.some(u=>u.extra!=null&&(!Array.isArray(u.extra)||u.extra.some(a=>!a||!['id','target','move','kind','motif'].every(k=>typeof a[k]==='string')))))return
 if(x.order&&!Array.isArray(x.order)||x.units.some(u=>['move','motif','kind','skill','object'].some(k=>u[k]!=null&&typeof u[k]!=='string')))return
 if(x.units.some(u=>['alias','face','size'].some(k=>u[k]!=null&&typeof u[k]!=='string')))return
 if(!x.log.every(v=>Array.isArray(v?.ids)&&v.ids.length===2&&[-1,0,1].includes(v.win)&&typeof v.summary==='string'))return
 if(x.units.some(u=>['phase','condition'].some(k=>u[k]!=null&&typeof u[k]!=='string')||u.down!=null&&typeof u.down!=='boolean'))return
 if(x.log.some(v=>v.hits!=null&&(!Array.isArray(v.hits)||v.hits.length!==2||v.hits.some(h=>h!=null&&(typeof h.damage!=='string'||typeof h.down!=='boolean')))))return
 if(x.past!=null&&(!Array.isArray(x.past)||x.past.some(l=>!Array.isArray(l?.ids)||l.ids.length!==2||typeof l.record!=='string'||!Number.isInteger(l.round)||!Number.isInteger(l.index)||!Array.isArray(l.tot))))return
 if([...(x.past||[]),...x.log].some(l=>l.ids.some(id=>typeof id!=='string')||l.names!=null&&(!Array.isArray(l.names)||l.names.some(n=>typeof n!=='string'))))return
 if([...(x.past||[]),...x.log].some(l=>['hits','estimate'].some(k=>l[k]!=null&&(!Array.isArray(l[k])||l[k].length!==2))))return
 if(x.units.some(u=>u.pilot!=null&&typeof u.pilot!=='string'||u.durability!=null&&typeof u.durability!=='string'||u.delegate!=null&&(typeof u.delegate.id!=='string'||!Number.isInteger(u.delegate.round))))return
 if(x.resetId&&x.resetId!==state.resetId){
  if(state.drill)try{sessionStorage.removeItem(drillReactionKey(state.drill))}catch{}
  clearBattleView()
 }
 const newResult=!!saved&&x.log.length&&x.log.at(-1).record!==state.log.at(-1)?.record&&x.round>=state.round
 if(host)try{
  const local=actionVault(uid).read(x.stamp)||JSON.parse(localStorage.getItem(scope+'/private-actions'))
  sharedKnowledge={}
  if(local&&local.stamp===x.stamp){
   const {knowledgeSnapshot,...snapshot}=local
   sharedKnowledge=knowledgeSnapshot||{}
   x=snapshot
  }
 }catch{note('本机原稿不可读，已保留公开版本')}
 const priorBattle=saved&&!offline?state:null
 if(trials.length)clearPractice();dirty=false;saved=x.stamp;state=structuredClone(x)
 for(const u of state.units)if(u.kind==='防御')Object.assign(u,{guard:true,kind:'',move:''})
 climate();chosen='';let run=++animation
 if(priorBattle&&typeof wjVitalsCinema!=='undefined')wjVitalsCinema.receive(priorBattle,state)
 if(!host){remoteArts=null;if(x.cast)points.close();exchange.sync(state,playerId);askIntel()}else publishedPoints=structuredClone(state)
 if(arena&&state.drill)for(const [i,u] of state.units.entries())if(!token(u.id))items.push({id:u.id,index:u.side*3+i%3,position:u.localPos,name:u.alias})
 if(!(openGraph?.active()&&!openGraph.editable)&&!$('sheetBody').dataset.preserveMusic&&!$('sheetBody').matches('[data-private]')&&!$('sheetBody').querySelector('[data-private]'))$('sheet').close()
 remote=false;focus=[];render()
 // A publication refreshes the local draft in render(). Do not replace its
 // preview with the first scheduled attack while the player is still aiming.
 const filmLimit=2300+wjClashCinema.extra(x.cast?.beat)
 if(x.cast&&Math.abs(Date.now()-x.cast.start)>=filmLimit)endArrow()
 if(!x.cast&&!orders.aiming()){
  const p=!host&&currentOrder(own()?.id)
  if(p&&turns.open(p)&&p.target&&['交锋','拦截'].includes(p.kind))hintArrow(p.actor,p.target,tactical.r.option(unit(p.actor),p.move))
  else if(!x.log.length&&ordered().length)hintArrow(ordered()[0].a.id,ordered()[0].b.id)
  else{endArrow();stage.stop(!x.log.length||!pairs().length)}
 }
 if(!host&&x.cast&&Math.abs(Date.now()-x.cast.start)<filmLimit&&Array.isArray(x.cast.ids)&&x.cast.ids.length===2&&x.cast.ids.every(id=>token(id))){
 try{
 let roll=reviewedRoll(x.cast.pools,x.cast.mods,x.cast.broken,x.cast.override);roll.direct=x.cast.direct
 endArrow(false);remote=true;focus=x.cast.ids;render();cue(x.cast.start,x.cast.beat);setTimeout(()=>{if(run===animation&&remote){remote=false;focus=[];stage.stop();render();note('等待主持人同步结果')}},4600);$('match').textContent=focus.map(title).join('　↔　')
 note('主持人正在结算 · 同步骰面')
 roll.labels=focus.map(title);roll.beat=x.cast.beat
 remoteArts=Array.isArray(x.cast.arts)&&x.cast.arts.length===2?knownArts(x.cast,true):castArt(focus).arts
 const elapsed=Math.max(0,Date.now()-x.cast.start)
 stage.play({...x.cast,arts:remoteArts,theme:x.cast.theme||state.theme,labels:roll.labels});dock.roll(roll,elapsed);runTray(ctx,roll,()=>run===animation,elapsed)
 return
 }catch{}
 }
 if(x.log.length){
 let last=x.log.at(-1)
 $('match').textContent=report(last)
 try{let ev=reviewedRoll(last.pools,last.mods,last.broken,last.override);ev.direct=last.direct;ev.labels=last.ids.map(title);dock.roll(ev,2200);paintTray(ctx,ev,2200)}catch{}
 }else{$('match').textContent='';dock.roll(null);paintTray(ctx,null,0)}
 if(!x.cast&&(offline||newResult||!x.log.length))mapResults()
 note(x.log.length?'第 '+x.round+' 轮 · '+x.log.length+' 组已结算，点战报查看':'已读取场景编队')
 }
 // Results are projected in this client's transparent layer. Never put a
 // selectable block of dice or log text on top of another scene item.
 function broadcastScores(log){
  if(offline)return
  stage.announce(log.slice(-3).flatMap(l=>{
   if(!l.ids.every(token)||!l.tot?.every?.(Number.isFinite))return []
   const names=l.ids.map(title)
   return [{record:recordKey(l,log.indexOf(l)),ruled:l.direct==null&&l.override!=null,sides:l.ids.map((id,k)=>({
    name:names[k]+(items.some(it=>it.id!==id&&title(it.id)===names[k])?' · '+id.slice(-4):''),
    url:(token(unit(id)?.face)||token(id)).image?.url||'',
    damage:l.hits?.[k]?.applied,down:l.hits?.[k]?.down,due:!!l.estimate?.[k]&&!l.hits?.[k],
    total:l.direct===k?'—':l.tot[k],result:l.direct!=null?(l.direct===k?'受击':'命中'):l.win<0?'平':l.win===k?'胜':'负'
   }))}]
  }))
 }
 function mapResults(log=state.log,practice=false){
  if(!offline){if(!practice)broadcastScores(log);return}
  if(!stage.report)return
  const labels=[]
  for(const u of state.units){
   if(!token(u.id))continue
   const entries=log.filter(l=>l.ids.includes(u.id)&&l.ids.every(token))
   const l=entries.at(-1),k=l?.ids.indexOf(u.id)
   const parts=[]
   if(l){
    const incoming=l.direct===k
    parts.push(incoming?'受击':(l.direct!=null?'命中':l.win<0?'平':l.win===k?'胜':'败')+' '+(l.tot?.[k]??''))
    if(l.direct==null&&l.override!=null)parts.push('主持人裁定')
    if(entries.length>1)parts[0]=resultTally(entries,u.id)
    const hit=l.hits?.[k]||l.estimate?.[k]
    if(hit?.damage)parts.push(hit.applied!=null?'实扣 '+hit.applied:(hit.estimate?'预伤 ':'伤 ')+hit.damage)
    if(hit?.down)parts.push('击倒')
   }
  // Status stays below the token even when results are cleared or targeting is active.
   if(parts.length)labels.push({id:u.id,side:u.side,ink:u.down||l&&l.win>=0&&l.win!==k?'#ff9475':'#ffe2a1',text:(practice?'试 · ':'')+parts.join(' · ')})
  }
  stage.report(labels)
 }
 async function marks(clear,id=epoch,practice=null){
  if(id!==epoch||!stage.report)return
  if(clear&&!practice){stage.announce?.();return stage.report([])}
  mapResults(!clear&&practice||state.log,!clear&&!!practice)
 }
 async function retireLegacyLabels(api,all,id){
  const old=all.filter(it=>it.type==='LABEL'&&it.metadata?.[marker]===true)
  if(id===epoch&&old.length)await api.deleteItems(old.map(it=>it.id))
 }
 async function finishQuietRound(){
  if(!host||playing||resetBusy||boothBusy||ordered().length||turnSummary().invalid.length)return
  const previous=state,id=epoch,wasDirty=dirty
  playing=true;orders.clear();endArrow();$('sheet').close()
  state=structuredClone(previous)
  state.past=turns.archive(state);state.log=[];state.round=turns.next(state);state.order=[]
  tactical.step()
  try{
   await publish()
   if(id!==epoch)return
   exchange.closeRound();undo=previous;drafts.clear();clearPractice()
   $('match').textContent='';dock.roll(null);paintTray(ctx,null,0);mapResults()
   let summary=''
   try{summary=completeReactions(previous)}catch{summary=' · 反应点换轮失败，请复核'}
   note('第 '+state.round+' 轮已结束 · 无交锋'+summary)
  }catch(e){if(id===epoch){state=previous;dirty=wasDirty;note(e.message)}}
  finally{if(id===epoch){playing=false;render()}}
 }
 async function play(write,checked=false,planRun=null){
 points.close()
 if(playing||placing||!host||boothBusy||resetBusy)return
 if(show?.persist||privateWait(selectedEncounter()))return note('请先结束等待')
 resetTransport()
 let queue=planRun?.queue.slice()||ordered(),id=epoch
 if(!queue.length)return
 if(write&&!checked&&(proposals.length||turnSummary().invalid.length))return preflight(true)
 const invalid=tactical.problem(state.units);if(invalid){note(invalid);return}
 if(write&&!learning&&!planRun)return showSequence(checked)
 sequence=planRun
 if(planRun){sequenceDraft=null;planRail(planRun.items)}
 workspace="live";orders.clear();endArrow(false);hold=fast=false;currentStep=0;totalSteps=queue.length;playing=true;chosen='';clearTimeout(timer);const run=++animation
 const priorUndo=undo,wasDirty=dirty
 const deckUse=new Map(),plannedCards=new Map()
 if(write)for(const p of queue){
  const cards=[]
  for(const [i,u] of [p.a,p.b].entries()){
   if(!hasDeck(u)||p.dir===(i?'a':'b'))continue
   const a=pointAction(p,i),index=actionSlots(u).indexOf(a)
   if(index<0||index>2)continue
   const hand=pointChoices(u,index)
   const picked=hand.find(m=>m.card===a.card&&m.name===a.move)||hand.find(m=>m.name===a.move)
   if(picked?.card==null)continue
   if(!deckUse.has(u))deckUse.set(u,{base:structuredClone(u),spent:[]})
   cards.push([u,picked.card])
  }
  plannedCards.set(p,cards)
 }
 const pointFrames=new Map(queue.map(p=>[p,pointFrame(p)]))
 const link=write&&bossAuto(bossLink?.plan?.boss)?{...bossLink}:null
 if(link){
  const {boss,bossState}=link.plan
  link.count=Math.min(link.cap,bossFollowCount(boss,bossState,unit(link.actor)?.extra?.length||0).count)
  link.more=[]
 }
 let log=[],started=false,original=null,checkpoint=null
 const buffered=[]
 function flushHits(){
  const applied=[]
  for(const {actor,v,row} of buffered.splice(0)){
   // Spend simultaneous hits on the same target cumulatively.
   const verdict={...v}
   if(verdict.mode==='apply'&&verdict.after!=null){
    const after=spendDurability(actor.durability,verdict.damage)
    if(after!=null){verdict.after=after;verdict.down=readDurability(after).value===0}
   }
   const hit=applyConfirmedHit(state.units,actor,verdict)
   if(hit){
    row.hits??=[null,null];row.hits[v.k]=hit
    applied.push({row,k:v.k,down:verdict.down})
   }
  }
  return applied
 }
 function beginRound(){
  if(started||!write)return
  started=true;exchange.closeRound();drafts.clear()
 }
 function rollback(){
  if(!original||id!==epoch||run!==animation)return
  state=original;undo=priorUndo;dirty=wasDirty;mapResults()
 }
 try{
 if(trials.length)await clearPractice()
 stage.announce?.();stage.report?.([])
 if(write){
  await openBattle()
  if(id!==epoch||run!==animation)return
  original=structuredClone(state);undo=original
  state.past=turns.archive(state);state.log=[];state.round=turns.next(state)
 }
 for(const [index,pair] of queue.entries()){
 const {a,b,extra}=pair
 if(sequence){
  const k=attackKey(pair),at=railRows.findIndex(r=>r.id===k)
  if(at>=0)railRows=railRows.filter((r,i)=>i>=at||r.id.startsWith('cue-'))
  syncRail()
  await drainCues(k,id,run)
  if(id!==epoch||run!==animation)return
 }
 let dir=pair.dir
 if(pair.generated&&link.stop){totalSteps--;continue}
 if(a.down||b.down){totalSteps--;continue}
 if(sequence){
  sequence.active=attackKey(pair)
  sequence.index=sequence.items.findIndex(row=>row.key===sequence.active)
  sequence.tail=null
 }
 if(id!==epoch)return
 if(!token(a.id)||!token(b.id))continue
 const actors=[a,b].map(u=>({...u,...((extra||pair.points)&&focusTarget(u)?{move:pointAction(pair,u===a?0:1).move,kind:pointAction(pair,u===a?0:1).kind}:{}),target:focusTarget(u),extra:[]}))
 let error=tactical.problem(actors)
 function focusTarget(u){return u===a&&dir!=='b'?b.id:u===b&&dir!=='a'?a.id:''}
 if(error){note(error);continue}
 const encounterBoss=write&&pendingBoss(pair,link||undefined)
 if(pair.generated&&!encounterBoss){totalSteps--;continue}
 const auto=!!(link&&encounterBoss)
 const reserved=write&&!learning?reactionRows().map(row=>unit(row.id)?.guard&&!unit(row.id).guardPaid?changeReaction(row,'spend'):row):[]
 const party=write&&!learning&&!pair.clock?.split&&partyDefender(pair,reserved,link?.plan.boss.reaction?link.actor:'')
 let active=encounterBoss&&!encounterBoss.passive
 const first=auto&&active&&!link.fired&&!link.stop
 const follow=first?followActions(link,pair,encounterBoss.side):[]
 const ctxHit=auto?protection(link.plan,encounterBoss.side,actors,first?follow:link.stop?[]:link.more.filter(x=>x.generated>pair.generated)):
  party?protection(null,party.side,actors,[]):null
 if(auto&&active){
  const available=bossValues(link.plan.boss,link.plan.bossState)
  if(available.d4+available.d6<3){
   link.stop=true;link.short=true;totalSteps--;continue
  }
 }
 const fresh=()=>resolve({...trayRoll(),mods:[a.mod,b.mod]})
 let e=fresh(),bossRoll,options,reacted=false
 const rollBoss=base=>{
  const {plan,side}=encounterBoss
  bossRoll=bossFirstRoll(plan.boss,plan.bossState,side,base)
  return bossRoll.roll
 }
 if(active)e=rollBoss(e)
 // A one-way attack may become a contest only by explicit GM policy. Choosing
 // either option never rerolls the attack or spends anything before publication.
 if(!pair.clock?.split&&auto&&encounterBoss.passive&&link.plan.boss.reaction){
  const bossActor=actors[encounterBoss.side],incoming=actors[1-encounterBoss.side]
  const reach=tactical.check(bossActor,incoming,tactical.r.option(bossActor,'默认攻击')).error
  const p=ctxHit.reaction=reactionOpportunity(link.plan.boss,link.plan.bossState,{
   down:readDurability(bossActor.durability)?.value===0,reach
  })
  plannedReply(p,pair,sequence?.clock)
  p.name=title(bossActor.id)+' · 首领'
  if(!p.blocked){
   let alternative
   try{alternative=rollBoss(e)}catch(error){
    if(error.code!=='BOSS_MOD_LIMIT')throw error
    p.blocked='接招修正超过上限，请手裁';p.selected=false
   }
   if(alternative){
    const version=(roll,respond)=>({respond,dir:respond?'both':dir,pools:roll.pools,mods:roll.mods,base:roll.mods.slice(),original:roll.pools.map(p=>p.slice()),
     reason:respond?bossRoll.reason+' · 反应接招':'首领受击'})
    options=[version(e,false),version(alternative,true)]
    reacted=p.selected
    if(reacted)e=alternative
   }
  }
 }else if(party){
  const p=ctxHit.reaction=partyCheck(party,actors,pair)
  plannedReply(p,pair,sequence?.clock)
  if(!p.blocked){
   options=[false,true].map(respond=>{
    const mods=e.mods.slice()
    if(respond&&p.bonus)mods[party.side]=Math.max(-99,Math.min(99,mods[party.side]+p.bonus))
    return {respond,dir:respond?'both':dir,pools:e.pools,mods,
     base:mods.slice(),original:e.pools.map(pool=>pool.slice()),
     reason:[bossRoll?.reason,p.name+(respond?' · 反应接招':' · 单向受击')].filter(Boolean).join(' · ')}
   })
   reacted=p.selected
   if(reacted&&p.bonus)e=reviewedRoll(e.pools,options[1].mods,e.broken)
  }
 }
 fast=false;currentStep++;focus=[a.id,b.id];render()
 const triggered=write&&pauseMatch(e)
 const checkEach=(!sequence||sequence.each||sequence.manualReview)&&(auto?ctxHit.policy.review:!!bossRoll)
 const marked=sequence?.before.has(sequence.active)
 const armedCheck=!!(armed||triggered||marked||sequence?.each)
 const manualCheck=armedCheck||!!(options&&ctxHit.reaction.mode==='manual'&&(!sequence||sequence.manualReview))
 if(manualCheck||checkEach){
 const text=options?options[+reacted].reason:bossRoll?.reason||(auto?'首领受击':'')
 const reason=[text,pair.generated&&'追加 '+pair.generated,triggered&&pauseLabel(),marked&&'公布前停'].filter(Boolean).join(' · ')||'预约复核'
 if(triggered&&!pauseRule().repeat)setPause(null)
 const context=ctxHit||(sequence?protection(null,0,actors,[]):null)
 const picked=await reviewOnce(e,reason,reacted?'both':dir,context,options,marked||sequence?.each||sequence?.manualReview&&!sequence?.dockReview)
 if(id!==epoch||run!==animation)return
 if(!picked){
  if(encounterBoss)bossLink=null
  note('已中断本组')
  if(auto||party){if(link)link.stop=true;break}
  continue
 }
 if(options)reacted=!!picked.respond
 e=picked;drawGuide()}
 if(reacted){dir='both';if(!party)active=true;actors[party?party.side:encounterBoss.side].move='默认攻击'}
 else if(options&&!party)bossRoll=null
 const direct=directWinner(dir,e.override)
 if(direct!=null){e.override=direct;e.win=direct}
 let ties=0
 while(e.win<0&&e.override==null&&ties<100){
  ties++
  if(!bossRoll)e=reviewedRoll(trayRoll().pools,e.mods,e.broken)
  else{
   const next=rollBoss(fresh())
   const context=reacted?{...ctxHit,reaction:null}:ctxHit
   e=checkEach||armed||pauseMatch(next)?await reviewOnce(next,'平局重投 · '+bossRoll.reason+(reacted?' · 接招只扣一次':''),
    dir,context):next
   if(id!==epoch||run!==animation)return
   if(!e){bossLink=null;break}
  }
 }
 if(!e){if(auto||party){if(link)link.stop=true;break}continue}
 if(auto&&e.ruling?.stop)link.stop=true
 const impact=tactical.impact(actors[0],actors[1],e,dir)
 let verdict=(auto||e.ruling?.delta)&&bossDamage(ctxHit||protection(null,0,actors,[]),e.win,e.tot[e.win],e.ruling)
 if(verdict){
  const k=verdict.k
  if((actors[k].durability||'')!==([a,b][k].durability||''))throw Error('耐久已改变，未执行本击')
  impact.hits[k].damage=String(verdict.damage)
  impact.text=title(focus[k])+(verdict.mode==='manual'?' 预计受伤 ':' 受伤 ')+verdict.damage+(verdict.down?' · 击倒':'')
 }
 if(dir!=='both'&&e.win===(dir==='a'?0:1))e.direct=1-e.win
 // The comparison stays on the original roll. Only damage uses the losing dice at one.
 let fallback=null
 if(dir==='both'&&e.win>=0&&!learning){
  const loser=1-e.win,hp=readDurability(actors[loser].durability||'')
  const overflow=hp?Number(impact.hits[loser].damage)-hp.value:0
  if(overflow<5){
   const numeric=bossRoll&&encounterBoss?.side===loser?bossRoll.numeric||0:0
   const floorPower=Math.max(0,e.keep[loser].length+e.mods[loser]-numeric)
   const reply=tactical.impact(...actors,{win:loser,tot:[floorPower,floorPower]},dir)
   fallback=auto?bossDamage(ctxHit,loser,floorPower):fieldHit(actors,reply,loser)
   impact.hits[e.win]={...reply.hits[e.win],floorPower,damage:String(fallback?.damage??reply.hits[e.win].damage)}
  }
 }
 $('match').textContent=title(a.id)+'　'+(dir==='both'?'↔':dir==='a'?'→':'←')+'　'+title(b.id)
 note((write?'正式':'试掷')+'　'+(log.length+1)+' / '+queue.length)
 await stage.open()
 if(id!==epoch||run!==animation)return
 let cast={...castArt(focus,pair),pointFrame:pointFrames.get(pair)||pointFrame(pair),direct:e.direct,hits:impact.hits,ids:focus.slice(),mods:e.mods,pools:e.pools,override:e.override??null,broken:e.broken||[-1,-1],dir,start:Date.now()}
 if(reacted)cast.arts[party?party.side:encounterBoss.side]={label:'接招',kind:'交锋',motif:'素描'}
 const beat=wjClashCinema.prepare(pair,e.win)
 if(beat){cast.beat=beat;e.beat=beat}
 if(write&&!offline)await publish(cast)
 if(id!==epoch||run!==animation)return
 if(!offline)beginRound()
 const filmStart=beat?cast.start:Date.now(),elapsed=Math.max(0,Date.now()-filmStart)
 cue(filmStart,beat);stage.play({...cast,labels:focus.map(title),start:filmStart})
 e.labels=focus.map(title);dock.roll(e,elapsed);if(!await runTray(ctx,e,()=>epoch===id&&run===animation&&!fast,elapsed)){if(epoch!==id||run!==animation)return;dock.roll(e,2200+wjClashCinema.extra(beat));paintTray(ctx,e,2200)}
 stage.stop(false)
 if(!token(a.id)||!token(b.id))continue
 let summary=(e.audit||'')+focus.map((i,k)=>e.direct===k?title(i)+' · 未对拼':title(i)+'〈'+cast.arts[k].label+'〉'+' ['+e.pools[k].map((v,j)=>e.broken?.[k]===j?'×'+v:v).join(' ')+'] '+equation(e,k,2000)).join('　/　')+'　'+(e.direct!=null?title(focus[e.win])+' 单向命中':e.win<0?'平局':title(focus[1-e.win])+' 失败')
 summary+=(ties?' · 再投 '+ties+' 次':'')+(impact.text?' · '+impact.text:'')
 log.push({...(beat?{beat}:{}),...(pair.points||extra?{points:pair.points||[dir==='a'?extra.id:'',dir==='b'?extra.id:'']}:{}),direct:e.direct,estimate:impact.hits,pointFrame:cast.pointFrame,record:crypto.randomUUID(),dir,arts:cast.arts,ids:focus.slice(),names:focus.map(title),win:e.win,tot:e.tot,summary,mods:e.mods,pools:e.pools,override:e.override??null,broken:e.broken||[-1,-1]})
 if(write){
 // Restore the last completed exchange if the final map write fails.
 checkpoint=structuredClone(state)
 const payGuard=state.units.filter(u=>u.guard&&!u.guardPaid)
 for(const u of payGuard)u.guardPaid=true
 const pauseHit=hold||sequence?.after.has(sequence.active)
 if((pauseHit||armedCheck)&&verdict)verdict={...verdict,mode:'manual',after:null,down:false,desc:'暂停 · 待裁'}
 if(!auto&&!verdict&&!learning&&!manualCheck&&!checkEach&&!pauseHit&&!e.ruling?.defer)
  verdict=fieldHit(actors,impact,e.win)
 if(verdict?.mode==='apply'&&actors[verdict.k].durability!==[a,b][verdict.k].durability)throw Error('耐久已改变，未执行本击')
 state.log=log.slice()
 for(const [k,actor] of [a,b].entries())if(impact.hits?.[k]&&actor.guard)delete actor.guard
 if(verdict)buffered.push({actor:[a,b][verdict.k],v:verdict,row:log.at(-1)})
 if(fallback&&(verdict?.mode!=='manual')&&!pauseHit&&!armedCheck&&!e.ruling?.defer&&(auto||!manualCheck&&!checkEach))
  buffered.push({actor:[a,b][fallback.k],v:fallback,row:log.at(-1)})
 // Independent opposing attacks show sequentially, then apply HP together.
 const nextPair=queue[index+1]
 const waiting=pair.clock?.parallel&&!pauseHit&&!first&&!armedCheck&&!manualCheck&&!checkEach&&
  nextPair?.clock?.parallel&&nextPair.clock.speed===pair.clock.speed&&
  !nextPair.a.down&&!nextPair.b.down&&token(nextPair.a.id)&&token(nextPair.b.id)
 const applied=waiting?[]:flushHits()
 if(first){
  link.fired=true
  if(!link.stop){
   link.more=follow.filter(x=>!x.a.down&&!x.b.down)
   queue.splice(index+1,0,...link.more)
   totalSteps+=link.more.length
  }
 }
 for(const [u,card] of plannedCards.get(pair)||[]){
  const {base,spent}=deckUse.get(u),copy=structuredClone(base)
  spent.push(card)
  sixCards(copy,state.resetId,tactical.rawOptions(u)).deal(Math.min(3,actionSlots(base).length),spent)
  u.six=copy.six
 }
 if(!pair.generated)consumePoints(pair)
 if(applied.some(x=>x.down)||auto&&link.stop){
  for(let j=queue.length-1;j>index;j--){
   const q=queue[j]
   if(q.a.down||q.b.down||q.generated&&link?.stop){queue.splice(j,1);totalSteps--}
  }
 }
 if(currentStep===totalSteps&&!pairs().length&&!learning)tactical.step()
 render()
 await publish()
 if(id!==epoch||run!==animation)return
 checkpoint=null
 if(payGuard.length&&reserved.length)saveReactionTurn(original,reserved)
 if(typeof wjVitalsCinema!=='undefined'&&wjVitalsCinema.commit(actors,[a,b],log.at(-1),null,true))inspect()
 beginRound()
 if(party){
  const {row}=party,p=ctxHit.reaction
  let decision=p.blocked||'保留反应点'
  if(reacted){
   const rows=reactionRows()
   const current=rows.find(r=>r.id===row.id)
   if(JSON.stringify(current)!==JSON.stringify(row))throw Error('反应名册已变化，已结算本击，请手动扣点')
   const next=changeReaction(row,'respond')
   saveReactionTurn(original,rows.map(r=>r===current?next:r))
   decision='接招 · 余 '+partyOpportunity(next).left+' / '+p.max
  }
  if(!state.drill)logPerformance('反应点',p.name+' · '+decision)
 }
 if(encounterBoss){
  const {plan,side}=encounterBoss
  bossLink=null
  if(!bossBackups.has(original))bossBackups.set(original,{plan,before:structuredClone(plan.bossState),hits:new Set()})
  const backup=bossBackups.get(original)
  const label=pair.generated?'追加 '+pair.generated+' · ':''
  const audit=e.audit||Object.values(e.ruling||{}).some(Boolean)
  const message=label+(reacted?party?'对方接招 · ':'接招 · ':'')+(active?'正式拼点 '+e.tot[side]:'单向受击')+' · '+(audit?'主持人已干涉':'已确认')+(verdict?' · '+title(focus[verdict.k])+' '+verdict.desc:'')
  const end=active?bossStep(plan.boss,bossRoll.state,{type:'finish',message,reacted:reacted&&!party}):structuredClone(plan.bossState)
  if(!active)end.history=['轮 '+end.round+' · '+(ctxHit?.reaction?.blocked?ctxHit.reaction.blocked+' · ':'')+message,...end.history].slice(0,40)
  if(auto&&plan.boss.reaction)link.reactionCommitted=true
  rememberBoss(plan,plan.boss,end)
  backup.after=JSON.stringify(end)
  backup.hits.add(log.at(-1).record)
  logPerformance('首领拼点',plan.name+' · '+message)
 }
 if(!learning&&!state.drill)for(const {row,k} of applied){
  try{keepHit(row,k)}catch{note('本机履历保存失败')}
 }
 await marks(false,id)
 }else{trials=log;clearTrial.hidden=false;inspect();await marks(false,id,trials)}
 if(id!==epoch)return
 $('match').textContent=write?report(log.at(-1)):summary
 if(sequence){
  const remaining=queue.slice(index+1)
  const keys=new Set(remaining.map(attackKey))
  railRows=railRows.filter(r=>r.id.startsWith('cue-')||keys.has(r.id))
  const inserted=remaining.filter(p=>p.generated&&!railRows.some(r=>r.id===attackKey(p)))
  railRows.unshift(...inserted.map(p=>({id:attackKey(p),type:'追加',label:title(p.a.id)+' / '+title(p.b.id)})))
  syncRail()
  sequence.tail=remaining
  sequence.link=link
  if(sequence.after.has(sequence.active)){hold=true;sequence.manualReview=true}
 }
 if(hold&&(sequence||currentStep<totalSteps)){
  pauseReel()
  await new Promise(ok=>{
   resume=ok;updateBoard();paintLayers();inspect()
   if(sequence)showSequence()
  })
  resume=null
  if(run!==animation)return
  if($('sheetBody').querySelector('.seqDesk'))$('sheet').close()
  // A GM ruling can knock out the only remaining actor while the queue is paused.
  if(write&&queue.slice(index+1).some(q=>q.a.down||q.b.down)){
   const beforeResume=structuredClone(state)
   for(const u of state.units)if(u.down)cancelDownActions(state.units,u)
   for(let j=queue.length-1;j>index;j--)if(queue[j].a.down||queue[j].b.down){
    queue.splice(j,1);totalSteps--
   }
   if(currentStep===totalSteps&&!pairs().length&&!learning)tactical.step()
   try{await publish()}catch(err){if(run===animation)state=beforeResume;throw err}
   if(run!==animation)return
  }
 }
 }
 if(sequence&&currentStep===totalSteps&&log.length)await drainCues(null,id,run)
 if(buffered.length&&id===epoch&&run===animation){flushHits();await publish()}
 if(write&&!log.length&&original){rollback();if(started)await publish();note(link?.short?'不足三骰 · 本轮未结算，请手裁':'本轮未结算 · 保留原编排');return}
 if(link?.reactionCommitted&&currentStep===totalSteps&&!pairs().length&&!link.short){
  const {plan}=link
  const next=bossStep(plan.boss,plan.bossState,{type:'round',automatic:true})
  rememberBoss(plan,plan.boss,next)
  bossBackups.get(original).after=JSON.stringify(next)
  logPerformance('首领回合',plan.name+' · '+next.history[0])
 }
 const reactionReport=write&&log.length&&currentStep===totalSteps&&!pairs().length&&!link?.short?completeReactions(original):''
 note(write?'结算完成 · '+log.length+' 组'+(offline?' · 单机':' · 已播报')+(link?.short?' · 首领不足三骰，剩余动作请手裁':'')+reactionReport:'试掷完成 · 未发布')
 }catch(err){if(checkpoint&&id===epoch&&run===animation){state=log.length===1?original:checkpoint;if(log.length===1)undo=priorUndo;mapResults()}else if(!started)rollback();if(id===epoch)note('结算中断 · '+err.message)}
 finally{if(run===animation){if(link)bossLink=null
 if(sequence&&$('sheetBody').querySelector('.seqDesk'))$('sheet').close()
 railRows=[];syncRail();sequence=null;stage.stop();playing=false;hold=false;resume=null;focus=[];render()}}
 }
 function visible(it){return (it.type==='IMAGE'||it.type==='LABEL'&&(it.metadata?.[key+'/stand-in']||it.metadata?.[key+'/monster']))&&it.visible!==false&&!['MAP','FOG'].includes(it.layer)}
 function sceneItems(all){
 fronts?.collect(all)
 tactical.collect(all)
 items=all.filter(visible);render()
 }
 async function init(){
 subtitles.clear()
 sequence=null;sequenceDraft=null;timingRound='';pendingCues=[];railRows=[];flash=null;clearTimeout(flashTimer);stage.rail?.([]);localRail?.([]);railSerial=''
 cloud.reset()
 clues.reset();resetTransport();remoteArts=lens=publishedPoints=null;sharedKnowledge={};clearTimeout(intelTimer)
 hoverUnit='';stage.routes?.(null)
 fronts?.reset()
 stopReel()
 resetBusy=false;root.inert=false;clearTimeout(deselectTimer);stage.announce?.();stage.report?.([])
 bossLink=null;playheads.clear();cueHistory=[];rehearsal=null;cueRetry=null;cuePreview=null;cuePlan=null;clearTimeout(rehearsalTimer)
 orders.clear();lastSelected='';targetPick='';drafts.clear();revision=0;pending=new Set();dirty=false;proceed?.();armed=false;boothBusy=false;boothMessage='';closedScene=null;show=null;music.reset();let id=++epoch;animation++;aimActive=false;stage.climate(null);resume?.();resume=null;exchange.reset();playerId=connection='';undo=null;sounds.forEach(clearTimeout);sounds=[];remote=hold=fast=false;stage.stop();clearTimeout(timer);unsub?.();unsub=null
 playing=false;saved='';chosen='';state={units:[],log:[],round:0};items=[];uid='';host=offline;focus=[];$('live').checked=false
 trials=[];clearTrial.hidden=true;inspected='';dock.roll(null);$('sheet').close();render();paintTray(ctx,null,0)
 try{
 if(offline){
 host=!passengerDemo;uid=villageRun?'demo-village'+take:learning?'demo-training':host?'demo':'demo-player';loadBook();clues.start();items=people.map((p,index)=>({id:'demo'+index,index,name:p.name,position:{x:p.x,y:p.y}}))
 state.units=items.map((p,i)=>({id:p.id,mod:people[i].mod,side:+(i>=3),target:'demo'+(i+3)%6,fx:'',motif:motifs[[1,2,3,4,5,0][i]],move:['持握雷霆 · 远程','余音 · 远程','远程攻击','远程攻击','远程攻击','远程攻击'][i]}))
 if(arena)for(const [i,u] of state.units.entries()){
  u.target='';u.skill=u.move==='远程攻击'?'':u.move;u.move='';u.motif=''
  u.durability=['24/24','14/24','19/24','3｜3','3｜1','3｜3'][i]
  u.condition=['护盾','潮湿、隐秘','','虚弱','燃烧×2、流血',''][i]
 }
 if(villageRun){
  // A separate local rehearsal uses the same importer and room controls as the GM.
  items=items.slice(0,3);state.units=state.units.slice(0,3)
  if(!sessionBook.encounters?.length)persistBook(mergeScript(villageExercise,sessionBook,motifs).next)
  boothMessage='调用怪物 → 按步骤登场。开战后执行，等第 4 步交锋结算再确认仪式。'
 }
 if(learning){items[3].position.x=items[0].position.x+140;items=items.filter(p=>[0,3].includes(p.index));state.units=state.units.filter(x=>token(x.id));for(let u of state.units){u.target='';u.move=''}}
 render();note(host?'独立演示 · 先选招再连线，试掷不改记录':'乘客演示 · 选择自己的角色后声明行动')
 if(!learning)try{
  const loaded=JSON.parse(localStorage.getItem(key))
  if(host)try{items.push(...casts().restoreLocal(loaded))}catch{}
  apply({[key]:loaded})
 }catch{}
 if(!learning&&host)restorePlayhead()
 if(learning)note('练习场 · 随时可以退出')
 const screen=new URLSearchParams(location.search).get('view')
 if(screen==='plan')planOrder()
 if(screen==='tools')openCatalogue()
 if(screen==='script'&&host&&!learning){workspace='config';paintStudio();inspect();openScript(true)}
 if(screen==='sample'&&host&&!learning){workspace='config';paintStudio();inspect();packageDesk(true)}
 return
 }
 if(!await obr.scene.isReady()){note('等待场景');return}
 let [role,all,pid,m,cid]=await Promise.all([obr.player.getRole(),obr.scene.items.getItems(),obr.player.getId(),obr.scene.getMetadata(),obr.player.getConnectionId(),exchange.connect()])
 if(id!==epoch)return
 playerId=pid;connection=cid
 host=role==='GM';if(pid&&obr.room.id)uid=obr.room.id+'/'+pid;loadBook();clues.start()
 if(host&&all.some(it=>it.metadata?.[marker]===true))try{await retireLegacyLabels(obr.scene.items,all,id)}catch{note('旧版结果未能清理')}
 try{const local=await obr.scene.local.getItems()
 await retireLegacyLabels(obr.scene.local,local,id)
 let stale=local.filter(x=>x.metadata?.[spawnTag]===true||x.type==='CURVE'&&x.metadata?.[tag]===true)
 if(stale.length)await obr.scene.local.deleteItems(stale.map(x=>x.id))}catch{}
 if(id!==epoch)return
 await tactical.grid();if(id!==epoch)return
 sceneItems(all);note(host?'编队后点地图棋子，选招再点敌人':'等待主持人发布编队')
 music.receive(m);readShow(m,true);apply(m);restorePlayhead();cloud.start(scope)
 obr.player.getSelection().then(ids=>{if(epoch===id&&!lastSelected)mapSelect(ids)}).catch(()=>{})
 unsub=obr.scene.onMetadataChange(meta=>{if(epoch===id){cloud.receive(meta);music.receive(meta);readShow(meta);apply(meta)}})
 }catch(e){note('场景读取失败 · '+e.message)}
 }
 $('assign').onclick=chooser;$('mine').onclick=personal
 $('saveTeam').onclick=()=>publish().catch(e=>note(e.message))
 $('live').onchange=()=>{clearTimeout(timer);if($('live').checked)publish().catch(e=>note(e.message))}
 function toggleClashMap(){
 preview=!preview
 $('lines').title=preview?'隐藏地图箭头':'显示地图箭头'
 $('lines').setAttribute('aria-pressed',String(preview))
 if(!preview)endArrow()
 openGraph?.paintToggle()
 syncClashMap()
 }
 $('lines').onclick=toggleClashMap
 $('practice').onclick=()=>play(false);$('settle').onclick=()=>play(true)
 $('removeMarks').textContent='收起播报'
 $('removeMarks').onclick=()=>marks(true).then(()=>note('已收起本机结果，战报保留')).catch(e=>note(e.message))
 $('removeMarks').textContent='收起结果'
 $('recap').onclick=()=>{
 let area=box('最近一轮 · 公开结果')
 const stats=wjRoundSummary(state,resultNames,{busy:!!(playing||remote)})
 if(stats)wjRoundPanel(area,'sheet')(stats)
 for(let l of state.log)area.append(clashReportRow(reportEntry(l)))
 if(!state.log.length){area.textContent='暂无结算';return}
 let msg=['【外境 · 第 '+state.round+' 轮】',...(stats?[stats.groups+' 组 · 实扣 '+stats.applied+' · 击倒 '+stats.downs+' · 待裁 '+stats.pending]:[]),...state.log.map((l,j)=>(j+1)+'. '+report(l))].join('\n')
 let copy=act('复制 QQ 战报',async()=>{
 try{await navigator.clipboard.writeText(msg);copy.textContent='已复制，可粘贴到 QQ'}
 catch{let field=document.createElement('textarea');field.readOnly=true;field.value=msg;area.append(field);field.select();copy.textContent='请按 Ctrl+C 复制';copy.disabled=true}
 })
 copy.className='wj-seal-pill'
 area.append(copy)
 }
 if(offline){$('removeMarks').hidden=true;$('saveTeam').textContent='本机保存';$('settle').textContent='本机结算';$('live').parentNode.hidden=true;$('lines').hidden=true}
 else{
 obr.scene.items.onChange(sceneItems);obr.scene.onReadyChange(init)

 }
 legacy.remove();init()
}




