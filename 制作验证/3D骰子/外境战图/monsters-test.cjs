const {readFileSync}=require('node:fs')
const assert=require('node:assert/strict')
const {inspectMonsterImport,parse,offsets,place,importedMonsters,spawnNames}=new Function(['skills/waijing-script/scripts/boss-schema.js','vitals.js','monsters.js'].map(name=>readFileSync(__dirname+'/'+name,'utf8')).join('\n')+'\nreturn {inspectMonsterImport,importedMonsters,spawnNames,parse:parseMonsterText,offsets:spawnOffsets,place:spawnPositions}')()
const unitTable='名称,反应模式,基础反应点,大型及以上\n占位甲,自动,2,否\n占位乙,手动,0,是\n占位丙,,,'
const check=input=>inspectMonsterImport(typeof input==='string'?input:JSON.stringify(input),{})
assert.deepEqual(check('名称,数量\n守卫,2').pack,{shape:'grid',rows:[{name:'守卫',count:2}]})
assert.equal(check(unitTable).pack,undefined)
for(const value of ['0','-1','3.4','21','a'])assert.throws(()=>check('名称,数量\n守卫,'+value),/数量/)
assert.throws(()=>check('名称,数量\n甲,15\n乙,8'),/20/)
for(const rows of [[{name:'乙',count:2}],[{name:'甲',count:2},{name:'甲',count:3}],{}])
 assert.throws(()=>check({monsters:[{name:'甲'}],rows}),/名单/)
assert.throws(()=>check({monsters:[{name:'甲'}],packs:[{},{}]}),/一份名单/)
const templates=parse(unitTable)
assert.deepEqual(templates.map(m=>m.reaction),[{base:2,mode:'auto',large:false},{base:0,mode:'manual',large:true},undefined])
assert.deepEqual(parse(unitTable.replaceAll(',','\t')),templates)
assert.deepEqual(parse(JSON.stringify(templates)),templates)
assert(!Object.hasOwn(templates.at(-1),'reaction'))
assert.equal(importedMonsters(parse('名称,反应模式\n占位甲,自动'),templates,true).fresh[0].name,'占位甲 (2)')
for(const bad of ['需手动,1,是','自动,-1,否','手动,100,否','手动,1,未知'])assert.throws(()=>parse('名称,反应模式,基础反应点,大型及以上\n单位,'+bad))
for(const reaction of [{base:1,mode:'auto'},{base:1,mode:'auto',large:false,spent:1},null])assert.throws(()=>parse(JSON.stringify([{name:'单位',reaction}])),/反应点/)
const tsv='\uFEFF名称\t拼点加值\t耐久\t公开能力\t公开效果\r\n占位\t+2\t6/6\t"前行\n后行"\t'
const csv='mod,name,skill,fx,durability\n2,"占位","前行\n后行",,6/6'
assert.deepEqual(parse(tsv),parse(csv))
assert.deepEqual(parse(tsv),parse(JSON.stringify({monsters:[{name:'占位',skill:'前行\n后行',mod:2,durability:'6/6'}]})))
assert.equal(parse('名称,能力\n甲,"测试, ""引号"""')[0].skill,'测试, "引号"')
for(const bad of ['','name','名称\n甲\n甲','名称,技能X\n甲,乙','名称,名称\n甲,乙','name,mod\nX,1.5','name,mod\nA,100','名称,耐久\n甲,7/5','名称\n"甲','名称,能力\n甲','[{}]','['])assert.throws(()=>parse(bad),bad)
const library=parse('名称,加值\n甲,0\n乙,0')
const incoming=parse('名称,加值\n甲,1\n乙,0\n甲 (2),0')
assert.deepEqual(importedMonsters(incoming,library).fresh.map(m=>m.name),['甲 (2)'])
assert.deepEqual(importedMonsters(incoming,library,true).fresh.map(m=>m.name),['甲 (3)','甲 (2)'])
assert.equal(library[0].mod,0)
assert.deepEqual(spawnNames([...library,...library]).map(s=>s.name),['甲 #1','乙 #1','甲 #2','乙 #2'])
for(const shape of ['grid','rank','file'])for(let n=1;n<=20;n++){
 const original=offsets(n,shape)
 const center={x:30,y:70}
 const batch=place(original,shape,center,150,[])
 const again=place(original,shape,center,150,batch)
 assert.equal(new Set([...batch,...again].map(p=>JSON.stringify(p))).size,2*n)
}
for(const shape of ['grid','rank','file']){
 const radii=[225,75,150,120],origin={x:0,y:0},occupied=[{...origin,radius:300}]
 const batch=place(radii,shape,origin,150,occupied,radii)
 batch.forEach((p,i)=>{
  assert(Math.hypot(p.x,p.y)>=300+radii[i])
  batch.slice(0,i).forEach((o,j)=>assert(Math.hypot(p.x-o.x,p.y-o.y)>=radii[i]+radii[j]))
 })
}
console.log('PASS JSON, CSV, clipboard TSV, malformed rows and 60 formation layouts')
