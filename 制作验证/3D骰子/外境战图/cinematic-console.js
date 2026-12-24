// The inspector and the map controller may be in separate frames. Only send one validated cue.
function wjCinemaConsole(group,send){
 let view,owner,actors=[],panel,pending
 const query=new URLSearchParams(location.search)
 const sample=window===window.parent&&query.has('arena')&&query.has('theatre')?wjCineExample:null
 function finish(message){
  if(!pending)return
  clearTimeout(pending.timer)
  pending.resolve(message);pending=null
 }
 function issue(op,cinema){
  if(pending||view?.busy)throw Error('上一条演出尚未完成')
  if(!view)throw Error('面板已关闭')
  const request=crypto.randomUUID()
  return new Promise((resolve,reject)=>{
   pending={request,resolve,timer:setTimeout(()=>finish('暂未收到回执，请先核对现场'),9000)}
   try{send({type:'booth',op,cinema,request,encounter:view.encounter?.id,cueVersion:view.encounter?.version})}
   catch(err){clearTimeout(pending?.timer);pending=null;reject(err)}
  })
 }
 function update(data){
  if(!data?.host||!data.booth){
   panel?.clear();finish(false);view=null;owner=null;actors=[]
   return
  }
  view=data.booth;owner=data.prefix||'dm'
  actors=(data.choices||[]).map(([id,name])=>({id,name}))
  if(pending&&view.reply===pending.request)finish(view.message||'演出席已响应')
  if(!panel){
   panel=wjCinemaPrep(group,{
    storageKey:()=>JSON.stringify([owner,view?.encounter?.id||'',sample?'demo':'live']),
    resolveActorOnStage:true,sample,
    actors:()=>actors,
    presets:[...Object.keys(villagePresets),'无动效'].map(name=>({id:name,name})),
    tracks:[...stationCues.map(([name],i)=>({id:'cue-'+i,name})),{id:'stop',name:'停止音乐'}],
    canPublish:()=>view?.workspace==='live'&&view.battle&&!view.story&&!view.busy&&!view.encounter?.deskOnly&&!view.encounter?.waiting&&!view.ruling?.playing&&!view.review,
    play:(cue,preview)=>issue(preview?'cinemaPreview':'cinema',cue),
    stop:()=>issue('cinemaStop')
   })
   group.querySelector('.cinemaPage').append(panel.root)
   panel.root.open=true
   if(sample)requestAnimationFrame(()=>{
    if(!view)return
    const nav=group.closest('.booth')?.querySelector('button[data-index="0"]')
    if(nav?.getAttribute('aria-pressed')!=='true')nav?.click()
    group.open=true;group.querySelector('.cineTab').click()
   })
   const hint=document.createElement('small')
   hint.textContent='剧场关闭时仅显示普通字幕。可在「外观」开启。'
   panel.root.querySelector('summary').after(hint)
   const sync=()=>hint.hidden=wjCinemaOn()
   document.addEventListener('wj-cinema-change',sync)
   document.addEventListener('wj-art-change',sync)
   sync()
  }
  panel.refresh()
 }
 return {update}
}
function wjCineCommand(raw,base,resolve){
 const cinema=wjCinePublic(raw)
 if(!cinema)throw Error('剧场参数不完整')
 const data={...base,cinema,actor:'',caption:'',slot:-1}
 let keep=true
 if(cinema.kind==='phase'){
  const {stagePreset,bgmTrack}=raw
  if(stagePreset){
   if(!Object.hasOwn(villagePresets,stagePreset)&&stagePreset!=='无动效')throw Error('请重新选择布景')
   data.preset=stagePreset;data.layers=villagePresets[stagePreset]?.slice()||[0,0,0,0]
  }
  if(bgmTrack){
   const m=typeof bgmTrack==='string'&&/^cue-(\d+)$/.exec(bgmTrack)
   if(bgmTrack!=='stop'&&(!m||!stationCues[+m[1]]))throw Error('请重新选择内置音乐')
   data.slot=m?+m[1]:-1;keep=false
  }
 }else if(cinema.kind==='line'&&raw.actor){
  if(typeof raw.actor!=='string'||!resolve(raw.actor))throw Error('目标棋子已离场或不可见')
  data.actor=raw.actor
 }
 // Older viewers get the standard 44-character public subtitle.
 const caption=[cinema.phaseTag||(!data.actor&&cinema.speaker),cinema.quote].filter(Boolean).join('　')
 data.caption=Array.from(caption).reduce((s,ch)=>s.length+ch.length<=44?s+ch:s,'')
 data.span=cinema.kind==='phase'?3400:cinema.kind==='line'?3600:6000
 return {data,keep}
}
