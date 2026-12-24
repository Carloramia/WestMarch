// A scene cue publishes only explicitly public fields, never the DM's running sheet.
const showKey='cn.westmarch/show1'
const soundscapes=['静默','夜风','细雨','炉火']
function noiseLoop(ac,kind){
 const hz=24000,n=hz*8,buf=ac.createBuffer(1,n,hz),a=buf.getChannelData(0)
 let seed=111,p=0,fall=0
 for(let i=0;i<n;i++){
 seed=(Math.imul(1664525,seed)+1013904223)>>>0
 let r=seed/2147483648-1
 p=p*.97+r*.03
 fall=Math.abs(r)>.9992?1:fall*.986
 let v=kind===1?p*(.48+.18*Math.sin(i/n*Math.PI*4)):kind===2?r*.056+p*.18+fall*.053*Math.sin(i*.42):p*.38+fall*.17*r
 a[i]=v*Math.min(1,i/580,(n-1-i)/580)
 }
 return buf
}
// Keep the most recent layout per canvas. The stage repaints at animation speed.
const captionLayoutCache=new WeakMap()
function captionLayout(ctx,text,width,font){
 const cached=captionLayoutCache.get(ctx)
 if(cached?.text===text&&cached.width===width&&cached.font===font)return cached.lines
 ctx.font=font
 const units=typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter('zh',{granularity:'grapheme'}).segment(text),s=>s.segment):Array.from(text)
 const lines=[]
 let line=''
 for(const ch of units){
  if(ch==='\n'){lines.push(line);line='';continue}
  if(line&&ctx.measureText(line+ch).width>width){
   let cut=line.length
   const space=line.lastIndexOf(' ')
   if(space>=line.length*.5&&/[a-z0-9]/i.test(ch))cut=space+1
   else if(/^[，。！？、：；）》」』…]/.test(ch)||/[（《「『]$/.test(line)){
    const last=Array.from(line).at(-1)
    if(last.length<line.length&&/^[\u3000-\u9fff\uff00-\uffef]$/.test(last))cut-=last.length
   }
   lines.push(line.slice(0,cut).trimEnd())
   line=line.slice(cut)
  }
  if(line||ch.trim())line+=ch
 }
 if(line)lines.push(line)
 captionLayoutCache.set(ctx,{text,width,font,lines})
 return lines
}
function stageTitle(ctx,w,h,info,point,landing){
 const age=Date.now()-info.start
 if(info.effect){
 paintStageCast(ctx,w,h,info,point,landing,age)
 if(info.onlyEffect)return
 }
 if(typeof wjCinemaTitle==='function'&&wjCinemaTitle(ctx,w,h,info,point,age))return
 const span=info.persist?Infinity:info.span||7500
 if(age<0||age>span||(!info.caption&&!info.name))return
 const metal=typeof wjArtV1==='function'&&wjArtV1()
 const still=metal&&typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
 let k=still?1:clamp(age/420)*clamp((span-age)/880),accent=metal?'#dfc48a':'#efc679'
 ctx.save();ctx.globalAlpha=k
 if(point&&Number.isFinite(point.x)&&Number.isFinite(point.y)&&(!metal||age<1700)){
 ctx.save();ctx.translate(point.x,point.y)
 if(metal&&!still)ctx.globalAlpha*=clamp((1700-age)/300)
 const r=46+(metal?10:25)*(1-k),gap=metal?.17:.13
 ctx.strokeStyle=accent;ctx.lineWidth=metal?1.5:2;ctx.shadowColor=metal?'#101419':'#e3a254';ctx.shadowBlur=metal?4:9
 for(let j=0;j<4;j++){ctx.rotate(Math.PI/2);ctx.beginPath();ctx.arc(0,0,r,gap,metal?Math.PI/2-gap:1.43);ctx.stroke()}
 ctx.restore()
 }
 const width=Math.max(60,Math.min(w-22,580)),limit=width*.8
 const font=info.name?'16px SimSun,serif':'bold 21px Georgia,SimSun,serif'
 const rows=captionLayout(ctx,info.caption||'',limit,font),lineHeight=info.name?21:26
 const body=(info.name?27:0)+rows.length*lineHeight,half=Math.max(41,body/2+10)
 ctx.translate(w/2,Math.max(half+8,76,h*.16))
 let fade=ctx.createLinearGradient(-width/2,0,width/2,0)
 const iron=metal?'#11151af5':'#151116ed'
 for(let [v,col] of [[0,'#0c0b1000'],[.14,iron],[.86,iron],[1,'#0c0b1000']])fade.addColorStop(v,col)
 ctx.fillStyle=fade;ctx.fillRect(-width/2,-half,width,half*2)
 ctx.fillStyle=accent
 for(let y of [1-half,half-2])ctx.fillRect(-width*.36,y,width*.72,1)
 ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.font='bold 22px Georgia,SimSun,serif'
 if(info.name){ctx.fillText(info.name,0,13.5-body/2,limit);ctx.fillStyle='#f7eada'}
 ctx.font=font
 rows.forEach((line,i)=>ctx.fillText(line,0,(info.name?27:0)+(i+.5)*lineHeight-body/2,limit))
 ctx.restore()
}
function showDesk({initial=0,planning=false,owner,actors,title,box,act,field,run,current}){
 const area=box('导演台　/　病村')
 area.dataset.preserveMusic='1'
 const store='wm:cue-sheet/'+owner
 let external=[]
 try{external=JSON.parse(localStorage.getItem('wm:music-library/'+owner)||'[]').filter(v=>typeof v.title==='string'&&typeof v.url==='string'&&v.url.startsWith('https://'))}catch{}
 let presets=Object.keys(villagePresets),slots=presets.map((preset,i)=>({name:preset,preset,slot:[0,1,2,2,3][i],bed:[1,2,3,1,3][i],caption:'',actor:'',memo:''}))
 try{let custom=JSON.parse(localStorage.getItem(store)||'[]');if(Array.isArray(custom)&&custom.length)slots=custom}catch{}
 const sheet=document.createElement('section');sheet.className='showDesk';area.append(sheet)
 sheet.innerHTML='<div class="marquee"></div><div class="stops"></div><div class="publicFrame"><canvas width="720" height="182"></canvas><div class="publicFields"></div></div><details><summary>场次名称与私人提词 · 仅本机</summary><input maxlength="30" placeholder="本地场次名称"><textarea maxlength="800" placeholder="仅主持人可见的出场提示、对白或转场条件"></textarea></details><div class="showButtons"></div><p class="cueNotice"></p>'
 const get=q=>sheet.querySelector(q),fields=get('.publicFields'),preview=get('canvas'),ctx=preview.getContext('2d')
 const preset=field(fields,'舞台',[...presets,'无动效']),song=field(fields,'音乐',[['-1','无配乐'],...stationCues.map((v,j)=>[String(j),v[0]]),...external.map((v,j)=>['link'+j,'外链 · '+v.title])]),bed=field(fields,'环境声',soundscapes.map((v,i)=>[String(i),v])),who=field(fields,'登场',[['','无人物'],...actors])
 const effect=field(fields,'开场特效',[['','无特效'],...['雷霆','余音','墨迹','烛火','蝶翼'].map(v=>[v,v])])
 let linkNote=document.createElement('p');linkNote.className='cueNotice';fields.append(linkNote)
 function link(){
 return song.value.startsWith('link')?external[Number(song.value.slice(4))]:null
 }
 song.onchange=()=>{linkNote.textContent=link()?'全桌可见音源　'+link().url:''}
 let caption=document.createElement('input');caption.maxLength=44;caption.placeholder='全桌字幕 · 留空不显示';fields.append(caption)
 let name=get('details input'),memo=get('textarea'),status=get('.cueNotice'),nav=get('.stops'),buttons=get('.showButtons'),slot=0
 function collect(){
 slots[slot]={front:slots[slot]?.front,effect:effect.value,layers:slots[slot]?.preset===preset.value?slots[slot].layers:undefined,name:name.value.trim()||'场次 '+(slot+1),preset:preset.value,slot:link()?-1:+song.value,link:link()?.url||'',bed:+bed.value,actor:who.value,caption:caption.value.trim(),memo:memo.value}
 }
 function save(){
 collect()
 try{localStorage.setItem(store,JSON.stringify(slots));status.textContent='已保存到本机';return true}catch{status.textContent='浏览器无法保存场次';return false}
 }
 function tabs(){
 nav.replaceChildren()
 slots.forEach((v,j)=>{
 let btn=act(String(j+1).padStart(2,'0')+'　'+v.name,()=>{if(save())select(j)})
 btn.classList.toggle('current',j===slot);nav.append(btn)
 })
 }
 function select(j){
 slot=j;let v=slots[j]
 effect.value=v.effect||'';name.value=v.name;preset.value=v.preset;song.value=v.slot;if(v.link&&external.some(x=>x.url===v.link))song.value='link'+external.findIndex(x=>x.url===v.link);song.onchange();bed.value=v.bed;who.value=v.actor;caption.value=v.caption;memo.value=v.memo
 status.textContent=v.link&&!link()?'原曲已从曲库移除，请重新选择。':v.actor&&!who.value?'原登场棋子不在场，已取消选择。':'只有舞台、音乐、环境声、特效、人物和字幕会发给全桌。'
 get('.marquee').textContent=planning?'配置 · 保存后从表现层开演':current()?'舞台进行中　·　'+current().preset:'候场　/　选择场次后点开演'
 tabs()
 }
 select(slots[initial]?initial:0)
 let last=0
 function frame(t){
 if(!sheet.isConnected||!sheet.closest('dialog')?.open)return
 if(t-last>55){
 last=t;ctx.clearRect(0,0,720,182)
 let layers=slots[slot]?.preset===preset.value&&slots[slot].layers||villagePresets[preset.value]
 if(layers)paintVillage(ctx,720,182,{layers,speed:1},t)
 paintFront(ctx,720,182,skyConfig(slots[slot]?.front),t)
 ctx.save();ctx.translate(0,14)
 stageTitle(ctx,720,182,{start:Date.now()-1100,effect:effect.value,caption:caption.value,name:who.value?title(who.value):''});ctx.restore()
 }
 requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
 let busy=false
 async function fire(clear){
 if(busy)return
 if(!clear&&!save())return
 let v=slots[slot];busy=true
 status.textContent='正在切换…';sheet.querySelectorAll('button,select,input,textarea').forEach(n=>n.disabled=true)
 try{
 let source=link();await run(clear?null:{front:v.front,effect:v.effect,layers:v.layers,preset:v.preset,slot:v.slot,bed:v.bed,actor:v.actor,caption:v.caption,source:source?{title:source.title,url:source.url}:null})
 get('.marquee').textContent=clear?'已收场':'舞台进行中　·　'+v.name
 status.textContent=clear?'已停止配乐和环境声，恢复原场景。':'已开演　·　'+v.name
 tabs()
 }catch(e){status.textContent='切换未完成，检查连接后重试 · '+(e.message||e)}finally{busy=false;sheet.querySelectorAll('button,select,input,textarea').forEach(n=>n.disabled=false)}
 }
 buttons.append(act('保存',()=>{if(save())tabs()}),act('新增',()=>{if(!save())return;slots.push({...slots[slot],name:'新场次',caption:'',memo:'',actor:''});select(slots.length-1);save()}),act('下一场',()=>{if(save())select((slot+1)%slots.length)}))
 if(!planning)buttons.append(act('开演',()=>fire(false)),act('收场',()=>fire(true)))
}

