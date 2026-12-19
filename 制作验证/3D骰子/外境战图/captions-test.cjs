const fs=require('node:fs'),assert=require('node:assert/strict')
const src=fs.readFileSync(__dirname+'/director.js','utf8')
const layout=Function(src.slice(src.indexOf('const captionLayoutCache'),src.indexOf('function stageTitle'))+';return captionLayout')()
const ctx={measureText:s=>({width:Array.from(s).length*16})}
const chinese='占位文字'.repeat(11)
for(const w of [190,260,320,464]){
 const lines=layout(ctx,chinese,w,'16px')
 assert.equal(lines.join(''),chinese)
 assert(lines.every(s=>ctx.measureText(s).width<=w))
 assert.equal(layout(ctx,chinese,w,'16px'),lines)
}
assert.deepEqual(layout(ctx,'甲乙丙。丁戊',48,'16px'),['甲乙','丙。丁','戊'])
assert.equal(layout(ctx,'甲乙👩‍🎨甲',48,'16px')[1],'👩‍🎨')
assert.deepEqual(layout(ctx,'one two three',128,'16px'),['one two','three'])
console.log('PASS long Chinese captions, punctuation, emoji and Latin breaks')
