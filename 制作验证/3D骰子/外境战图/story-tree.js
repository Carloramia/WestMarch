// Local, read-only projection of one imported book. No inferred links between
// consecutive scenes: author-defined options are the only transitions.
function storyGraph(plans,context){
 // Boss sheets, enemies and keywords are not evidence that the scene is a battle.
 const nodes=plans.map((plan,i)=>({plan,i,battle:plan.route?.mode==='battle',links:[],inbound:[],rank:0,lock:context.label(plan)}))
 const names=new Map(nodes.map(n=>[n.plan.name,n])),edges=[]
 for(const from of nodes)for(const option of from.plan.route?.options||[]){
  const to=names.get(option.to),answers=new Map(context.facts)
  if(option.key)answers.set(option.key,option.value)
  const lock=to?context.missing(to,answers).map(c=>c.key+'＝'+c.value).join('、'):'目标场次缺失'
  const edge={from,to,option,lock}
  from.links.push(edge)
  if(to){to.inbound.push(edge);edges.push(edge)}
 }
 // Cut only DFS back edges for ranking. A jump to a smaller scene number
 // is not automatically a loop. Keep actual return paths for the renderer.
 for(const n of nodes){
  if(n.state)continue
  const stack=[{n,i:0}]
  n.state=1
  while(stack.length){
   const top=stack.at(-1),edge=top.n.links[top.i++]
   if(!edge){top.n.state=2;stack.pop();continue}
   if(!edge.to)continue
   if(edge.to.state===1)edge.loop=true
   else if(!edge.to.state){edge.to.state=1;stack.push({n:edge.to,i:0})}
  }
 }
 const queue=[],rows=[]
 for(const n of nodes){
  n.remaining=n.inbound.filter(e=>!e.loop).length
  n.merge=new Set(n.inbound.filter(e=>!e.loop).map(e=>e.from)).size>1
  if(!n.remaining)queue.push(n)
 }
 for(const n of queue)for(const e of n.links){
  if(!e.to||e.loop)continue
  e.to.rank=Math.max(e.to.rank,n.rank+1)
  if(!--e.to.remaining)queue.push(e.to)
 }
 for(const n of nodes){
  if(!n.inbound.length&&!n.links.some(e=>e.to))continue
  ;(rows[n.rank]??=[]).push(n)
 }
 // Keep independent scenes accessible in a vertical list below the graph.
 for(const n of nodes)if(!n.inbound.length&&!n.links.some(e=>e.to))rows.push([n])
 return {nodes,edges,rows}
}

