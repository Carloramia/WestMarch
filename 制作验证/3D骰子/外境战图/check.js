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
async function verify(){
 let count=0
 function check(x,msg){if(!x)throw Error(msg);count++}
 const wait=()=>new Promise(r=>setTimeout(r,40))
 check(events.length===9&&new Set(routes.map(String)).size===9,'matrix')
 check(events[0].tot.join()==='11,10','max2')
 check(events[5].win===-1,'tie')
 $('go').click();check(t===0&&playing,'begin');$('go').click()
 let snap=JSON.stringify(snapshot())
 for(let j=0;j<9;j++){
 for(let m of [200,650,980,1495,1520,1630,1950,2100])seek(j*D+m,false)
 check(current()===j,'step')
 }
 seek(9*D,false);check(!playing&&$('next').disabled,'end')
 $('replay').click();check(playing&&t===0,'replay');seek(0,false)
 $('edit').click();let s=$('rows').querySelector('select');s.value='2';s.onchange();$('apply').click();check(events[0].ids[0]===2,'swap')
 restore(JSON.parse(snap));check(JSON.stringify(snapshot())===snap,'save')
 editPerson(0);$('mod').value='-3';$('save').click();check(events[0].tot[0]===6,'mod')
 restore(JSON.parse(snap))
 let r=c.getBoundingClientRect()
 function dragTest(x,y,dx,dy){
 c.setPointerCapture=()=>{}
 let p={clientX:r.x+x*r.width/W,clientY:r.y+y*r.height/B,pointerId:1};c.onpointerdown(p);p.clientX+=dx*r.width/W;p.clientY+=dy*r.height/B;c.onpointermove(p);c.onpointerup(p)
 }
 dragTest(315,139,208,100);check(Math.abs(people[0].x-523)<1,'drag')
 $('pen').click();dragTest(8,8,110,45);check(ink[0].length>1,'ink');$('undo').click();$('pen').click()
 zoom(1.2);check(cam.z===1.2,'zoom');home()
 restore(JSON.parse(snap))
 let state={},role='GM',items=Array.from({length:6},(_,j)=>({id:'id'+j,type:'IMAGE',layer:'CHARACTER',visible:true,name:'token'+j,position:{x:(j<3?10:60),y:j%3*30},image:{url:''}}))
 let ob={player:{getRole:async()=>role,getSelection:async()=>[]},scene:{isReady:async()=>true,onReadyChange(){},onMetadataChange(f){this.receive=f;return ()=>{}},getMetadata:async()=>state,setMetadata:async v=>{state=v},items:{getItems:async()=>items}}}
 let labels=[]
 ob.scene.items.getItems=async()=>[...items,...labels]
 ob.scene.items.addItems=async list=>{labels.push(...list)}
 ob.scene.items.deleteItems=async ids=>{labels=labels.filter(v=>!ids.includes(v.id))}
 function builder(){
 let data={id:crypto.randomUUID(),type:'LABEL'}
 let proxy=new Proxy({},{get:(_,k)=>v=>{if(k==='build')return data;data[k]=v;return proxy}})
 return proxy
 }
 attachRoom(ob,builder);await wait();await $('obr').onclick();await $('pull').onclick();check(people[0].token==='id0','import')
 await $('obr').onclick();await $('push').onclick();check(state[KEY].state.events.length===9&&playing,'sync')
 seek(1700,false);await $('obr').onclick();await $('content').querySelectorAll('button')[3].onclick()
 check(labels.length===2&&labels[0].attachedTo==='id0','labels')
 await $('obr').onclick();await $('content').querySelectorAll('button')[4].onclick();check(!labels.length,'clear')
 role='PLAYER';await $('obr').onclick();check(!$('push'),'role')
 restore(JSON.parse(snap));state[KEY].stamp='new';ob.scene.receive(state);check(people[0].name==='token0','receive')
 seek(0,false);document.body.innerHTML='<p id="tested">PASS '+count+'</p>'
}
window.alert=msg=>{throw Error(msg)}
verify().catch(e=>document.body.innerHTML='<p id="tested">FAIL '+e.message+' '+e.stack+'</p>')
