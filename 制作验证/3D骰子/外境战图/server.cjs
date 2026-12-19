const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const files={'index.html':'text/html; charset=utf-8','style.css':'text/css','board.js':'text/javascript','room.js':'text/javascript','manifest.json':'application/json','icon.svg':'image/svg+xml','station.png':'image/png','portraits.png':'image/png'}
// Keep the development server restricted to the published interface.
for(const name of ['clues','cast-batches','story-tree','handoff','boss'])files[name+'.css']='text/css'
function createServer(){return http.createServer((req,res)=>{
 const name=req.url.split('?')[0].slice(1)||'index.html'
 if(!Object.hasOwn(files,name)||!['GET','OPTIONS','HEAD'].includes(req.method)){res.writeHead(404);return res.end()}
 res.writeHead(200,{'Content-Type':files[name],'Access-Control-Allow-Origin':'*','Access-Control-Allow-Private-Network':'true','Cache-Control':'no-store'})
 if(req.method==='GET')fs.createReadStream(path.join(__dirname,name)).pipe(res);else res.end()
})}
module.exports={createServer}
if(require.main===module)createServer().listen(5173,'127.0.0.1',()=>console.log('http://localhost:5173/manifest.json'))
