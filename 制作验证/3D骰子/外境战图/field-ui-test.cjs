// Browser smoke test against an isolated Owlbear message mock. No live scene writes.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true})
 try{
 const page=await browser.newPage({viewport:{width:1220,height:1040}})
 page.setDefaultTimeout(5000)
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)})
 const html=`<!doctype html><meta charset="utf-8"><iframe width="504" height="960"></iframe><script>
 const f=document.querySelector('iframe'),meta={},local=[],key='cn.westmarch/formation2'
 let items=['A','B'].map((id,i)=>({id,type:'IMAGE',visible:true,name:id,position:{x:i*400,y:0},layer:'CHARACTER',image:{url:''}}))
 meta[key]={units:items.map((t,side)=>({id:t.id,side,fx:'',skill:'回声 射程 5',target:'',mod:0})),log:[],round:0,stamp:'start'}
 onmessage=({data:m,source})=>{
 if(!m.nonce)return
 if(m.id==='OBR_SCENE_SET_METADATA')Object.assign(meta,m.data.update)
 if(m.id==='OBR_SCENE_ITEMS_DELETE_ITEMS')items=items.filter(x=>!m.data.ids.includes(x.id))
 if(m.id==='OBR_SCENE_ITEMS_ADD_ITEMS')items.push(...m.data.items)
 if(m.id==='OBR_SCENE_ITEMS_UPDATE_ITEMS')m.data.updates.forEach(u=>Object.assign(items.find(x=>x.id===u.id),u))
 const data={ready:true,width:2400,height:1200,role:'GM',dpi:100,id:'uid',metadata:meta,selection:[],items}
 if(m.id==='OBR_VIEWPORT_TRANSFORM_POINT')data.point={x:m.data.point.x+300,y:m.data.point.y+170}
 if(m.id.startsWith('OBR_SCENE_LOCAL_'))data.items=local
 source.postMessage({id:m.id+'_RESPONSE'+m.nonce,data},location.origin)
 }
 f.onload=()=>f.contentWindow.postMessage({id:'OBR_READY',data:{ref:'test',userId:'user'}},location.origin)
 f.src='/index.html?obrref='+encodeURIComponent(btoa(location.origin+' test'))
 </script>`
 await page.route('**/*',r=>{
 const file=new URL(r.request().url()).pathname.slice(1)
 if(!file)return r.fulfill({contentType:'text/html',body:html})
 if(!['index.html','board.js','room.js','style.css','station.png','portraits.png'].includes(file))return r.abort()
 return r.fulfill({path:__dirname+'/'+file})
 })
 await page.goto('http://localhost:5173/')
 const frame=page.frameLocator('iframe').first(),at=s=>frame.locator(s),button=text=>at('#sheet button').filter({hasText:text}).first()
 const click=async text=>button(text).click()
 const open=i=>at('.unit').nth(i).getByText('选招',{exact:true}).click()
 const tap=async(x,y)=>{const c=at('.fieldMap'),b=await c.boundingBox();await c.click({position:{x:x*b.width,y:y*b.height}})}
 await open(0)
 assert(await button('超出射程').isDisabled())
 await click('回声')
 assert.match(await at('#sheet').innerText(),/4.00 格 · 可达/)
 await click('画阻挡');await tap(.52,.1);await tap(.52,.88);await click('确认绘制')
 await button('移除地形').waitFor();await click('回声')
 assert(await button('格 · 阻挡').isDisabled())
 await click('移除地形');await click('阻挡 1')
 await button('移除地形').waitFor({state:'hidden'})
 await click('画掩体');await tap(.52,.12);await tap(.52,.86);await click('确认绘制')
 await button('移除地形').waitFor();await click('回声');await click('格 · 掩体');await click('确认连线')
 await open(1);await click('防御 ·');await click('确认防御')
 await at('.routeSteps button').nth(2).click()
 await at('.tacticStrip').getByText('选择落点').waitFor({timeout:10000})
 const log=await page.evaluate(()=>meta[key].log[0])
 assert.equal(log.win,0);assert.match(log.summary,/掩体 −1.*防御 −1/);assert.equal(+log.estimate[1].damage,Math.max(0,Math.floor(log.tot[0]/3)-2))
 await at('.unit').first().getByText('移动',{exact:true}).click()
 await tap(.36,.64)
 console.log(await at('.fieldInfo').innerText(),log.summary)
 await click('确认移动')
 await at('#sheet').waitFor({state:'hidden'})
 const pos=await page.evaluate(()=>items[0].position)
 assert(pos.y>0)
 assert(await at('.unit').first().getByText('已移').isDisabled())
 await at('.tacticStrip button').last().click()
 await at('.tacticStrip').getByText('选招连线').waitFor()
 assert.deepEqual(errors,[])
 console.log('PASS',pos)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
