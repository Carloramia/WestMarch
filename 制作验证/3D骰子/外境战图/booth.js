// Local inspector view. The room controller validates and executes every command.
const stageBroadcastOps=new Set(['cinema','subtitlePlay','subtitleStop','scene','fire','clear','bed','song','pause','stop','embers','beginBattle','beginStory','end','playStep','playGroup','confirmStep','releaseLine','fx','intro'])
// The directory only selects a step. All playback still uses the existing host controls.
function mountCueDesk(bar,picker){
 const q=s=>bar.querySelector(s)
 bar.insertAdjacentHTML('afterbegin',`
  <div class="cueHead">
   <span class="cueMode"></span><span class="cueOrdinal"></span>
   <button type="button" class="cueBrowse" aria-expanded="false" aria-controls="cueDirectory">
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M1 3h2m2 0h10M1 8h2m2 0h10M1 13h2m2 0h10"/></svg>目录
   </button>
  </div>
  <div class="cueTrack" aria-hidden="true"></div>
  <div id="cueDirectory" hidden>
   <input class="cueSearch" type="search" aria-label="查找步骤" placeholder="按名称查找或输入步数">
   <div class="cueMatches"></div>
   <div class="cueHelp" role="status"></div>
  </div>`)
 const mode=q('.cueMode'),ordinal=q('.cueOrdinal'),track=q('.cueTrack'),trail=q('.cueTrail')
 const browse=q('.cueBrowse'),directory=q('#cueDirectory'),find=q('.cueSearch'),list=q('.cueMatches'),hint=q('.cueHelp')
 const title=document.createElement('span'),now=document.createElement('div'),following=document.createElement('div')
 now.className='cueNow';title.setAttribute('aria-hidden','true')
 picker.before(now);now.append(title,picker)
 following.className='cueFollowing';q('.cuePick').after(following)
 let plan,at=-1,context,stamp
 const num=n=>String(n).padStart(2,'0')
 function close(returnFocus=false){
  directory.hidden=true;browse.setAttribute('aria-expanded','false')
  find.value='';stamp=null;list.replaceChildren()
  if(returnFocus)browse.focus()
 }
 function filter(){
  const word=find.value.trim().toLowerCase(),index=/^\d+$/.test(word)?Number(word)-1:null
  const terms=word.split(/\s+/)
  let count=0
  for(const [i,row] of Array.from(list.children).entries()){
   row.hidden=index===null?!terms.every(t=>plan.steps[i].toLowerCase().includes(t)):i!==index
   if(!row.hidden)count++
  }
  hint.textContent=!count?'未找到步骤':plan.rehearsal?'选步后暂停试演':'只切换待播步骤，不会播出'
 }
 function renderDirectory(){
  const key=JSON.stringify(plan.steps)
  if(stamp!==key){
   stamp=key;list.replaceChildren()
   plan.steps.forEach((step,i)=>{
    const row=document.createElement('button'),n=document.createElement('span')
    row.type='button';row.dataset.i=i;n.textContent=num(i+1)
    const prefix=step.match(/^(\d+)\s*·\s*(.+)$/u)
    row.append(n,prefix&&Number(prefix[1])===i+1?prefix[2]:step);row.title=step;list.append(row)
   })
   filter()
  }
  for(const row of list.children)row.setAttribute('aria-current',Number(row.dataset.i)===at?'step':'false')
 }
 browse.onclick=()=>{
  if(!directory.hidden){close(true);return}
  if(!plan||picker.disabled)return
  directory.hidden=false;browse.setAttribute('aria-expanded','true')
  renderDirectory();find.focus()
  list.scrollTop=Math.max(0,(list.children[at]?.offsetTop||0)-32)
 }
 find.oninput=filter
 list.onclick=e=>{
  const row=e.target.closest('button')
  if(!row||picker.disabled||directory.hidden)return
  picker.value=row.dataset.i;close(true);picker.onchange()
 }
 directory.onkeydown=e=>{
  if(e.isComposing)return
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close(true);return}
  const matches=[...list.querySelectorAll('button:not([hidden])')]
  if(e.target===find&&e.key==='Enter'&&matches.length===1){e.preventDefault();matches[0].click()}
  if(matches.length&&['ArrowUp','ArrowDown'].includes(e.key)){
   e.preventDefault()
   const n=matches.indexOf(e.target)+(e.key==='ArrowUp'?-1:1)
   if(n<0)find.focus();else matches[Math.min(n,matches.length-1)].focus()
  }
 }
 return state=>{
  plan=state?.encounter
  const audition=plan?.rehearsal,preview=plan?.preview
  const newContext=JSON.stringify([plan?.id,state?.workspace,!!audition])
  if((newContext!==context||picker.disabled||state?.review)&&!directory.hidden)close()
  context=newContext
  if(!plan)return
  at=audition?.index??plan.index
  const n=plan.steps.length,done=at>=n,prep=state.workspace==='config'
  const alert=plan.retry||plan.summary?.error
  bar.dataset.cueMode=preview?'preview':done?'done':alert?'warning':prep?'prep':'live'
  mode.textContent=preview?'本机试演':plan.deskOnly?(done?'提词结束':plan.waiting?'等待回应':'本机提词'):plan.waiting?'等待回应':plan.autoUntil?'对白连播':plan.confirming?'确认播出':done?'已播完':plan.retry?'待补播':alert?'待核对':prep?'编排预览':state.battle?'全桌待播':state.wrapped?'收场后待机':plan.mode==='story'?'演出待机':'尚未开战'
  ordinal.textContent=num(Math.min(n,at+1))+' / '+num(n)
  track.style.setProperty('--mark',100*(done?1:(at+.5)/n)+'%')
  track.style.setProperty('--tick',100/Math.max(1,Math.min(24,n))+'%')
  browse.disabled=picker.disabled
  if(!directory.hidden)renderDirectory()
  const label=done?'重新选步':plan.steps[at]
  title.textContent=label;now.title=label+' · '+plan.name
  const note=plan.retry?'阶段已同步 · 待补播 '+plan.steps[plan.index]:plan.last?(plan.deskOnly?'上次提词 · ':'上次播出 · ')+plan.last:plan.name
  const text=preview?preview.replace(/^\d+ \/ \d+\s+/,''):note
  if(trail.textContent!==text)trail.textContent=text
  trail.title=plan.name
  // The rehearsal label includes the stand-in name. Show it only once.
  if(audition){
   if(trail.parentElement!==now)now.prepend(trail)
  }else if(trail.parentElement!==bar)q('.cuePick').before(trail)
  title.hidden=!!audition
  following.hidden=done
  following.textContent=at+1<n?'下一步　'+plan.steps[at+1]:'本步收束'
  following.title=following.textContent
 }
}

