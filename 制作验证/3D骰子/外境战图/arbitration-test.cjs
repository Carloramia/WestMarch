const fs=require('node:fs'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(f,'utf8')
const build=new Function(read('board.js').match(/function resolve[\s\S]*?\n\}/)[0]+read('booth.js').slice(read('booth.js').indexOf('function arbiterPreview'))+';return arbiterPreview')()
let count=0
for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)for(let c=1;c<=6;c++)
for(let i=-1;i<3;i++)for(let j=-1;j<3;j++)for(let n=0;n<=6;n++){
 let pools=[[a,b,c],[c,a,b]],base=[-2,1],broken=[i,j],extra=[n,n?7-n:0]
 let d={original:pools,pools,mods:base,base,broken,extra}
 let r=build(d)
 let totals=pools.map((p,k)=>p.filter((_,idx)=>idx!==broken[k]).concat(extra[k]).sort((x,y)=>y-x).slice(0,2).reduce((x,y)=>x+y,base[k]))
 assert.deepEqual(r.tot,totals)
 assert.equal(r.win,totals[0]===totals[1]?-1:Number(totals[0]<totals[1]))
 assert.equal(build({...d,override:i%2}).win,i%2)
 assert.deepEqual(pools,[[a,b,c],[c,a,b]])
 count++
}
console.log(count,'arbitration cases passed')

const decision=new Function(read('booth.js').slice(read('booth.js').indexOf('function directWinner'),read('booth.js').indexOf('function interventionUI'))+';return decisionText')()
for(const win of [-1,0,1]){
 assert.equal(decision({dir:'a'},{win}),'单向命中 · 甲 → 乙')
 assert.equal(decision({dir:'b'},{win}),'单向命中 · 乙 → 甲')
 assert.equal(decision({dir:'both'},{win}),['同点 · 确认后自动重掷','甲胜','乙胜'][win+1])
 assert.equal(decision({dir:'a'},{win,override:win}),'主持人裁定 · '+['平局','甲胜','乙胜'][win+1])
}
console.log('PASS preview matches direct hit, tie reroll and explicit ruling')
