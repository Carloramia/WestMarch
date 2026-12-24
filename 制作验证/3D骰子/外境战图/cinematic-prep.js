// Host-local drafts. Whitelist template fields separately from each public cue.
function wjCinemaPrepModel(input){
 const record=v=>v&&typeof v==='object'&&!Array.isArray(v)
 const text=(value,max)=>{
  if(value==null)return ''
  if(typeof value!=='string'||value.length>max||/[\0-\x08\x0b\x0c\x0e-\x1f]/.test(value))throw Error('模板文字格式或长度不符')
  return value.replace(/[\r\n\t]+/g,' ')
 }
 const fields=input?.bossThreeLines,phases=input?.phaseShifts,tier=input?.tensionDefault??1
 if(!record(input)||!record(fields)||!Array.isArray(phases)||![1,2,3].includes(tier))throw Error('请选择剧场备团 JSON')
 // Bound expansion before creating one DOM option per record, including blank records.
 if(phases.length>512)throw Error('单份模板最多容纳 512 个阶段，请拆分后导入')
 const bossThreeLines={unitName:text(fields.unitName,30)}
 for(const key of ['onEnter','onHighDangerOrDefeat','onLowHpOrExit'])bossThreeLines[key]=text(fields[key],80)
 const phaseShifts=(phases.length?phases:[{}]).map(p=>{
  if(!record(p))throw Error('阶段格式不符')
  return {phaseTag:text(p.phaseTag,24),quote:text(p.quote,80),stagePreset:text(p.stagePreset,160),bgmTrack:text(p.bgmTrack,160)}
 })
 return {encounter:text(input.encounter,80),tensionDefault:tier,bossThreeLines,phaseShifts}
}
function wjCinemaPrep(container,api){
 const root=document.createElement('details')
 root.className='cinemaPrep'
 root.innerHTML=`
  <summary>剧场 · 转场与台词</summary>
  <label class="cinemaPrepField"><span>演出</span><select data-cine="mode">
   <option value="phase">转阶段</option><option value="onEnter">登场台词</option>
   <option value="onHighDangerOrDefeat">高危或落败</option><option value="onLowHpOrExit">低耐久或离场</option>
   <option value="tension">只调张力</option></select></label>
  <label class="cinemaPrepField"><span>张力</span><select data-cine="tier">
   <option value="1">Ⅰ　压抑</option><option value="2">Ⅱ　焦灼</option><option value="3">Ⅲ　失控</option></select></label>
  <div data-cine="phases">
   <div class="cinemaPrepRow"><select data-cine="index" aria-label="备团阶段"></select>
   <button type="button" data-cine="add">新增</button><button type="button" data-cine="remove">删除</button></div>
   <label class="cinemaPrepField"><span>阶段</span><input data-cine="phaseTag" maxlength="24" placeholder="公开阶段名"></label>
   <label class="cinemaPrepField"><span>字幕</span><input data-cine="quote" maxlength="80" placeholder="公开短句，可留空"></label>
   <label class="cinemaPrepField"><span>布景</span><select data-cine="stagePreset"></select></label>
   <label class="cinemaPrepField"><span>音乐</span><select data-cine="bgmTrack"></select></label>
  </div>
  <div data-cine="lines" hidden>
   <label class="cinemaPrepField"><span>棋子</span><select data-cine="actor"></select></label>
   <label class="cinemaPrepField"><span>署名</span><input data-cine="unitName" maxlength="30" placeholder="发言者，可留空"></label>
   <label class="cinemaPrepField"><span>台词</span><input data-cine="line" maxlength="80" placeholder="本句将向全桌公开"></label>
  </div>
  <small data-cine="tip"></small>
  <div class="cinemaPrepRow">
   <button type="button" data-cine="preview">本机试演</button>
   <button type="button" data-cine="stop">停试演</button>
   <button type="button" data-cine="live" class="cinemaPrepLive">全桌播出</button>
  </div>
  <details class="cinemaPrepFile">
   <summary>本机模板</summary>
   <label class="cinemaPrepField"><span>场名</span><input data-cine="encounter" maxlength="80" placeholder="仅用于本机与导出"></label>
   <div class="cinemaPrepRow">
    <button type="button" data-cine="import">导入 JSON</button><button type="button" data-cine="export">导出 JSON</button>
    <button type="button" data-cine="blank">新建</button>
   </div>
   <input hidden type="file" accept=".json,application/json" data-cine="file" aria-label="备团文件">
   <small>本机自动保存。导出含全部台词与阶段，不含棋子绑定。</small>
  </details>
  <small class="cinemaPrepStatus" role="status" aria-live="polite"></small>
  <div class="cinemaPrepRow" data-cine="confirm" hidden>
   <button type="button" data-cine="yes">确定</button><button type="button" data-cine="no">取消</button>
  </div>`
 const field=name=>root.querySelector('[data-cine="'+name+'"]')
 const status=root.querySelector('.cinemaPrepStatus'),mode=field('mode'),actor=field('actor'),picker=field('index')
 const empty=()=>wjCinemaPrepModel({phaseShifts:[],bossThreeLines:{}})
 const get=key=>typeof api[key]==='function'?api[key]():api[key]
 const storageKey=()=>'wm:cinema-prep/'+(get('storageKey')||'local')
 let key,doc,at=0,version=0,busy=false,confirm=null
 const phase=()=>doc.phaseShifts[at]
 const say=msg=>status.textContent=msg
 const cancel=()=>{confirm=null;field('confirm').hidden=true}
 function ask(message,fn){
  confirm=fn;field('confirm').hidden=false;say(message)
 }
 field('yes').onclick=()=>{const fn=confirm;cancel();fn?.()}
 field('no').onclick=()=>{cancel();say('已取消，草稿未更改')}
 function save(note='已存本机'){
  cancel()
  try{localStorage.setItem(key,JSON.stringify(doc));say(note)}
  catch{say('浏览器无法保存，请导出 JSON 保留本次修改')}
 }
 const choices=(name,source,value,placeholder)=>{
  const select=field(name)
  const list=(get(source)||[]).filter(v=>v?.id!=null&&String(v.id)!=='').map(v=>[String(v.id),String(v.name||v.id)])
  const lookup=value==='blood-blind'&&source==='presets'?'血盲':value
  const matches=list.filter(([,title])=>title===lookup)
  const found=list.find(([id])=>id===value)||(matches.length===1?matches[0]:null)
  const stamp=JSON.stringify([list,!found&&value])
  if(select.cineStamp!==stamp){
   select.cineStamp=stamp
   select.replaceChildren(new Option(placeholder,''))
   for(const [id,title] of list)select.add(new Option(title,id))
   if(value&&!found)select.add(new Option('未匹配 · '+value,value))
  }
  select.value=found?.[0]||value
  select.dataset.missing=value&&!found?'1':'0'
  if(found)select.title=found[1]
  else select.title=value?'请重新指定或选择不切换':''
 }
 function resources(){
  choices('stagePreset','presets',phase().stagePreset,'保持布景')
  choices('bgmTrack','tracks',phase().bgmTrack,'保持音乐')
  choices('actor','actors',actor.value,'全场字幕')
 }
 function controls(){
  const line=!['phase','tension'].includes(mode.value),shift=mode.value==='phase'
  field('phases').hidden=!shift;field('lines').hidden=!line
  const missing=shift?['stagePreset','bgmTrack'].some(k=>field(k).dataset.missing==='1'):line&&actor.dataset.missing==='1'
  const canPublish=get('canPublish')!==false
  const unfilled=(shift&&!field('phaseTag').value.trim())||(line&&!field('line').value.trim())
  const reason=missing?'未匹配的项目需重选或清空':unfilled?shift?'填写公开阶段名后可试演':'请填写这句公开台词':''
  field('tip').textContent=reason||(!canPublish?'当前仅可本机试演':line?'公开本句、署名与所选棋子':shift?'公开当前阶段及所选布景、音乐':'只改变演出张力')
  field('add').disabled=doc.phaseShifts.length>=512
  field('preview').disabled=busy||!!reason
  field('live').disabled=busy||!!reason||!canPublish
  field('stop').disabled=typeof api.stop!=='function'
 }
 function paint(){
  picker.replaceChildren(...doc.phaseShifts.map((p,i)=>new Option((i+1)+' · '+(p.phaseTag||'未命名'),String(i))))
  picker.value=String(at)
  for(const k of ['phaseTag','quote'])field(k).value=phase()[k]
  field('encounter').value=doc.encounter
  field('unitName').value=doc.bossThreeLines.unitName
  field('tier').value=String(doc.tensionDefault)
  field('line').value=doc.bossThreeLines[mode.value]||''
  resources();controls()
 }
 function load(next){
  version++;busy=false;at=0;doc=next;mode.value='phase';actor.value=''
  cancel();paint()
 }
 function refresh(){
  const current=storageKey()
  if(current!==key){
   root.inert=false
   key=current
   try{
    const saved=localStorage.getItem(key)
    load(saved?wjCinemaPrepModel(JSON.parse(saved)):api.sample?wjCinemaPrepModel(api.sample):empty())
    say(saved?'已载入本机草稿':'编辑只存本机，点击全桌播出才会公开')
   }catch{load(empty());say('无法载入本机草稿，请导入或新建')}
  }else{resources();controls()}
 }
 // Drop any private text on role changes, including names from the last host's lists.
 function clear(){
  version++;busy=false;at=0;key=null;doc=empty()
  root.open=false;root.inert=true;root.querySelector('.cinemaPrepFile').open=false
  cancel();say('');field('tip').textContent=''
  for(const input of root.querySelectorAll('input'))input.value=''
  for(const select of [picker,actor,field('stagePreset'),field('bgmTrack')]){
   select.replaceChildren();select.title='';delete select.cineStamp
  }
  mode.selectedIndex=field('tier').selectedIndex=0
 }
 mode.onchange=()=>{cancel();paint();say('已切换待播内容')}
 picker.onchange=()=>{at=+picker.value;cancel();paint();say('已切换待播阶段')}
 field('add').onclick=()=>{
  doc.phaseShifts.push(empty().phaseShifts[0]);at=doc.phaseShifts.length-1
  paint();save();field('phaseTag').focus()
 }
 field('remove').onclick=()=>ask('删除当前阶段？已播出的效果不变。',()=>{
  doc.phaseShifts.splice(at,1)
  if(!doc.phaseShifts.length)doc.phaseShifts.push(empty().phaseShifts[0])
  at=Math.min(at,doc.phaseShifts.length-1);paint();save('已删除本机阶段')
 })
 field('blank').onclick=()=>ask('新建会替换本机草稿，需保留请先导出。',()=>{load(empty());save('已新建本机模板')})
 const edit=(name,apply,event='oninput')=>{
  const el=field(name)
  el[event]=()=>{apply(el.value);save();controls()}
 }
 edit('tier',v=>doc.tensionDefault=+v,'onchange')
 edit('encounter',v=>doc.encounter=v)
 edit('phaseTag',v=>{phase().phaseTag=v;picker.options[at].textContent=(at+1)+' · '+(v||'未命名')})
 edit('quote',v=>phase().quote=v)
 for(const k of ['stagePreset','bgmTrack'])edit(k,v=>{phase()[k]=v;resources()},'onchange')
 edit('unitName',v=>doc.bossThreeLines.unitName=v)
 edit('line',v=>doc.bossThreeLines[mode.value]=v)
 actor.onchange=()=>{
  cancel();resources();controls()
  say('仅绑定本次面板，不写入模板')
 }
 const file=field('file')
 field('import').onclick=()=>file.click()
 file.onchange=async()=>{
  const source=file.files?.[0];file.value=''
  if(!source)return
  const session=version
  cancel()
  try{
   if(source.size>512*1024)throw Error('模板超过 512 KB')
   const next=wjCinemaPrepModel(JSON.parse((await source.text()).replace(/^\uFEFF/,'')))
   if(session!==version)return
   ask('导入「'+(next.encounter||'未命名')+'」将替换本机草稿，是否继续？',()=>{
    load(next);save('已导入 '+next.phaseShifts.length+' 个阶段，未播出')
   })
  }catch(error){if(session===version)say(error instanceof SyntaxError?'JSON 无效，草稿未更改':error.message)}
 }
 field('export').onclick=()=>{
  cancel()
  const link=document.createElement('a')
  link.download=(doc.encounter||'外境剧场').replace(/[\\/:*?"<>|]/g,'_')+'.json'
  link.href=URL.createObjectURL(new Blob([JSON.stringify(doc,null,2)],{type:'application/json'}))
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1500);say('已导出整份剧场模板，请仅供主持人使用')
 }
 async function run(action){
  if(storageKey()!==key){refresh();return}
  resources();controls()
  if(field(action).disabled)return
  const session=++version
  busy=true;cancel();controls()
  try{
   let result
   if(action==='stop')result=await api.stop()
   else{
    const kind=['phase','tension'].includes(mode.value)?mode.value:'line'
    const cue={kind,tension:doc.tensionDefault}
    if(kind==='phase')Object.assign(cue,{phaseTag:phase().phaseTag.trim(),quote:phase().quote.trim(),
     stagePreset:field('stagePreset').value,bgmTrack:field('bgmTrack').value})
    if(kind==='line')Object.assign(cue,{actor:actor.value,speaker:doc.bossThreeLines.unitName.trim()||
     (actor.value&&!api.resolveActorOnStage?actor.selectedOptions[0].textContent.slice(0,30):''),quote:doc.bossThreeLines[mode.value].trim()})
    result=await api.play(cue,action==='preview')
   }
   if(session===version)say(result===false?'未执行，检查当前战斗状态':typeof result==='string'?result:
    action==='preview'?'本机试演中':action==='stop'?'已停止本机试演':'已提交全桌播出')
  }catch(e){if(session===version)say(e?.message||'演出未能执行')}
  finally{if(session===version){busy=false;controls()}}
 }
 for(const action of ['preview','live','stop'])field(action).onclick=()=>run(action)
 container.append(root)
 refresh()
 return {root,refresh,clear,reset(){key=null;refresh()}}
}
