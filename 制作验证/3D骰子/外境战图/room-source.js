'use strict'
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
 wait('正在连接 Owlbear · 外境战图')
 let timer=setTimeout(()=>wait('未收到 Owlbear 房间握手，请刷新整个房间页面。'),7000)
 try{
 const {OBR,buildLabel,buildCurve,buildImage,buildEffect}=localSDK()
 OBR.onReady(()=>{clearTimeout(timer);try{squad(OBR,buildLabel,buildCurve,root,buildImage,buildEffect)}catch(err){wait(err.message)}})
 }catch(err){clearTimeout(timer);wait(err.message)}
}


if(window.parent===window&&document.querySelector('main')?.hasAttribute('inert')&&!floatKey&&!ordersKey&&!pointWindowKey&&!stageToken&&!dockToken)squad(null,null,null,document.querySelector('main'))
