// node 能力估值.cjs [条件] [最大加值] [外部覆盖率0~1]
// 每次平局重新投，骰面条件重新判定。外部条件整次交锋固定。
const assert=require('node:assert/strict')
function hands(n){
 return Array.from({length:6**n},(_,i)=>Array.from({length:n},(_,j)=>1+Math.floor(i/6**j)%6).sort())
}
const power=a=>4+a.reduce((v,x)=>v+Math.ceil(x/2),0)
function enemy(n,keep=n){
 const freq=new Map()
 for(const a of hands(n)){const p=n?power(a.slice(-keep)):0;freq.set(p,(freq.get(p)||0)+1)}
 return [...freq]
}
const scenarios=[
 ['凡人',.2,enemy(2)],['同阶',.5,enemy(3)],['首领',.2,enemy(4,3)],['单向',.1,enemy(0)]
]
const pair=a=>new Set(a).size<3
const conditions={
 常驻:()=>true,对子:pair,小对子:a=>a.some((v,i)=>v<=2&&v===a[i+1]),大对子:a=>a.some((v,i)=>v>=5&&v===a[i+1]),
 顺子:a=>a[0]+1===a[1]&&a[1]+1===a[2],三条:a=>a[0]===a[2],
 小中大:a=>a[0]<=2&&a[1]>=3&&a[1]<=4&&a[2]>=5,
 双一:a=>a[1]===1,落后一点:(a,x,y)=>x===y-1
}
const dice=hands(3)
const none=()=>({})
// effect(己方骰面,我方原威力,敌方原威力) 返回本次判定的修正。
// power/foePower 在判胜前生效，damage/guard 在命中后生效。active 仅作统计。
function clash(effect,foes,rolls=dice){
 let mass=0,tie=0,win=0,out=0,taken=0,active=0,bonus=0,peak=0
 for(const a of rolls)for(const [y,count] of foes){
  const x=power(a)
  const m=effect(a,x,y)
  const p=Math.max(0,x+(m.power??0)),q=y?Math.max(0,y+(m.foePower??0)):0
  mass+=count;bonus+=(p-x)*count;if(m.active)active+=count
  if(y&&p===q){tie+=count;continue}
  if(!y||p>q){
   const d=Math.max(0,Math.floor(p/3)+(m.damage??0))
   win+=count;out+=d*count;peak=Math.max(peak,d)
  }else taken+=Math.max(0,Math.floor(q/3)-(m.guard??0))*count
 }
 const resolved=mass-tie
 assert(resolved>0,'没有可分胜负的结果')
 return {win:win/resolved,out:out/resolved,taken:taken/resolved,trigger:active/mass,bonus:bonus/mass,peak}
}
function compare(effect,{base=none,coverage=1,weights=scenarios.map(s=>s[1]),rolls=dice,baseRolls=rolls,cost=0}={}){
 assert(coverage>=0&&coverage<=1&&weights.length===scenarios.length&&weights.every(w=>w>=0)&&Math.abs(weights.reduce((a,b)=>a+b)-1)<1e-8)
 let gain=0,prevented=0
 const detail=scenarios.map(([label,,foes],i)=>{
  const a=clash(base,foes,baseRolls),b=clash(effect,foes,rolls)
  gain+=weights[i]*coverage*(b.out-a.out)
  prevented+=weights[i]*coverage*(a.taken-b.taken)
  return {label,a,b,net:coverage*(b.out-b.taken-a.out+a.taken)}
 })
 return {gain,prevented,net:gain+prevented-cost,detail}
}
const add=(key,v)=>(a,x,y)=>conditions[key](a,x,y)?{active:true,power:v}:{}
const unit=compare(add('常驻',1)).net
function rate(effect,options){
 const r=compare(effect,options), score=Number((100*r.net/unit).toFixed(2))
 return {...r,score,tier:score<=0?'无正收益':score<25?'普通':score<55?'稀有':score<=90?'珍稀':'超出常规'}
}
function show(name,effect,options){
 const r=rate(effect,options),b=r.detail[1].b
 console.log(name,...[100*b.trigger,b.bonus,100*b.win,r.gain,r.prevented,r.score].map((x,i)=>i<2&&!b.trigger?'—':x.toFixed(2)),r.tier)
 return r
}
if(require.main===module){
 const [key,max='6',coverage='1']=process.argv.slice(2)
 const check=(a,b)=>assert(Math.abs(a-b)<1e-6)
 const ref=rate(add('常驻',1))
 check(ref.detail[1].b.win,.721393);check(ref.detail[0].a.win,192/213);check(ref.detail[2].a.win,1-.686666667)
 check(ref.score,100);check(rate(none).score,0);check(rate(add('常驻',1),{coverage:.25}).score,25)
 check(rate(add('三条',6)).detail[1].b.trigger,1/36)
 for(const k of ['小对子','大对子'])check(rate(add(k,3)).detail[1].b.trigger,4/27)
 check(rate(add('对子',1),{base:add('对子',1)}).score,0)
 assert.equal(rate(add('常驻',1),{coverage:.25}).tier,'稀有')
 assert.equal(rate(add('常驻',1),{coverage:.55}).tier,'珍稀')
 assert.equal(rate(add('常驻',1),{coverage:.90}).tier,'珍稀')
 console.log('常驻+1净耐久差',unit.toFixed(5))
 console.log('条件 同阶单掷触发% 期望威力增量 同阶生效场合胜率% 加权增伤 加权减伤 评分 档位')
 if(key){
  assert(Object.hasOwn(conditions,key)&&Number.isInteger(+max)&&+max>=1&&+max<=30,Object.keys(conditions).join('、'))
  for(let v=1;v<=+max;v++)show(key+'+'+v,add(key,v),{coverage:+coverage})
 }else{
  for(const [k,values] of Object.entries({常驻:[1,2],双一:[2],小对子:[1,2,3],大对子:[3],顺子:[2,3,4],三条:[6],小中大:[3],对子:[1,2,3],落后一点:[2]}))
   for(const v of values)show(k+'+'+v,add(k,v))
  show('命中伤害+1',()=>({damage:1}))
  show('受击减伤1',()=>({guard:1}))
  show('四选三',none,{rolls:hands(4).map(a=>a.slice(-3)),baseRolls:dice})
 }
}
module.exports={rate,compare,conditions,add,hands,unit,scenarios}
