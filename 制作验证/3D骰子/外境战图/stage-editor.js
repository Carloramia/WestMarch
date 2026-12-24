function mountStageEditor(box,pane,sliders,wind){
 const q=s=>box.querySelector(s),kind=q('.frontType'),region=q('.frontMap'),actor=q('.actor'),target=q('.emberTarget')
 const root=document.createElement('div');root.className='studio'
 root.innerHTML=`
 <div class="studioNav"><button>预设库</button><button>效果层</button><button>棋子特效</button><button class="skyTab">天气</button><button class="subtitleTab">演出字幕</button><button class="cineTab">转场台词</button></div>
 <div class="stageFile">
 <div class="boothRow"><input class="stageName" placeholder="舞台名称" maxlength="36"><button class="saveStage">保存</button><button class="copyStage">另存为</button></div>
 <small class="fileState" role="status"></small></div>
 <section><h4>已存舞台</h4>
 <div class="boothRow"><select class="stageList"></select><button class="loadStage">编辑</button><button class="deleteStage">删除</button></div>
 <div class="boothRow"><button class="blankStage">新建空白</button><button class="readLive">读取现场</button></div>
 <h4>从模板开始</h4><div class="templates boothRow"><button>使用模板</button></div></section>
 <section><h4>图层　·　选择要调整的效果</h4>
 <div class="boothRow"><select class="layerPick"></select><button class="addLayer">＋ 添加效果</button></div>
 <div class="layerStack"></div><small class="noLayers">从上方添加效果。勾选图层可暂停或恢复。</small><div class="layerProps"><h4></h4><div class="mixChoice"></div><details class="fineLayer"><summary>精调强度</summary></details>
 <div class="skyProps"><div class="boothRow"><select class="engine" aria-label="天气来源"><option value="native">原版 Weather</option><option value="local">外境天气</option></select><button class="readSky">读取地图天气</button></div>
 <div class="skyLevels"></div><details class="fineWind"><summary>精调风向、风速和密度</summary></details><small class="skyNote"></small></div></div></section>
 <section class="castPane"><h4>起点 · 可单独登场</h4>
 <div class="boothRow castSource"><button data-op="locate">定位起点</button><button class="swapCast">互换</button></div>
 <h4>落点 · 留空则在原地播放</h4><div class="boothRow castDest"><button>选中作目标</button></div>
 <b class="route" role="status"></b><div class="boothRow"><select class="castMode" aria-label="棋子特效播放范围"><option value="live">正式 · 全桌</option><option value="test">排练 · 仅本机</option></select><button data-op="stopPreview">停试演</button></div><small>Embers 仅支持全桌播放，排练时禁用。</small></section>
 <section class="weatherPage">
 <div class="skyKinds"></div><div class="boothRow"><strong class="skyState"></strong><button class="skyToggle">暂停</button><button class="skyRemove">移除天气</button></div>
 <small class="skyHelp">点一种天气即可预览。</small></section>
 <section class="subtitlePage"></section><section class="cinemaPage"></section>
 <div class="stageSummary"></div><div class="boothRow studioPublish"><button data-op="previewStage">本机试演 6 秒</button><button data-op="stopPreview">停试演</button></div>`
 pane.append(root)
 const tabs=[...root.querySelectorAll('.studioNav button')],pages=[...root.querySelectorAll('section')]
 let activePage=0
 function tab(index){
  if(!Number.isInteger(index)||index<0||index>=pages.length)index=0
  if(activePage!==index)q('.stageConfirm')?.remove()
  activePage=index
  if(index===3)q('.weatherPage').append(q('.skyProps'))
  else q('.layerProps h4').after(q('.skyProps'))

  if(view)render()
  tabs.forEach((b,i)=>{b.setAttribute('aria-pressed',i===index);pages[i].hidden=i!==index})
  for(const el of [q('.stageFile'),q('.studioPublish'),q('.stageSummary')])el.hidden=index===2||index>=4
  root.dataset.page=['library','layers','cast','sky','subtitle','cinema'][index]
  const monitor=q('.sceneWindow')
  // Keep the effect monitor next to its triggers, even in a short inspector.
  if(index===2)q('.fxKeys').before(monitor)
  else q('.studioNav').after(monitor)
  monitor.classList.toggle('castSample',index===2)
  monitor.classList.toggle('subtitleSample',index===4)
  monitor.hidden=index===5
  box.dispatchEvent(new Event('stageRefresh'))
 }
 tabs.forEach((b,i)=>b.onclick=()=>{tab(i);cacheStage()})
 const template=q('.weather').parentElement
 const templates=q('.weather').cloneNode(true);templates.className='templateOptions'
 q('.weather').add(new Option('自定义舞台','无动效'));q('.weather').hidden=true;q('.templates').prepend(templates,q('.weather'));pages[0].append(q('.weatherShortcuts'))
 q('.studioPublish').append(q('[data-op=scene]'),q('[data-op=clear]'));template.remove()
 q('.studioNav').after(q('.studioPublish'))
 q('[data-op=scene]').textContent='布景 · 全桌'
 q('.fineLayer').append(q('.faders'))
 q('.skyLevels').before(kind.parentElement)
 q('.fineWind').append(q('.windBank'))
 q('.stageName').setAttribute('aria-label','舞台名称')
 q('.stageName').placeholder='保存时自动命名'
 q('.stageList').setAttribute('aria-label','我的舞台')
 pages[0].prepend(q('.templates').previousElementSibling,q('.templates'),q('.weatherShortcuts'))
 q('.templateOptions').setAttribute('aria-label','舞台模板')
 q('.layerPick').setAttribute('aria-label','要添加的效果')
 const source=actor.parentElement
 q('.castSource').before(source);q('[data-op=follow]').textContent='选中作起点'
 q('.castDest').prepend(target)
 pages[2].append(q('.fxKeys'),q('.caption').parentElement,q('.embersRow'))
 const name=q('.stageName'),list=q('.stageList'),engine=q('.engine'),pick=q('.layerPick'),status=q('.fileState')
 const labels=[...stageLayers,'天气']
 const levels=[['angle','风向',['东 →','东南 ↘','南 ↓','西南 ↙','西 ←','西北 ↖','北 ↑','东北 ↗']],['wind','风速',['低','中','高','最大']],['density','密度',['低','中','高','最大']]]
 let key='',files=[],id='',flags=[],selected=-1,view,dirty=false,missing=''
 const say=t=>status.textContent=t
 const paintStrength=mixSwitch(q('.mixChoice'),()=>+sliders[selected]?.value,n=>{
  if(!sliders[selected])return
  flags[selected]=true;sliders[selected].value=n
  sliders[selected].oninput();changed();render()
 },false)
 for(const type of climateTypes.slice(1)){
  const button=document.createElement('button')
  button.textContent=type
  button.onclick=()=>chooseSky(type)
  q('.skyKinds').append(button)
 }
 q('.skyToggle').onclick=()=>{flags[4]=!flags[4];changed();render()}
 q('.skyRemove').onclick=()=>{flags[4]=null;selected=flags.findIndex(x=>x!=null);changed();render()}
 tab(0)
 let localStamp='',restoring=false
 function cacheStage(){
  if(restoring||!key||!view)return
  try{
   const snapshot={id,name:name.value,preset:q('.weather').value,flags,layers:sliders.map(r=>+r.value),
    front:flags[4]==null?null:{kind:kind.value,official:engine.value==='native',map:missing||box.skyRegion||'',screen:!missing&&!box.skyRegion,
     ...Object.fromEntries(Object.entries(wind).map(([k,r])=>[k,+r.value]))},
    selected,activePage,dirty,tuned:[...tuned],base:id?files.find(f=>f.id===id):null}
   const raw=JSON.stringify(snapshot)
   sessionStorage.setItem(key+'/draft',raw);localStamp=raw
  }catch{say('当前标签无法缓存草稿，请手动保存')}
 }
 function restoreStage(){
  let raw
  try{raw=sessionStorage.getItem(key+'/draft')}catch{return false}
  if(!raw||raw===localStamp)return false
  restoring=true
  try{
   const snapshot=JSON.parse(raw)
   if(!Array.isArray(snapshot.flags)||snapshot.flags.length!==5||!Array.isArray(snapshot.layers)||snapshot.layers.length!==4)return false
   const current=files.find(f=>f.id===snapshot.id)
   const conflict=snapshot.id&&JSON.stringify(current)!==JSON.stringify(snapshot.base)
   if(conflict&&!snapshot.dirty)return false
   if(conflict){snapshot.id='';snapshot.name=(snapshot.name||'').slice(0,30)+' 恢复稿'}
   load(snapshot);selected=snapshot.selected;dirty=snapshot.dirty
   tab(snapshot.activePage);localStamp=raw
   say(conflict?'原舞台已变化，恢复为独立草稿':dirty?'已恢复标签页草稿 · 未发布':'已恢复本机预览')
   return true
  }catch{return false}finally{restoring=false}
 }
 function changed(){dirty=true;say('● 未保存 · 仅预览，布景后同步');cacheStage()}
 function check(text,action){
  const row=document.createElement('div');row.className='stageConfirm'
  const yes=document.createElement('button'),no=document.createElement('button')
  yes.textContent='确认';no.textContent='取消';row.append(text,yes,no)
  yes.onclick=()=>{row.remove();action()};no.onclick=()=>row.remove()
  q('.stageConfirm')?.remove();q('.stageFile').after(row)
 }
 const replaceDraft=fn=>{
  const replace=()=>{fn();cacheStage()}
  if(dirty)check('丢弃当前未保存的修改？',replace);else replace()
 }
 // Only untouched values follow the weather. A hand-tuned direction, speed or density survives a change of kind.
 const tuned=new Set()
 function chooseSky(type){
  if(flags[4]==null)setSky(null)
  kind.value=type
  const look=stageWeatherLooks[type]
  for(const [k,r] of Object.entries(wind)){
   if(tuned.has(k))continue
   r.value=look[k];r.oninput()
  }
  flags[4]=true;selected=4;changed();render()
 }
 function weatherUI(){
  const native=engine.value==='native'
  q('.readSky').hidden=!native&&region.value==='@screen'
  q('.fineWind').hidden=native
  q('.windBank').hidden=false
  const levelsBox=q('.skyLevels'),details=q('.fineWind')
  if(native&&levelsBox.parentElement===details)details.before(levelsBox)
  if(!native&&levelsBox.parentElement!==details)q('.windBank').before(levelsBox)
  q('.skyNote').textContent=missing?'原地图缺失，请重新选择范围':native?'需在房间启用 Weather。小窗为示意，布景后由官方渲染。':'外境自带效果，支持全屏和连续调节。'
  for(const [k] of levels){
   const n=k==='angle'?Math.round(wind[k].value/45)%8:Math.max(0,Math.round(wind[k].value/25)-1)
   q('.level-'+k).selectedIndex=n
  }
 }
 for(const [k,label,values] of levels){
  const field=document.createElement('label'),s=document.createElement('select')
  s.className='level-'+k
  values.forEach(v=>s.add(new Option(v)))
  s.onchange=()=>{
   wind[k].value=k==='angle'?s.selectedIndex*45:(s.selectedIndex+1)*25
   wind[k].dispatchEvent(new Event('input',{bubbles:true}))
  }
  field.append(label,s);q('.skyLevels').append(field)
 }
 function setSky(s,manual){
  tuned.clear()
  if(s)for(const k of Object.keys(wind))if(!Array.isArray(manual)||manual.includes(k))tuned.add(k)
  kind.value=s?.kind||'落雪'
  engine.value=s?s.official?'native':'local':(view?.maps?.[0]?.[2]?.type||view?.maps?.[0]?.[3]==='FOG')?'native':'local'
  const map=s?.screen?'@screen':s?.map||view?.maps?.[0]?.[0]||'@screen'
  box.skyRegion=map==='@screen'?'':map;region.value=map;missing=region.value?'':map
  for(const [k,r] of Object.entries(wind)){r.value=s?.[k]??stageWeatherLooks[kind.value][k];r.oninput()}
  weatherUI()
 }
 function render(){
  q('.noLayers').hidden=flags.some(v=>v!=null)
  q('.fineLayer').hidden=q('.mixChoice').hidden=selected===4
  if(selected>=0&&selected<4)paintStrength()
  q('.stageSummary').textContent=[stageMixLabel(sliders.map((r,i)=>flags[i]?+r.value:0)),flags[4]?kind.value:''].filter(Boolean).join('　/　')
  box.dispatchEvent(new Event('stageRefresh'))
  const stack=q('.layerStack');stack.replaceChildren();pick.replaceChildren()
  labels.forEach((label,i)=>{
   if(flags[i]==null){pick.add(new Option(label,i));return}
   const row=document.createElement('div'),toggle=document.createElement('input'),edit=document.createElement('button'),remove=document.createElement('button')
   row.className='boothRow';toggle.type='checkbox';toggle.checked=flags[i];toggle.title='启用或暂停';toggle.setAttribute('aria-label','启用'+label)
   toggle.onchange=()=>{flags[i]=toggle.checked;changed();render()}
   edit.textContent=label+'　'+(i===4?kind.value:stageStrength(+sliders[i].value))+(flags[i]?'':'　已暂停')
   edit.setAttribute('aria-pressed',i===selected);edit.onclick=()=>{selected=i;render();cacheStage()}
   remove.textContent='移除';remove.onclick=()=>{flags[i]=null;if(i===selected)selected=flags.findIndex(x=>x!=null);changed();render()}
   row.append(toggle,edit,remove);stack.append(row)
  })
  pick.parentElement.hidden=!pick.length
  q('.layerProps').hidden=selected<0
  q('.layerProps h4').textContent=(labels[selected]||'')+'　/　'+(flags[selected]?'已启用':'已暂停')
  sliders.forEach((r,i)=>r.parentElement.hidden=i!==selected)
  q('.faders').hidden=selected===4;q('.skyProps').hidden=activePage===3?flags[4]==null:selected!==4
  kind.hidden=activePage===3
  q('.skyToggle').hidden=q('.skyRemove').hidden=flags[4]==null
  q('.skyToggle').textContent=flags[4]?'暂停':'恢复'
  q('.skyState').textContent=flags[4]==null?'未添加天气':kind.value+(flags[4]?' · 草稿':' · 已暂停')
  q('.skyHelp').hidden=flags[4]!=null
  for(const b of q('.skyKinds').children)b.setAttribute('aria-pressed',flags[4]!=null&&kind.value===b.textContent)
  weatherUI()
 }
 function refresh(){
  list.replaceChildren();files.forEach(f=>list.add(new Option(f.name,f.id)))
  if(!files.length)list.add(new Option('尚无已存舞台',''))
  list.disabled=!files.length;list.value=id||files[0]?.id||''
  q('.loadStage').disabled=q('.deleteStage').disabled=!files.length
 }
 function load(f){
  id=f.id||'';name.value=f.name||(Object.hasOwn(villagePresets,f.preset)?f.preset:'');q('.weather').value=f.preset||'无动效'
  const values=f.layers||villagePresets[f.preset]||[0,0,0,0]
  sliders.forEach((r,i)=>{r.value=values[i];r.oninput()})
  flags=f.flags?.slice()||[...values.map(v=>v?true:null),f.front?true:null]
  selected=flags[4]!=null?4:flags.findIndex(x=>x!=null)
  setSky(f.front,f.tuned);refresh();render();dirty=false;say(id?'已打开 · '+f.name:'本机草稿 · 可直接试演')
 }
 function write(next){
  try{localStorage.setItem(key,JSON.stringify(next));files=next;return true}catch{say('保存失败，请检查浏览器存储');return false}
 }
 function save(copy){
  const fallback=[flags[4]&&kind.value,...stageLayers.filter((_,i)=>flags[i])].filter(Boolean).slice(0,2).join(' · ')||'空白舞台'
  let title=name.value.trim()||fallback
  if((copy||!id)&&files.some(f=>f.name===title)){
   const base=title.slice(0,28)
   for(let n=1;files.some(f=>f.name===title);n++)title=base+' 副本'+(n===1?'':' '+n)
  }
  if(files.some(f=>f.name===title&&(copy||f.id!==id)))return say('名称已存在，请修改名称')
  if(flags[4]!=null&&(missing||!region.value||engine.value==='native'&&region.value==='@screen'))return say('请重新选择天气区域')
  const f={id:copy||!id?crypto.randomUUID():id,name:title,preset:q('.weather').value,flags,tuned:[...tuned],layers:sliders.map(r=>+r.value),front:flags[4]!=null?box.front(true):null}
  if(write(files.filter(v=>v.id!==f.id).concat(f))){load(f);cacheStage();say('已保存 · '+title)}
 }
 q('.saveStage').onclick=()=>save(false);q('.copyStage').onclick=()=>save(true)
 q('.loadStage').onclick=()=>replaceDraft(()=>{load(files.find(f=>f.id===list.value));tab(1)})
 q('.deleteStage').onclick=()=>{
  const f=files.find(f=>f.id===list.value)
  check('删除「'+f.name+'」？',()=>{if(write(files.filter(v=>v!==f))){if(id===f.id){id='';dirty=true}refresh();cacheStage();say('已删除，现场保持不变')}})
 }
 q('.blankStage').onclick=()=>replaceDraft(()=>{load({});tab(1)})
 q('.readLive').onclick=()=>replaceDraft(()=>{load({...view.base,name:'现场副本'});tab(1)})
 q('.templates button').onclick=()=>replaceDraft(()=>{load({preset:templates.value,name:templates.value});tab(1)})
 for(const b of q('.weatherShortcuts').children){
  b.onclick=()=>replaceDraft(()=>{
   const {name,preset,...look}=b.look
   setSky(null)
   load({name,preset,front:{...box.front(true),...look},tuned:[]});tab(1)
  })
 }
 q('.addLayer').onclick=()=>{
  selected=+pick.value;flags[selected]=true
  if(selected===4)setSky(null)
  else{sliders[selected].value=50;sliders[selected].oninput()}
  changed();render()
 }
 q('.readSky').onclick=()=>{
  const s=importSky(view.maps.find(m=>m[0]===region.value)?.[2],region.value)
  if(!s)return say('该区域没有原版天气')
  setSky(s);changed();render()
 }
 engine.onchange=()=>{if(engine.value==='native'&&region.value==='@screen'&&view.maps.length)region.value=view.maps[0][0];box.skyRegion=region.value==='@screen'?'':region.value;weatherUI();changed();render()}
 region.onchange=()=>{box.skyRegion=region.value==='@screen'?'':region.value;missing='';if(region.value==='@screen')engine.value='local'
  if(view.maps.find(m=>m[0]===region.value)?.[3]==='FOG')engine.value='native'
  weatherUI();changed();render()}
 kind.options[0].disabled=true;kind.onchange=()=>chooseSky(kind.value)
 name.oninput=()=>{changed();box.dispatchEvent(new Event('stageRefresh'))}
 for(const r of sliders)r.addEventListener('input',()=>{changed();render()})
 for(const [k,r] of Object.entries(wind))r.addEventListener('input',()=>{tuned.add(k);changed();render()})
 const route=()=>{
  const from=actor.value&&actor.selectedOptions[0]?.textContent,to=target.value&&target.selectedOptions[0]?.textContent
  q('.route').textContent=from&&to&&actor.value!==target.value?from+' → '+to:'特效落点 · '+(to||from||'画面中央')
  if(activePage===2)box.dispatchEvent(new Event('stageRefresh'))
 }
 actor.onchange=target.onchange=route
 function take(s){
  if(!view.mapPick||![...s.options].some(o=>o.value===view.mapPick)){
   q('.route').textContent='请先在地图上选中一枚可用棋子'
   box.dispatchEvent(new Event('stageRefresh'));return
  }
  s.value=view.mapPick;route()
 }
 q('.castMode').onchange=event=>{
  const test=q('.castMode').value==='test'
  q('.embersRow').hidden=!view.native||test
  q('.castPane small').hidden=!view.native||!test||q('.castMode').disabled
  q('.castPane').dataset.mode=test?'preview':'live'
  for(const b of q('.fxKeys').children)b.title=(test?'仅本机试演 · ':'向全桌播放 · ')+b.textContent
  q('[data-op=intro]').textContent=test?'试演登场':'登场'
  q('.castPane [data-op=stopPreview]').hidden=!test||!['角色登场','临时特效'].includes(view?.stagePreview)
  q('.castPane [data-op=stopPreview]').disabled=!!view?.busy
  q('.castMode').hidden=q('.castMode').disabled
  q('.castMode').parentElement.hidden=q('.castMode').hidden&&q('.castPane [data-op=stopPreview]').hidden
  if(event)box.dispatchEvent(new Event('stageRefresh'))
 }
 q('.castDest button').onclick=()=>take(target)
 q('.swapCast').onclick=()=>{const a=actor.value;actor.value=target.value;target.value=a;route()}
 // Hover and keyboard focus only affect the local monitor. No command leaves the panel.
 let sample=null
 const sampleCast=b=>{
  sample={effect:b.textContent,start:performance.now()}
  box.dispatchEvent(new Event('stageRefresh'))
 }
 for(const b of q('.fxKeys').children){
  b.onpointerenter=()=>sampleCast(b)
  b.onfocus=()=>sampleCast(b)
 }
 box.paintCast=(ctx,w,h)=>{
  const linked=actor.value&&target.value&&target.value!==actor.value
  const at=x=>({x:w*x,y:h*.405}),from=at(linked ? .235 : .5),to=linked?at(.765):null
  for(const p of to?[from,to]:[from]){
   ctx.save();ctx.translate(p.x,p.y)
   ctx.fillStyle='#141519eb';ctx.strokeStyle=p===from?'#e1bf7d':'#d88161';ctx.lineWidth=3
   ctx.beginPath();ctx.arc(0,0,34,0,Math.PI*2);ctx.fill();ctx.stroke()
   ctx.fillStyle=ctx.strokeStyle;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 24px serif'
   ctx.fillText(p===from&&linked?'起':'落',0,0);ctx.restore()
  }
  if(sample)paintStageCast(ctx,w,h,sample,from,to,performance.now()-sample.start)
 }
 const raw=box.front
 box.front=force=>{
  if(!force&&!flags[4])return null
  const s=raw();if(!s||engine.value!=='native')return s
  return importSky(nativeSky(s),region.value)
 }
 box.layers=()=>sliders.map((r,i)=>flags[i]?+r.value:0)
 return {take:()=>take(actor),valid(){
  if(!flags[4])return true
  if(!region.value||missing||engine.value==='native'&&region.value==='@screen'||engine.value==='local'&&view.maps.find(m=>m[0]===region.value)?.[3]==='FOG'){
   say('请选择兼容的地图区域，原版天气需要地图或雾区');return false
  }
  return true
 },update(v,owner){
  view=v;route();q('.castMode').onchange()
  const testing=v.stagePreview==='布景与天气'
  q('.studioPublish [data-op=stopPreview]').hidden=!testing
  q('.studioPublish [data-op=previewStage]').textContent=testing?'重新试演':'本机试演 6 秒'
  q('.studioPublish').dataset.preview=String(testing)
  if(flags[4]!=null&&box.skyRegion&&!v.maps.some(m=>m[0]===box.skyRegion)){
   missing=box.skyRegion;region.value='';weatherUI()
  }else if(missing&&v.maps.some(m=>m[0]===missing)){region.value=missing;missing='';weatherUI()}
  const first=key!==owner+'stages'
  if(first){key=owner+'stages';localStamp=''}
  let changedWindow=false
  try{const raw=sessionStorage.getItem(key+'/draft');changedWindow=!!raw&&raw!==localStamp}catch{}
  if(first||changedWindow){
   try{files=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(files))files=[]}catch{files=[]}
   if(!restoreStage()&&first)load(v.base?.layers||v.base?.front?v.base:{preset:Object.keys(villagePresets)[0]})
  }
 }}
}

