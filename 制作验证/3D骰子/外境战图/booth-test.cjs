const http=require('node:http'),fs=require('node:fs')
const html=`<!doctype html><meta charset="utf-8"><body><img hidden src='/hold'><p id="res">WAIT</p><iframe width="500" height="1080"></iframe><script>
Object.keys(localStorage).filter(k=>k.startsWith('wm:cue-sheet/')).forEach(k=>localStorage.removeItem(k));Object.keys(localStorage).filter(k=>k.startsWith('wm:campaign/')).forEach(k=>localStorage.removeItem(k));let f=document.querySelector('iframe'),out=document.querySelector('p')
new MutationObserver(()=>{if(/PASS|FAIL|ERROR|^JS /.test(out.textContent))fetch('/done')}).observe(out,{childList:true});let items=['A','B','C','D','E'].map((id,k)=>({id,type:'IMAGE',visible:true,name:'同名',position:{x:k*100,y:k*80},layer:'CHARACTER',image:{url:''}}))
let mapScale=1,paints=0,frames=[],modals=0,local=[],meta={},role='GM',badges=[]
onmessage=({data:m,source})=>{
 if(!m.nonce||!source)return
 if(m.id==='OBR_MODAL_OPEN'){
 let fx=document.createElement('iframe');fx.id='mapfx';fx.dataset.modal=m.data.id;fx.width=960;fx.height=600;fx.src=m.data.url;document.body.append(fx)
 modals++
 let bc=new BroadcastChannel(m.data.id);bc.onmessage=e=>{if(e.data?.badges)badges=e.data.badges;if(e.data?.points){frames.push(e.data);let can=fx.contentDocument?.querySelector("body>canvas");if(can&&can.getContext("2d").getImageData(0,0,can.width,can.height).data.some(v=>v))paints++}}
 }
 if(m.id==='OBR_MODAL_CLOSE'){
 let fx=[...document.querySelectorAll('#mapfx')].find(el=>el.dataset.modal===m.data.id),can=fx?.contentDocument.querySelector('body>canvas')
 if(can&&can.getContext('2d').getImageData(0,0,can.width,can.height).data.some(v=>v))paints++
 fx?.remove()
 }
 if(m.id==='OBR_POPOVER_OPEN'){let right=document.createElement('iframe');right.id='inspectwin';right.width=504;right.height=1080;right.src=m.data.url;document.body.append(right)}
 if(m.id==='OBR_SCENE_SET_METADATA')Object.assign(meta,m.data.update)
 if(m.id==='OBR_SCENE_ITEMS_DELETE_ITEMS')items=items.filter(x=>!m.data.ids.includes(x.id))
 const data={scale:mapScale,dpi:150,ready:true,width:2400,height:1200,role,id:role==='GM'?'dm-check':'guest-check',metadata:meta,selection:['A','C'],items}
 if(m.id==='OBR_VIEWPORT_TRANSFORM_POINT')data.point={x:m.data.point.x+300,y:m.data.point.y+170}
 if(m.id.startsWith('OBR_SCENE_LOCAL_'))data.items=local
 if(m.id==='OBR_SCENE_LOCAL_ADD_ITEMS')local.push(...m.data.items)
 if(m.id==='OBR_SCENE_LOCAL_DELETE_ITEMS')local=local.filter(x=>!m.data.ids.includes(x.id))
 if(m.id==='OBR_SCENE_LOCAL_UPDATE_ITEMS')m.data.updates.forEach(u=>Object.assign(local.find(x=>x.id===u.id),u))
 if(m.id==='OBR_SCENE_ITEMS_ADD_ITEMS')items.push(...m.data.items)
 // The modal can be gone by the time its final SDK messages are delivered.
 source?.postMessage({id:m.id+'_RESPONSE'+m.nonce,data},location.origin)
}
f.src='/index.html?obrref='+encodeURIComponent(btoa(location.origin+' test'))
f.onload=async()=>{
 let w=f.contentWindow,d=w.document,find=id=>d.getElementById(id)
 w.postMessage({id:'OBR_READY',data:{ref:'test',userId:'user'}},location.origin)
 try{
 let wait=()=>new Promise(r=>setTimeout(r,100)),assert=(ok,key)=>{if(!ok)throw Error(key+' '+find('activity')?.textContent)}
 for(let i=0;i<40&&(!d.querySelector('.routeSteps .next')||!find('squad')?.classList.contains('director'));i++)await wait()
 assert(d.documentElement.dataset.wjTheme==='obsidian','default slate')
 if(!find('squad').classList.contains('simple'))d.querySelector('.switchView').click()
 assert(d.querySelector('.routeSteps .next').dataset.step==='0','guided start')
 d.querySelector('.findTool').click()
 assert(d.querySelectorAll('.toolGrid button').length>9,'catalogue')
 find('sheet').close()
 d.querySelector('.switchView').click()
 assert(!find('squad').classList.contains('simple'),'advanced')
 d.querySelector('.switchView').click()
 assert(find('assign')&&!find('admin').hidden,'GM')
 assert(find('settle').offsetWidth&&find('settle').disabled&&find('practice').offsetWidth,'visible throw buttons before assigning')
 assert(find('squad').classList.contains('director'),'DM')
 find('gmMemo').click();find('sheetBody').querySelector('textarea').value='PRIVATE_TEST'
 find('sheetBody').querySelector('button').click()
 const battle=async()=>{
  const button=()=>document.querySelector('#inspectwin')?.contentDocument?.querySelector('[data-op=beginBattle]')
  for(let i=0;i<20&&(!button()?.offsetWidth||button().disabled);i++)await wait()
  button().click()
  for(let i=0;i<20&&!meta['cn.westmarch/show1'];i++)await wait()
  assert(meta['cn.westmarch/show1'],'open battle')
 }
 await battle()
 find('openScore').click()
 assert(d.querySelectorAll('.cueList button').length===4,'score menu')
 await d.querySelector('.cueList button').onclick()
 let score='cn.westmarch/score1'
 assert(meta[score]?.slot===0&&!meta[score].paused,'cue '+d.querySelector('.feedback')?.textContent)
 await find('scorePause').onclick();assert(meta[score].paused,'pause')
 await find('scorePause').onclick();assert(!meta[score].paused,'resume')
 await find('scoreEnd').onclick();assert(meta[score].kind==='stop','stop')
 await d.querySelectorAll('.cueList button')[2].onclick()
 assert(meta[score]?.slot===2&&!JSON.stringify(meta).includes('PRIVATE_TEST'),'no notes')
 find('sheet').close()
 find('directorDesk').click()
 let form=d.querySelector('.showDesk')
 let slots=form.querySelectorAll('.stops button')
 assert(slots.length>=5,'show templates')
 slots[1].click()
 form.querySelector('textarea').value='NEVER_PUBLISH'
 form.querySelector('.publicFields input').value='OPEN_SCENE'
 form.querySelectorAll('select')[3].value='B'
 const fire=form.querySelectorAll('.showButtons button')[3]
 await fire.onclick();await wait();await wait()
 const show='cn.westmarch/show1'
 assert(meta[show]?.actor==='B'&&meta[show]?.caption==='OPEN_SCENE'&&meta[score].slot===1&&!JSON.stringify(meta).includes('NEVER_PUBLISH')&&!meta['cn.westmarch/formation2'],'cue '+form.querySelector('.cueNotice').textContent)
 assert(document.querySelector('#mapfx'),'overlay')
 await form.querySelectorAll('.showButtons button')[4].onclick();await wait()
 assert(meta[show]===null&&meta[score].kind==='stop'&&!document.querySelector('#mapfx'),'curtain')
 find('sheet').close()
 await battle();find('openScore').click();await d.querySelectorAll('.cueList button')[2].onclick();find('sheet').close()
 find('assign').click()
 function drag(a,b){
 let fire=(event,el)=>{let r=el.getBoundingClientRect();a.dispatchEvent(new w.PointerEvent(event,{pointerId:5,bubbles:true,clientX:r.left+15,clientY:r.top+12}))}
 fire('pointerdown',a);fire('pointermove',b);fire('pointerup',b)
 }
 drag(d.querySelector('.roster button'),d.querySelector('[data-side="0"]'))
 assert(d.querySelector('.roster select').value==='0','drag roster')
 let list=[...d.querySelectorAll('.roster select')];assert(list.length===5,'items')
 list.forEach((s,i)=>{s.value=i<2?0:1;s.onchange()})
 find('sheetBody').querySelector('p:last-child button:last-child').click()
 const head=i=>d.querySelectorAll('.unit .head')[i].click()
 drag(d.querySelector('.head'),d.querySelectorAll('.unit')[2]);await wait();head(1);head(2);head(2);head(0)
 const arrows=()=>local.filter(x=>x.metadata?.['cn.westmarch/formation2/arrows'])
 for(let i=0;i<15&&arrows().length!==6;i++)await wait()
 assert(arrows().length===6&&arrows().every(x=>x.layer==='DRAWING'&&x.disableHit),'map arrows '+arrows().length)
 const oldPoints=JSON.stringify(arrows().map(x=>x.points))
 items.find(x=>x.id==='C').position={x:250,y:210}
 w.postMessage({id:'OBR_SCENE_ITEMS_EVENT_CHANGE',data:{items}},location.origin)
 for(let i=0;i<15&&oldPoints===JSON.stringify(arrows().map(x=>x.points));i++)await wait()
 assert(oldPoints!==JSON.stringify(arrows().map(x=>x.points)),'arrows follow moved token')
 d.querySelector('.unit button:nth-child(2)').click()
 find('sheetBody').querySelector('textarea').value='Skill';find('sheetBody').querySelectorAll('textarea')[1].value='wet'
 find('sheetBody').querySelector('button').click()
 find('mine').click();find('sheetBody').querySelector('textarea').value='SECRET';find('sheetBody').querySelector('button').click();find('sheet').close()
 assert(find('pendingTag').textContent==='未发布','draft flag');await find('saveTeam').onclick();assert(find('pendingTag').textContent==='已同步','published flag')
 assert(!JSON.stringify(meta).includes('SECRET')&&JSON.stringify(meta).includes('wet'),'privacy')
 w.addEventListener('error',e=>out.textContent='JS '+e.message);let now=performance.now();w.requestAnimationFrame=fn=>setTimeout(()=>fn(now+=260),10)
 await wait();assert(find('squad').classList.contains('split'),'split')
 d.querySelector('.routeSteps [data-step="1"]').click()
 if(location.search.includes('multi')){
  for(const id of ['C','D']){
   d.querySelector('.wj-add-move').click()
   d.querySelector('.assignmentMap [data-id="A"]').click()
   d.querySelector('.assignmentMap [data-id="'+id+'"]').click()
   const name=[...d.querySelectorAll('.wj-action-name')].at(-1)
   name.value='行动'+id;name.oninput()
  }
  const apply=[...d.querySelectorAll('.graphActions button')].find(b=>['应用编排','应用并共享'].includes(b.textContent))
  assert(apply,'apply multiple actions without opening preview')
  apply.click()
  await wait()
  assert(d.querySelectorAll('.unit[data-id="A"] .action').length===3,'three action tags')
  await find('saveTeam').onclick()
  assert(meta['cn.westmarch/formation2'].units.find(u=>u.id==='A').extra.length===2,'publish extras')
  await find('settle').onclick();await d.querySelector('.seqRun .primary').onclick();await wait()
  const round=meta['cn.westmarch/formation2']
  const original=JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.startsWith('wm:action-vault/')&&k.endsWith('/'+round.stamp)))).data
  assert(original.log.length===4&&original.log[2].arts[0].label==='行动C'&&original.log[3].arts[0].label==='行动D'&&!round.units.some(u=>u.extra?.length),'resolve all actions')
  assert(round.log.length===4&&round.log.slice(2).every(l=>l.arts[0].label==='未知技能')&&!/行动[CD]/.test(JSON.stringify(round)),'redact extra actions')
  const report=document.querySelector('#mapfx').contentDocument.querySelector('.wj-score-feed')
  assert(report.children.length===3&&report.querySelectorAll('strong').length===6,'last three results')
  out.textContent='MULTI PASS';return
 }
 assert(d.querySelectorAll('.assignmentMap button').length===5&&d.querySelectorAll('.assignmentMap circle').length===2,'map')
 d.querySelector('.assignmentMap [data-id="A"]').click()
 d.querySelector('.assignmentMap [data-id="D"]').click()
 assert(d.querySelector('.assignmentMap [data-id="A"]').title.includes('→'),'set target')
 find('sheet').close()
 assert(d.querySelector('.routeSteps .next').dataset.step==='2','guided resolve')
 assert(find('settle').offsetWidth&&!find('settle').disabled,'formal roll visible')
 let side=document.querySelector('#inspectwin').contentDocument
 let tab=i=>side.querySelector('.sceneTabs [data-index="'+i+'"]')
 tab(0).click()
 assert(side.querySelector('.sceneWindow').offsetWidth>0&&!side.querySelector('.ruling').offsetWidth,'stage only')
 tab(1).click();assert(side.querySelector('.songs').offsetWidth>0&&!side.querySelector('.sceneWindow').offsetWidth,'music only')
 tab(0).click()
 assert(side.querySelector('.personal pre').textContent==='SECRET'&&side.querySelector('.inspect pre').textContent.includes('Skill'),'inspector '+side.querySelector('.personal pre')?.textContent+' '+side.querySelector('.inspect pre')?.textContent)
 await find('practice').onclick();await wait();await wait();assert(items.length===5&&side.querySelector('.reports').textContent.includes('试掷')&&!local.some(x=>x.type==='LABEL'),'trial '+badges.length)

 let tap=async op=>{let el=side.querySelector('.booth [data-op="'+op+'"]');assert(el,'missing '+op);let box=side.querySelector('.booth');out.textContent='tap '+op;el.click();await new Promise(done=>{let obs=new MutationObserver(()=>{if(box.dataset.sent===box.dataset.reply){obs.disconnect();done()}});obs.observe(box,{attributes:true})});assert(box.dataset.sent===box.dataset.reply,'ack '+op+' '+box.querySelector('.onAir').textContent)}
 let pm=side.querySelector('.poolMode');pm.value='mini';pm.onchange({target:pm});assert(side.querySelector('.inspector').dataset.pool==='mini','mini')
 side.querySelector('.fold').click();assert(side.querySelector('.inspector').dataset.pool==='off','fold')
 await tap('song');let original=meta[score].id
 side.querySelector('.faders input').value=73
 await tap('scene');assert(meta[show]?.layers[0]===73&&meta[score].id===original,'manual set '+side.querySelector('.onAir').textContent+' '+JSON.stringify(meta[show]))
 await tap('fx');assert(meta[show].effect&&meta[score].id===original,'effect')
 side.querySelector('.opening').value='余音';side.querySelector('.caption').value='病村';await tap('store');let pickSlot=side.querySelector('.slots');pickSlot.selectedIndex=pickSlot.length-1
 await tap('fire');assert(meta[show]?.layers[0]===73&&meta[show].effect==='余音'&&meta[show].caption==='病村'&&meta[score].id!==original,'preset')
 await tap('end');assert(!meta[show],'end')
 await tap('arm')
 await find('settle').onclick();let rolling=d.querySelector('.seqRun .primary').onclick();for(let k=0;k<40&&!side.querySelector('.checkDie');k++)await wait()
 await tap('break');assert(side.querySelector('.broken'),'broken')
 await tap('undo');assert(!side.querySelector('.broken'),'undo')
 await tap('step');await tap('extra');await tap('delta');await tap('step');await tap('override');await tap('undo')
 await tap('break');await tap('confirm');out.textContent='rolling';await rolling;out.textContent='done';await wait()
 
 assert(paints>0,"no pixels");const feed=document.querySelector('#mapfx')?.contentDocument.querySelector('.wj-score-feed')
 assert(feed?.children.length===2&&feed.querySelectorAll('strong').length===4&&!feed.textContent.includes('['),'score feed '+feed?.textContent)
 assert(frames.some(x=>x.ids.join()==='A,C')&&frames.some(x=>x.ids.join()==='B,C')&&frames.every(x=>x.points.length===2),'sequential '+frames.map(x=>x.ids.join()).join(';'))
 let state=meta['cn.westmarch/formation2']
 assert(state.log[0].broken[0]===0&&state.log[0].summary.includes('×')&&state.log[1].broken[0]===-1,'review result')
 assert(!state.units.some(u=>u.target)&&arrows().length===6&&arrows().every(x=>x.style.strokeOpacity>=.8&&x.style.strokeOpacity<1),'settled arrows');assert(state.log.length===2&&items.length===5,'results '+items.length)
 const sideFrame=document.querySelector('#inspectwin')
 const widths=[260,280,290,320]
 function fits(doc,selector,count){
  const group=doc.querySelector(selector),cells=[...group.children].filter(el=>!el.hidden)
  const bounds=group.getBoundingClientRect()
  const center=group.classList.contains('wj-clash-grid')
  const rowPosition=el=>{const rect=el.getBoundingClientRect();return rect.top+(center?rect.height/2:0)}
  return bounds.width>0&&bounds.right<=doc.documentElement.clientWidth+1&&cells.length===count&&
   cells.every(cell=>cell.getBoundingClientRect().right<=bounds.right+1&&Math.abs(rowPosition(cell)-rowPosition(cells[0]))<12)
 }
 const reports=side.querySelector('.reports'),lastReport=reports.lastElementChild
 const extraReports=Array.from({length:5},()=>lastReport.cloneNode(true))
 reports.prepend(...extraReports)
 const theme=d.querySelector('[data-room-look="theme"]')
 theme.value='black-chapter';theme.onchange();await wait()
 assert(d.documentElement.dataset.wjTheme==='black-chapter'&&side.documentElement.dataset.wjTheme==='black-chapter','black chapter in both panels')
 const mainLines=()=>arrows().filter(x=>x.zIndex===101)
 const changeGrid=dpi=>w.postMessage({id:'OBR_SCENE_GRID_EVENT_CHANGE',data:{grid:{dpi}}},location.origin)
 const refreshTokens=()=>w.postMessage({id:'OBR_SCENE_ITEMS_EVENT_CHANGE',data:{items}},location.origin)
 const ta=items.find(x=>x.id==='A'),tc=items.find(x=>x.id==='C')
 const savedPos=tc.position
 Object.assign(ta,{grid:{dpi:300},scale:{x:.5,y:.5},image:{width:300,height:300,url:''}})
 Object.assign(tc,{grid:{dpi:300},scale:{x:-2,y:2},image:{width:300,height:300,url:''},position:{x:900,y:0}})
 refreshTokens();await wait()
 const checkRims=(dpi)=>{
  const shaft=mainLines()[0].points
  const radius=(p,t)=>Math.hypot(p.x-t.position.x,p.y-t.position.y)
  const edge=arrows().find(x=>x.zIndex===100).style.strokeWidth
  assert(Math.abs(radius(shaft[0],ta)-(.275*dpi+edge/2))<.1&&Math.abs(radius(shaft[16],tc)-(1.1*dpi+edge/2))<.1,'token rim at '+dpi)
 }
 checkRims(150)
 changeGrid(75);await wait();checkRims(75)
 for(const scale of [.1,.25,.5,1,3]){
  mapScale=scale
  await new Promise(done=>setTimeout(done,240))
  assert(mainLines().length===3&&mainLines().every(x=>x.style.strokeWidth*scale>=2.29&&x.style.strokeWidth*scale<=6.01),'visible strokes at '+scale)
  checkRims(75)
 }
 mapScale=1;changeGrid(150);tc.position=savedPos;refreshTokens();await wait();await wait()
 checkRims(150)
 const firstRow=d.querySelector('.unit')
 firstRow.onmouseenter();await wait()
 const shimmer=()=>arrows().filter(x=>x.zIndex===102&&x.style.strokeOpacity>.8)
 const startThread=JSON.stringify(shimmer().map(x=>x.points))
 await new Promise(resolve=>setTimeout(resolve,270))
 assert(shimmer().length>0&&JSON.stringify(shimmer().map(x=>x.points))!==startThread,'local flow follows focus')
 firstRow.onmouseleave();await wait()
 assert(!shimmer().length&&arrows().length===15,'restore settled threads')
 const copper=side.defaultView.getComputedStyle(side.querySelector('.sceneTabs .active .idx')).color
 const scoreLine=side.defaultView.getComputedStyle(side.querySelector('.wj-clash-score')).borderTopColor
 assert(copper==='rgb(184, 164, 126)'&&scoreLine==='rgba(184, 164, 126, 0.28)','black chapter accents')
 const leftPanel=find('squad'),rightPanel=side.querySelector('.inspector')
 const innerEdge='rgba(184, 164, 126, 0.45)'
 assert(w.getComputedStyle(leftPanel).borderRightColor===innerEdge&&side.defaultView.getComputedStyle(rightPanel).borderLeftColor===innerEdge,'screen edges face the map')
 for(const panel of [leftPanel,rightPanel]){
  const page=panel.ownerDocument,frame=page.defaultView.getComputedStyle(page.body,'::after')
  assert(frame.position==='fixed'&&parseFloat(frame.top)===page.querySelector('.panelRail').offsetHeight+5&&frame.bottom==='5px'&&frame.left==='5px'&&frame.right==='6px'&&frame.pointerEvents==='none'&&frame.backgroundImage.split('linear-gradient').length===9,'inset frame and four non-interactive corners')
 }
 sideFrame.height=510
 for(const width of widths){
  f.width=sideFrame.width=width
  assert(find('settle').offsetWidth&&find('settle').offsetTop===find('practice').offsetTop,'roll bar '+width)
  assert(fits(d,'.routeSteps',4)&&fits(side,'.sceneTabs',5)&&fits(side,'.wj-clash-grid',3),'one-row layouts at '+width)
  assert(fits(side,'.reports .wj-clash-grid',3),'report columns at '+width)
  assert(fits(d,'.wj-compact-bar',3)&&fits(d,'.wj-quick',3)&&d.querySelector('.wj-compact-bar').offsetHeight<=30,'compact tools stay on one line at '+width)
  assert(fits(d,'.panelRail',5)&&fits(side,'.panelRail',5)&&fits(side,'.boothBar',4),'panel toolbars stay on one line at '+width)
  assert(find('saveTeam').offsetWidth>0,'publish remains visible at '+width)
  const fields=[...side.querySelectorAll('.wj-form-grid-2')].filter(el=>el.offsetWidth>0)
  assert(fields.every(el=>el.children.length===2&&el.children[1].offsetLeft>el.children[0].offsetLeft),'two-column form at '+width)
  const inputStyle=side.defaultView.getComputedStyle(side.querySelector('.down'))
  assert(inputStyle.appearance==='none'&&inputStyle.width==='13px','custom checkbox at '+width)
  reports.scrollTop=reports.scrollHeight
  rightPanel.scrollTop=rightPanel.scrollHeight
  const reportBottom=lastReport.getBoundingClientRect().bottom
  assert(reports.getBoundingClientRect().bottom-reportBottom>=55&&side.documentElement.clientHeight-reportBottom>=55,
   'last report clears floating icon at '+width)
  const rowStyle=w.getComputedStyle(d.querySelector('.wj-unit-row'))
  assert(rowStyle.borderTopWidth==='0px'&&rowStyle.borderBottomWidth==='1px'&&rowStyle.borderRadius==='0px','flat unit rows')
  assert(w.getComputedStyle(d.querySelector('.wj-unit-row .head')).borderTopWidth==='0px'&&d.querySelector('.wj-unit-avatar').getBoundingClientRect().width<=30,'flat unit head and compact avatar')
  const rightStyle=selector=>side.defaultView.getComputedStyle(side.querySelector(selector))
  assert(w.getComputedStyle(d.querySelector('.wj-unit-detail')).fontSize==='12px'&&w.getComputedStyle(d.querySelector('.wj-unit-name b')).fontSize==='14px','readable unit text')
  assert(rightStyle('.wj-seg-btn').fontSize===(width<=280?'11.5px':'13px')&&rightStyle('.wj-clash-score').fontSize==='15px'&&rightStyle('.wj-clash-side .wj-meta').fontSize==='12px','readable navigation and reports')
  assert(rightStyle('.wj-well-field').fontSize==='13px'&&rightStyle('.wj-well-field').height==='32px','readable form fields')
  assert(d.body.scrollWidth<=width+1&&side.body.scrollWidth<=width+1,'no horizontal overflow at '+width)
 }
 extraReports.forEach(row=>row.remove())
 rightPanel.scrollTop=reports.scrollTop=0
 f.width=500;sideFrame.width=504;sideFrame.height=1080
 theme.value='paper';theme.onchange();await wait()
 assert(d.documentElement.dataset.wjTheme==='paper'&&side.documentElement.dataset.wjTheme==='paper','paper theme in both panels')
 assert(w.getComputedStyle(d.body,'::after').content==='none'&&side.defaultView.getComputedStyle(side.body,'::after').content==='none','screen frame is exclusive to black chapter')
 theme.value='obsidian';theme.onchange();await wait()
 assert(d.documentElement.dataset.wjTheme==='obsidian'&&side.documentElement.dataset.wjTheme==='obsidian','slate theme in both panels')
 theme.value='black-chapter';theme.onchange();await wait()
 const handle=d.querySelector('.roomGutter')
 handle.dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowLeft'}));await wait()
 const reduced=Number(localStorage.getItem('wm/panel/gm/width/left'))
 handle.dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowRight'}));await wait()
 assert(reduced>0&&Number(localStorage.getItem('wm/panel/gm/width/left'))>reduced,'panel width adjusts')
 d.querySelector('.routeSteps [data-step="1"]').click()
 assert(find('sheetBody').textContent.includes('最近一轮已结算'),'host settled graph')
 find('sheet').close()
 assert(!items.some(x=>x.type==='LABEL'),'no result labels')

 assert(tab(4).getAttribute('aria-pressed')==='true'&&side.querySelector('.rollRead .wj-clash-score').children.length===2,'guided result')
 const pickUnit=side.querySelector('.subject');pickUnit.value='C';pickUnit.onchange()
 const history=side.querySelector('.pairLog')
 assert(history.length===2,'pair count')
 history.selectedIndex=1;history.onchange()
 const status=()=>find('camp1').innerText+side.querySelector('.reports').innerText
 const snapshot=()=>meta['cn.westmarch/formation2']
 side.querySelector('.damage').value='7';side.querySelector('.knock').checked=true
 await tap('damage')
 assert(snapshot().log[0].hits[1].damage==='7'&&!items.some(x=>x.type==='LABEL'),'damage in report only')
 assert(snapshot().log[0].hits[1].down&&!snapshot().log[1].hits,'pair isolation')
 side.querySelector('.phase').value='第二阶段';side.querySelector('.condition').value='燃烧';side.querySelector('.down').checked=false
 await tap('status')
 assert(status().includes('第二阶段')&&status().includes('燃烧')&&!items.some(x=>x.type==='LABEL'),'condition in panel')
 const oldStamp=snapshot().stamp,oldCount=frames.length
 await tap('replay');await wait();await wait();await wait()
 assert(snapshot().stamp===oldStamp&&frames.length>oldCount&&frames.at(-1).pools.join()===state.log[0].pools.join(),'replay')
 find('recap').click()
 assert(find('sheetBody').textContent.includes('受伤 7'),'report')
 find('sheet').close()

 const byName=name=>[...d.querySelectorAll('button')].find(el=>el.textContent===name&&!el.closest('[hidden]'))
 const tools=name=>[...d.querySelectorAll('.toolsBar button,.wj-quick button,.reelTransport button')].find(el=>el.textContent===name)
 tools('怪物档案').click()
 let sub=find('sheetBody').querySelector('select');sub.value='C';sub.onchange()
 assert(find('sheetBody').textContent.includes('受伤 7'),'history')
 let label=text=>[...find('sheetBody').querySelectorAll('label')].find(e=>e.firstChild.textContent===text).querySelector('input,select')
 label('阶段').value='第三阶段';await byName('保存阶段到本机').onclick()
 await byName('切换并公开').onclick();await wait()
 assert(status().includes('第三阶段'),'phase')
 tools('时间轴').click()
 label('执行后等待秒数').value='0.1'
 for(let op of ['camera:240','wait','fx:余音']){
 label('特效 / 取景棋子').value='C';label('演出指令').value=op;await byName('加入序列').onclick()
 }
 await byName('保存并开演').onclick();await wait();await wait();await wait()
 assert(tools('继续演出'),'reel wait')
 tools('继续演出').click();await wait();await wait();await wait()
 assert(meta[show]?.effect==='余音'&&meta[show]?.actor==='C','reel fx')
 await tap('end')

 tools('印记与音效').click()
 label('全桌主题').selectedIndex=2
 await byName('应用主题').onclick()
 assert(snapshot().skin===2,'chapter skin')
 tools('快捷栏').click()
 label('车票 1').value='sting:0'
 await byName('保存 · 常态').onclick()
 assert(tools('1 到站钟'),'keys')
 tools('历石存档').click()
 await byName('记录当前战局').onclick()
 const bookKey=Object.keys(localStorage).find(k=>k.startsWith('wm:campaign/'))
 const store=JSON.parse(localStorage.getItem(bookKey))
 assert(store.saves.length===1&&store.reels.length&&store.profiles.length,'checkpoint')
 let exported
 const old=w.URL.createObjectURL;w.URL.createObjectURL=b=>{exported=b;return 'blob:test'}
 w.HTMLAnchorElement.prototype.click=()=>{}
 await byName('导出 JSON').onclick()
 w.URL.createObjectURL=old
 let file=find('sheetBody').querySelector('input[type=file]')
 let dataFile=new w.DataTransfer();dataFile.items.add(new w.File([exported],'save.json'))
 file.files=dataFile.files;await file.onchange()
 assert(find('sheet').textContent.includes('将替换本机档案'),'import '+find('sheet').querySelector('.boothNotice').textContent)
 await byName('确认恢复本机档案').onclick()
 assert(byName('撤销上次导入'),'undo import')
 const published=snapshot().stamp
 await byName('还原为未发布草稿').onclick()
 assert(snapshot().stamp===published&&find('pendingTag').textContent==='未发布','draft')
 snapshot().units[0].pilot='guest-check'
 role='PLAYER'
 f.onload=async()=>{let q=f.contentWindow;q.postMessage({id:'OBR_READY',data:{ref:'test',userId:'two'}},location.origin)
 await wait();await wait()
 let doc=q.document
 doc.querySelector('#openScore').click()
 let ok=doc.documentElement.dataset.wjTheme==='black-chapter'&&doc.querySelector('#camp1').textContent.includes('第三阶段')&&!doc.querySelector('.personal pre')?.textContent.includes('SECRET')&&doc.querySelector('#squad').classList.contains('passenger')&&!doc.querySelector('.cueList')&&!doc.querySelector('#scorePause')&&doc.querySelector('#workbench').hidden&&doc.querySelector('#myTurn')&&!doc.querySelector('.myTicket').hidden&&doc.querySelector('.booth').hidden
 doc.getElementById('sheet').close()
 const click=id=>doc.getElementById(id).click()
 doc.querySelector('.routeSteps [data-step="1"]').click()
 ok=ok&&doc.querySelector('#sheet').open&&doc.querySelector('#sheetBody').textContent.includes('最近一轮已结算')&&doc.querySelectorAll('.assignmentMap circle').length===2&&!doc.querySelector('.assignmentMap button')&&!doc.querySelector('#sheetBody .primary')
 const svg=doc.querySelector('.wj-clash-svg'),mutual=svg.querySelector('g.mutual')
 if(!mutual||!mutual.querySelector('.clash-diamond')||svg.querySelectorAll('.link-flow').length!==2)throw Error('missing threads')
 mutual.dispatchEvent(new q.PointerEvent('pointerenter'))
 const idle=svg.querySelector('g:not(.is-active) .link-flow')
 ok=ok&&q.getComputedStyle(idle).animationPlayState==='paused'&&q.getComputedStyle(mutual.querySelector('.link-flow')).animationDuration==='1.5s'
 mutual.dispatchEvent(new q.PointerEvent('pointerleave'))
 ok=ok&&!svg.classList.contains('has-hover')
 doc.querySelector('.graphMapToggle').click();await wait();ok=ok&&!arrows().length
 doc.querySelector('.graphMapToggle').click();await wait();ok=ok&&arrows().length===15&&arrows().filter(x=>x.zIndex===102&&x.style.strokeDash.join()==='10,22').length===3
 const update=structuredClone(snapshot())
 update.stamp='test-live-graph';update.units.find(u=>u.id==='A').target='C'
 q.postMessage({id:'OBR_SCENE_METADATA_EVENT_CHANGE',data:{metadata:{...meta,'cn.westmarch/formation2':update}}},location.origin)
 await wait()
 ok=ok&&doc.querySelector('#sheet').open&&doc.querySelector('#sheetBody').textContent.includes('待结算')&&arrows().length===5
 doc.getElementById('sheet').close()
 update.stamp='player-feed';update.log.at(-1).record='new-player-result'
 q.postMessage({id:'OBR_SCENE_METADATA_EVENT_CHANGE',data:{metadata:{...meta,'cn.westmarch/formation2':update}}},location.origin)
 await wait();await wait()
 const received=()=>[...document.querySelectorAll('#mapfx')].some(el=>el.contentDocument.querySelector('[data-record="new-player-result"]'))
 for(let i=0;i<8&&!received();i++)await wait()
 if(!received()){out.textContent='PLAYER FEED FAIL';return}
 click('pickSelf');doc.querySelector('#sheetBody button').click()
 doc.querySelector('#camp1 .head').click()
 ok=ok&&!doc.getElementById('aimAt').hidden
 click('aimAt')
 let field=doc.querySelector('#sheetBody textarea')
 field.value='临时草稿';field.oninput();doc.getElementById('sheet').close()
 click('myTurn')
 ok=ok&&doc.querySelector('#sheetBody textarea').value==='临时草稿'&&!JSON.stringify(meta).includes('临时草稿')
 doc.getElementById('sheet').close()
 const ctl=(name)=>[...doc.querySelectorAll('button')].find(el=>el.textContent===name)
 ctl('乘客证').click()
 let skills=doc.querySelectorAll('.stationForm textarea')
 skills[1].value='测试秘仪'
 await ctl('保存并绑定').onclick()
 const card=doc.querySelector('.ritual[title="测试秘仪"]')
 if(!card){out.textContent='PLAYER CARD FAIL';return}
 const target=doc.querySelector('#camp1 .head')
 card.scrollIntoView({block:'center'})
 let start=card.getBoundingClientRect(),dest=target.getBoundingClientRect()
 for(let [event,r] of [['pointerdown',start],['pointermove',dest],['pointerup',dest]])card.dispatchEvent(new q.PointerEvent(event,{pointerId:9,bubbles:true,clientX:r.left+8,clientY:r.top+8}))
 ok=ok&&doc.querySelector('#sheet').open&&doc.querySelector('#sheetBody textarea')?.value==='测试秘仪'&&!JSON.stringify(meta).includes('测试秘仪')
 out.textContent=ok&&!doc.getElementById('settle').offsetWidth&&q.document.querySelector('#admin')?.hidden&&q.document.querySelector('#camp0').textContent.includes('wet')?'SQUAD PASS':'PLAYER FAIL'}
 f.contentWindow.location.reload()
 }catch(e){out.textContent='ERROR '+e.stack+' '+d.body.innerText.slice(0,100)}
}
</script>`
let release;http.createServer((req,res)=>{
 let file=req.url.slice(1).split('?')[0]
 if(file==='hold'){release=()=>res.end();setTimeout(release,17000);return}
 if(file==='done'){release?.();return res.end()}
 if(!file)return res.end(html)
 if(!['room.js','board.js','index.html','portraits.png','station.png','style.css','handoff.css','boss.css','story-tree.css','cast-batches.css','clues.css','icon.svg'].includes(file)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',file.endsWith('js')?'text/javascript':file.endsWith('html')?'text/html':file.endsWith('css')?'text/css':'image/png')
 fs.createReadStream(file).pipe(res)
}).listen(process.send?0:15185,'127.0.0.1',function(){process.send?.(this.address().port)})
setTimeout(()=>process.exit(0),22000)


