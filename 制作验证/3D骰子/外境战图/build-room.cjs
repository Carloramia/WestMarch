const fs=require('node:fs'),read=f=>fs.readFileSync(__dirname+'/'+f,'utf8')
const src='../投骰研究/package/'
const cannon=read(src+'LICENSE')+'\nconst Rigid=((exports,require)=>{\n'+read(src+'dist/cannon-es.cjs.js')+'\nreturn exports})({},()=>({performance:globalThis.performance}));\n'
const art=JSON.parse(read('美术交接/RC3/返件-v1/wm-art-1.json'))
const ids=new Set(art.items.map(i=>i.id))
if(art.format!=='wm-art-1'||art.items.length!==48||ids.size!==48)throw Error('刻纹 v1 清单损坏')
for(const [key,n] of Object.entries({TR:5,IM:5,VL:4,WX:6,TH:6,ST:12,NV:10})){
 for(let j=1;j<=n;j++)if(!ids.has(key+String(j).padStart(2,'0')))throw Error('刻纹 v1 缺少 '+key+j)
}
const artSource='const wjArtData='+JSON.stringify(art.items)+';\nconst wjCineExample='+JSON.stringify(JSON.parse(read('examples/cinema.json')))+';\n'
fs.writeFileSync(__dirname+'/room.js',cannon+artSource+'const villageExercise='+JSON.stringify(JSON.parse(read('examples/village.json')))+';\n'+['procedural-svg.js','art-v1.js','adaptive-ui.js','cinematic.js','stage-subtitle.js','stage-subtitle-editor.js','cinematic-prep.js','cinematic-console.js','cinematic-clash.js','cinematic-vitals.js','weather-art-v1.js','atmosphere.js','panels.js','vitals.js','round-summary.js','outcomes.js','guide.js','stage-board.js','stage-editor.js','encounter.js','booth.js','dock.js','mesh.js','rigid.js','clash-art-v1.js','tray.js','livery.js','village.js','stage.js','director.js','conductor.js','monsters.js','story.js','story-tree.js','cloud.js','handoff.js','skills/waijing-script/scripts/boss-schema.js','boss.js','settlement.js','reactions.js','sequence.js','prepare.js','clues.js','cast-batches.js','archive.js','script-desk.js','field.js','map-orders.js','arena.js','drill.js','round.js','proposals.js','action-points.js','point-board.js','squad.js','room-source.js','sdk-local.inc'].map(read).join('\n'))