// Weather v1 metadata interoperability. Only the GM publishes changes.
const nativeSkyKey='rodeo.owlbear.weather/weather',skyBackup='cn.westmarch/weather-backup'
const nativeKinds=['','RAIN','SNOW','FIRE','BLOOM','SAND','CLOUD']
function nativeSky(s){
 const a=Math.round(s.angle/45)*Math.PI/4
 const level=v=>Math.max(1,Math.min(4,Math.round(v/25)))
 return {type:nativeKinds[climateTypes.indexOf(s.kind)],speed:level(s.wind),density:level(s.density),direction:{x:Math.round(Math.cos(a)),y:-Math.round(Math.sin(a))}}
}
function importSky(config,map){
 const kind=climateTypes[nativeKinds.indexOf(config?.type)]
 if(!kind)return null
 const {x,y}=config.direction||{x:-1,y:-1}
 return skyConfig({kind,map,official:true,angle:(Math.round(Math.atan2(-y,x)*4/Math.PI)*45+360)%360,wind:(config.speed??1)*25,density:(config.density??3)*25})
}
async function publishSky(obr,front){
 const target=front?.official?front.map:''
 const maps=await obr.scene.items.getItems(t=>t.id===target||!!t.metadata?.[skyBackup])
 if(target&&!maps.some(m=>m.id===target&&['MAP','FOG'].includes(m.layer)))throw Error('天气区域已失效，请重新选择')
 if(!maps.length)return
 if(await obr.player.getRole()!=='GM')throw Error('需要主持人权限')
 const matches=(a,b)=>a&&b&&a.type===b.type&&a.speed===b.speed&&a.density===b.density&&a.direction?.x===b.direction?.x&&a.direction?.y===b.direction?.y
 await obr.scene.items.updateItems(maps,items=>{
  for(const m of items){
   const meta=m.metadata,prev=meta[skyBackup],now=meta[nativeSkyKey]
   const owns=matches(prev?.sent,now)
   if(m.id===target){
    meta[skyBackup]={before:owns?prev.before:now||null,sent:nativeSky(front)}
    meta[nativeSkyKey]=nativeSky(front)
   }else if(prev){
    if(owns){
     if(prev.before)meta[nativeSkyKey]=prev.before
     else delete meta[nativeSkyKey]
    }
    delete meta[skyBackup]
   }
  }
 })
}
