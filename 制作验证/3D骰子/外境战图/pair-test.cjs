const http=require('node:http'),fs=require('node:fs')
const html=`<!doctype html><body><p id="res">WAIT</p><iframe width="1050" height="680"></iframe><script>
let f=document.querySelector('iframe'),out=document.querySelector('p')
let items=['A','B','C','D','E'].map((id,k)=>({id,type:'IMAGE',visible:true,name:'角色'+id,position:{x:k*100,y:k*80},layer:'CHARACTER',image:{url:''}}))
let local=[]
onmessage=({data:m,source})=>{
 if(!m.nonce)return
 const data={ready:true,role:'GM',metadata:{},selection:['A','C'],items}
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
 for(let i=0;i<50&&!find('fight')?.offsetWidth;i++)await new Promise(r=>setTimeout(r,20))
 await new Promise(r=>setTimeout(r,150))
 find('backPair').click();await new Promise(r=>setTimeout(r,160));if(find('fight').disabled)throw Error('disabled '+find('count').textContent)
 let wait=async()=>new Promise(r=>setTimeout(r,180))
 find('preview').click();await wait()
 if(local.length!==8)throw Error('initial '+local.length+find('aimNote').textContent)
 find('aimDir').value='a';find('aimDir').onchange();await wait()
 if(local.length!==4)throw Error('single')
 let before=JSON.stringify(local[0].points)
 find('straight').click();await wait()
 if(before===JSON.stringify(local[0].points))throw Error('straight '+find('aimNote').textContent)
 let sel=find('sides').querySelector('select');sel.value='D';sel.onchange();await wait()
 if(local[0].points[0].x<205)throw Error('target')
 items[3].position.x=620;find('refresh').click();await wait()
 sel.value='D';sel.onchange();await wait()
 if(local[0].points[0].x<540)throw Error('move')
 find('preview').click();await wait()
 if(local.length||items.length!==5)throw Error('leak')
 find('refresh').click();await wait()
 let now=performance.now();w.requestAnimationFrame=fn=>setTimeout(()=>fn(now+=180),15)
 await find('fight').onclick()
 out.textContent=(items.length===7&&items[5].attachedTo==='A'&&items[6].attachedTo==='C'?'PASS':'FAIL')+find('report').textContent
 }catch(e){out.textContent='ERROR '+e.message+' '+d.body.innerText.slice(0,100)}
}
</script>`
http.createServer((req,res)=>{
 let file=req.url.slice(1).split('?')[0]
 if(!file)return res.end(html)
 if(!['room.js','board.js','index.html','portraits.png','station.png','style.css'].includes(file)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',file.endsWith('js')?'text/javascript':file.endsWith('html')?'text/html':file.endsWith('css')?'text/css':'image/png')
 fs.createReadStream(file).pipe(res)
}).listen(15173,'127.0.0.1')
setTimeout(()=>process.exit(0),12000)

