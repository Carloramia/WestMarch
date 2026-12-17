const http=require('node:http'),fs=require('node:fs')
const html=`<!doctype html><meta charset="utf-8"><body><p id="res">WAIT</p><iframe width="500" height="1080"></iframe><script>
let f=document.querySelector('iframe'),out=document.querySelector('p')
let items=['A','B','C','D','E'].map((id,k)=>({id,type:'IMAGE',visible:true,name:'同名',position:{x:k*100,y:k*80},layer:'CHARACTER',image:{url:''}}))
let paints=0,frames=[],modals=0,local=[],meta={},role='GM'
onmessage=({data:m,source})=>{
 if(!m.nonce)return
 if(m.id==='OBR_MODAL_OPEN'){
 let fx=document.createElement('iframe');fx.id='mapfx';fx.width=960;fx.height=600;fx.src=m.data.url;document.body.append(fx)
 modals++
 let bc=new BroadcastChannel(m.data.id);bc.onmessage=e=>{if(e.data?.points){frames.push(e.data);let can=fx.contentDocument?.querySelector("body>canvas");if(can&&can.getContext("2d").getImageData(0,0,can.width,can.height).data.some(v=>v))paints++}}
 }
 if(m.id==='OBR_MODAL_CLOSE'){
 let fx=document.querySelector('#mapfx'),can=fx?.contentDocument.querySelector('body>canvas')
 if(can&&can.getContext('2d').getImageData(0,0,can.width,can.height).data.some(v=>v))paints++
 fx?.remove()
 }
 if(m.id==='OBR_POPOVER_OPEN'){let right=document.createElement('iframe');right.id='inspectwin';right.width=504;right.height=1080;right.src=m.data.url;document.body.append(right)}
 if(m.id==='OBR_SCENE_SET_METADATA')Object.assign(meta,m.data.update)
 if(m.id==='OBR_SCENE_ITEMS_DELETE_ITEMS')items=items.filter(x=>!m.data.ids.includes(x.id))
 const data={ready:true,width:2400,height:1200,role,id:'uid',metadata:meta,selection:['A','C'],items}
 if(m.id==='OBR_VIEWPORT_TRANSFORM_POINT')data.point={x:m.data.point.x+300,y:m.data.point.y+170}
 if(m.id.startsWith('OBR_SCENE_LOCAL_'))data.items=local
 if(m.id==='OBR_SCENE_LOCAL_ADD_ITEMS')local.push(...m.data.items)
 if(m.id==='OBR_SCENE_LOCAL_DELETE_ITEMS')local=local.filter(x=>!m.data.ids.includes(x.id))
 if(m.id==='OBR_SCENE_LOCAL_UPDATE_ITEMS')m.data.updates.forEach(u=>Object.assign(local.find(x=>x.id===u.id),u))
 if(m.id==='OBR_SCENE_ITEMS_ADD_ITEMS')items.push(...m.data.items)
 source.postMessage({id:m.id+'_RESPONSE'+m.nonce,data},location.origin)
}
f.src='/index.html?obrref='+encodeURIComponent(btoa(location.origin+' test'))
f.onload=async()=>{
 let w=f.contentWindow,d=w.document,find=id=>d.getElementById(id)
 w.postMessage({id:'OBR_READY',data:{ref:'test',userId:'user'}},location.origin)
 try{
 let wait=()=>new Promise(r=>setTimeout(r,100)),assert=(ok,key)=>{if(!ok)throw Error(key+' '+find('activity')?.textContent)}
 await wait();await wait()
 assert(find('assign')&&!find('admin').hidden,'GM')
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
 await wait();assert(local.length===0,'arrows '+local.length)
 d.querySelector('.unit button:nth-child(2)').click()
 find('sheetBody').querySelector('textarea').value='Skill';find('sheetBody').querySelectorAll('textarea')[1].value='wet'
 find('sheetBody').querySelector('button').click()
 find('mine').click();find('sheetBody').querySelector('textarea').value='SECRET';find('sheetBody').querySelector('button').click();find('sheet').close()
 await find('saveTeam').onclick()
 assert(!JSON.stringify(meta).includes('SECRET')&&JSON.stringify(meta).includes('wet'),'privacy')
 w.postMessage({id:'OBR_BROADCAST_MESSAGE_cn.westmarch/intent3',data:{connectionId:'actor1',data:{stamp:meta['cn.westmarch/formation2'].stamp,proposal:{actor:'B',target:'C',kind:'交锋',motif:'雷霆',move:'testmove'}}}},location.origin)
 await wait()
 assert(find('inbox').textContent.includes('1'),'proposal')
 find('inbox').click();find('sheetBody').querySelector('button').click()
 find('order').click()
 find('sheetBody').querySelectorAll('button')[1].click()
 find('sheetBody').querySelector('button:last-of-type:not(.formLine button)')?.click()
 if(find('sheet').open)find('sheetBody').lastElementChild.click()
 find('scenery').click();find('sheetBody').querySelector('select').value='婚礼';find('sheetBody').querySelector(':scope > button').click()
 find('scenery').click()
 let settings=find('sheetBody').querySelectorAll('select')
 settings[1].value='A';settings[2].value='D'
 find('sheetBody').querySelector('textarea').value='Zone'
 await find('sheetBody').lastElementChild.onclick()
 assert(items.length===7&&items.some(x=>x.type==='CURVE'&&x.points.length===64),'range '+find('sheetBody').textContent)
 await find('removeMarks').onclick()
 assert(items.length===7,'range survived')
 find('scenery').click()
 find('sheetBody').querySelectorAll('select')[1].value='A'
 await find('sheetBody').lastElementChild.onclick()
 assert(items.length===5,'clear range')
 let now=performance.now();w.requestAnimationFrame=fn=>setTimeout(()=>fn(now+=260),10)
 await wait();assert(find('squad').classList.contains('split'),'split')
 let side=document.querySelector('#inspectwin').contentDocument
 assert(side.querySelector('.personal pre').textContent==='SECRET'&&side.querySelector('.inspect pre').textContent.includes('testmove'),'inspector')
 await find('practice').onclick();await wait();assert(items.length===5&&local.filter(x=>x.type==='LABEL').length===3&&!local.some(x=>x.type==='CURVE'),'trial '+local.length)
 let run=find('settle').onclick()
 find('hold').click()
 for(let j=0;j<10&&!find('skipFilm').disabled;j++)await wait()
 assert(find('skipFilm').disabled,'hold')
 find('hold').click();await run;await wait()
 assert(paints>0,"no pixels");assert(modals>=2&&!document.querySelector('#mapfx'),'modal cleanup '+modals)
 assert(frames.some(x=>x.ids.join()==='A,C')&&frames.some(x=>x.ids.join()==='B,C')&&frames.every(x=>x.points.length===2),'sequential '+frames.map(x=>x.ids.join()).join(';'))
 let state=meta['cn.westmarch/formation2']
 assert(state.log[0].ids[0]==='B'&&state.theme==='婚礼'&&state.log[0].summary.includes('testmove'),'order or move '+state.log[0].summary)
 assert(!state.units.some(u=>u.target)&&!local.some(x=>x.type==='CURVE'),'cleanup');assert(state.log.length===2&&items.length===8,'results '+items.length)
 assert(items.find(x=>x.attachedTo==='C').text.plainText.split(String.fromCharCode(10)).length===2,'focus')
 find('undoRound').click()
 await find('sheetBody').querySelector('button').onclick()
 assert(meta['cn.westmarch/formation2'].units.some(x=>x.target)&&items.length===5,'undo')
 role='PLAYER'
 f.onload=async()=>{let q=f.contentWindow;q.postMessage({id:'OBR_READY',data:{ref:'test',userId:'two'}},location.origin)
 await wait();await wait()
 out.textContent=q.document.querySelector('#admin')?.hidden&&q.document.querySelector('#camp0').textContent.includes('wet')?'SQUAD PASS':'PLAYER FAIL'}
 f.contentWindow.location.reload()
 }catch(e){out.textContent='ERROR '+e.message+' '+d.body.innerText.slice(0,100)}
}
</script>`
http.createServer((req,res)=>{
 let file=req.url.slice(1).split('?')[0]
 if(!file)return res.end(html)
 if(!['room.js','board.js','index.html','portraits.png','station.png','style.css'].includes(file)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',file.endsWith('js')?'text/javascript':file.endsWith('html')?'text/html':file.endsWith('css')?'text/css':'image/png')
 fs.createReadStream(file).pipe(res)
}).listen(15174,'127.0.0.1')
setTimeout(()=>process.exit(0),12000)




