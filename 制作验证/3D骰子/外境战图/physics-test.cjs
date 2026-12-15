const read=f=>require('fs').readFileSync(f,'utf8')
const simulate=new Function('Rigid',read('rigid.js')+';return simulate')(require('../投骰研究/package/dist/cannon-es.cjs.js'))
let min=1,bad=0;console.time('physics')
for(let i=0;i<64;i++){
let f=simulate({pools:[[1,2,3],[1+i%6,1+Math.floor(i/6)%6,1+i%5]]},JSON.parse(read("rigid.js").split("const castSeeds=")[1])[i])
for(let p of f.at(-1)){min=Math.min(min,p.axes[2][2]);if(p.z>5||p.axes[2][2]<.995)bad++}
}
console.timeEnd('physics');console.log({min,bad})

if(bad)throw Error("Tilted dice")