function mountStoryTree({view,plans,context,packs,element,buttonFactory,sceneIndex,active,position,close,edit,stagePolicy}){
 const {nodes,edges,rows}=storyGraph(plans,context)
 const current=nodes.find(n=>n.plan.id===active)
 const battles=nodes.filter(n=>n.battle)
 let focus=nodes[sceneIndex],zoom=1,matches=nodes,battleOnly=false
 const tree=element(view,'div','storyTree')
 const button=(parent,label,fn,cls='',name='')=>{
  const b=buttonFactory(label,fn)
  b.className=cls
  if(name){b.title=name;b.setAttribute('aria-label',name)}
  parent.append(b);return b
 }
 const bar=element(tree,'div','treeBar')
 button(bar,'‹ 目录',()=>close(),'treeBack','返回场次目录')
 button(bar,current?'当前':'起点',()=>scope(false,current||nodes[0]),'treeLocate',current?'定位当前场':'定位起点')
 const minus=button(bar,'−',()=>scale(zoom-.15),'','缩小剧情树')
 const reset=button(bar,'100%',()=>scale(1),'treeReset','恢复原始大小')
 const plus=button(bar,'+',()=>scale(zoom+.15),'','放大剧情树')
 const tools=element(tree,'div','treeFind')
 const search=element(tools,'input','')
 search.type='search';search.autocomplete='off'
 search.placeholder='场号、名称、步骤或分支'
 search.setAttribute('aria-label','查找剧情节点')
 const prev=button(tools,'‹',()=>move(-1),'','上个节点')
 const next=button(tools,'›',()=>move(1),'','下个节点')
 const summary=element(tree,'div','treeSummary')
 const modes=element(summary,'div','treeModes')
 modes.setAttribute('role','group')
 modes.setAttribute('aria-label','剧情树定位范围')
 const all=button(modes,'全剧 '+nodes.length,()=>scope(false,focus),'','定位全剧')
 const combat=button(modes,'交锋 '+battles.length,()=>scope(true,focus.battle?focus:battles[0]),'','定位交锋')
 combat.disabled=!battles.length
 const count=element(summary,'span','')
 count.setAttribute('role','status')
 const viewport=element(tree,'div','treeWindow')
 viewport.tabIndex=0
 viewport.setAttribute('role','region')
 viewport.setAttribute('aria-label','剧情树。拖动空白处平移，点击场次核对')
 const surface=element(viewport,'div','treeSurface')
 const canvas=element(surface,'div','treeCanvas')
 const detail=element(tree,'div','treeDetail')
 const svg=(tag,parent,attrs={})=>{
  const el=document.createElementNS('http://www.w3.org/2000/svg',tag)
  for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value)
  parent.append(el);return el
 }
 const w=146,h=76,dx=w+18,dy=h+51,margin=30
 const width=rows.reduce((max,row)=>Math.max(max,row.length),0)*dx-18+margin*2
 const height=rows.length*dy-51+40
 const links=svg('svg',canvas,{width,height,'aria-hidden':true})
 canvas.style.width=width+'px';canvas.style.height=height+'px'
 const defs=svg('defs',links)
 for(const type of ['plain','lit','return']){
  const marker=svg('marker',defs,{id:'tree-tip-'+type,markerWidth:8,markerHeight:8,refX:7,refY:4,orient:'auto',markerUnits:'userSpaceOnUse'})
  svg('path',marker,{d:'M0,0 L8,4 L0,8 L2,4 Z',class:'treeTip '+type})
 }
 const num=n=>String(n.i+1).padStart(2,'0')
 const fold=s=>s.trim().normalize('NFKC').toLowerCase()
 for(const [j,row] of rows.entries())for(const [k,n] of row.entries()){
  n.x=width/2+(k-(row.length-1)/2)*dx
  n.y=j*dy+20
  n.progress=position(n.plan)
  n.mode=n.battle?'交锋':n.plan.route?.mode==='story'?'叙事':'未指定'
  n.label=[n===current?'当前':n.progress?'回访':'',n.lock?'待确认':n.progress||n.plan.steps.length+' 步'].filter(Boolean).join(' · ')
  n.index=fold([n.plan.name,...n.plan.steps.map(s=>s.title),...n.links.map(e=>e.option.label),
   ...(packs.get(n.plan.id)?.rows||[]).map(r=>r.name)].join(' '))
  const b=n.el=button(canvas,'',()=>close(n.i),'treeNode')
  b.style.left=n.x-w/2+'px';b.style.top=n.y+'px'
  b.style.width=w+'px';b.style.height=h+'px'
  const top=element(b,'span','treeLine')
  element(top,'span','treeNumber',num(n))
  if(n.battle){
   b.classList.add('battle')
   element(top,'span','treeBadge','交锋')
  }
  const short=n.battle&&(n.progress||n.lock)?(n.lock?'待确认':n.progress):
   n!==current&&!n.battle&&!n.progress&&!n.lock?n.mode+' '+n.label:n.label
  element(top,'span','treeState',short)
  element(b,'b','',n.plan.name)
  if(n===current)b.setAttribute('aria-current','step')
  if(n.lock)b.classList.add('locked')
  if(n.progress==='已播完')b.classList.add('complete')
  b.title=[n.plan.name,n.mode,n.label,n.lock&&'需 '+n.lock,'点击核对'].filter(Boolean).join(' · ')
  b.setAttribute('aria-label',num(n)+' · '+b.title)
  b.onfocus=()=>{if(focus!==n)paint(n)}
 }
 const port=(arr,e)=>Math.min(45,Math.max(-45,(arr.indexOf(e)-(arr.length-1)/2)*24))
 let lane=0
 for(const e of edges){
  const a=e.from,b=e.to,x=a.x+port(a.links,e),y=a.y+h,X=b.x+port(b.inbound,e),Y=b.y
  let d
  if(e.loop||b.rank>a.rank+1){
   // Long transitions run beside intermediate rows instead of crossing cards.
   const side=e.loop||b.x>width/2?1:-1
   const rail=side>0?width-10-lane%3*6:10+lane%3*6
   lane++
   if(a===b){
    const edge=a.x+w/2
    d='M'+edge+' '+(a.y+49)+' c30 0 30 -26 1 -26'
   }else{
    const out=y+14,inY=Y-14,bend=side*9,sign=e.loop?-1:1
    d='M'+x+' '+y+' q0 14 '+bend+' 14 H'+(rail-bend)+' Q'+rail+' '+out+' '+rail+' '+(out+sign*9)+
     ' V'+(inY-sign*9)+' Q'+rail+' '+inY+' '+(rail-bend)+' '+inY+' H'+(X+bend)+' Q'+X+' '+inY+' '+X+' '+(Y-1)
   }
  }else{
   const mid=(y+Y)/2
   d='M'+x+' '+y+' C'+x+' '+mid+' '+X+' '+mid+' '+X+' '+(Y-1)
  }
  const path=e.path=svg('path',links,{d,class:'treeWire'+(e.loop?' loop':'')+(e.lock?' blocked':'')})
  svg('title',path).textContent=e.option.label+' → '+b.plan.name
  if(!e.loop&&b.rank===a.rank+1&&a.links.length<=3&&Math.abs(x-X)<dx*1.3){
   const label=e.label=element(canvas,'span','treeLabel',e.option.label)
   // Bias captions toward the side with more room at forks and merges.
   const t=a.links.length>1 ? .65 : b.inbound.length>1 ? .35 : .5
   const center=x+(X-x)*t
   label.style.left=center+'px'
   label.style.maxWidth=Math.min(112,2*Math.min(center,width-center)-10)+'px'
   label.style.top=(y+Y)/2+'px'
   label.title=e.option.label
  }
 }

 function paint(n){
  focus=n
  for(const node of nodes){
   node.el.classList.toggle('chosen',node===focus)
   node.el.classList.toggle('hit',!!search.value&&matches.includes(node))
  }
  const used=[]
  for(const e of edges){
   const lit=e.from===n||e.to===n
   e.path.classList.toggle('lit',lit)
   e.path.setAttribute('marker-end','url(#tree-tip-'+(lit?'lit':e.loop?'return':'plain')+')')
   e.label?.classList.toggle('lit',lit)
  }
  for(const e of edges.filter(e=>e.label).sort((a,b)=>Number(b.from===n)-Number(a.from===n))){
   const {left,top}=e.label.style,x=parseFloat(left),y=parseFloat(top)
   const limit=Math.min(parseFloat(e.label.style.maxWidth),10+12*e.option.label.length)/2
   e.label.hidden=used.some(box=>box.y===y&&Math.abs(box.x-x)<box.limit+limit+3)
   if(!e.label.hidden)used.push({x,y,limit})
  }
  all.setAttribute('aria-pressed',String(!battleOnly))
  combat.setAttribute('aria-pressed',String(battleOnly))
  search.placeholder=battleOnly?'查找交锋场次':'场号、名称、步骤或分支'
  const index=matches.indexOf(focus)
  count.textContent=search.value&&!matches.length?'没有匹配场次':battleOnly||search.value?
   index<0?'匹配 '+matches.length+' 场':(index+1)+' / '+matches.length:'拖动平移'
  prev.disabled=next.disabled=matches.length<2
  detail.replaceChildren()
  const title=element(detail,'div','treeTitle')
  element(title,'b','',num(n)+'　'+n.plan.name)
  button(title,'核对',()=>close(n.i))
  if(edit)button(detail,'编辑分支',()=>edit(n.i),'treeEdit')
  const state=[n.mode,n.label,n.merge&&'汇合',n.links.some(e=>e.loop)&&'回环',n.progress&&n.lock&&n.progress,n.links.length+' 条去向']
  element(detail,'div','treeMeta',state.filter(Boolean).join(' · '))
  const limited=stagePolicy==='battle'
  const note=n.battle?'开战、退场由主持人操作。':
   limited?'仅供主持人提词，不向全桌播出。':n.plan.route?.mode==='story'?'核对场次不会播出。':'未标注模式，不计入交锋。'
  element(detail,'div','treeBoundary'+(n.battle?' combat':''),(limited?'仅战斗':'自由演出')+' · '+note)
  if(n.lock)element(detail,'div','treeNeeds','需 '+n.lock+'。请在「剧情走向」核对记录。')
  const route=(e,parent=detail)=>{
   const incoming=parent!==detail
   const target=incoming?e.from:e.to,op=e.option
   const row=button(parent,'',()=>{
    if(!matches.includes(target))scope(battleOnly&&target.battle,target)
    else locate(target)
    viewport.focus({preventScroll:true});viewport.scrollIntoView({block:'nearest'})
   },'treeRoute')
   const transition=e.to&&e.from.battle!==e.to.battle?(e.to.battle?'入战':'退场'):''
   if(transition)row.dataset.boundary=e.to.battle?'entry':'exit'
   const text=[transition,op.label,op.key&&op.key+'＝'+op.value,e.lock&&'尚需 '+e.lock].filter(Boolean).join(' · ')
   element(row,'span','',incoming?'← '+num(target):!target?'缺失':(e.loop?'↺ ':'→ ')+num(target))
   const info=element(row,'div','')
   element(info,'b','',target?.plan.name||op.to)
   element(info,'small','',text)
   row.disabled=!target
  }
  if(n.links.length)for(const e of n.links)route(e)
  else element(detail,'small','','没有指定去向')
  if(n.inbound.some(e=>e.from!==n)){
   const incoming=element(detail,'details','')
   const arrivals=n.inbound.filter(e=>e.from!==n)
   element(incoming,'summary','', '来路 · '+arrivals.length)
   incoming.open=n.battle
   for(const e of arrivals)route(e,incoming)
  }
 }
 function locate(n){
  paint(n)
  viewport.scrollTo({left:n.x*zoom-viewport.clientWidth/2,top:(n.y+h/2)*zoom-viewport.clientHeight*.43})
 }
 function scale(value){
  zoom=Math.min(1.6,Math.max(.55,Math.round(value*100)/100))
  minus.disabled=zoom===.55;plus.disabled=zoom===1.6
  reset.textContent=Math.round(100*zoom)+'%'
  canvas.style.transform='scale('+zoom+')'
  surface.style.width=Math.ceil(width*zoom)+'px';surface.style.height=Math.ceil(height*zoom)+'px'
  locate(focus)
 }
 function move(dir){
  if(!matches.length)return
  const start=matches.indexOf(focus)
  locate(matches[start<0?0:(start+dir+matches.length)%matches.length])
 }
 function scope(only,target){
  battleOnly=only
  search.value=''
  matches=battleOnly?battles:nodes
  locate(target)
 }
 function filter(){
  const q=fold(search.value),words=q.split(/\s+/)
  const range=battleOnly?battles:nodes
  matches=!q?range:range.filter(n=>/^\d+$/.test(q)?n.i+1===Number(q):words.every(w=>n.index.includes(w)))
  if(q&&matches.length)locate(matches[0])
  else paint(focus)
 }
 search.oninput=filter
 tree.onkeydown=e=>{
  if(e.isComposing)return
  if(e.key==='Escape'){
   e.preventDefault();e.stopPropagation()
   if(search.value){search.value='';filter()}
   else if(battleOnly)scope(false,focus)
   else close()
  }else if(e.target===search){
   if(e.key==='Enter'){e.preventDefault();if(matches.length===1)close(matches[0].i);else move(1)}
   if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();move(e.key==='ArrowDown'?1:-1)}
  }
 }
 let grab=null
 viewport.onpointerdown=e=>{
  if(e.button||e.pointerType==='touch'||e.target.closest('button'))return
  viewport.setPointerCapture(e.pointerId)
  grab={x:e.clientX+viewport.scrollLeft,y:e.clientY+viewport.scrollTop}
 }
 viewport.onpointermove=e=>{
  if(grab)viewport.scrollTo(grab.x-e.clientX,grab.y-e.clientY)
 }
 viewport.onlostpointercapture=()=>{grab=null}
 scale(1)
 // Keep the selected scene in reach when the OBR panel changes width.
 new ResizeObserver(()=>{if(tree.isConnected)locate(focus)}).observe(viewport)
 viewport.focus({preventScroll:true})
}

