// Public token HUD. The entered text is authoritative. No HP is inferred from rolls.
function readDurability(input){
 const text=String(input??'').trim()
 if(!text)return null
 const pieces=text.split(/[|｜]/)
 const cells=[]
 for(const piece of pieces){
  const m=/^\s*(\d{1,6})\s*(?:[/／]\s*(\d{1,6}))?\s*$/.exec(piece)
  if(!m)return null
  const n=Number(m[1]),max=m[2]?Number(m[2]):pieces.length>1?3:0
  if(!max||n>max)return null
  cells.push({n,max,explicit:!!m[2]})
 }
 const value=cells.reduce((sum,s)=>sum+s.n,0),total=cells.reduce((sum,s)=>sum+s.max,0)
 return {cells,value,total}
}
function spendDurability(text,amount){
 const hp=readDurability(text)
 if(!hp||!Number.isSafeInteger(amount)||amount<0)return null
 for(let i=hp.cells.length-1;i>=0&&amount;i--){
  const cell=hp.cells[i],loss=Math.min(cell.n,amount)
  cell.n-=loss;amount-=loss
 }
 return hp.cells.map(s=>s.explicit?s.n+'/'+s.max:String(s.n)).join('｜')
}
function editDurability(text,op){
 const hp=readDurability(text)
 if(!hp)return text
 const live=hp.cells.findLast(s=>s.n>0)
 if(op==='full')for(const s of hp.cells)s.n=s.max
 else if(op==='minus'&&live)live.n--
 else if(op==='plus'&&live&&live.n<live.max)live.n++
 else return text
 return hp.cells.map(s=>s.explicit?s.n+'/'+s.max:String(s.n)).join('｜')
}

// Each emblem uses a 16 x 16 drawing. Keep colour and silhouette distinct.
const statusEmblems={
 '燃烧':['#ff9146','M8 0Q15 6 11 9L14 6Q17 14 9 16Q11 13 8 10Q5 13 7 16Q-1 14 3 5L5 9Q5 6 8 0Z'],
 '流血':['#ff5d65','M8 0C7 4 2 7 2 10A6 6 0 0 0 14 10C14 7 9 4 8 0ZM5 8Q4 12 8 13L7 14Q2 13 5 8Z'],
 '虚弱':['#d4a3ff','M1 1L8 5L15 1V5L8 9L1 5ZM1 8L8 12L15 8V12L8 16L1 12Z'],
 '受限':['#d9c1aa','M3 0H10V6H7V2H5V9H7V12H3ZM13 16H6V10H9V14H11V7H9V4H13ZM7 4H9V12H7Z'],
 '中毒':['#a8da66','M4 0H12V2H11V6L15 12L13 15H3L1 12L5 6V2H4ZM7 2V7L5 9H11L9 7V2ZM6 10H8V12H6Z'],
 '眩晕':['#fff080','M8 0L10 5L16 6L11 10L13 16L8 12L3 16L5 10L0 6L6 5Z'],
 '破甲':['#ffaaa2','M1 3L8 0L6 7L9 8L6 14Q1 11 1 3ZM10 1L15 3Q15 12 8 16L12 7L9 6Z'],
 '护盾':['#71ddcd','M1 3L8 0L15 3Q15 12 8 16Q1 12 1 3ZM4 6V9H7V12H9V9H12V6H9V4H7V6Z'],
 '潮湿':['#79c6ff','M1 5Q4 1 8 4T15 3V6Q12 10 8 7T1 8ZM1 11Q4 7 8 10T15 9V12Q12 16 8 13T1 14Z'],
 '隐秘':['#b8adfc','M0 8Q8 -3 16 8Q8 19 0 8ZM4 8A4 4 0 1 0 12 8A4 4 0 1 0 4 8ZM6 8A2 2 0 1 0 10 8A2 2 0 1 0 6 8Z'],
 '防御':['#91d7ff','M1 3L8 0L15 3Q15 12 8 16Q1 12 1 3ZM8 3V13Q12 10 12 5Z'],
 '倒地':['#ff7870','M1 4L5 3L8 6L11 3L15 4L10 9L14 13H10L8 11L6 13H2L6 9ZM1 14H15V16H1Z']
}
const statusWords={'击倒':'倒地','已倒地':'倒地','已击倒':'倒地','防护':'护盾','护甲破坏':'破甲','束缚':'受限','定身':'受限','出血':'流血','灼烧':'燃烧','晕眩':'眩晕'}
const splitConditions=s=>String(s||'').split(/[、,，;；\s／/|｜·]+/u).filter(Boolean)
function conditionMark(text){
 const s=text.replace(/[【】\[\]]/g,'')
 const parts=/^(.+?)(?:[xX×*:]?(\d{1,3})层?)?$/.exec(s)
 const key=parts?.[1]||s
 return {key:Object.hasOwn(statusWords,key)?statusWords[key]:key,stack:parts?.[2]||''}
}
function pawnVitals(u,selected=false){
 const marks=[]
 function add(text,known=false){
  if(!text)return
  const m=conditionMark(text)
  if(known&&!Object.hasOwn(statusEmblems,m.key))return
  const seen=marks.find(v=>v.key===m.key)
  if(!seen)marks.push(m)
  else if(m.stack&&!seen.stack)seen.stack=m.stack
 }
 if(u.down)add('倒地')
 else if(u.guard||u.kind==='防御')add('防御')
 if(u.bound)add('受限')
 for(const t of splitConditions(u.condition))add(t)
 // Freeform ability descriptions do not become conditions.
 for(const t of splitConditions(u.fx))add(t,true)
 const phase=u.phase?.trim()
 if(phase){
  const short=/^(?:第)?([一二三四五六七八九十0-9IVXⅠⅡⅢⅣⅤ]+)(?:阶段|形态)$/.exec(phase)
  marks.push({key:short?.[1]||[...phase].slice(0,2).join(''),phase:true})
 }
 const raw=String(u.durability??'').trim()
 const dots=typeof actionSlots==='function'?actionSlots(u).map(a=>!!a.danger||skillMarks(a.move).includes('高危')):[]
 const hud={dots,id:u.id,side:u.side,hp:readDurability(raw),raw,marks,down:!!u.down,selected}
 const cue=typeof wjVitalsCinema!=='undefined'&&wjVitalsCinema.forToken(u)
 if(cue)hud.cinemaCue=cue
 return hud
}

