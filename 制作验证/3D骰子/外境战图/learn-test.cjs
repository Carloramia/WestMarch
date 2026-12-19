// Standalone local smoke test. Serve only the built demo assets.
const fs=require('node:fs'),http=require('node:http')
const check=`<script>
window.addEventListener('load',async()=>{
 const q=s=>document.querySelector(s)
 const out=document.createElement('output')
 document.body.prepend(out)
 let key='cn.westmarch/formation2',old=localStorage.getItem(key)
 function assert(x,msg){if(!x)throw Error(msg)}
 try{
 const root=q('#squad')
 assert(root.dataset.lesson==='1','start')
 q('#camp0 .head').click();q('#camp1 .head').click()
 assert(root.dataset.lesson==='2','target')
 q('.routeSteps [data-step="2"]').click()
 for(let n=0;n<80&&root.dataset.lesson!=='3';n++)await new Promise(r=>setTimeout(r,100))
 assert(root.dataset.lesson==='3','resolution')
 let dmg=q('.damage');assert(dmg.offsetWidth>0,'visible damage control')
 dmg.value='9';q('[data-op=damage]').click()
 await new Promise(r=>setTimeout(r,120))
 assert(root.dataset.lesson==='4'&&q('.reports').textContent.includes('受伤 9'),'logged')
 assert(old===localStorage.getItem(key),'unaltered demo')
 out.textContent='LESSON PASS'
 }catch(e){out.textContent='LESSON FAIL '+e.message}
})
</script>`
http.createServer((req,res)=>{
 let name=req.url.slice(1).split('?')[0]
 if(!name){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(fs.readFileSync('index.html','utf8')+check)}
 if(!['room.js','board.js','portraits.png','station.png','style.css'].includes(name)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',name.endsWith('.js')?'text/javascript':name.endsWith('.css')?'text/css':'image/png')
 fs.createReadStream(name).pipe(res)
}).listen(process.send?0:15188,'127.0.0.1',function(){process.send?.(this.address().port)})
setTimeout(()=>process.exit(0),20000)
