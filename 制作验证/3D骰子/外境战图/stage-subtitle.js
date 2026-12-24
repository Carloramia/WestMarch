// A short, public line on the battle canvas. Its clock never advances the encounter.
const wjSubtitle=(()=>{
 const styles={
  shock:{name:'震颤',ink:'#ff4b38',edge:'#a21816',shade:'#300609',angle:7,shake:70,ms:4200},
  whisper:{name:'低语',ink:'#c6deed',edge:'#68899e',shade:'#0e1b28',angle:-4,shake:22,ms:5400},
  decree:{name:'宣告',ink:'#ffd892',edge:'#b57e36',shade:'#341607',angle:0,shake:38,ms:3600}
 }
 const still=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
 const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('zh',{granularity:'grapheme'}):null
 const glyphs=s=>segmenter?Array.from(segmenter.segment(s),g=>g.segment):Array.from(s)
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
 const smooth=t=>clamp(t)**2*(3-2*clamp(t))
 const range=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&v<=hi
 function clean(v){
  if(typeof v?.text!=='string'||v.text.length>80||typeof v.style!=='string'||!Object.hasOwn(styles,v.style)||
   !range(v.angle,-12,12)||!range(v.shake,0,100)||!range(v.ms,1800,9000)||!['upper','middle','lower','wide'].includes(v.place))return null
  const text=v.text.replace(/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim()
  if(!text)return null
  return {text,style:v.style,angle:v.angle,shake:v.shake,ms:v.ms,place:v.place}
 }
 function preset(style,text='',place='middle'){
  const {angle,shake,ms}=styles[style]
  return {text,style,angle,shake,ms,place}
 }
 // Use the same measured advances in the small editor and on the actual stage.
 const layouts=new WeakMap()
 function layout(ctx,w,h,s){
  const angle=s.angle*Math.PI/180
  const key=JSON.stringify([w,h,s.text,s.style,angle])
  const old=layouts.get(ctx)
  if(old?.key===key)return old
  const fraction=s.style==='whisper'?.079:.10
  const family=s.style==='shock'?'"Microsoft YaHei","PingFang SC",sans-serif':'"STZhongsong","SimSun","Songti SC",serif'
  const font=n=>(s.style==='whisper'?'600 ':'900 ')+n+'px '+family
  ctx.font=font(64)
  const units=glyphs(s.text).map((ch,i)=>({ch,i,advance:ctx.measureText(ch).width/64+(s.style==='decree'?.095:.025)}))
  const total=units.reduce((a,u)=>a+u.advance,0)
  const width=w*.895
  const maxSize=Math.min(90,w*.095,h*fraction)
  const preferred=Math.min(maxSize,Math.max(17,Math.min(34,w*.044)))
  const target=Math.max(1,Math.min(4,Math.ceil(total*preferred/width)))
  const rows=[]
  let j=0,remaining=total
  for(let n=target;n>0&&j<units.length;n--){
   let sum=0,row=[]
   const limit=remaining/n
   while(j<units.length){
    const u=units[j]
    if(n>1&&row.length&&sum+u.advance*.5>limit&&!/^[，。！？、：；）》」』….,!?]/u.test(u.ch)&&!/[（《「『]/u.test(row.at(-1).ch))break
    sum+=u.advance;row.push(u);j++
   }
   rows.push({row,sum});remaining-=sum
  }
  const longest=Math.max(...rows.map(r=>r.sum))
  const height=rows.length*1.24
  const size=Math.min(maxSize,width/longest,h*.75/(height+longest*Math.abs(Math.sin(angle))))
  const positions=[]
  rows.forEach(({row,sum},i)=>{
   let x=-sum/2
   for(const g of row){
    positions.push({...g,x:(x+g.advance/2)*size,y:(i-(rows.length-1)/2)*1.24*size})
    x+=g.advance
   }
  })
  const out={key,angle,size,positions,face:font(size),height:height*size,width:longest*size}
  layouts.set(ctx,out);return out
 }
 function center(box,s,line,units){
  const {x,w,h}=box,mid=x+w/2,tilt=Math.tan(line.angle),half=line.width*.5
  const margin=Math.min(h*.49,line.height*.5+Math.abs(Math.sin(line.angle))*half+line.size*.31)
  const y=h*({upper:.21,middle:.50,lower:.77,wide:.56}[s.place])
  const within=n=>clamp(n,margin,h-margin)
  // Prefer the chosen band. A wide take may pass over portraits, but steer clear of action dots and vitals.
  let best=within(y),cost=Infinity,scale=1
  const wide=s.place==='wide'
  const scales=!wide&&units.length&&line.size>22?[1,.92,.84,.76,.68,.60,.52]:[1]
  for(const k of scales){
   if(k!==1&&line.size*k<19)break
   const radius=line.height*k*.46
   for(let n=0;n<=32;n++){
    const offset=Math.ceil(n/2)*.015*(n%2?-1:1)
    let score=Math.abs(offset)*4+(1-k)*1.3
    if(score>=cost)continue
    const cy=within(y+offset*h)
    for(const u of units){
     const dx=u.x-mid
     if(Math.abs(dx)>half*k+(u.rx||32)+18)continue
     const d=cy+dx*tilt-u.y,r=u.ry||32
     const dot=Math.max(r<=26?68:80,r+46)
     const point=Math.abs(d+dot)
     if(point<radius+16)score+=4+(radius+16-point)*.18
     if(d>=r-radius&&d<=r+58+radius)score+=3
     if(Math.abs(d)<r+radius)score+=wide?.24:2
     if(d<-r&&d>-dot&&point>=radius+16)score+=.7
     if(score>=cost)break
    }
    if(score<cost){best=cy;cost=score;scale=k}
    if(cost===0)return {x:mid,y:best,scale}
   }
  }
  return {x:mid,y:best,scale}
 }
 function paint(ctx,w,h,s,elapsed,units=[],area=null){
  if(!s||elapsed<0||elapsed>=s.ms||w<2||h<2)return false
  const box={x:area?.left||0,w:area?.width||w,h}
  ctx.save()
  const l=layout(ctx,box.w,box.h,s)
  const {size,positions}=l,p=center(box,s,l,units),style=styles[s.style]
  const quiet=!!still?.matches,t=quiet?1000:elapsed
  const fade=quiet?1:smooth(elapsed/175)*smooth((s.ms-elapsed)/430)
  const kick=quiet?0:Math.exp(-t/210)+.45*Math.pow(Math.max(0,Math.sin(t*.008)),7)
  const strength=quiet?0:s.shake/100
  const jitter=strength*size*(.028+.065*kick)
  const tick=Math.floor(t/48)
  // Deterministic, stepped registration errors. No draws from the dice random stream.
  const wave=(i,k)=>Math.sin(i*79.47+k*57.93+tick*13.71)*.6+Math.sin(i*14.3+k*9.8+tick*2.71)*.4
  ctx.beginPath();ctx.rect(box.x,0,box.w,h);ctx.clip()
  ctx.translate(p.x+jitter*wave(0,0),p.y+jitter*wave(1,2))
  ctx.rotate(l.angle);ctx.scale(p.scale,p.scale)
  ctx.globalAlpha=fade
  const band=l.height*.5+size*.74,reach=l.width*.5+size
  const wash=ctx.createLinearGradient(0,-band,0,band)
  wash.addColorStop(0,'#09070a00');wash.addColorStop(.38,'#0b0609a8');wash.addColorStop(.62,'#0b06099c');wash.addColorStop(1,'#09070a00')
  // Feather the ends as well as the upper and lower edges, keeping distant pawns lit.
  ctx.fillStyle=wash
  ctx.fillRect(-reach,-band,reach*2,band*2)
  for(let i=0;i<10;i++){
   ctx.globalAlpha=fade*(.94-i*.1)
   for(const x of [reach+i*size/6,-reach-(i+1)*size/6])ctx.fillRect(x,-band,size/6+.4,band*2)
  }
  ctx.globalAlpha=fade
  const width=Math.min(reach,box.w/2)
  ctx.font=l.face;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round'
  if(s.style==='shock'){
   ctx.fillStyle=style.edge;ctx.globalAlpha=fade*.72
   for(let i=0;i<20;i++){
    const x=Math.sin(8.63*i)*width
    const y=(.4+(i%5)*.065)*size*(i%2?1:-1)
    ctx.fillRect(x+jitter*wave(i,1),y,Math.sin(i*15.17)*size*.63,Math.max(.65,size*.017))
   }
  }
  for(const g of positions){
   const order=g.i/Math.max(1,positions.length-1)
   const reveal=quiet?1:smooth((elapsed-order*245)/155)*smooth((s.ms-elapsed-(1-order)*175)/240)
   if(!reveal||!g.ch.trim())continue
   const shakeX=jitter*wave(g.i,3),shakeY=jitter*wave(g.i,4)
   const x=g.x+shakeX-size*.32*(1-reveal),y=g.y+shakeY
   ctx.globalAlpha=fade*reveal
   ctx.strokeStyle='#090509';ctx.lineWidth=Math.max(1.5,size*.108)
   ctx.strokeText(g.ch,x,y)
   ctx.fillStyle=style.shade;ctx.fillText(g.ch,x+1,y+1)
   if(strength){
    ctx.globalAlpha=fade*reveal*(.24+kick*.16)
    ctx.fillStyle=style.ink
    ctx.fillText(g.ch,x-shakeX*3.3-size*strength*.04,y-shakeY*2)
   }
   ctx.globalAlpha=fade*reveal
   ctx.fillStyle=style.edge;ctx.fillText(g.ch,x+size*.029,y+size*.044)
   ctx.fillStyle=style.ink
   if(s.style==='shock'&&positions.length<32){
    ctx.shadowColor='rgba(255,50,26,.6)';ctx.shadowBlur=size*.16
    ctx.fillText(g.ch,x,y);ctx.shadowBlur=0
   }else ctx.fillText(g.ch,x,y)
  }
  ctx.restore()
  return true
 }
 return {clean,preset,paint,styles}
})()

// One transient broadcast per take. Nothing here writes to scene metadata, the log or the music transport.
function wjSubtitleBus(obr,stage,read,refresh){
 const channel='cn.westmarch/stage-subtitle1'
 let local=null,live=null,timer,last=0,generation=0
 function state(){return {preview:!!local,live:!!live}}
 function paint(){
  clearTimeout(timer)
  const now=Date.now()
  if(local&&local.start+local.ms<=now)local=null
  if(live&&live.start+live.ms<=now)live=null
  stage.subtitle(local||live)
  const deadlines=[local,live].filter(Boolean).map(s=>s.start+s.ms-now)
  if(deadlines.length)timer=setTimeout(()=>{paint();if(read().host)refresh()},Math.min(...deadlines)+2)
 }
 function clear(){
  generation++;last=0
  if(!local&&!live)return
  local=live=null;paint()
 }
 async function receive({connectionId,data:m}){
  const s=read(),turn=generation
  if(!s.show||s.show.story||s.hidden||!connectionId||m?.show!==s.show.id||
     !Number.isSafeInteger(m.start)||m.start<=last||m.start>Date.now()+1000||Date.now()-m.start>9000)return
  const cue=wjSubtitle.clean(m.cue)
  if(!cue&&m.cue!==null)return
  const peers=(await obr.party.getPlayers()).filter(p=>p.connectionId===connectionId)
  const current=read()
  if(peers.length!==1||peers[0].role!=='GM'||turn!==generation||current.hidden||
    current.show?.id!==m.show||m.start<=last)return
  last=m.start
  live=cue?{...cue,start:Math.min(Date.now(),last)}:null
  paint();if(current.host)refresh()
 }
 if(obr)obr.broadcast.onMessage(channel,event=>receive(event).catch(()=>{}))
 async function command(op,raw){
  const s=read(),turn=generation
  if(!s.host||s.hidden||s.show?.story)throw Error('当前无法播放演出字幕')
  if(op==='subtitleStopPreview'){
   local=null;paint();return '已停止本机字幕试演'
  }
  const cue=op==='subtitleStop'?null:wjSubtitle.clean(raw)
  if(!cue&&op!=='subtitleStop')throw Error('请检查字幕内容与参数')
  if(op==='subtitlePreview'){
   local={...cue,start:Date.now()};paint();return '演出字幕 · 仅本机试演'
  }
  const ready=v=>v.host&&!v.hidden&&v.allowed&&v.show&&!v.show.story&&v.show.id===s.show?.id
  if(!ready(s))throw Error('开战后可向全桌播放字幕')
  if(obr&&await obr.player.getRole()!=='GM')throw Error('仅主持人可播放演出字幕')
  if(turn!==generation||!ready(read()))throw Error('现场已变化，请重新确认')
  const start=Math.max(last+1,Date.now())
  if(obr)await obr.broadcast.sendMessage(channel,{show:s.show.id,start,cue},{destination:'REMOTE'})
  if(turn!==generation||!ready(read())||start<=last)return '字幕现场已更新'
  last=start
  if(cue)local=null
  live=cue?{...cue,start}:null;paint()
  return cue?'已播放演出字幕':'已停止全桌字幕'
 }
 return {clear,command,state}
}
