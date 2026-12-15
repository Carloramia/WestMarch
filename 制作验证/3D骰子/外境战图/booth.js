// Local inspector view. The room controller validates and executes every command.
function makeBooth(node,send){
 const box=document.createElement('div')
 box.className='booth';box.hidden=true
 node.querySelector('.personal').before(box)
 box.innerHTML=`<div class="boothBar"><b>当前</b><span class="liveName"></span><button data-op="layout">布局</button></div>
 <div class="layoutOpts" hidden><div>骰池 <select class="poolMode"><option value="mini">简报</option><option value="full">完整</option><option value="off">收起</option></select></div><div class="choices"></div></div>
 <div class="onAir" role="status"></div>
 <details open><summary>舞台　/　手动</summary>
 <div class="boothRow"><select class="weather"></select><button data-op="scene">布景</button><button data-op="clear">清景</button></div>
 <div class="faders"></div>
 <div class="boothRow"><select class="actor"></select><button data-op="follow">取选中</button></div>
 <div class="boothRow"><input class="caption" maxlength="44" placeholder="全桌字幕，可留空"><button data-op="intro">登场</button></div>
 <div class="fxKeys"></div></details>
 <details open><summary>留声机　/　环境声</summary>
 <div class="boothRow"><select class="songs"></select><button data-op="song">播放</button><button data-op="pause">暂停</button><button data-op="stop">停止</button></div>
 <div class="boothRow"><select class="ambience"></select><button data-op="bed">换环境声</button><button data-op="mix">音量 / 曲库</button></div></details>
 <details open><summary>预设　/　场次</summary>
 <div class="boothRow"><select class="slots"></select><button data-op="next">下一场</button><button class="goCue" data-op="fire">开演</button></div>
 <div class="cueInfo"></div><div class="boothRow">另存开场效果<select class="opening"><option value="">无特效</option></select></div><div class="boothRow"><button data-op="store">存为新场次</button><button data-op="edit">编辑场次</button><button data-op="end">收场</button></div></details>
 <details open class="review"><summary>对拼干涉　/　试验</summary><button data-op="arm">下一组复核</button><div class="reviewDice"></div></details>`
 const ruling=outcomeDesk(box,sendOp)
 const q=s=>box.querySelector(s),groups=[...box.querySelectorAll('details:not(.ruling)'),box.querySelector('.ruling')]
 const navigatorPanel=guideBooth(box,groups)
 let view,owner='',layout={},rev='',locked=false
 const prefs=()=>{try{localStorage.setItem('wm:booth/'+owner,JSON.stringify(layout))}catch{}}
 function paintLayout(){
 node.dataset.pool=layout.pool||'mini'
 q('.poolMode').value=node.dataset.pool
 for(let [k,sel] of Object.entries({mine:'.personal',inspect:'.inspect',reports:'.reports'})){
 let el=node.querySelector(sel);el.hidden=!(layout[k]??(k!=='mine'))
 if(k==='reports')el.previousElementSibling.querySelector('b').hidden=el.hidden
 }
 groups.forEach((g,i)=>{g.hidden=layout['hide'+i]===true;g.open=!layout['fold'+i]});navigatorPanel.layout()
 }
 function setup(){
 try{layout=JSON.parse(localStorage.getItem('wm:booth/'+owner)||'{}')||{}}catch{layout={}}
 q('.choices').replaceChildren()
 for(let [k,text] of [['mine','我的能力'],['inspect','选中单位'],['reports','战报'],['hide0','舞台'],['hide1','音乐'],['hide2','预设'],['hide3','干涉'],['hide4','战况']]){
 let wrap=document.createElement('label'),check=document.createElement('input')
 check.type='checkbox';check.checked=k.startsWith('hide')?!layout[k]:layout[k]??(k!=='mine')
 check.onchange=()=>{layout[k]=k.startsWith('hide')?!check.checked:check.checked;paintLayout();prefs()}
 wrap.append(check,text);q('.choices').append(wrap)
 }
 paintLayout()
 }
 groups.forEach((g,i)=>g.ontoggle=()=>{if(!owner||box.classList.contains('onePane'))return;layout['fold'+i]=!g.open;prefs()})
 function mode(value){layout.pool=value;paintLayout();prefs();node.querySelector('.fold').textContent=({full:'骰池 · 完整',mini:'骰池 · 简报',off:'骰池 · 收起'})[value]}
 q('.poolMode').onchange=e=>mode(e.target.value)
 function options(sel,entries){
 let sig=JSON.stringify(entries)
 if(sel._sig===sig)return
 let prev=sel.value;sel.replaceChildren()
 entries.forEach(([id,name])=>sel.add(new Option(name,id)))
 if(entries.some(([id])=>String(id)===prev))sel.value=prev
 sel._sig=sig
 }
 options(q('.weather'),Object.keys(villagePresets).map(v=>[v,v]))
 options(q('.ambience'),soundscapes.map((s,k)=>[k,'环境 · '+s]))
 function faders(layers){sliders.forEach((r,i)=>{r.value=layers[i];r.oninput()})}
 const sliders=['雾','干花','余火','血色'].map(name=>{
 let label=document.createElement('label'),r=document.createElement('input'),n=document.createElement('output')
 r.type='range';r.min=0;r.max=100;r.oninput=()=>n.textContent=r.value
 label.append(name,r,n);q('.faders').append(label);return r
 })
 q('.weather').onchange=()=>faders(villagePresets[q('.weather').value])
 q('.weather').onchange()
 for(let fx of ['雷霆','余音','墨迹','烛火','蝶翼']){
 q('.opening').add(new Option(fx,fx));let b=document.createElement('button');b.textContent=fx;b.dataset.op='fx';b.dataset.fx=fx;q('.fxKeys').append(b)
 }
 function describe(){
 let p=view?.slots[q('.slots').selectedIndex]
 q('.cueInfo').textContent=p?p.detail:''
 }
 q('.slots').onchange=describe
 function sendOp(op,extra={}){
 box.dataset.sent=crypto.randomUUID();send({type:'booth',request:box.dataset.sent,op,...extra,effect:q('.opening').value,slot:q('.slots').value,actor:q('.actor').value,caption:q('.caption').value,preset:q('.weather').value,layers:sliders.map(r=>+r.value),song:q('.songs').value,bed:+q('.ambience').value})
 }
 box.onclick=e=>{
 let b=e.target.closest('button[data-op]');if(!b||!view)return
 let op=b.dataset.op
 if(b.closest('.ruling'))return ruling.act(op)
 if(op==='layout'){q('.layoutOpts').hidden=!q('.layoutOpts').hidden;return}
 if(op==='follow'){q('.actor').value=view.pick||'';return}
 if(op==='next'){let s=q('.slots');s.selectedIndex=(s.selectedIndex+1)%s.length;describe();return}
 if(locked&&!['arm','break','confirm','undo'].includes(op)){q('.onAir').textContent='上一条演出尚未完成，请稍候重试';return}
 sendOp(op,{fx:b.dataset.fx,value:b.dataset.value,die:b.dataset.die,nonce:view.review?.nonce})
 }
 function apply(data){
 box.hidden=!data.host
 if(!data.host){
 if(owner){view=null;node.querySelector('.fold').textContent='收起骰盘';owner='';delete node.dataset.pool;for(let s of ['.personal','.inspect','.reports'])node.querySelector(s).hidden=false;node.querySelector('.reports').previousElementSibling.querySelector('b').hidden=false}
 return
 }
 if(!data.booth)return
 view=data.booth
 if(owner!==(data.prefix||'dm')){owner=data.prefix||'dm';setup();mode(layout.pool||'mini')}
 locked=view.busy;for(let btn of box.querySelectorAll('button[data-op]'))btn.disabled=locked&&!['layout','next','follow','arm','break','confirm','undo'].includes(btn.dataset.op);box.dataset.reply=view.reply||''
 ruling.update(view.ruling,data.prefix);navigatorPanel.update(view)
 q('.onAir').textContent=view.message||''
 q('.liveName').textContent=view.label
 q('[data-op=pause]').textContent=view.paused?'继续':'暂停'
 options(q('.actor'),[['','无指定人物'],...data.choices.map(([id,name])=>[id,name])])
 options(q('.songs'),view.songs)
 let appended=q('.slots').length>0&&q('.slots').length<view.slots.length
 options(q('.slots'),view.slots.map((v,i)=>[v.key,(i+1)+'　'+v.name]))
 if(appended)q('.slots').selectedIndex=view.slots.length-1
 describe()
 q('[data-op=arm]').textContent=view.arm?'已预约 · 点击取消':'下一组复核'
 q('[data-op=arm]').classList.toggle('goCue',view.arm)
 let snap=JSON.stringify(view.review)
 if(snap!==rev){
 rev=snap;let el=q('.reviewDice'),d=view.review;el.replaceChildren()
 if(!d)return
 let g=q('.review');g.open=true;g.hidden=false;requestAnimationFrame(()=>g.scrollIntoView({block:'nearest'}))
 for(let [i,pool] of d.pools.entries()){
 let row=document.createElement('div');row.className='boothRow';row.textContent=d.names[i]
 pool.forEach((n,j)=>{let b=document.createElement('button');b.className='checkDie';b.dataset.op='break';b.disabled=d.step!==0;b.dataset.die=i*3+j;b.textContent=(d.locked.includes(i*3+j)?'◆':'')+n;b.classList.toggle('broken',d.broken[i]===j);row.append(b)})
 el.append(row)
 }
 interventionUI(el,d);let tip=document.createElement('small');tip.textContent='选操作或点数后点骰。追加骰参与取高，每方一颗。中断保留目标。'
 el.append(tip)
 for(let [op,label] of [['undo','恢复原骰'],['confirm','确认结算']]){let b=document.createElement('button');b.textContent=label;b.dataset.op=op;el.append(b)}
 }
 }
 return {apply,cycle(){if(!view||box.hidden)return false;mode(({full:'mini',mini:'off',off:'full'})[layout.pool||'mini']);return true}}
}
function arbiterPreview(d){
 let pools=d.pools.map(p=>p.slice()),broken=d.broken.slice()
 let changes=[]
 for(let i of [0,1]){
 let name=i?'乙':'甲',extra=d.extra[i]
 if(d.pools[i].join()!==d.original[i].join())changes.push(name+'原骰 '+d.original[i].join(' ')+' → '+d.pools[i].join(' '))
 if(d.mods[i]!==d.base[i])changes.push(name+'加值 '+d.base[i]+' → '+d.mods[i])
 if(broken[i]>=0)changes.push(name+'破坏 '+pools[i][broken[i]])
 if(extra){
 let k=broken[i]>=0?broken[i]:pools[i].indexOf(Math.min(...pools[i]))
 let use=broken[i]>=0||extra>pools[i][k]
 changes.push(name+'追加 '+extra+(use?' 替换第'+(k+1)+'骰':' 未取用'))
 if(use){pools[i][k]=extra;broken[i]=-1}
 }
 }
 let r=reviewedRoll(pools,d.mods,broken,d.override)
 if(d.override!=null)changes.push('主持人裁定 '+['平局','甲胜','乙胜'][d.override+1])
 r.audit=changes.length?'【'+changes.join('，')+'】':''
 return r
}
function interventionUI(el,d){
 function action(label,op,value){
 let b=document.createElement('button');b.dataset.op=op;b.dataset.value=value;b.textContent=label;el.append(b);return b
 }
 let r=arbiterPreview(d)
 let info=document.createElement('div');info.className='rollRead'
 info.textContent=['原骰复核','取骰与加值','胜负裁定'][d.step]+'　'+r.tot.join(' ∶ ')+'　'+['平局','甲胜','乙胜'][r.win+1]+r.audit
 el.append(info)
 if(d.step===0)for(let [op,label] of [['break','破坏'],['roll','重掷'],['lock','锁定'],...Array.from({length:6},(_,i)=>[String(i+1),String(i+1)])]){
 action(label,'mode',op).classList.toggle('goCue',d.mode===op)
 }
 if(d.step===1)for(let i of [0,1]){
 let line=document.createElement('span');line.textContent=(i?'乙':'甲')+' 加值 '+d.mods[i];el.append(line)
 action('−','delta',i*2);action('+','delta',i*2+1);action(d.extra[i]?'撤追加 '+d.extra[i]:'追加 D6','extra',i)
 }
 if(d.step===2)for(let [i,t] of ['按点数','平局','甲胜','乙胜'].entries())action(t,'override',i-2)
 action(['取骰与加值 →','胜负裁定 →','返回原骰'][d.step],'step',0);action('中断本组','interrupt',0)
}

function reviewedRoll(pools,mods,broken=[-1,-1],override=null){
 let e=resolve({ids:[0,3],pools,mods})
 if(!Array.isArray(broken)||broken.length!==2||broken.some(k=>!Number.isInteger(k)||k< -1||k>2))throw Error('破坏标记无效')
 e.broken=broken.slice()
 for(let i of [0,1]){
 e.keep[i]=e.keep[i].filter(j=>j!==broken[i])
 if(e.keep[i].length<2)e.keep[i]=[0,1,2].filter(j=>j!==broken[i]).sort((a,b)=>pools[i][b]-pools[i][a])
 e.tot[i]=mods[i]+e.keep[i].reduce((sum,k)=>sum+pools[i][k],0)
 }
 e.override=[-1,0,1].includes(override)?override:null
 e.win=e.tot[0]===e.tot[1]?-1:+(e.tot[0]<e.tot[1])
 if(e.override!=null)e.win=e.override
 return e
}
