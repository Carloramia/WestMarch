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
