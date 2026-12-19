const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const path=require('node:path')
async function test(){
 const browser=await chromium.launch({channel:'msedge'})
 try{
  const p=await browser.newPage({viewport:{width:260,height:860}})
  const errors=[]
  p.setDefaultTimeout(4000)
  p.on('pageerror',e=>errors.push(String(e)))
  await p.route('**/*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><html lang="zh-CN" data-wj-theme="black-chapter"><head><meta charset="utf-8"></head><body><main id="squad"><div id="sheetBody"></div></main></body></html>'}))
  await p.goto('http://localhost:5173/')
  await p.addScriptTag({path:path.join(__dirname,'clues.js')})
  await p.addStyleTag({path:path.join(__dirname,'clues.css')})
  await p.evaluate(async()=>{
   window.packets=[];window.writes=[];window.notices=[];window.members=[];window.clients=[]
   window.listeners=[];window.tamper=false
   for(const [i,name] of ['主持人','甲','乙'].entries())members.push({name,id:'id'+i,connectionId:'c'+i,role:i?'PLAYER':'GM'})
   for(const [i,user] of members.entries()){
    const node=document.createElement('div');node.id='client'+i
    document.querySelector('#sheetBody').append(node)
    const work=t=>{
     const area=document.createElement('div'),status=document.createElement('p')
     status.className='notice';node.replaceChildren(t,status,area)
     return {area,status}
    }
    const obr={
     room:{id:'room'},
     scene:{setMetadata:o=>writes.push(o),items:{addItems:o=>writes.push(o)}},
     player:{getId:()=>user.id,getRole:()=>user.role,getConnectionId:()=>user.connectionId},
     party:{getPlayers:async()=>members.filter(v=>v!==user)},
     broadcast:{
      onMessage:(ch,fn)=>{listeners[i]=fn;return ()=>{listeners[i]=null}},
      sendMessage:async(ch,m,options)=>{
       packets.push({ch,m,options})
       for(const [k,fn] of listeners.entries()){
        if(k===i||!fn)continue
        const data=structuredClone(m)
        if(window.tamper&&data.type==='mail')data.body=data.body.slice(4)
        fn({connectionId:user.connectionId,data})
       }
      }
     }
    }
    const host=()=>user.role==='GM',uid=()=>'room/'+user.id,scope=()=>'wm:campaign/'+uid()
    const act=(title,fn)=>{const b=document.createElement('button');b.textContent=title;b.onclick=fn;return b}
    const note=t=>notices.push(t)
    const desk=privateClues({obr,work,act,note,host,uid,scope})
    clients.push(desk);await desk.start();desk.open()
   }
   window.startClue=(title='试用标题',text='私密占位 A')=>clients[0].open({title,text})
   startClue()
  })
  const gm=p.locator('#client0'),a=p.locator('#client1'),b=p.locator('#client2')
  const click=(root,name)=>root.getByRole('button',{name,exact:true}).click()
  const who=gm.locator('select')
  assert.equal(await a.locator('textarea').count(),0)
  await click(gm,'核对收件人')
  assert.match(await gm.locator('.notice').innerText(),/选择一名/)
  await who.selectOption('c1');await click(gm,'核对收件人')
  assert.match(await gm.locator('.clueCheck').innerText(),/仅投给 甲/)
  await who.selectOption('c2')
  assert.equal(await gm.getByText('确认私发').count(),0)
  assert.equal(await p.evaluate(()=>packets.length),0)
  await who.selectOption('c1');await click(gm,'核对收件人');await click(gm,'确认私发')
  await gm.locator('.notice').filter({hasText:'已送达'}).waitFor()
  assert.match(await a.locator('.clueBook').textContent(),/私密占位 A/)
  assert.doesNotMatch(await b.textContent(),/试用标题|私密占位/)
  const result=await p.evaluate(()=>({packets,writes,notices}))
  assert.deepEqual(result.writes,[])
  assert.doesNotMatch(JSON.stringify(result),/试用标题|私密占位/)
  assert(result.packets.every(x=>x.options.destination==='REMOTE'))
  assert.deepEqual(result.packets.map(x=>x.m.type),['request','key','mail','ack'])
  await p.evaluate(async()=>{clients[1].reset();await clients[1].start();clients[1].open()})
  await a.locator('summary').click();assert.equal(await a.locator('.clueBook p').innerText(),'私密占位 A')
  await click(a,'删除本机记录');await click(a,'确认删除')
  assert.equal(await a.locator('summary').count(),0)
  await p.evaluate(()=>{
   const mail=packets.find(x=>x.m.type==='mail').m
   listeners[1]({connectionId:'c0',data:mail})
   const original=packets[0].m
   listeners[1]({connectionId:'c2',data:{...original,id:crypto.randomUUID()}})
   listeners[1]({connectionId:'c2',data:{...original,id:crypto.randomUUID(),source:'c2',from:'id2'}})
   listeners[2]({connectionId:'c0',data:{...original,id:crypto.randomUUID(),target:'c2'}})
   window.tamper=true
  })
  await p.waitForTimeout(80)
  assert.equal(await p.evaluate(()=>packets.length),4)
  await who.selectOption('c2');await click(gm,'核对收件人');await click(gm,'确认私发')
  await p.waitForFunction(()=>packets.filter(x=>x.m.type==='mail').length===2)
  await p.evaluate(()=>{
   const message=packets.at(-1).m
   listeners[0]({connectionId:'c2',data:{...message,type:'ack',source:'c2',from:'id2',target:'c0',to:'id0',proof:'invalid'}})
  })
  await gm.locator('.notice').filter({hasText:'未确认'}).waitFor({timeout:10000})
  assert.equal(await a.locator('summary').count(),0)
  assert.equal(await b.locator('summary').count(),0)
  await p.evaluate(()=>{window.tamper=false;startClue('乙的信','私密占位 B')})
  await who.selectOption('c2');await click(gm,'核对收件人');await click(gm,'确认私发')
  await gm.locator('.notice').filter({hasText:'已送达'}).waitFor()
  assert.equal(await a.locator('summary').count(),0)
  assert.match(await b.locator('.clueBook').textContent(),/私密占位 B/)
  const packetCount=await p.evaluate(()=>packets.length)
  await who.selectOption('c1');await click(gm,'核对收件人')
  await p.evaluate(()=>{members[0].role='PLAYER'})
  await click(gm,'确认私发')
  assert.equal(await p.evaluate(()=>packets.length),packetCount)
  await p.evaluate(()=>{members[0].role='GM';clients[0].reset();startClue()})
  assert.match(await gm.locator('.clueRoute').innerText(),/手动|自行私发/)
  assert.equal(await who.locator('option').count(),1)
  assert.doesNotMatch(await p.evaluate(()=>JSON.stringify({packets,notices})),/私密占位|乙的信|试用标题/)
  assert.deepEqual(errors,[])
  console.log('PASS private clues · target, role, connection, ciphertext, receipt, tamper, isolation, replay, deletion and offline fallback')
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
