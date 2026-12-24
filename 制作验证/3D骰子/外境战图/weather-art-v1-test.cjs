const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const read=file=>fs.readFileSync(__dirname+'/'+file+'.js','utf8')
let createCanvas
try{({createCanvas}=require('@napi-rs/canvas'))}catch(e){if(e.code!=='MODULE_NOT_FOUND')throw e}
const document=new EventTarget(),window=new EventTarget(),motion=new EventTarget()
motion.matches=false
let enabled=true
const env=vm.createContext({window,document,matchMedia:()=>motion,wjArtV1:()=>enabled})
vm.runInContext([read('weather-art-v1'),read('atmosphere'),
 'globalThis.testWeather={kinds:climateTypes.slice(1),old:frontShader,art:wjWeatherV1.shader}'].join('\n'),env)
const {kinds,old,art}=env.testWeather
const spec={kind:kinds[0],wind:50,angle:95,density:85,map:'m'}
function frame(kind,now,options={}){
 const w=960,h=540,canvas=createCanvas?.(w,h),calls=[],stack=[]
 const gradient=()=>({addColorStop(){}})
 const c=canvas?.getContext('2d')??new Proxy({
  save(){stack.push(this.globalAlpha)},restore(){this.globalAlpha=stack.pop()},
  createLinearGradient:gradient,createRadialGradient:gradient
 },{get:(o,k)=>o[k]??((...args)=>calls.push([k,...args]))})
 c.globalAlpha=.75
 const opacity=c.globalAlpha,sky=Object.freeze({...spec,kind,...options})
 env.paintFront(c,w,h,sky,now)
 assert.equal(c.globalAlpha,opacity);assert.equal(stack.length,0)
 return canvas?Buffer.from(c.getImageData(0,0,w,h).data):Buffer.from(calls.map(a=>JSON.stringify(a)).join(''))
}
for(const kind of kinds){
 const sample=frame(kind,1700)
 assert(sample.some(Boolean),kind)
 assert(!frame(kind,1700,{density:0}).some(Boolean))
 assert(sample.equals(frame(kind,1700)))
 assert(!sample.equals(frame(kind,3300)))
 assert(!sample.equals(frame(kind,1700,{angle:190})))
 assert(frame(kind,1200,{wind:0}).equals(frame(kind,7000,{wind:0})))
 motion.matches=true
 assert(frame(kind,1200).equals(frame(kind,7000)))
 motion.matches=false
 enabled=false
 assert(!frame(kind,1700).equals(sample))
 enabled=true
}
assert.equal((art.match(/uniform float2? /g)||[]).length,6)
assert(!/\bvec[234]\b/.test(art))
async function sdk(){
 let store=[{id:'foreign',metadata:{}}],fail=false
 const warnings=[],events=[]
 function build(){
  const data={id:'effect'}
  const builder=new Proxy({},{get(_,k){return k==='build'?()=>data:value=>{data[k]=value;return builder}}})
  return builder
 }
 const local={
  async getItems(){return store},
  async deleteItems(ids){store=store.filter(x=>!ids.includes(x.id))},
  async addItems(items){events.push(items[0].sksl);store.push(...items);if(fail&&items[0].sksl===art)throw Error('unsupported')}
 }
 const climate=env.localClimate({scene:{isReady:async()=>true,local}},build,msg=>warnings.push(msg))
 climate.collect([{id:'m',type:'IMAGE',layer:'MAP',position:{x:5,y:10},rotation:7}])
 for(const [i,kind] of kinds.entries()){
  await climate.set({...spec,kind})
  assert.equal(store.length,2)
  const item=store[1]
  assert.equal(item.sksl,art);assert.equal(item.attachedTo,'m');assert(item.disableHit&&item.locked)
  const u=Object.fromEntries(item.uniforms.map(x=>[x.name,x.value]))
  assert.equal(u.mode,i+1);assert.equal(u.cover,.85);assert(u.power>0&&u.drift.x<0)
 }
 await climate.set(spec)
 enabled=false;document.dispatchEvent(new Event('wj-art-change'));await climate.set(spec)
 assert.equal(store[1].sksl,old)
 enabled=true;motion.matches=true;motion.dispatchEvent(new Event('change'));await climate.set(spec)
 assert.equal(store[1].uniforms[1].value,0)
 motion.matches=false
 for(const opt of [{screen:true},{official:true},{density:0},{kind:'关闭'},{map:'missing'}]){
  await climate.set({...spec,...opt});assert.deepEqual(store.map(it=>it.id),['foreign'])
 }
 fail=true;await climate.set(spec)
 assert.equal(warnings.length,1);assert.deepEqual(events.slice(-2),[art,old])
 assert.equal(store.length,2);assert.equal(store[1].sksl,old)
 await climate.reset();assert.equal(store.length,1)
 console.log('WX01–06 OK · '+(createCanvas?'Canvas pixels':'draw calls')+' · local SDK fallback, switch, reduced motion, official isolation')
}
sdk().catch(e=>{console.error(e);process.exitCode=1})