// Edit local links on the configuration layer. Changing the graph never selects a scene.
function storyRouteEditor({view,plan,plans,element,buttonFactory,commit,back}){
 view.replaceChildren()
 const panel=element(view,'section','routeEditor')
 element(panel,'h3','',plan.name)
 function input(parent,label,value,max){
  const row=element(parent,'label','',label)
  const el=element(row,'input','');el.value=value||'';el.maxLength=max;return el
 }
 function select(parent,label,pairs,value){
  const row=element(parent,'label','',label),el=element(row,'select','')
  for(const [key,name] of pairs)el.add(new Option(name,key))
  el.value=value||'';return el
 }
 const old=plan.route||{}
 const mode=select(panel,'场次模式',[['','未指定'],['story','叙事'],['battle','交锋']],old.mode)
 element(panel,'small','','只有标为「交锋」的场次可用交锋定位。保存模式不会开战或切换现场。')
 const choices=[['','选择目标场次'],...plans.map((p,i)=>[p.name,(i+1)+' · '+p.name])]
 const sections={}
 function section(key,label,description,buttonText){
  const branch=key==='options'
  element(panel,'b','',label)
  element(panel,'small','',description)
  const box=sections[key]=element(panel,'div','routeLines')
  function append(rule={}){
   const row=element(box,'div','routeLine')
   const text=branch&&input(row,'选项名称',rule.label,36)
   const to=branch&&select(row,'前往',choices,rule.to)
   const pair=element(row,'div','routePair')
   const k=input(pair,'变量',rule.key,32),v=input(pair,'值',rule.value,48)
   row.append(buttonFactory('移除此条',()=>row.remove()))
   row.read=()=>{
    const key=k.value.trim(),value=v.value.trim(),item={}
    if(branch){
     if(!text.value.trim()||!to.value){(text.value.trim()?to:text).focus();throw Error('请填写选项并选择目标场次')}
     item.label=text.value.trim();item.to=to.value
    }
    if(key||value||!branch){
     if(!key||!value){(key?v:k).focus();throw Error('变量与值需要成对填写')}
     item.key=key;item.value=value
    }
    return item
   }
   return row
  }
  for(const rule of old[key]||[])append(rule)
  panel.append(buttonFactory(buttonText,()=>append().querySelector('input').focus()))
 }
 section('options','去向','只跳转时可不填变量。目标可以是本场。','添加去向')
 section('requires','前置','必须全部满足。先在来源场次配置赋值。','添加前置')
 const error=element(panel,'p','routeError');error.setAttribute('role','status')
 const footer=element(panel,'div','routePair')
 footer.append(buttonFactory('放弃修改',()=>back(false)),buttonFactory('保存分支',()=>{
  try{
   const route={}
   if(mode.value)route.mode=mode.value
   for(const [k,holder] of Object.entries(sections)){
    const rows=Array.from(holder.children,row=>row.read())
    if(rows.length)route[k]=rows
   }
   if(!validStoryRoute(route))throw Error('请核对选项、场次名与变量长度')
   const after=plans.map(p=>p===plan?{...p,route}:p)
   checkStoryAssignments(after)
   commit(plan,Object.keys(route).length?route:null)
   back(true)
  }catch(e){error.textContent=e.message;error.scrollIntoView({block:'nearest'})}
 }))
}
