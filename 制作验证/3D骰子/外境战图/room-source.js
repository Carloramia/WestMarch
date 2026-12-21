'use strict'
const KEY='cn.westmarch.clash/board'
function attachRoom(OBR,buildLabel){
 let seen='',unsub,epoch=0
 const button=$('obr')
 button.hidden=false
 async function gm(){if(await OBR.player.getRole()!=='GM')throw Error('仅主持人可以同步编排')}
 function receive(meta){
 let data=meta[KEY]
 if(!data||data.stamp===seen)return
 try{
 restore(data.state);seen=data.stamp;if($('binding')&&!$('binding').hidden){$('binding').hidden=true;document.querySelector('main').hidden=false}
 if(data.start){let elapsed=Math.max(0,Date.now()-data.start);$('speed').value='1';seek(elapsed,true)}
 closePanel();message('已读取房间战图')
 }catch(e){message('房间数据不兼容')}
 }
 async function watch(){
 let id=++epoch
 unsub?.();unsub=null;seen=''
 if(!await OBR.scene.isReady()||id!==epoch){message('等待场景');return}
 unsub=OBR.scene.onMetadataChange(receive)
 let m=await OBR.scene.getMetadata()
 if(id===epoch)receive(m)
 }
 async function pull(){
 await gm()
 let sel=await OBR.player.getSelection()||[]
 let tokens=(await OBR.scene.items.getItems()).filter(it=>it.type==='IMAGE'&&it.layer==='CHARACTER'&&it.visible&&(!sel.length||sel.includes(it.id)))
 if(tokens.length!==6)throw Error('请在地图上选择六枚可见的角色棋子')
 // Left and right groups are mapped independently, top to bottom.
 tokens.sort((a,b)=>a.position.x-b.position.x)
 tokens=[0,3].flatMap(k=>tokens.slice(k,k+3).sort((a,b)=>a.position.y-b.position.y))
 let xs=tokens.map(it=>it.position.x),ys=tokens.map(it=>it.position.y)
 let fit=(v,arr,size,pad)=>Math.min(...arr)===Math.max(...arr)?size/2:pad+(v-Math.min(...arr))*(size-2*pad)/(Math.max(...arr)-Math.min(...arr))
 let used=new Set()
 let updated=tokens.map((it,i)=>{
 let idx=people.findIndex(p=>p.token===it.id)
 if(idx<0||Math.floor(idx/3)!==Math.floor(i/3))idx=i
 used.add(idx)
 let p=people[idx],src=it.image.url
 if(!/^https:\/\//.test(src))src=''
 return {...p,name:(it.text?.plainText||it.name||p.name).trim().slice(0,8),src,token:it.id,x:fit(xs[i],xs,W,132),y:fit(ys[i],ys,B,100)}
 })
 if(used.size!==6)throw Error('棋子与已绑定席位冲突，请重新打开白板后导入')
 let mapping=updated.map(p=>people.findIndex(x=>x.token===p.token))
 if(mapping.every((idx,i)=>idx>=0&&Math.floor(idx/3)===Math.floor(i/3)))updated=mapping.map((_,i)=>updated[mapping.indexOf(i)])
 people=updated;home();loadEvents(events.map(e=>({...e,mods:e.ids.map(id=>people[id].mod)})))
 message('已导入六枚棋子 · 请核对阵营和加值');closePanel()
 }
 async function markers(clear){
 await gm()
 const all=await OBR.scene.items.getItems(),tag=KEY+'/marker'
 const prior=all.filter(it=>it.type==='LABEL'&&it.metadata?.[tag]===true).map(it=>it.id)
 if(clear){
 if(prior.length)await OBR.scene.items.deleteItems(prior)
 message('已清除轮战标签');closePanel();return
 }
 const done=events.filter((_,j)=>t>=j*D+H)
 if(!done.length)throw Error('请至少结算一场再标记')
 const labels=people.flatMap((p,id)=>{
 let e=done.findLast(ev=>ev.ids.includes(id))
 if(!e)return []
 let token=all.find(it=>it.id===p.token&&it.visible&&it.layer==='CHARACTER')
 if(!token)throw Error('请先从当前场景读取六枚棋子，确认棋子可见')
 let k=e.ids.indexOf(id),state=e.win<0?'平局':e.win===k?'胜出':'打断'
 let label=buildLabel().plainText(equation(e,k,H)+'  '+state)
 .position({x:token.position.x,y:token.position.y+76}).attachedTo(token.id)
 .fontSize(20).fillColor(C[k]).backgroundColor('#17110e').backgroundOpacity(.94)
 .metadata({[tag]:true}).build()
 return [label]
 })
 await OBR.scene.items.addItems(labels)
 if(prior.length)await OBR.scene.items.deleteItems(prior)
 message('已在棋子旁标记最近一次结果');closePanel()
 }
 async function publish(){
 await gm()
 let state=structuredClone(snapshot())
 if(state.people.some(p=>p.src.startsWith('data:'))||state.paper.startsWith('data:'))throw Error('本地图片只用于单机存档。房间请使用默认底图和默认或平台头像')
 state.t=0
 let payload={state,stamp:crypto.randomUUID(),start:Date.now()}
 if(new TextEncoder().encode(JSON.stringify(payload)).length>14500)throw Error('轨迹过长，请撤去部分标绘')
 seen=payload.stamp
 await OBR.scene.setMetadata({[KEY]:payload})
 seen='';receive({[KEY]:payload})
 }
 button.onclick=async()=>{
 try{
 if(!await OBR.scene.isReady())throw Error('请先打开 Owlbear 场景')
 let host=await OBR.player.getRole()==='GM'
 panel('Owlbear Rodeo','<p>房间中的扩展窗口共享同一套战图。同步会替换当前编排，并向全房间公开全部骰面。手动暂停和回看只影响自己。</p>'+(host?'<p>选六枚可见角色，按左右各三枚分队，各队从上到下对应席位。导入只读取棋子，不会移动原图。</p><button id="pull">读取所选棋子</button><button id="push" class="primary">发布并开战</button>':'')+'<button id="fetch">读取房间进度</button>')
 let guard=fn=>()=>fn().catch(e=>alert(e.message))
 if(host){
 $('pull').onclick=guard(pull);$('push').onclick=guard(publish)
 if(buildLabel){
 let p=document.createElement('p');p.textContent='以下操作会更新原地图上所有人可见的轮战标签。只替换本扩展创建的标签。';$('content').append(p)
 for(let clear of [false,true]){
 let b=document.createElement('button');b.textContent=clear?'清除轮战标签':'标记已结算结果';b.onclick=guard(()=>markers(clear));$('content').append(b)
 }
 }
 }
 $('fetch').onclick=guard(async()=>{let m=await OBR.scene.getMetadata();if(!m[KEY])throw Error('主持人尚未发布');seen='';receive(m)})
 }catch(e){message(e.message)}
 }
 OBR.scene.onReadyChange(()=>watch().catch(e=>message(e.message)))
 watch().catch(e=>message(e.message))
}
function previewMap(obr,curve,root,bound){
 const tag='cn.westmarch.clash/preview-v1',local=obr.scene.local
 const box=document.createElement('div')
 box.id='aim'
 box.innerHTML=`<button id="preview" aria-pressed="false">地图预览</button>
 <select id="aimDir" aria-label="箭头方向"><option value="both">双向拼点</option><option value="a">甲 → 乙</option><option value="b">乙 → 甲</option></select>
 <label>弧度 <input type="range" min="-100" max="100" step="2" value="32" id="bend"></label>
 <button id="straight">拉直</button><button id="small">收窄面板</button><span id="aimNote" role="status">仅自己可见</span>`
 $('sides').after(box)
 const note=s=>$('aimNote').textContent=s
 let on=false,compact=false,dirty=false,running=false,version=0,old=null,serial=''
 function parts(a,b){
 let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)
 if(d<1)return []
 let h=Number($('bend').value)/100*Math.min(680,Math.max(190,d))
 let at=u=>({x:a.x+dx*u+dy/d*h*4*u*(1-u),y:a.y+dy*u-dx/d*h*4*u*(1-u)})
 let mode=$('aimDir').value,paths=[]
 let cut=Math.min(.23,54/Math.hypot(d,4*h))
 function branch(u,v,color){
 let points=Array.from({length:29},(_,i)=>at(u+(v-u)*i/28))
 let end=at(v),prev=at(v-(v-u)/50),r=Math.atan2(end.y-prev.y,end.x-prev.x)
 let size=Math.min(30,Math.max(8,Math.hypot(d,h)*.092))
 let wing=j=>({x:end.x-size*Math.cos(r+j*.45),y:end.y-size*Math.sin(r+j*.45)})
 paths.push({points,color,width:5},{points:[wing(-1),end,wing(1)],color,width:7})
 }
 if(mode==='both'){branch(cut,.48,'#ffbf49');branch(1-cut,.52,'#ff6445')}
 else if(mode==='a')branch(cut,1-cut,'#ffbf49')
 else branch(1-cut,cut,'#ff6445')
 return [true,false].flatMap(shadow=>paths.map(({points,color,width})=>curve().name('外境 · 本地指向').layer('POINTER').locked(true).metadata({[tag]:true}).points(points).tension(0).closed(false).fillOpacity(0).strokeWidth(width+(shadow?4:0)).strokeColor(shadow?'#190f08':color).strokeOpacity(shadow?.9:1).build()))
 }
 async function sync(){
 let v=version
 if(!old){
 if(!await obr.scene.isReady())return
 const list=await local.getItems()
 if(v!==version)return
 old=list.filter(it=>it.type==='CURVE'&&it.metadata?.[tag]===true)
 }
 let pair=bound(),ok=on&&pair.every(Boolean)&&pair[0].id!==pair[1].id&&!root.hidden
 let signature=ok?JSON.stringify([pair.map(p=>[p.id,p.position]),$('aimDir').value,$('bend').value]):'-'
 if(serial===signature)return
 let next=ok?parts(pair[0].position,pair[1].position):[]
 if(old.length!==next.length){
 if(old.length)await local.deleteItems(old.map(it=>it.id))
 if(v!==version)return
 old=[]
 if(next.length)await local.addItems(next)
 }else if(next.length){
 next.forEach((item,k)=>item.id=old[k].id)
 await local.updateItems(old,items=>{items.forEach((it,k)=>{it.points=next[k].points;it.style=next[k].style})})
 }
 if(v!==version)return
 old=next;serial=signature
 note(!on?'仅自己可见':!ok?'请选择两枚棋子':!next.length?'棋子重叠，请移开一枚':'地图预览中 · 仅自己可见')
 }
 async function update(){
 dirty=true;if(running)return
 running=true
 try{while(dirty){dirty=false;await sync()}}
 catch(e){old=null;serial='';note('预览失败 · '+(e.message||String(e)))}
 finally{running=false}
 }
 function toggle(v){
 on=v;$('preview').classList.toggle('active',on);$('preview').setAttribute('aria-pressed',String(on));$('preview').textContent=on?'关闭预览':'地图预览';serial='';update()
 }
 $('preview').onclick=()=>toggle(!on)
 $('straight').onclick=()=>{$('bend').value=0;update()}
 $('bend').oninput=$('aimDir').onchange=update
 $('small').onclick=async()=>{
 compact=!compact;root.classList.toggle('narrow',compact);$('small').textContent=compact?'展开面板':'收窄面板'
 try{await obr.action.setWidth(compact?420:1050);await obr.action.setHeight(compact?465:680)}catch{note('当前窗口不支持自动调整大小')}
 }
 obr.scene.onReadyChange(ready=>{version++;old=null;serial='';if(ready)toggle(false)})
 new MutationObserver(()=>{if(root.hidden){toggle(false);if(compact)$('small').click()}}).observe(root,{attributes:true,attributeFilter:['hidden']})
 window.addEventListener('pagehide',()=>{if(old?.length)local.deleteItems(old.map(it=>it.id)).catch(()=>{})})
 update()
 return update
}
function startMap(obr,buildLabel,curve){
 const root=$('binding'), key='cn.westmarch.clash/pair-v1'
 root.innerHTML=`<div class="top"><b>外 境　 /　地图拼点</b><button id="refresh">重新读取</button><button id="six">三对三轮战</button></div>
 <p id="count">等待读取场景…</p>
 <div id="sides"></div><canvas id="duel" width="1800" height="460"></canvas>
 <p id="report" role="status"></p><div class="top"><button id="fight" class="primary" disabled>拼点并标记到地图</button><button id="retry">本地试掷</button><button id="erase">清除本扩展的双人标签</button></div>
 <p>选中两枚地图棋子后打开扩展，或直接从上方列表选择。以棋子 ID 绑定，拖动后标签随行。正式拼点将向房间写入公开结果，不更改原棋子。</p>`
 const ids=[0,1],ctx=$('duel').getContext('2d')
 for(let i of ids){
 let d=document.createElement('section')
 d.innerHTML='<img hidden alt=""><div><b>'+['甲方','乙方'][i]+'</b>　<span></span><br><select aria-label="棋子"></select><br>加值 <input aria-label="加值" type="number" min="-99" max="99" value="0"></div>'
 $('sides').append(d)
 }
 const cards=[...$('sides').children],sels=cards.map(s=>s.querySelector('select')),mods=cards.map(s=>s.querySelector('input'))
 let tokens=[],host=false,busy=false,gen=0,lastSel='',useSelection=true
 const say=s=>$('report').textContent=s
 const valid=it=>it.type==='IMAGE'&&it.visible!==false&&it.layer!=='MAP'&&it.layer!=='FOG'
 const name=it=>it.text?.plainText?.trim()||it.name||'未命名'
 const bound=()=>sels.map(s=>tokens.find(v=>v.id===s.value))
 const redraw=previewMap(obr,curve,root,bound)
 function show(){
 redraw()
 let pair=bound(),ok=pair.every(Boolean)&&pair[0].id!==pair[1].id
 $('fight').disabled=!host||!ok||busy;$('erase').disabled=!host||busy;$('retry').disabled=!ok||busy
 $('six').disabled=busy
 for(let i of ids){
 let it=pair[i],pic=cards[i].querySelector('img')
 cards[i].querySelector('span').textContent=it?'已绑定 · '+it.id.slice(-6):'未选择'
 let url=it?.image?.url
 if(url&&/^https:\/\//.test(url)){if(pic.getAttribute('src')!==url)pic.src=url;pic.hidden=false;pic.onerror=()=>pic.hidden=true}else pic.hidden=true
 sels[i].disabled=mods[i].disabled=busy
 }
 }
 function reset(){ctx.clearRect(0,0,1800,330);say('请选择两枚不同棋子。金色与红色表示本次对阵的两方。')}
 for(let i of ids){
 sels[i].onchange=()=>{useSelection=false;mods[i].value=0;reset();show()}
 mods[i].oninput=()=>reset()
 }
 async function read(force=false){
 if(busy)return
 const version=++gen
 try{
 if(!await obr.scene.isReady()){tokens=[];show();$('count').textContent='尚未打开场景';return}
 const [all,sel,role]=await Promise.all([obr.scene.items.getItems(),obr.player.getSelection(),obr.player.getRole()])
 if(busy||gen!==version)return
 host=role==='GM'
 let before=sels.map(s=>s.value)
 tokens=all.filter(valid).sort((a,b)=>a.position.x-b.position.x)
 let selected=tokens.filter(it=>sel?.includes(it.id))
 let sig=selected.map(it=>it.id).sort().join('|')
 if(force||sig!==lastSel&&selected.length===2)useSelection=true
 lastSel=sig
 let pair=useSelection&&selected.length===2?selected.map(it=>it.id):before
 if(!force&&pair.every(x=>before.includes(x)))pair=before
 if(tokens.length===2&&!pair.some(Boolean))pair=tokens.map(it=>it.id)
 for(let i of ids){
 let s=sels[i];s.replaceChildren(new Option('选择地图棋子',''))
 for(let it of tokens)s.add(new Option(name(it).slice(0,24)+' · '+it.id.slice(-6),it.id))
 s.value=pair[i]||''
 if(before[i]!==s.value){mods[i].value=0;reset()}
 }
 $('count').textContent='已连接 Owlbear　 /　'+(host?'主持人':'玩家 · 仅本地试掷')+'　 /　可用棋子 '+tokens.length+'　 /　选中 '+selected.length
 show()
 }catch(err){tokens=[];show();say('读取场景失败：'+err.message)}
 }
 function paint(e,age){
 ctx.setTransform(2,0,0,2,0,0);ctx.fillStyle='#110e0b';ctx.fillRect(0,0,900,165)
 for(let i of ids){
 let X=i?675:225,loss=e.win===1-i&&age>=1480
 for(let k=0;k<3;k++){
 let x=X+(k-1)*88;ctx.save()
 if(loss){
 ctx.translate(x,57);ctx.scale(.84,.84)
 shatter(0,0,e.pools[i][k],i,clamp((age-1480)/400))
 }else{
 if(age>=600&&!e.keep[i].includes(k))ctx.globalAlpha=.35
 die(x,57,59,e.pools[i][k],i,(1-clamp(age/(450+65*k)))**2)
 if(age>=600&&e.keep[i].includes(k)){ctx.strokeStyle=C[i];ctx.lineWidth=2;ctx.strokeRect(x-35,22,70,70)}
 }
 ctx.restore()
 }
 text(equation(e,i,age),X,128,24,C[i])
 }
 text(age<1480?'VS':(['>','<'][e.win]||'='),450,74,36,gold)
 }
 async function clear(){
 let all=await obr.scene.items.getItems()
 let old=all.filter(it=>it.type==='LABEL'&&it.metadata?.[key]===true).map(it=>it.id)
 if(old.length)await obr.scene.items.deleteItems(old)
 say('已清除 '+old.length+' 枚双人拼点标签')
 }
 async function fight(write){
 if(busy)return
 let pair=bound(),m=mods.map(s=>s.valueAsNumber)
 if(!pair.every(Boolean)||pair[0].id===pair[1].id)return
 if(m.some(v=>!Number.isInteger(v)||Math.abs(v)>99)){say('加值应为 −99 至 99 的整数');return}
 busy=true;show()
 try{
 let e=resolve({ids:[0,3],mods:m,pools:ids.map(()=>ids.concat(2).map(()=>1+Math.floor(Math.random()*6)))})
 say(pair.map(name).join('　VS　'))
 await runTray(ctx,e)
 let result=e.win<0?'平局 · 双方保留':name(pair[e.win])+' 胜出，'+name(pair[1-e.win])+' 行动打断'
 say(result+'　·　本地结果')
 if($('preview').getAttribute('aria-pressed')==='true')$('preview').click()
 if(!write)return
 if(await obr.player.getRole()!=='GM')throw Error('只有主持人可以写入')
 let all=await obr.scene.items.getItems()
 let labels=pair.map((p,i)=>{
 let token=all.find(v=>v.id===p.id&&valid(v))
 if(!token)throw Error('棋子已移除或隐藏')
 let state=e.win===-1?'平局':e.win===i?'胜出':'打断'
 return buildLabel().plainText(equation(e,i,2000)+'  '+state)
 .position({x:token.position.x,y:token.position.y-78}).attachedTo(token.id)
 .fontSize(20).fillColor(C[i]).backgroundColor('#17110e').backgroundOpacity(.94)
 .metadata({[key]:true}).build()
 })
 let prev=all.filter(it=>it.type==='LABEL'&&it.metadata?.[key]===true&&pair.some(p=>p.id===it.attachedTo)).map(it=>it.id)
 await obr.scene.items.addItems(labels)
 say(result+'　·　已写入地图')
 if(prev.length)await obr.scene.items.deleteItems(prev)
 }catch(err){say('地图操作失败 · '+err.message)}
 finally{busy=false;show();read()}
 }
 $('refresh').onclick=()=>read(true)
 $('fight').onclick=()=>fight(true);$('retry').onclick=()=>fight(false)
 $('erase').onclick=()=>clear().catch(e=>say(e.message))
 $('six').onclick=()=>{root.hidden=true;document.querySelector('main').hidden=false;message('三对三模式 · 在房间菜单中导入六枚角色')}
 let back=document.createElement('button');back.textContent='地图拼点';back.onclick=()=>{seek(t,false);document.querySelector('main').hidden=true;root.hidden=false;read(true)}
 document.querySelector('.tools').prepend(back)
 let timer;function update(){if(!timer)timer=setTimeout(()=>{timer=null;read()},85)}
 obr.player.onChange(update);obr.scene.items.onChange(update);obr.scene.onReadyChange(update)
 reset();read(true)
}

if(floatKey)detachedLeft()
else if(ordersKey)ordersWindow()
else if(pointWindowKey)pointWindow()
else if(stageToken)stageWindow()
else if(dockToken)rightWindow()
else if(window.parent!==window&&new URLSearchParams(location.search).has('obrref')){
 const root=document.createElement('article')
 root.id='binding'
 document.body.prepend(root)
 document.querySelector('main').hidden=true
 function wait(msg){
 root.innerHTML='<h2>外境 · 地图拼点</h2><p></p><button>重新连接</button>'
 root.querySelector('p').textContent=msg
 root.querySelector('button').onclick=()=>location.reload()
 }
 wait('正在连接 Owlbear · 本机版 3.17.0')
 let timer=setTimeout(()=>wait('未收到 Owlbear 房间握手，请刷新整个房间页面。'),7000)
 try{
 const {OBR,buildLabel,buildCurve,buildImage,buildEffect}=localSDK()
 OBR.onReady(()=>{clearTimeout(timer);try{startMap(OBR,buildLabel,buildCurve);attachRoom(OBR,buildLabel);squad(OBR,buildLabel,buildCurve,root,buildImage,buildEffect)}catch(err){wait(err.message)}})
 }catch(err){clearTimeout(timer);wait(err.message)}
}


if(window.parent===window&&location.search.includes('team'))squad(null,null,null,document.querySelector('main'))
