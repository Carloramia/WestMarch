// The inspector keeps the script on this GM's device. Only the selected take can leave the panel.
function wjSubtitlePanel(box,group,send){
 const page=group.querySelector('.subtitlePage'),query=new URLSearchParams(location.search)
 const demo=window===window.parent&&query.has('arena')&&query.has('subtitle')
 const example='雾散了……怎么还是看不见？'
 let view,key='',style='shock',clips=[],loaded='',sample,start=0,pending,timer,opened=false
 const q=id=>page.querySelector('[data-subtitle="'+id+'"]')
 const say=s=>q('status').textContent=s
 const presets=Object.entries(wjSubtitle.styles).map(([id,v])=>
  '<button type="button" data-style="'+id+'">'+v.name+'</button>').join('')
 function mount(){
  page.innerHTML='<div class="subHead"><b>演出字幕</b><small data-subtitle="state"></small><button data-subtitle="example">填入示例</button></div>'+
   '<textarea data-subtitle="text" aria-label="演出字幕内容" maxlength="80" rows="2" placeholder="输入一句话，最多 80 字"></textarea>'+
   '<div class="subStyles">'+presets+'</div>'+
   '<div class="subTransport"><button data-subtitle="preview">本机试演</button><button data-subtitle="stopPreview">停试演</button>'+
   '<button data-subtitle="play">全桌播出</button><button data-subtitle="stop">全桌停播</button></div>'+
   '<small role="status" data-subtitle="status"></small>'+
   '<div class="subBand"><span>位置</span><select data-subtitle="place" aria-label="字幕位置"><option value="upper">上部</option><option value="middle">中部</option><option value="lower">下部</option><option value="wide">横贯舞台</option></select><small data-subtitle="count"></small></div>'+
   '<details class="subFine"><summary>精调字幕</summary>'+
   [['shake','抖动',0,100,1],['angle','倾角',-12,12,1],['ms','时长',1800,9000,100]].map(([id,label,lo,hi,step])=>
    '<label class="subRange">'+label+'<input data-subtitle="'+id+'" type="range" min="'+lo+'" max="'+hi+'" step="'+step+'"><output></output></label>').join('')+
   '</details><div class="subArchive"><b>本机字幕库</b><button data-subtitle="save">另存新句</button>'+
   '<select aria-label="已保存的字幕" data-subtitle="clips"></select>'+
   '<div class="subStyles"><button data-subtitle="load">载入</button><button data-subtitle="replace">覆盖</button><button data-subtitle="delete">删除</button></div>'+
   '<div data-subtitle="guard" hidden><span></span><button data-subtitle="yes">确认</button><button data-subtitle="no">取消</button></div></div>'
  for(const b of page.querySelectorAll('[data-style]'))b.onclick=()=>fill(wjSubtitle.preset(b.dataset.style,q('text').value,q('place').value))
  for(const id of ['place','shake','angle','ms','text'])q(id).oninput=()=>change(id==='text')
  q('example').onclick=()=>fill(wjSubtitle.preset('shock',example,'wide'))
  for(const [name,op] of Object.entries({play:'subtitlePlay',stop:'subtitleStop',preview:'subtitlePreview',stopPreview:'subtitleStopPreview'}))
   q(name).onclick=()=>issue(op)
  q('save').onclick=()=>save(false)
  q('load').onclick=()=>{
   const clip=selected()
   if(!clip)return
   loaded=clip.id;fill(clip.cue);say('已载入 · 仅本机')
  }
  q('clips').onchange=()=>{q('guard').hidden=true;controls()}
  q('replace').onclick=()=>confirm('覆盖已载入的字幕？',()=>save(true))
  q('delete').onclick=()=>{
   const id=q('clips').value
   confirm('删除选中的字幕？',()=>store(clips.filter(c=>c.id!==id),'','已删除 · 保留编辑框内容'))
  }
  q('no').onclick=()=>{q('guard').hidden=true}
 }
 function confirm(label,fn){
  q('guard').hidden=false;q('guard').querySelector('span').textContent=label
  q('yes').onclick=()=>{q('guard').hidden=true;fn()}
 }
 function fields(){
  return {style,text:q('text').value,place:q('place').value,angle:+q('angle').value,shake:+q('shake').value,ms:+q('ms').value}
 }
 function fill(cue){
  style=cue.style
  for(const id of ['text','place','angle','shake','ms'])q(id).value=cue[id]
  change(true)
 }
 function change(restart){
  const draft=fields()
  sample=wjSubtitle.clean(draft)
  if(restart)start=performance.now()-540
  for(const b of page.querySelectorAll('[data-style]'))b.setAttribute('aria-pressed',String(b.dataset.style===style))
  for(const [id,v] of [['shake',draft.shake+'%'],['angle',draft.angle+'°'],['ms',(draft.ms/1000).toFixed(1)+' 秒']])
   q(id).nextElementSibling.textContent=v
  q('count').textContent=draft.text.length+' / 80'
  page.querySelector('.subFine summary').textContent='精调 · 抖动 '+draft.shake+'%　'+draft.angle+'°　'+(draft.ms/1000).toFixed(1)+' 秒'
  q('guard').hidden=true
  try{sessionStorage.setItem(key+'/draft',JSON.stringify(draft))}catch{}
  controls();box.dispatchEvent(new Event('stageRefresh'))
 }
 box.paintSubtitle=(ctx,w,h)=>{
  if(!view)return
  if(sample)wjSubtitle.paint(ctx,w,h,sample,(performance.now()-start)%(sample.ms+300))
  else{
   ctx.save();ctx.fillStyle='#f6d69c';ctx.textAlign='center';ctx.font='bold 31px serif'
   ctx.fillText('在下方输入字幕或填入示例',w/2,h/2);ctx.restore()
  }
 }
 const selected=()=>clips.find(c=>c.id===q('clips').value)
 function list(){
  q('clips').replaceChildren(...clips.map(c=>new Option(wjSubtitle.styles[c.cue.style].name+' · '+c.cue.text,c.id)))
  if(!clips.length)q('clips').add(new Option('尚未保存字幕',''))
  if(loaded)q('clips').value=loaded
 }
 function store(next,id,message){
  try{localStorage.setItem(key,JSON.stringify(next))}catch{say('本机存储不可用，请保留文字');return}
  clips=next;loaded=id;list();controls();say(message)
 }
 function save(replace){
  if(!sample||replace&&(!loaded||selected()?.id!==loaded))return
  const id=replace?loaded:crypto.randomUUID()
  store([{id,cue:sample},...clips.filter(c=>c.id!==id)],id,'已保存至本机字幕库')
 }
 function controls(){
  const blocked=view.busy||!!pending||view.story
  const ready=view.workspace==='live'&&view.battle&&!view.encounter?.deskOnly&&!view.story
  const {preview,live}=view.subtitles||{}
  q('state').textContent=[preview?'本机试演':'',live?'全桌播放':''].filter(Boolean).join(' / ')||(ready?'就绪':'开战后可播')
  q('preview').disabled=blocked||!sample
  q('play').disabled=blocked||!sample||!ready
  q('stopPreview').hidden=!preview
  q('stop').hidden=!live
  q('stopPreview').disabled=blocked||!preview
  q('stop').disabled=blocked||!ready||!live
  q('save').disabled=!sample
  q('replace').disabled=!sample||!loaded||selected()?.id!==loaded
  q('clips').hidden=q('load').parentElement.hidden=!clips.length
  q('clips').disabled=q('load').disabled=q('delete').disabled=!selected()
 }
 function issue(op){
  if(!view||pending||view.busy)return
  const request=pending=crypto.randomUUID()
  const msg={type:'booth',request,op}
  if(op==='subtitlePlay'||op==='subtitlePreview')msg.subtitle=sample
  controls();say('等待演出席响应…')
  timer=setTimeout(()=>{pending=null;say('暂未收到回执，请核对现场');controls()},7000)
  try{send(msg)}catch{clearTimeout(timer);pending=null;say('发送失败，请检查连接');controls()}
 }
 function update(data){
  const next=data?.host&&data.booth
  const storage=next?(data.prefix||'dm')+'stage-subtitles/1'+(demo?'/demo':''):''
  view=next
  if(!view||storage!==key){
   clearTimeout(timer);pending=sample=null;loaded='';key=storage;clips=[];page.replaceChildren()
   if(!view)return
   mount()
   let draft
   try{
    const saved=JSON.parse(localStorage.getItem(key)||'[]')
    if(Array.isArray(saved))clips=saved.filter(c=>typeof c?.id==='string'&&wjSubtitle.clean(c.cue))
    draft=wjSubtitle.clean(JSON.parse(sessionStorage.getItem(key+'/draft')||'null'))
   }catch{}
   list();fill(demo?wjSubtitle.preset('shock',example,'wide'):draft||wjSubtitle.preset('shock'))
   say('仅播当前一句，布景与配乐继续。')
   if(demo&&!opened)requestAnimationFrame(()=>{
    if(!view)return
    opened=true
    const nav=box.querySelector('button[data-index="0"]')
    if(nav?.getAttribute('aria-pressed')!=='true')nav?.click()
    group.open=true;group.querySelector('.subtitleTab').click()
    issue('subtitlePreview')
   })
  }
  if(pending&&view.reply===pending){clearTimeout(timer);pending=null;say(view.message||'演出席已响应')}
  controls()
 }
 return {update}
}
