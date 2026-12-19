// Unlike file:// fixtures, request the same published assets as room popovers.
const assert=require('node:assert/strict'),{once}=require('node:events')
const {createServer}=require('./server.cjs')
async function run(){
 const server=createServer().listen(0,'127.0.0.1')
 await once(server,'listening')
 try{
  const get=name=>fetch('http://127.0.0.1:'+server.address().port+'/'+name)
  const html=await (await get('?team')).text()
  const sheets=Array.from(html.matchAll(/<link\b[^>]*href="([^"]+\.css)"/g),m=>m[1])
  assert(sheets.includes('handoff.css')&&sheets.includes('boss.css'))
  for(const name of [...sheets,'board.js','room.js','manifest.json']){
   const res=await get(name+'?test=1')
   assert.equal(res.status,200,name)
   const mime=name.endsWith('.css')?'text/css':name.endsWith('.js')?'text/javascript':'application/json'
   assert(res.headers.get('content-type').startsWith(mime),name)
   assert((await res.text()).trim(),name)
  }
  for(const file of ['private.json','server.cjs','cloud.js','unused.css'])assert.equal((await get(file)).status,404)
  console.log('PASS room HTTP assets, '+sheets.length+' stylesheets, private files excluded')
 }finally{server.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
