const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {client}=require('./map-sync-test.cjs')
async function test(){
 const browser=await chromium.launch({channel:'msedge'}),errors=[]
 try{
  const opts={viewport:{width:1500,height:1024}}
  const gm=await browser.newPage(opts),player=await browser.newPage(opts)
  const {left,right}=await client(gm,'GM',player,errors)
  await client(player,'PLAYER',gm,errors)
  const click=(frame,text)=>frame.getByRole('button',{name:text,exact:true}).first().click()
  await click(left,'配置')
  await click(left,'预览三步遭遇示例')
  await left.locator('.packagePreview').filter({hasText:'占位'}).waitFor()
  await click(left.locator('#sheet'),'关闭')
  assert.equal(await right.locator('.encounterBar:visible').count(),0)
  await click(left,'预览三步遭遇示例')
  await click(left,'导入为新遭遇')
  await click(left.locator('#sheet'),'关闭')
  assert.equal(await left.getByText('预览三步遭遇示例').count(),0)
  await right.locator('.encounterBar:visible').waitFor()
  const failures=[]
  for(const art of ['rc3','v1'])for(const theme of ['obsidian','paper','black-chapter']){
   await left.locator('.panelRail summary').click()
   await left.locator('.panelRail select[data-room-look="art"]').selectOption(art)
   await left.locator('.panelRail select[data-room-look="theme"]').selectOption(theme)
   await right.locator(art==='v1'?'html[data-wj-art="v1"]':'html:not([data-wj-art])').waitFor()
   await left.locator('.panelRail summary').click()
   await right.locator('html[data-wj-theme="'+theme+'"]').waitFor()
   for(const [mode,name] of [['config','配置'],['log','记录'],['live','表现']]){
    await click(left.locator('.gmNav').first(),name)
    await right.locator('.inspector[data-workspace='+mode+']').waitFor()
    for(const width of [260,280,300,320]){
     await gm.evaluate(w=>{
      document.querySelector('#action').width=w
      document.querySelector('#dock').width=w
     },width)
     for(const [frame,side] of [[left,'左'],[right,'右']]){
      const issues=await frame.locator('body').evaluate(el=>{
       const issues=[]
       if(el.scrollWidth>innerWidth+1)issues.push('横向溢出 '+el.scrollWidth)
       const all=s=>Array.from(el.querySelectorAll(s)).filter(x=>x.getClientRects().length)
       for(const x of all('.studioNav,.auditionPrefs,.historySearch,.cueBrief,.gmNav,.gmActions,.wj-unit-row,.sceneTabs,.routeSteps,.cuePick,.wj-compact-bar,.encounterBar,.prepAgenda,.wj-throw-bar')){
        if(x.scrollWidth>x.clientWidth+2)issues.push('控件溢出 '+x.className)
       }
       for(const x of all('.studioNav button,.gmNav button,.gmActions button,.sceneTabs button,.routeSteps button,.wj-throw-bar button')){
        if(x.scrollWidth>x.clientWidth+1||x.scrollHeight>x.clientHeight+1)issues.push('文字裁切 '+x.textContent)
        if(x.closest('.studioNav')){
         const range=document.createRange();range.selectNodeContents(x)
         if(range.getClientRects().length>1)issues.push('按钮内换行 '+x.textContent)
        }
       }
       for(const x of all('.gmNav,.sceneTabs,.routeSteps,.inspector>.dockTitle.wj-head:first-child')){
        const boxes=[...x.children].filter(b=>b.getClientRects().length).map(b=>b.getBoundingClientRect())
        if(Math.max(...boxes.map(b=>b.top))>=Math.min(...boxes.map(b=>b.bottom)))issues.push('导航换行 '+x.className)
       }
       for(const x of all('.unit')){
        if(x.offsetHeight>76)issues.push('待命单位过高 '+x.offsetHeight)
       }
       return issues
      })
      if(issues.length)failures.push([theme,mode,width,side,issues])
     }
    }
   }
  }
  await click(left.locator('.gmNav').first(),'配置')
  await click(left,'导入怪物')
  const sheet=left.locator('#sheet')
  await sheet.locator('textarea').fill('名称,拼点加值\n长名称占位怪物甲乙丙丁戊己庚辛壬癸,3\n乙,1')
  await click(sheet,'确认导入')
  for(const name of ['长名称占位怪物甲乙丙丁戊己庚辛壬癸','乙']){
   await sheet.locator('select').first().selectOption({label:name})
   await sheet.locator('input[type=number]').fill('9')
   await click(sheet,'加入名单')
  }
  for(const w of [260,280,300,320]){
   await gm.locator('#action').evaluate((f,w)=>{f.style.width=w+'px';f.style.height='620px'},w)
   await sheet.locator('.deployNow').scrollIntoViewIfNeeded()
   const issues=await sheet.evaluate(s=>{
    const over=[s,...s.querySelectorAll('.stationForm,.packActions,.packRow,button')].filter(x=>x.clientWidth&&x.scrollWidth>x.clientWidth+2)
    const close=s.querySelector('form button').getBoundingClientRect()
    return [...over.map(x=>x.className),...(close.top>=0&&close.bottom<=innerHeight?[]:['关闭按钮滚出'])]
   })
   if(issues.length)failures.push([w,'满额名单',issues])
  }
  assert.equal(await sheet.locator('.packPreview span').count(),20)
  assert.deepEqual(errors,[])
  assert.deepEqual(failures,[])
  console.log('PASS 2 art versions × 3 themes × 3 workspaces × 4 widths × 2 panels')
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
