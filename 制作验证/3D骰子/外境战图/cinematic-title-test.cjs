const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const motion={matches:false}
const env=vm.createContext({matchMedia:()=>motion,wjArtV1:()=>true,clamp:x=>Math.min(1,Math.max(0,x))})
for(const file of ['director.js','cinematic.js'])vm.runInContext(fs.readFileSync(__dirname+'/'+file,'utf8'),env)
function draw(info,t,point,w=720,h=764){
 const labels=[],stack=[]
 let box,clipped=false
 const ctx={globalAlpha:1,font:'before',x:0,y:0,
  save(){stack.push({globalAlpha:this.globalAlpha,x:this.x,y:this.y,font:this.font})},
  restore(){Object.assign(this,stack.pop())},
  translate(x,y){this.x+=x;this.y+=y},
  fillRect(x,y,w,h){if(this.fillStyle==='#0e1115f2')box={left:x+this.x,right:x+this.x+w,top:y+this.y,bottom:y+this.y+h}},
  measureText(s){return {width:Array.from(s).length*parseInt(this.font.split(' ')[1])}},
  fillText(s){labels.push([s,this.globalAlpha])},
  rotate(){},lineTo(){},beginPath(){},clip(){clipped=true}
 }
 const shown=env.wjCinemaTitle(ctx,w,h,info,point,t)
 assert.equal(stack.length,0);assert.equal(ctx.font,'before')
 return {labels,shown,clipped,box}
}
const phase={cinema:{kind:'phase',phaseTag:'Ⅱ · 雾落井底',quote:'别回头看站台上的钟。'}}
const header=draw(phase,700)
assert(header.box.top>=0&&header.box.bottom<119)
assert.deepEqual(header.labels,[[phase.cinema.phaseTag,1],[phase.cinema.quote,1]])
const sentence={caption:'等一声钟。',cinema:{kind:'tension',tension:2}}
assert.equal(draw(sentence,210).labels[0][1],.5)
assert.equal(draw(sentence,7060).labels[0][1],.5)
assert.equal(draw(sentence,7060).clipped,true)
assert.equal(draw(sentence,7500).labels.length,0)
assert.equal(draw({...sentence,persist:true},8500).labels.length,1)
const tail={cinemaTail:{caption:'等一声钟。'}}
assert.equal(draw(tail,440).labels[0][1],.5)
assert.equal(draw(tail,880).labels.length,0)
assert.equal(draw({...phase,story:true},600).shown,false)
assert.equal(draw({...phase,onlyEffect:true},600).shown,false)
for(const x of [1,389])for(const y of [1,579]){
 const line=draw({cinema:{kind:'line',quote:'钟'.repeat(80),speaker:'执旗者'}},500,{x,y},390,580)
 assert(line.box.left>=0&&line.box.right<=390&&line.box.top>=0&&line.box.bottom<=580)
 assert.equal(line.labels.slice(1).map(l=>l[0]).join(''),'钟'.repeat(80))
}
motion.matches=true
assert.equal(draw(tail,50).labels.length,0)
assert.equal(draw(sentence,30).labels[0][1],1)
assert.equal(draw(sentence,7300).clipped,false)
console.log('PASS phase clearance, subtitle fade, wait, release, anchored speech, reduced motion')
