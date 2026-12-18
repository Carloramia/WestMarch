// Four original looping cues. Render on demand without downloads.
const stationCues=[
 ['村口暮霭','低弦 · 慢行',64,[38,34,41,36],[62,0,69,65,0,64,57,0,60,65,0,64,57,0,53,0]],
 ['干花笔记','钟琴 · 回忆',72,[41,36,38,34],[69,72,76,0,67,64,60,0,65,69,72,74,69,65,62,0]],
 ['五界分株礼','脉冲 · 祭典',100,[38,39,34,33],[62,57,63,0,62,0,69,65,58,53,62,0,57,58,64,61]],
 ['祭典之后','余音 · 休止',55,[38,41,36,33],[74,0,69,0,65,64,0,60,67,0,64,0,57,0,61,0]]
]
function stationBuffer(ac,index){
 let [,,bpm,roots,notes]=stationCues[index],hz=24000,beat=60/bpm,size=Math.round(16*beat*hz)
 let buffer=ac.createBuffer(2,size,hz),L=buffer.getChannelData(0),R=buffer.getChannelData(1)
 function tone(at,note,length,power,pan,voice){
 let omega=2*Math.PI*440*2**((note-69)/12),start=Math.round(at*beat*hz),life=length*beat,N=Math.floor(hz*life)
 for(let i=0;i<N;i++){
 let t=i/hz,a=omega*t,k=(i+start)%size
 let amp=voice===0?Math.sin(Math.PI*t/life)**2:Math.min(1,t/.012)*Math.exp(-5*t/life)*Math.min(1,(life-t)*22)
 let wave=voice===2?Math.sin(a+10*(1-Math.exp(-23*t))):voice===1?Math.sin(a)+.36*Math.sin(2.006*a)+.17*Math.sin(4.11*a):Math.sin(a+.11*Math.sin(18*t))+.38*Math.sin(2*a)+.23*Math.sin(3.003*a)
 let value=wave*amp*power
 L[k]+=value*(1-pan);R[k]+=value*(1+pan)
 }
 }
 roots.forEach((r,i)=>{tone(4*i,r,5.7,.19,-.12,0);tone(4*i+.16,r+7,4.9,.1,.25,0);tone(4*i+1,r+12,3.2,.072,-.27,0)})
 notes.forEach((n,i)=>{
 if(n){tone(i,n,2.6,.166,i%2?.24:-.24,1);tone(i+.72,n,2,.046,i%2?-.43:.43,1)}
 if(index===2){tone(i,29,.88,i%2?.13:.25,0,2);tone(i+.54,roots[i>>2]+12,.66,.10,.1,1)}
 })
 return buffer
}
function conductor({obr,host,inBattle=()=>true,box,act,root,owner}){
 const key='cn.westmarch/score1'
 let ac,bus,source,player,track,enabled=false,level=.34,session=0,playingId='',localUrl='',permit='',message='',cache=new Map()
 try{let v=localStorage.getItem('wm:gain');if(v!==null&&Number.isFinite(+v))level=clamp(+v)}catch{}
 let bed=0,bedSource=null,bedVolume=.5,bedBus
 function setBed(value){
 if(bed===value&&!!bedSource===!!(enabled&&value))return
 bed=value
 if(bedSource){bedSource.stop();bedSource.disconnect();bedSource=null}
 if(!bed||!enabled||!ac)return
 bedBus??=ac.createGain();bedBus.disconnect();bedBus.connect(bus);bedBus.gain.value=bedVolume
 bedSource=ac.createBufferSource();bedSource.buffer=noiseLoop(ac,bed);bedSource.loop=true;bedSource.connect(bedBus);bedSource.start()
 }
 function status(){
 let title=track?.title||(bed?soundscapes[bed]:'尚未选曲'),mode=!track&&!bed?'待机':!track?(enabled?'环境声':'本机静音'):track.paused?'暂停':!enabled?'本机静音':message||'播放中'
 for(let el of root.querySelectorAll('[data-song]'))el.textContent=title+'　·　'+mode
 let hear=root.querySelector('#listenScore')
 if(hear)hear.textContent=enabled?'本机静音':'开启收听'
 let toggle=root.querySelector('#scorePause')
 if(toggle){toggle.textContent=track?.paused?'继续':'暂停';toggle.disabled=!track}
 let end=root.querySelector('#scoreEnd');if(end)end.disabled=!track
 }
 function silence(){
 playingId=''
 if(source){let old=source;source=null;try{old.stop();old.disconnect()}catch{}}
 if(player){player.pause();player.removeAttribute('src');player.load();player=null}
 }
 function elapsed(x){return Math.max(0,x.offset+(x.paused?0:(Date.now()-x.start)/1000))}
 function play(){
 let x=track
 if(!enabled||!x||x.paused){silence();status();return}
 if(playingId===x.id)return
 silence();message='';playingId=x.id
 if(x.kind==='cue'){
 let buf=cache.get(x.slot)
 if(!buf){buf=stationBuffer(ac,x.slot);cache.set(x.slot,buf)}
 source=ac.createBufferSource();source.buffer=buf;source.loop=true;source.connect(bus);source.start(0,elapsed(x)%buf.duration)
 }else{
 if(x.kind==='web'&&permit!==x.url){message='待同意外链';playingId='';status();return}
 let el=player=new Audio();el.loop=true;el.volume=level;el.preload='auto';el.setAttribute('referrerpolicy','no-referrer')
 el.onloadedmetadata=()=>{if(player===el&&Number.isFinite(el.duration)&&el.duration>0)el.currentTime=elapsed(x)%el.duration}
 el.onerror=()=>{if(player===el){message='文件或链接无法播放';playingId='';status()}}
 el.src=x.kind==='file'?localUrl:x.url
 el.play().catch(()=>{if(player===el){message='播放失败，请重新授权';playingId='';status()}})
 }
 status()
 }
 async function unlock(){
 ac??=new AudioContext()
 if(!bus){bus=ac.createGain();bus.gain.value=level;bus.connect(ac.destination)}
 await ac.resume();enabled=true;setBed(bed);if(track&&!source&&!player)play()
 }
 function take(x){
 if(x?.id&&track?.id===x.id)return
 track=x;play()
 }
 function receive(meta){
 if(!meta||!Object.hasOwn(meta,key))return
 let x=meta[key]
 if(x===null||x?.kind==='stop'){if(track?.kind!=='file')take(null);return}
 if(!x||typeof x.id!=='string'||typeof x.title!=='string'||x.title.length>60||!Number.isFinite(x.start)||!Number.isFinite(x.offset)||typeof x.paused!=='boolean')return
 if(x.kind==='cue'&&Number.isInteger(x.slot)&&stationCues[x.slot]||x.kind==='web'&&validLink(x.url))take({kind:x.kind,id:x.id,slot:x.slot,title:x.title,paused:x.paused,start:x.start,offset:x.offset,url:x.kind==='web'?x.url:undefined})
 }
 function validLink(url){
 try{let u=new URL(url);return typeof url==='string'&&url.length<1500&&u.protocol==='https:'&&!u.username&&!u.password}catch{return false}
 }
 async function send(data,extras={}){
 if(!host())throw Error('仅主持人可以播放')
 if(!inBattle()&&data.kind!=='stop'&&!extras[showKey])throw Error('请先在演出席开战')
 let era=session
 let x={...data,id:crypto.randomUUID(),start:Date.now(),offset:data.offset||0,paused:!!data.paused}
 if(x.kind!=='web')delete x.url
 if(obr&&x.kind!=='file'){
 if(await obr.player.getRole()!=='GM'||era!==session)throw Error('仅当前场景主持人可以控制音乐')
 await obr.scene.setMetadata({[key]:x,...extras})
 }
 if(era!==session)throw Error('场景已切换');take(x.kind==='stop'?null:x)
 }
 function open(){
 let area=box(host()?'留声机 · 主持人':'留声机 · 收听')
 area.dataset.preserveMusic='1'
 let deck=document.createElement('section');deck.className='deck'
 deck.innerHTML='<div class="record"><i></i><b data-song></b></div><div class="transport"></div><label>本机音量 <input type="range" min="0" max="100"><output></output></label><p class="feedback"></p>'
 area.append(deck)
 let feedback=deck.querySelector('.feedback'),controls=deck.querySelector('.transport')
 function button(name,run,id){
 let b=act(name,async()=>{b.disabled=true;feedback.textContent=''
 try{await run()}catch(e){feedback.textContent=e.message||'操作失败'}finally{b.disabled=false;status()}})
 if(id)b.id=id
 return b
 }
 let listen=button('开启收听',async()=>{
 if(enabled){enabled=false;setBed(bed);silence();status();return}
 await unlock();play()
 },'listenScore')
 controls.append(listen)
 let gain=deck.querySelector('input');gain.value=Math.round(level*100)
 gain.oninput=()=>{level=gain.value/100;deck.querySelector('output').textContent=gain.value+'%';if(bus)bus.gain.setTargetAtTime(level,ac.currentTime,.03);if(player)player.volume=level;try{localStorage.setItem('wm:gain',gain.value)}catch{}}
 gain.oninput()
 let mix=document.createElement('label')
 mix.innerHTML='环境声 <input type="range" min="0" max="100"><output></output>'
 let volume=mix.querySelector('input')
 volume.value=bedVolume*100
 volume.oninput=()=>{bedVolume=volume.value/100;mix.querySelector('output').textContent=volume.value+'%';if(bedBus)bedBus.gain.setTargetAtTime(bedVolume,ac.currentTime,.03)}
 volume.oninput();feedback.before(mix)
 if(host()){
 controls.append(button('暂停',async()=>{if(track){let hold=track;if(hold.paused)await unlock();await send({...hold,offset:elapsed(hold),paused:!hold.paused})}},'scorePause'),button('停止',()=>track?.kind==='file'?take(null):send({kind:'stop'}),'scoreEnd'))
 let hints=document.createElement('p');hints.textContent=obr?'选曲即全桌切换，已开启收听的玩家跟随播放。音量只影响本机。':'单机试听 · 不发送房间消息'
 deck.append(hints)
 let grid=document.createElement('div');grid.className='cueList';deck.append(grid)
 stationCues.forEach(([title,subtitle],slot)=>{
 let b=button('0'+(slot+1)+'　'+title,async()=>{await unlock();await send({kind:'cue',title,slot})})
 let sub=document.createElement('small');sub.textContent=subtitle;b.append(sub);grid.append(b)
 })
 let url=document.createElement('input');url.type='url';url.placeholder='公开 HTTPS 音频直链';url.maxLength=1499
 let name=document.createElement('input');name.placeholder='曲名';name.maxLength=60
 let tip=document.createElement('p');tip.textContent='直链会写入场景，所有成员可见。只用有分享权限的公开地址，无需登录或密钥。'
 deck.append(tip,name,url,button('播放公开直链',async()=>{
 let link=url.value.trim()
 if(!validLink(link))throw Error('请输入有效的 HTTPS 音频直链')
 await unlock();permit=link;await send({kind:'web',title:name.value.trim()||'外部曲目',url:link})
 }))
 let list=document.createElement('div'),library=[],store='wm:music-library/'+owner()
 list.className='songShelf'
 try{library=JSON.parse(localStorage.getItem(store)||'[]').filter(t=>typeof t.title==='string'&&validLink(t.url))}catch{}
 function showLibrary(){
 list.replaceChildren()
 for(let t of library){
 let line=document.createElement('div')
 let song=button('▷　'+t.title,async()=>{
 await unlock();permit=t.url;await send({kind:'web',title:t.title,url:t.url})
 })
 song.title=t.url
 line.append(song,button('移除',()=>{library=library.filter(v=>v!==t);saveLibrary()}))
 list.append(line)
 }
 }
 function saveLibrary(){
 localStorage.setItem(store,JSON.stringify(library));showLibrary()
 }
 deck.append(button('加入本机曲库',()=>{
 let link=url.value.trim()
 if(!validLink(link))throw Error('请先填写 HTTPS 音频直链')
 library=[{title:name.value.trim()||new URL(link).hostname,url:link},...library.filter(t=>t.url!==link)]
 saveLibrary();feedback.textContent='已保存在本机，点击曲名播放'
 }),list)
 showLibrary()
 let file=document.createElement('input');file.type='file';file.accept='audio/*'
 let local=document.createElement('p');local.textContent='本机音频 · 仅自己试听，不上传。请先停止全桌曲目。'
 deck.append(local,file,button('试听文件',async()=>{
 if(track&&track.kind!=='file')throw Error('请先停止当前全桌曲目')
 let f=file.files[0];if(!f)throw Error('请先选择音频文件')
 await unlock();if(localUrl)URL.revokeObjectURL(localUrl);localUrl=URL.createObjectURL(f)
 await send({kind:'file',title:f.name.slice(0,60)})
 }))
 }else{
 let tip=document.createElement('p');tip.textContent='曲目和进度由主持人控制。开启收听后可随时在本机静音，外部音源需逐条同意。'
 deck.append(tip)
 }
 let auth=document.createElement('div');auth.className='approveLink';deck.append(auth)
 function inspectURL(){
 auth.replaceChildren()
 let link=track?.url
 if(track?.kind==='web'&&link!==permit){
 let line=document.createElement('p');line.textContent='播放将访问 '+new URL(link).hostname+'　'+link
 auth.append(line,button('允许并收听这条链接',async()=>{if(track?.url!==link)return;await unlock();permit=link;play();inspectURL()}))
 }
 }
 deck.refreshURL=inspectURL;inspectURL();status()
 }
 function reset(){
 session++;setBed(0);track=null;permit='';silence()
 if(localUrl)URL.revokeObjectURL(localUrl);localUrl='';status()
 }
 window.addEventListener('pagehide',reset)
 function sting(i,local){
 if(!enabled&&!local)return
 if(!enabled){unlock().then(()=>sting(i,false)).catch(()=>{});return}
 const tones=[
 [[554,0,.95],[831,.018,.52],[1108,.06,.38],[659,.21,1.05]],
 [[1600,0,.025],[280,.015,.07],[900,.075,.05]],
 Array.from({length:12},(_,j)=>[640+(j*797)%3000,j*.014,.06+j*.013]),
 [[55,0,1.4],[82,.05,1.2],[110,.1,.85]],
 [[220,0,.65],[330,.12,.55],[440,.24,.5],[660,.4,.45]]
 ][i]
 if(!tones)return
 for(let [hz,delay,duration] of tones){
 const t=ac.currentTime+delay,osc=ac.createOscillator(),gain=ac.createGain()
 osc.type=i===1||i===2?'triangle':'sine';osc.frequency.setValueAtTime(hz,t)
 if(i===4||i===2)osc.frequency.exponentialRampToValueAtTime(hz*(i===4?2:.53),t+duration)
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(i===2?.07:.14,t+Math.min(duration*.25,.012))
 gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
 osc.connect(gain);gain.connect(bus);osc.start(t);osc.stop(t+duration+.01)
 }
 }
 return {sting,open,reset,setBed,current:()=>({title:track?.title||'',paused:!!track?.paused}),
 async manual(op,id,link){
 if(!host())throw Error('仅主持人可控制音乐')
 if(op==='stop')return track?.kind==='file'?take(null):send({kind:'stop'})
 if(op==='pause'){
 if(!track)throw Error('当前没有播放曲目')
 let hold=track;if(hold.paused)unlock().catch(()=>{})
 return send({...hold,offset:elapsed(hold),paused:!hold.paused})
 }
 unlock().catch(()=>{})
 if(link&&validLink(link.url)){permit=link.url;return send({kind:'web',url:link.url,title:link.title.slice(0,60)})}
 let slot=Number(id);if(!stationCues[slot])throw Error('请重新选择曲目')
 return send({kind:'cue',slot,title:stationCues[slot][0]})
 },async perform(show,keep=false){
 if(!host())throw Error('仅主持人可开演')
 let era=session,link=show?.source
 if(link&&!validLink(link.url))throw Error('无效的公开音源')
 if(show&&(link||show.slot>=0||show.bed))unlock().catch(()=>{})
 if(keep){
 if(obr){
 if(await obr.player.getRole()!=='GM'||era!==session)throw Error('请检查主持人权限')
 await obr.scene.setMetadata({[showKey]:show})
 }
 return
 }
 if(era!==session)throw Error('场景已切换')
 if(link)permit=link.url
 let x=link?{kind:'web',url:link.url,title:link.title.slice(0,60)}:show&&show.slot>=0?{kind:'cue',slot:show.slot,title:stationCues[show.slot][0]}:{kind:'stop'}
 let visible=show?{...show}:null;if(visible)delete visible.source
 await send(x,{[showKey]:visible})
 },receive:meta=>{receive(meta);root.querySelector('.deck')?.refreshURL?.()},status}
}