function makeBooth(node,send){
 const box=document.createElement('div')
 box.className='booth';box.hidden=true
 node.querySelector('.personal').before(box)
 box.innerHTML=`<div class="boothBar"><b>当前</b><span class="liveName"></span><button data-op="layout">布局</button></div>
 <div class="layoutOpts" hidden><div>骰池 <select class="poolMode"><option value="mini">简报</option><option value="full">完整</option><option value="off">收起</option></select></div><label>执行防连点 <select class="goGuard"><option value="0">关闭</option><option value="300">0.3 秒</option><option value="500">0.5 秒</option><option value="1000">1 秒</option></select></label><div class="choices"></div></div>
 <div class="battleBar boothRow"><strong></strong><button data-op="editEncounter">遭遇编排</button><button data-op="pauseGroup">组后暂停</button><button data-op="skipGroup">快进</button><button class="goCue" data-op="beginStory">开始演出</button><button class="goCue" data-op="beginBattle">开战</button><button data-op="end">结束战斗</button></div>
 <div class="boothRow encounterBar" hidden><div class="cueTrail" aria-live="polite"></div><div class="cuePick"><button class="cueBack" aria-label="上一步">‹</button><select class="encounterSteps" aria-label="遭遇步骤"></select><button class="cueNext" aria-label="下一步">›</button></div><div class="cueMemo" hidden></div><div class="cueBrief"><button type="button" aria-expanded="false" aria-controls="cueBreakdown"></button><div id="cueBreakdown" hidden></div></div><div class="auditionPrefs" hidden><select aria-label="试演每步时长"><option value="1">每步 1 秒</option><option value="3" selected>每步 3 秒</option><option value="6">每步 6 秒</option><option value="10">每步 10 秒</option></select><label><input type="checkbox">待复查时停步</label></div><button data-op="rehearsePlan" hidden>整场试演</button><button data-op="toggleRehearsal" hidden>停在本步</button><button data-op="stopStepPreview" hidden>返回现场</button><button data-op="previewStep">试演</button><button class="goCue" data-op="playStep">执行</button><button data-op="skipRetry" hidden>跳过补播</button></div>
 <div class="onAir" role="status"></div>
 <details open><summary>舞台　/　手动</summary>
 <div class="boothRow"><select class="weather"></select><button data-op="scene">布景</button><button data-op="clear">清景</button></div>
 <div class="boothRow weatherShortcuts"></div>
 <div class="faders"></div>
 <div class="boothRow"><select class="frontType" aria-label="天气类型"></select><select class="frontMap" aria-label="天气范围"></select></div>
 <div class="windBank" hidden></div>
 <div class="boothRow"><select class="actor" aria-label="特效起点或登场棋子"></select><button data-op="follow">取选中</button></div>
 <div class="boothRow"><input class="caption" maxlength="44" placeholder="登场台词，可留空" aria-label="登场台词"><button data-op="intro">登场</button></div>
 <div class="fxKeys"></div>
 <div class="boothRow embersRow"><select class="emberMode" aria-label="Embers 效果"></select><select class="emberTarget" aria-label="特效落点"></select><button data-op="embers" title="以上方人物为起点，需启用 Embers">联动播放</button></div></details>
 <details open><summary>留声机　/　环境声</summary>
 <div class="boothRow"><select class="songs"></select><button data-op="song">播放</button><button data-op="pause">暂停</button><button data-op="stop">停止</button></div>
 <div class="boothRow"><select class="ambience"></select><button data-op="bed">换环境声</button><button data-op="mix">音量 / 曲库</button></div></details>
 <details open><summary>预设　/　场次</summary>
 <div class="boothRow"><select class="slots"></select><button data-op="next">下一场</button><button class="goCue" data-op="fire">开演</button></div>
 <div class="cueInfo"></div><div class="boothRow">另存开场效果<select class="opening"><option value="">无特效</option></select></div><div class="boothRow"><button data-op="store">存为新场次</button><button data-op="edit">编辑场次</button></div></details>
 <details open class="review"><summary>对拼干涉　/　试验</summary><button data-op="arm">下一组复核</button><div class="reviewDice"></div></details>`
 const ruling=outcomeDesk(box,sendOp)
 const q=s=>box.querySelector(s),groups=[...box.querySelectorAll('details:not(.ruling)'),box.querySelector('.ruling')]
 const controls=q('.windBank'),kind=q('.frontType'),region=q('.frontMap')
 for(const v of climateTypes)kind.add(new Option(v==='关闭'?'天气关':v,v))
 for(const v of Object.keys(emberModes))q('.emberMode').add(new Option('Embers · '+v,v))
 const wind={}
 for(const [id,label,max,n] of [['angle','风向',360,95],['wind','风速',100,45],['density','密度',100,55]]){
  const row=document.createElement('label'),r=document.createElement('input'),o=document.createElement('output')
  r.type='range';r.max=max;r.value=n;r.setAttribute('aria-label',label);wind[id]=r
  r.oninput=()=>o.textContent=r.value+(max===360?'°':'%');r.oninput()
  row.append(label,r,o);controls.append(row)
 }
 kind.onchange=()=>controls.hidden=kind.value==='关闭'
 box.front=()=>skyConfig({kind:kind.value,map:region.value==='@screen'?'':region.value,screen:region.value==='@screen',angle:wind.angle.value,wind:wind.wind.value,density:wind.density.value})
 const navigatorPanel=guideBooth(box,groups)
 let view,owner='',layout={},rev='',locked=false
 const go=q('[data-op=playStep]'),guard=q('.goGuard')
 let guardTimer,guardUntil=0
 function paintGo(){
  const plan=view?.encounter,remaining=guardUntil-performance.now()
  const blocked=remaining>0
  go.classList.toggle('guarding',blocked)
  go.disabled=blocked||locked||!plan||!!plan.blocked||!!plan.waiting||!!plan.autoUntil||!!plan.confirming||view.workspace!=='live'||plan.index>=plan.steps.length||(plan.deskOnly?!!view.battle||view.ruling.playing:!view.battle||!!view.ruling.block)
  go.title=blocked?'防连点保护中':plan?.deskOnly?'仅推进主持人记录，不向玩家播出':!view?.battle?(plan?.mode==='story'?'请先开始演出':'请先开战'):view.ruling.block||'切换至选定步骤'
  clearTimeout(guardTimer)
  if(blocked)guardTimer=setTimeout(paintGo,Math.ceil(remaining))
 }
 guard.onchange=()=>{layout.guard=+guard.value;guardUntil=0;paintGo();prefs()}
 const prefs=()=>{try{localStorage.setItem('wm:booth/'+owner,JSON.stringify(layout))}catch{}}
 function paintLayout(){
 node.dataset.pool=layout.pool||'mini'
 q('.poolMode').value=node.dataset.pool
 for(let [k,sel] of Object.entries({mine:'.personal',inspect:'.inspect',reports:'.reports'})){
 let el=node.querySelector(sel);el.hidden=!(layout[k]??(k!=='mine'))
 if(k==='reports')el.previousElementSibling.querySelector('b').hidden=el.hidden
 }
 groups.forEach((g,i)=>{const required=i===3&&view?.review;g.hidden=!required&&layout['hide'+i]===true;g.open=!!required||!layout['fold'+i]});navigatorPanel.layout()
 }
 function setup(){
 try{layout=JSON.parse(localStorage.getItem('wm:booth/'+owner)||'{}')||{}}catch{layout={}}
 guard.value=String([0,300,500,1000].includes(layout.guard)?layout.guard:500);guardUntil=0
 q('.choices').replaceChildren()
 for(let [k,text] of [['mine','我的能力'],['inspect','选中单位'],['reports','战报'],['hide0','舞台'],['hide1','音乐'],['hide2','预设'],['hide3','干涉'],['hide4','战况']]){
 let wrap=document.createElement('label'),check=document.createElement('input')
 check.type='checkbox';check.checked=k.startsWith('hide')?!layout[k]:layout[k]??(k!=='mine')
 check.onchange=()=>{layout[k]=k.startsWith('hide')?!check.checked:check.checked;paintLayout();prefs()}
 wrap.append(check,text);q('.choices').append(wrap)
 }
 paintLayout()
 }
 groups.forEach((g,i)=>g.ontoggle=()=>{if(!owner||box.classList.contains('onePane'))return;layout['fold'+i]=!g.open;prefs()})
 function mode(value){layout.pool=value;paintLayout();prefs();node.querySelector('.fold').textContent=({full:'骰池 · 完整',mini:'骰池 · 简报',off:'骰池 · 收起'})[value]}
 q('.poolMode').onchange=e=>mode(e.target.value)
 function options(sel,entries){
 let sig=JSON.stringify(entries)
 if(sel._sig===sig)return
 let prev=sel.value;sel.replaceChildren()
 entries.forEach(([id,name])=>sel.add(new Option(name,id)))
 if(entries.some(([id])=>String(id)===prev))sel.value=prev
 sel._sig=sig
 }
 options(q('.weather'),Object.keys(villagePresets).map(v=>[v,v]))
 options(q('.ambience'),soundscapes.map((s,k)=>[k,'环境 · '+s]))
 function faders(layers){sliders.forEach((r,i)=>{r.value=layers[i];r.oninput()})}
 const sliders=['雾','干花','余火','血色'].map(name=>{
 let label=document.createElement('label'),r=document.createElement('input'),n=document.createElement('output')
 r.type='range';r.min=0;r.max=100;r.oninput=()=>n.textContent=r.value
 label.append(name,r,n);q('.faders').append(label);return r
 })
 q('.weather').onchange=()=>faders(villagePresets[q('.weather').value])
 for(const [name,preset,kind,angle,speed,density] of [
  ['村口细雨','村口 · 暮霭','雨幕',104,36,44],
  ['祭场花潮','五界分株礼','花潮',308,59,48],
  ['余烬逆风','祭典之后','灰烬',254,42,64]
 ]){
  const button=document.createElement('button');button.textContent=name
  button.title='填入预览，点布景后同步'
  button.look={name,preset,kind,angle,wind:speed,density}
  q('.weatherShortcuts').append(button)
 }
 q('.weather').onchange()
 for(let fx of ['雷霆','余音','墨迹','烛火','蝶翼']){
 q('.opening').add(new Option(fx,fx));let b=document.createElement('button');b.textContent=fx;b.dataset.op='fx';b.dataset.fx=fx;q('.fxKeys').append(b)
 }
 const studio=mountStageEditor(box,groups[0],sliders,wind)
 const cinemaPanel=wjCinemaConsole(groups[0],send)
 const subtitlePanel=wjSubtitlePanel(box,groups[0],send)
 function describe(){
 let p=view?.slots[q('.slots').selectedIndex]
 q('.cueInfo').textContent=p?p.detail:''
 }
 q('.slots').onchange=describe
 function sendOp(op,extra={}){
 if(op==='rehearsePlan')extra={seconds:Number(q('.auditionPrefs select').value),stopFlagged:q('.auditionPrefs input').checked}
 box.dataset.sent=crypto.randomUUID();send({type:'booth',encounter:view?.encounter?.id,cueVersion:view?.encounter?.version,step:q('.encounterSteps').value,request:box.dataset.sent,op,...extra,front:box.front(),mode:q('.emberMode').value,target:q('.emberTarget').value,effect:q('.opening').value,slot:q('.slots').value,actor:q('.actor').value,caption:q('.caption').value,preset:q('.weather').value,layers:box.layers(),song:q('.songs').value,bed:+q('.ambience').value})
 }
 const picker=q('.encounterSteps')
 const paintDesk=mountCueDesk(q('.encounterBar'),picker)
 const transport=document.createElement('div')
 transport.className='storyTransport'
 transport.innerHTML='<div class="storyStatus"></div><button data-op="stopGroup">停下连播</button><button data-op="playGroup">连播本组</button><button data-op="releaseLine">结束等待</button><button data-op="cancelStep">取消</button><button data-op="confirmStep">确认播出</button><button data-op="sendClue">定向投递</button><button data-op="choices">剧情走向</button>'
 q('.cueMemo').after(transport)
 function storyControls(plan){
  const live=view.workspace==='live',active=live&&view.battle
  const busy=!!(plan?.waiting||plan?.autoUntil||plan?.confirming)
  const enabled=!!plan&&active&&!plan.blocked&&!busy&&!view.ruling.block&&!view.ruling.playing
  const one=(op,visible,disabled=false)=>{
   const button=q('[data-op='+op+']')
   button.hidden=!visible;button.disabled=locked||!!disabled
  }
  const text=plan?.deskOnly&&!plan.waiting&&!plan.blocked?(plan.caption?'提词　'+plan.caption:'仅战斗 · 本机推进'):plan?.waiting?'等回应　'+plan.request:plan?.blocked?'前置未满足　'+plan.blocked:
   plan?.confirming?'核对后才会上屏　'+plan.caption:plan?.autoUntil?'连播中　'+plan.group:
   [plan?.group&&'对白 · '+plan.group,plan?.willHold&&'播出后等待回应',plan?.clue&&'私密 · '+plan.clue].filter(Boolean).join('　')
  q('.storyStatus').textContent=text||''
  one('stopGroup',live&&plan?.autoUntil)
  one('playGroup',active&&!plan?.deskOnly&&!busy&&plan?.group&&!plan?.flagged,!enabled)
  one('releaseLine',live&&plan?.waiting)
  one('sendClue',live&&plan?.clue&&!plan?.autoUntil&&!plan?.blocked&&!plan?.confirming)
  one('choices',live&&plan?.hasChoices&&!busy)
  one('cancelStep',live&&plan?.confirming)
  one('confirmStep',live&&plan?.confirming,!active||plan?.blocked)
  transport.hidden=!text&&!transport.querySelector('button:not([hidden])')
  go.hidden=busy&&live
  q('[data-op=previewStep]').hidden=!!(plan?.rehearsal||busy&&live)
 }
 const pin=document.createElement('button'),pinned=document.createElement('div')
 let savedMemo
 pin.className='cuePin';pinned.className='cuePinned';pinned.hidden=pin.hidden=true
 q('.cueMemo').after(pin,pinned)
 function paintPin(plan){
  if(!plan||savedMemo?.id!==plan.id)savedMemo=null
  pin.hidden=!savedMemo&&!plan?.memo
  pin.textContent=savedMemo?'取消固定':'固定提词'
  pin.setAttribute('aria-pressed',String(!!savedMemo))
  pinned.hidden=!savedMemo||savedMemo.memo===plan?.memo
  pinned.textContent=pinned.hidden?'':'已固定 · '+savedMemo.title+'\n'+savedMemo.memo
 }
 pin.onclick=()=>{
  const p=view?.encounter
  if(!p)return
  savedMemo=savedMemo?null:{id:p.id,title:p.steps[p.rehearsal?.index??p.index],memo:p.memo}
  paintPin(p)
 }
 const copy=document.createElement('div')
 copy.className='auditionCopy';q('.cueMemo').before(copy)
 const clock=document.createElement('small')
 clock.className='auditionClock';clock.setAttribute('role','timer')
 q('.cuePick').after(clock)
 let tick
 function updateClock(until){
  clearTimeout(tick)
  clock.hidden=!until
  if(!until)return
  const left=Math.max(0,until-Date.now())
  clock.textContent='本步剩余 '+Math.ceil(left/1000)+' 秒'
  if(left)tick=setTimeout(()=>updateClock(until),(left-1)%1000+1)
 }
 window.addEventListener('pagehide',()=>clearTimeout(tick),{once:true})
 picker.onchange=()=>sendOp(view.encounter.rehearsal?'seekRehearsal':'pickStep')
 function seek(delta){
  const i=(view.encounter.rehearsal?.index??view.encounter.index)+delta
  if(!locked&&i>=0&&i<view.encounter.steps.length){picker.value=String(i);picker.onchange()}
 }
 const brief=q('.cueBrief button'),breakdown=q('#cueBreakdown')
 brief.onclick=()=>{
  breakdown.hidden=!breakdown.hidden
  brief.setAttribute('aria-expanded',String(!breakdown.hidden))
 }
 q('.cueBack').onclick=()=>seek(-1)
 q('.cueNext').onclick=()=>seek(1)
 box.onclick=e=>{
 let b=e.target.closest('button[data-op]');if(!b||!view)return
 let op=b.dataset.op
 if(b.closest('.ruling'))return ruling.act(op)
 if(['intro','fx'].includes(op)&&(view.workspace!=='live'||!view.battle||view.story||q('.castMode').value==='test'))op='previewCast'
 if(op==='layout'){q('.layoutOpts').hidden=!q('.layoutOpts').hidden;return}
 if(op==='follow')return studio.take()
 if(['store','scene','previewStage'].includes(op)&&!studio.valid())return
 if(op==='next'){let s=q('.slots');s.selectedIndex=(s.selectedIndex+1)%s.length;describe();return}
 if(locked&&!['arm','break','confirm','undo'].includes(op)){q('.onAir').textContent='上一条演出尚未完成，请稍候重试';return}
 if(op==='playStep'){
  if(performance.now()<guardUntil)return
  guardUntil=performance.now()+Number(guard.value)
  paintGo()
 }
 sendOp(op,{fx:b.dataset.fx,value:b.dataset.value,die:b.dataset.die,nonce:view.review?.nonce})
 }
 function apply(data){
 node.dataset.workspace=data.host?data.booth?.workspace||'':''
 cinemaPanel.update(data)
 subtitlePanel.update(data)
 box.hidden=!data.host
 if(!data.host){
 paintDesk(null);updateClock(0);paintPin(null)
 q('.cueMemo').textContent=q('.storyStatus').textContent=breakdown.textContent=copy.textContent=''
 if(owner){view=null;node.querySelector('.fold').textContent='收起骰盘';owner='';delete node.dataset.pool;for(let s of ['.personal','.inspect','.reports'])node.querySelector(s).hidden=false;node.querySelector('.reports').previousElementSibling.querySelector('b').hidden=false}
 return
 }
 if(!data.booth)return
 view=data.booth
 if(owner!==(data.prefix||'dm')){owner=data.prefix||'dm';setup();mode(layout.pool||'mini')}
 locked=view.busy;for(let btn of box.querySelectorAll('button[data-op]'))btn.disabled=locked&&!['layout','next','follow','arm','break','confirm','undo'].includes(btn.dataset.op);box.dataset.reply=view.reply||''
 groups[3].hidden=!view.review&&layout.hide3===true
 ruling.update(view.ruling,data.prefix);navigatorPanel.update(view)
 q('.onAir').textContent=view.message||''
 const plan=view.encounter,steps=q('.encounterSteps')
 q('.encounterBar').hidden=!plan
 const memo=q('.cueMemo')
 paintPin(plan)
 memo.hidden=!plan?.memo&&!plan?.flagged
 memo.textContent=[plan?.flagged?'⚑ 待复查':'',plan?.memo?'私密提词 · '+plan.memo:''].filter(Boolean).join('\n')
 const summary=plan?.summary
 q('.cueBrief').hidden=!summary
 brief.textContent=summary?.error?'待修复 · '+summary.error:'核对 · '+(summary?.title||'')
 brief.classList.toggle('cueError',!!summary?.error)
 brief.title=summary?.error||summary?.text||''
 breakdown.textContent=summary?.error?'请从左栏「开场检查」定位问题。未投放的本批怪物可先用占位名试演。':summary?.text||''
 const audition=plan?.rehearsal,index=audition?.index??plan?.index
 const frozen=locked||(!audition&&!!(plan?.retry||plan?.waiting||plan?.autoUntil||plan?.confirming))
 q('[data-op=toggleRehearsal]').hidden=!audition
 updateClock(audition?.until||plan?.autoUntil)
 copy.hidden=!audition?.caption
 copy.textContent=audition?.caption?'公开字幕预览 · '+audition.caption:''
 q('[data-op=toggleRehearsal]').textContent=audition?.manual?(index===plan.steps.length-1?'结束试演':'推进下一步'):audition?.paused?'继续试演':'停在本步'
 q('[data-op=previewStep]').hidden=!!audition
 steps.setAttribute('aria-label',audition?'试演步骤':'遭遇步骤')
 const done=!plan||index>=plan.steps.length
 const entries=(plan?.steps||[]).map((label,i)=>[String(i),(i+1)+' / '+plan.steps.length+'　'+label])
 if(done)entries.push(['','已播完 · 可重新选步'])
 options(steps,entries)
 steps.value=done?'':String(index);steps.disabled=frozen
 q('.cueBack').disabled=frozen||!index
 q('.cueNext').disabled=frozen||done||index+1>=plan.steps.length
 paintDesk(view)
 storyControls(plan)
 q('[data-op=fire]').textContent=plan?'播预设':'开演'
 q('[data-op=fire]').title=plan?'向全桌播放预设，含预设字幕和音效，不推进上方步骤':'向全桌播放所选场次'
 q('[data-op=playStep]').textContent=plan?.deskOnly?'推进提词':plan?.retry?'仅补播演出':plan?.flagged?'复核后播出':'执行'
 q('[data-op=skipRetry]').hidden=!plan?.retry||view.workspace!=='live'
 q('[data-op=stopStepPreview]').hidden=!plan?.preview
 q('.auditionPrefs').hidden=q('[data-op=rehearsePlan]').hidden=view.workspace!=='config'||!!plan?.preview
 q('[data-op=rehearsePlan]').disabled=locked||view.ruling.playing
 paintGo()
 q('.encounterBar').setAttribute('aria-label',plan?.name||'遭遇步骤')
 q('[data-op=previewStep]').disabled=locked||done||view.ruling.playing
 q('[data-op=editEncounter]').disabled=locked||view.ruling.playing
 const story=view.story||!view.battle&&plan?.mode==='story'
 q('.liveName').textContent=plan?.deskOnly?'仅主持人':view.battle?view.label:story?'演出待机':'备战'
 q('.battleBar strong').textContent=view.workspace==='config'?'备场 · 舞台仅本机试演':plan?.deskOnly?'仅战斗 · 提词不上屏':view.story?'叙事中':view.battle?'战斗中 · 换轮保留舞台':story?'叙事':'备战 · 仅本机试演'
 q('[data-op=beginStory]').hidden=!!plan?.limited||view.story||view.battle&&plan?.mode!=='story'||view.workspace!=='live'
 q('[data-op=beginStory]').textContent=view.battle?'回到叙事':'开始演出'
 q('[data-op=beginBattle]').hidden=!!plan?.deskOnly||view.battle&&!view.story
 q('[data-op=beginBattle]').textContent=view.story?'进入交锋':'开战'
 for(const op of ['beginBattle','beginStory'])q('[data-op='+op+']').disabled=locked||view.ruling.playing||!!plan?.waiting||!!(plan?.limited&&plan.blocked)
 q('[data-op=end]').textContent=view.story?'结束演出':'结束战斗'
 q('[data-op=end]').hidden=!view.battle
 q('[data-op=end]').disabled=locked||view.ruling.playing
 q('[data-op=pauseGroup]').hidden=q('[data-op=skipGroup]').hidden=!view.ruling.playing
 q('[data-op=pauseGroup]').textContent=view.pausedGroup?'继续交锋':view.hold?'取消暂停':'组后暂停'
 q('[data-op=skipGroup]').disabled=locked||view.pausedGroup
 for(const op of ['scene','fire','clear','bed','song','pause','embers']){
  const control=q('[data-op='+op+']')
  const held=plan?.waiting&&['scene','fire','clear','bed','embers'].includes(op)
  control.disabled=locked||!view.battle||!!held
  control.title=held?'请先结束等待':view.battle?'':'开始演出或开战后可用'
 }
 q('[data-op=pause]').textContent=view.paused?'继续':'暂停'
 options(region,[...(view.maps||[]).map(([id,name,,layer])=>[id,(layer==='FOG'?'雾区 · ':'地图 · ')+name]),['@screen','画面 · 全屏']])
 q('.embersRow').hidden=!view.native
 // Only keep the short token ID when names collide in this cast.
 const counts=new Map()
 const castNames=data.choices.map(([id,label])=>{
  const suffix=' · '+id.slice(-4)
  const name=label.endsWith(suffix)?label.slice(0,-suffix.length):label
  counts.set(name,(counts.get(name)||0)+1)
  return [id,name,label]
 }).map(([id,name,label])=>[id,counts.get(name)>1?label:name])
 options(q('.emberTarget'),[['','原地播放'],...castNames])
 options(q('.actor'),[['','无指定人物'],...castNames])
 const cast=q('.castMode')
 const testOnly=view.workspace!=='live'||!view.battle||view.story||plan?.deskOnly
 if(testOnly){
  if(!cast.disabled)cast.dataset.beforePrep=cast.value
  cast.value='test';cast.disabled=true
 }else if(cast.disabled){cast.disabled=false;cast.value=cast.dataset.beforePrep||'live'}
 if(view.workspace==='config'){
  for(const el of box.querySelectorAll('button[data-op]')){
   if(stageBroadcastOps.has(el.dataset.op)&&!['intro','fx'].includes(el.dataset.op)){
    el.disabled=true;el.title='切换到表现层后发送到全桌';el.dataset.prepLock='1'
   }
  }
 }else{
  // A pre-battle preview stays local until combat opens.
  for(const el of box.querySelectorAll('[data-prep-lock]')){
   delete el.dataset.prepLock
   if(el.title==='切换到表现层后发送到全桌')el.removeAttribute('title')
  }
 }
 studio.update(view,owner)
 options(q('.songs'),view.songs)
 let appended=q('.slots').length>0&&q('.slots').length<view.slots.length
 options(q('.slots'),view.slots.map((v,i)=>[v.key,(i+1)+'　'+v.name]))
 if(appended)q('.slots').selectedIndex=view.slots.length-1
 describe()
 q('[data-op=arm]').textContent=view.arm?'已预约 · 点击取消':'下一组复核'
 q('[data-op=arm]').classList.toggle('goCue',view.arm)
 let snap=JSON.stringify(view.review)
 if(snap!==rev){
 rev=snap;let el=q('.reviewDice'),d=view.review;el.replaceChildren()
 if(!d)return
 if(d.reason){const hint=document.createElement('b');hint.textContent='公布前暂停 · '+d.reason;el.append(hint)}
 let g=q('.review');g.open=true;g.hidden=false;requestAnimationFrame(()=>g.scrollIntoView({block:'nearest'}))
 for(let [i,pool] of d.pools.entries()){
 let row=document.createElement('div');row.className='boothRow reviewSide'
 const label=document.createElement('span');label.textContent=(i?'乙 · ':'甲 · ')+d.names[i];label.title=label.textContent;row.append(label)
 pool.forEach((n,j)=>{let b=document.createElement('button');b.className='checkDie';b.dataset.op='break';b.disabled=d.step!==0;b.dataset.die=i*3+j;b.textContent=(d.locked.includes(i*3+j)?'◆':'')+n;b.setAttribute('aria-label',d.names[i]+' 第'+(j+1)+'骰 '+n+' 点'+(d.broken[i]===j?' 已破坏':'')+(d.locked.includes(i*3+j)?' 已锁定':''));b.classList.toggle('broken',d.broken[i]===j);row.append(b)})
 el.append(row)
 }
 interventionUI(el,d);let tip=document.createElement('small');tip.textContent='选操作或点数后点骰。追加骰参与取高，每方一颗。中断保留目标。'
 el.append(tip)
 for(let [op,label] of [...(view.battle?[['reviewShow','临时插演']]:[]),['undo','恢复原骰'],['confirm','确认结算']]){let b=document.createElement('button');b.textContent=label;b.dataset.op=op;el.append(b)}
 }
 }
 return {apply,cycle(){if(!view||box.hidden)return false;mode(({full:'mini',mini:'off',off:'full'})[layout.pool||'mini']);return true}}
}
function arbiterPreview(d){
 let pools=d.pools.map(p=>p.slice()),broken=d.broken.slice()
 let changes=[]
 for(let i of [0,1]){
 let name=i?'乙':'甲',extra=d.extra[i]
 if(d.pools[i].join()!==d.original[i].join())changes.push(name+'原骰 '+d.original[i].join(' ')+' → '+d.pools[i].join(' '))
 if(d.mods[i]!==d.base[i])changes.push(name+'加值 '+d.base[i]+' → '+d.mods[i])
 if(broken[i]>=0)changes.push(name+'破坏 '+pools[i][broken[i]])
 if(extra){
 let k=broken[i]>=0?broken[i]:pools[i].indexOf(Math.min(...pools[i]))
 let use=broken[i]>=0||extra>pools[i][k]
 changes.push(name+'追加 '+extra+(use?' 替换第'+(k+1)+'骰':' 未取用'))
 if(use){pools[i][k]=extra;broken[i]=-1}
 }
 }
 let r=reviewedRoll(pools,d.mods,broken,d.override)
 if(d.override!=null)changes.push('主持人裁定 '+['平局','甲胜','乙胜'][d.override+1])
 r.audit=changes.length?'【'+changes.join('，')+'】':''
 return r
}
// Only a one-way action without an explicit GM ruling bypasses the comparison.
function directWinner(dir,override){
 return override==null&&(dir==='a'||dir==='b')?(dir==='a'?0:1):null
}
function reviewTotals(d,r,separator){
 const direct=directWinner(d.dir,r.override)
 return r.tot.map((n,i)=>direct!=null&&i!==direct?'—':n).join(separator)
}
function decisionText(d,r){
 const direct=directWinner(d.dir,r.override)
 if(direct!=null)return '单向命中 · '+(direct?'乙 → 甲':'甲 → 乙')
 if(r.override!=null)return '主持人裁定 · '+['平局','甲胜','乙胜'][r.override+1]
 return r.win<0?'同点 · 确认后自动重掷':['甲胜','乙胜'][r.win]
}
function interventionUI(el,d){
 function action(label,op,value){
 let b=document.createElement('button');b.dataset.op=op;b.dataset.value=value;b.textContent=label;el.append(b);return b
 }
 let r=arbiterPreview(d)
 let info=document.createElement('div');info.className='rollRead'
 info.setAttribute('role','status')
 info.textContent=['原骰复核','取骰与加值','胜负裁定'][d.step]+'　'+reviewTotals(d,r,' ∶ ')+'\n'+decisionText(d,r)+(r.audit?'\n'+r.audit:'')
 el.append(info)
 if(d.settlement)bossVerdictUI(el,d,r)
 if(d.step===0)for(let [op,label] of [['break','破坏'],['roll','重掷'],['lock','锁定'],...Array.from({length:6},(_,i)=>[String(i+1),String(i+1)])]){
 action(label,'mode',op).classList.toggle('goCue',d.mode===op)
 }
 if(d.step===1)for(let i of [0,1]){
 let line=document.createElement('span');line.textContent=(i?'乙':'甲')+' 加值 '+d.mods[i];el.append(line)
 action('−','delta',i*2);action('+','delta',i*2+1);action(d.extra[i]?'撤追加 '+d.extra[i]:'追加 D6','extra',i)
 }
 if(d.step===2)for(let [i,t] of ['按点数','平局','甲胜','乙胜'].entries())action(i===0&&directWinner(d.dir,null)!=null?'按行动':t,'override',i-2).setAttribute('aria-pressed',String((d.override??-2)===i-2))
 action(['取骰与加值 →','胜负裁定 →','返回原骰'][d.step],'step',0);action('中断本组','interrupt',0)
}

function reviewedRoll(pools,mods,broken=[-1,-1],override=null){
 let e=resolve({ids:[0,3],pools,mods})
 if(!Array.isArray(broken)||broken.length!==2||broken.some(k=>!Number.isInteger(k)||k< -1||k>2))throw Error('破坏标记无效')
 e.broken=broken.slice()
 for(let i of [0,1]){
 e.keep[i]=e.keep[i].filter(j=>j!==broken[i])
 if(e.keep[i].length<2)e.keep[i]=[0,1,2].filter(j=>j!==broken[i]).sort((a,b)=>pools[i][b]-pools[i][a])
 e.tot[i]=mods[i]+e.keep[i].reduce((sum,k)=>sum+pools[i][k],0)
 }
 e.override=[-1,0,1].includes(override)?override:null
 e.win=e.tot[0]===e.tot[1]?-1:+(e.tot[0]<e.tot[1])
 if(e.override!=null)e.win=e.override
 return e
}