// The host may put its native name above, below or inside a label token.
// Keep a consistent faction plate and reserve that space before placing HP.
function enemyPlates(units,w,h){
 const out=[]
 for(const p of units){
  if(!p.side||!p.name||!(p.x>=0&&p.y>=0&&p.x<=w&&p.y<=h))continue
  const rx=Math.min(104,Math.max(34,8*[...p.name].length+12),w/2)
  const x=Math.max(rx,Math.min(w-rx,p.x)),base=p.y+p.ry+21
  let cost=Infinity,y=base
  for(const cy of [base,p.y-p.ry-20,base+25,p.y-p.ry-64]){
   const blocked=units.filter(q=>q!==p&&Math.abs(x-q.x)<q.rx+rx&&Math.abs(cy-q.y)<q.ry+12).length
   const score=blocked*800+out.filter(q=>Math.abs(x-q.x)<q.rx+rx&&Math.abs(cy-q.y)<24).length*600+
    (cy<13||cy>h-13?1500:0)+Math.abs(cy-base)
   if(score<cost){cost=score;y=cy}
   if(!score)break
  }
  out.push({p,x,y,rx,ry:11})
 }
 return out
}
function vitalLayout(units,w,h,plates=enemyPlates(units,w,h)){
 // Keep names, token hit areas and the native selection toolbar clear.
 const pawns=units.filter(p=>Number.isFinite(p.x+p.y)&&p.x>=0&&p.x<=w&&p.y>=0&&p.y<=h)
 const placed=[],blocks=pawns.map(p=>({x:p.x,y:p.y+(p.gap||0)/2,rx:p.rx+2,ry:p.ry+(p.gap||0)/2}))
 blocks.push(...plates)
 const overlap=(a,b)=>Math.abs(a.x-b.x)<a.rx+b.rx+3&&Math.abs(a.y-b.y)<a.ry+b.ry+2
 for(const p of pawns)if(p.toolbar)blocks.push({x:p.x,y:p.y+p.ry+50,rx:115,ry:26})
 for(const p of pawns.slice().sort((a,b)=>Number(b.selected)-Number(a.selected))){
  const k=Math.max(.8,Math.min(1.14,(p.rx+66)/98))
  const width=(!p.raw?58:Math.min(148,Math.max(104,(p.hp?.cells.length||0)*12)))*k
  const height=(p.marks.length?42:18)*k
  const rx=Math.ceil(Math.max(width,Math.min(p.marks.length,4)*25*k)/2),ry=Math.ceil(height/2)
  const edge=p.ry+Math.max(p.name&&p.side?31:6,p.gap||0)+4,base=p.y+(p.toolbar?Math.max(edge,p.ry+81):edge)+ry
  const dx=p.rx+rx+8,step=height+4
  const coords=[[0,base],[0,base+step],[-dx,base],[dx,base],[0,base+2*step],
   [-dx,p.y+ry],[dx,p.y+ry],[0,p.y-p.ry-ry-12],[-dx,base+step],[dx,base+step],[0,p.y-p.ry-ry-42]]
  let best,score=Infinity
  for(const [offset,y] of coords){
   const box={x:Math.round(Math.max(rx+2,Math.min(w-rx-2,p.x+offset))),y:Math.round(Math.max(ry+2,Math.min(h-ry-2,y))),rx,ry}
   const cost=blocks.filter(b=>overlap(box,b)).length*800+placed.filter(b=>overlap(box,b)).length*700+
    Math.hypot(box.x-p.x,box.y-base)+Math.abs(y-box.y)+Number(box.y<p.y)*55+
    (p.name&&offset&&y>p.y+p.ry?48:0)
   if(cost<score){score=cost;best=box}
   if(cost<1)break
  }
  placed.push({...best,p,k,width,shifted:Math.abs(best.x-p.x)>9||Math.abs(best.y-base)>5})
 }
 return placed
}
const emblemPaths=new Map()
function paintMark(c,m,x,y,size){
 const [ink,glyph]=!m.phase&&Object.hasOwn(statusEmblems,m.key)?statusEmblems[m.key]:[m.phase?'#efbf71':'#f0dfc5']
 const path=glyph&&typeof wjArtIcon==='function'&&wjArtIcon('ST',m.key)||glyph
 c.save();c.translate(x,y);c.scale(size/22,size/22)
 c.beginPath();c.moveTo(-7,-10);c.lineTo(7,-10);c.lineTo(10,-7);c.lineTo(10,7)
 c.lineTo(7,10);c.lineTo(-7,10);c.lineTo(-10,7);c.lineTo(-10,-7);c.closePath()
 c.fillStyle='#161114';c.fill();c.strokeStyle='#0e0907';c.lineWidth=3;c.stroke()
 c.strokeStyle=ink;c.lineWidth=1;c.stroke();c.fillStyle=ink
 if(path){
  if(!emblemPaths.has(path))emblemPaths.set(path,new Path2D(path))
  c.translate(-7,-7);c.scale(.875,.875);c.fill(emblemPaths.get(path),'evenodd')
 }else{
  c.textAlign='center';c.textBaseline='middle';c.font='bold 13px system-ui'
  c.fillText(m.phase||m.extra?m.key:([...m.key][0]||'·'),0,0,17)
 }
 c.restore()
 if(m.stack){
  c.save();c.font='900 '+Math.round(size*.55)+'px system-ui';c.textAlign='center';c.textBaseline='middle'
  c.strokeStyle='#100b0b';c.lineWidth=3;c.fillStyle='#fff4d8'
  c.strokeText(m.stack,x+size*.36,y+size*.31,size*.86);c.fillText(m.stack,x+size*.36,y+size*.31,size*.86);c.restore()
 }
}
// Keep the animation local. Never infer HP or a knockdown from a dice result.
function vitalFeedback(){
 let previous=new Map()
 return (c,units,w,h,feedbackIds)=>{
  const now=performance.now(),next=new Map()
  const cinema=typeof wjVitalsCinema==='undefined'?null:wjVitalsCinema
  const quiet=cinema?.quiet()
  let moving=false
  for(const p of units){
   if(cinema?.paint(c,p,w,h)){moving=true;feedbackIds?.add(p.id)}
   const old=previous.get(p.id),hp=p.hp
   let pulse=old?.pulse
   if(old?.hp&&hp&&old.hp.total===hp.total&&old.hp.value!==hp.value){
    pulse={at:now,delta:hp.value-old.hp.value,down:p.down&&!old.down}
   }else if(old&&p.down&&!old.down)pulse={at:now,delta:0,down:true}
   if(pulse&&now-pulse.at<1050){
    feedbackIds?.add(p.id)
    moving=true
    const t=(now-pulse.at)/1050
    const x=Math.max(56,Math.min(w-56,p.x)),y=Math.max(25,Math.min(h-25,p.y-p.ry-34-(quiet?38:38*(1-(1-t)**3))))
    const value=pulse.delta>0?'耐久 +'+pulse.delta:pulse.delta||''
    const text=value+(pulse.down?' 击倒':'')
    c.save();c.translate(x,y);c.globalAlpha=quiet?1:Math.min(1,(1-t)*4)
    c.textAlign='center';c.textBaseline='middle';c.font='bold 25px Georgia,SimSun,serif'
    c.lineWidth=6;c.lineJoin='round';c.strokeStyle='#180f0d';c.strokeText(text,0,0,106)
    c.fillStyle=pulse.down?'#ffc564':pulse.delta>0?'#86f3ce':'#ff8867';c.fillText(text,0,0,106)
    c.restore()
   }else pulse=null
   next.set(p.id,{hp,down:p.down,pulse})
  }
  previous=next
  return moving
 }
}
// PL07. The active pawn and legal targets come from drawOrderBadges.
function wjSelectionRing(c,b){
 const r=Math.max(14,b.rx||32,b.ry||32)+(b.active?7:8)
 c.save();c.translate(b.x,b.y);c.beginPath()
 if(b.active){
  for(let j=0;j<4;j++){
   c.rotate(Math.PI/2)
   c.moveTo(r-3,0);c.lineTo(r+4,0)
   c.moveTo(r*Math.cos(.11),r*Math.sin(.11));c.arc(0,0,r,.11,Math.PI/2-.11)
  }
 }else{
  c.setLineDash([6,4]);c.arc(0,0,r,0,Math.PI*2)
 }
 c.lineWidth=4.5;c.strokeStyle='#121519db';c.stroke()
 c.lineWidth=1.8;c.strokeStyle=b.active?'#e6ca8b':'#7edcc9';c.stroke()
 c.restore()
}
function drawVitals(c,units,w,h){
 const metal=typeof wjArtV1==='function'&&wjArtV1()
 const plates=enemyPlates(units,w,h)
 c.save()
 for(const {p} of plates){
  c.beginPath()
  if(p.rx>1.45*p.ry)c.roundRect(p.x-p.rx-1,p.y-p.ry-1,2*p.rx+2,2*p.ry+2,7)
  else c.ellipse(p.x,p.y,p.rx,p.ry,0,0,Math.PI*2)
  c.strokeStyle='#290e11';c.lineWidth=6;c.stroke()
  c.strokeStyle=p.down?'#b18c89':'#e55b53';c.lineWidth=3;c.stroke()
 }
 for(const p of units)if(!p.down)p.dots?.forEach((risk,i)=>{
  let x=p.x+(i-(p.dots.length-1)/2)*18,y=p.y-p.ry-40
  if(p.name&&(units.some(q=>q!==p&&Math.abs(q.x-x)<q.rx+9&&Math.abs(q.y-y)<q.ry+10)||
    plates.some(q=>Math.abs(q.x-x)<q.rx+9&&Math.abs(q.y-y)<q.ry+9))){
   x=p.x+(p.x>w-110?-1:1)*(p.rx+12+i*18);y=p.y-18
  }
  c.beginPath();c.arc(x,y,risk?7:5,0,Math.PI*2)
  c.fillStyle=risk?'#bd2915':p.side?'#ff9564':'#ffd372';c.fill()
  c.strokeStyle='#241913';c.lineWidth=2;c.stroke()
  if(risk){c.fillStyle='white';c.font='bold 12px sans-serif';c.textAlign='center';c.fillText('!',x,y+4)}
 })
 c.restore()
 const placed=vitalLayout(units,w,h,plates)
 c.save()
 for(const b of placed){
  const {p,k,shifted}=b,x=b.x,y=b.y-b.ry+9*k
  const rim=p.selected?'#fff0b6':p.side?'#e3906d':'#dbb773'
  if(shifted&&!p.toolbar){
   const a=Math.atan2(y-p.y,x-p.x)
   c.beginPath();c.moveTo(p.x+Math.cos(a)*p.rx,p.y+Math.sin(a)*p.ry);c.lineTo(x,y)
   c.strokeStyle='#100b0a';c.lineWidth=3;c.stroke();c.strokeStyle=rim;c.lineWidth=1;c.stroke()
  }
 }
 for(const {p,x,y,rx} of plates){
  c.save();c.translate(x,y)
  c.beginPath();c.roundRect(-rx,-11,rx*2,22,4)
  c.fillStyle='#271215';c.fill();c.strokeStyle=p.down?'#b18c89':'#df6458';c.lineWidth=1.5;c.stroke()
  c.fillStyle='#ffe5ce';c.font='bold 14px system-ui';c.textAlign='center';c.textBaseline='middle'
  c.fillText(p.name,0,0,rx*2-12);c.restore()
 }
 for(const b of placed){
  const {p,k,width}=b,hp=p.hp,x=b.x,y=b.y-b.ry+9*k
  const rim=p.selected?'#fff0b6':p.side?'#e9936e':'#dbb773'
  c.save();c.translate(x,y);c.scale(k,k)
  const half=width/k/2
  c.beginPath();c.moveTo(-half,0);c.lineTo(-half+6,-8);c.lineTo(half-6,-8);c.lineTo(half,0)
  c.lineTo(half-6,8);c.lineTo(-half+6,8);c.closePath()
  c.strokeStyle='#100908';c.lineWidth=3.5;c.stroke();c.fillStyle=metal?'#121519':'#1d1113';c.fill()
  c.strokeStyle=metal&&!p.selected?'#c8b082':p.raw?rim:'#aa967b';c.lineWidth=1;c.stroke()
  if(metal){
   c.fillStyle=p.selected?rim:'#c8b082'
   for(const edge of [-1,1])c.fillRect(edge*(half-4)-.75,-5,1.5,10)
  }
  let textX=0,textMax=half*2-16
  if(hp){
   const grad=c.createLinearGradient(0,-6,0,6)
   grad.addColorStop(0,p.down?'#b7a598':'#ff9476');grad.addColorStop(.26,p.down?'#807578':'#db4f43')
   grad.addColorStop(1,p.down?'#454048':'#8f1c2b')
   // Reserve a black end cap so the count never masks a segment break.
   const labelWidth=Math.min(half*.95,Math.max(29,String(hp.total).length*12+15))
   textX=half-6-labelWidth/2;textMax=labelWidth-3
   const span=half*2-13-labelWidth,minimum=Math.min(5,span/hp.cells.length)
   let left=-half+6
   for(const s of hp.cells){
    const full=minimum+(span-minimum*hp.cells.length)*s.max/hp.total,bar=full-Math.min(2,full*.32)
    c.fillStyle='#402328';c.fillRect(left+.8,-5.5,bar,11)
    if(s.n){
     c.fillStyle=grad;c.fillRect(left+.8,-5.5,bar*s.n/s.max,11)
    }
    if(!s.n||metal&&s.n<s.max){
     const fill=bar*s.n/s.max
     c.save();c.beginPath();c.rect(left+.8+fill,-5.5,bar-fill,11);c.clip()
     if(metal){c.fillStyle='#23262c';c.fill()}
     c.strokeStyle=metal?'#645652':'#805152';c.lineWidth=1.2;c.beginPath()
     for(let i=0;i<bar+8;i+=6){c.moveTo(left+i,-6);c.lineTo(left+i-7,6)}
     c.stroke();c.restore()
    }
    left+=full
   }
  }
  c.textBaseline='middle';c.textAlign='center';c.font='bold 12px system-ui'
  const label=hp?hp.value+'/'+hp.total:p.raw.length>8?p.raw.slice(0,7)+'…':p.raw||'—'
  c.fillStyle=p.raw?'#fff3d6':'#b4a18b';c.fillText(label,textX,0,textMax)
  const icons=p.marks.length>4?[...p.marks.slice(0,3),{key:'+'+(p.marks.length-3),extra:true}]:p.marks
  icons.forEach((m,i)=>paintMark(c,m,(i-(icons.length-1)/2)*24,22,22))
  c.restore()
 }
 c.restore()
 return placed.concat(plates)
}
