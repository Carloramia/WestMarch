const fs=require('node:fs'),read=f=>fs.readFileSync(__dirname+'/'+f,'utf8')
const src='../投骰研究/package/'
const cannon=read(src+'LICENSE')+'\nconst Rigid=((exports,require)=>{\n'+read(src+'dist/cannon-es.cjs.js')+'\nreturn exports})({},()=>({performance:globalThis.performance}));\n'
fs.writeFileSync(__dirname+'/room.js',cannon+['procedural-svg.js','adaptive-ui.js','atmosphere.js','panels.js','vitals.js','outcomes.js','guide.js','stage-editor.js','encounter.js','booth.js','dock.js','mesh.js','rigid.js','tray.js','livery.js','village.js','stage.js','director.js','conductor.js','monsters.js','archive.js','script-desk.js','field.js','map-orders.js','arena.js','drill.js','round.js','proposals.js','squad.js','room-source.js','sdk-local.inc'].map(read).join('\n'))
