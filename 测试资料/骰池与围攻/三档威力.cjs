// node 三档威力.cjs。穷举原始骰面，平局独立重投。基础威力 4。
const assert=require('node:assert/strict')
const dice=n=>Array.from({length:6**n},(_,i)=>Array.from({length:n},(_,j)=>1+Math.floor(i/6**j)%6).sort())
const hands=dice(3)
const sum=(a,old=false)=>a.reduce((s,x)=>s+Math.ceil(x/(old?3:2)),4)
const pair=(a,k)=>a.some((x,i)=>x===a[i+1]&&(!k||Math.ceil(x/2)===k))
const straight=a=>a[1]===a[0]+1&&a[2]===a[1]+1
const triple=a=>a[0]===a[2]
function test(label,bonus=()=>0,own=hands,opp=hands,old=false){
 const ys=opp.map(a=>sum(a,old))
 let n=0,t=0,w=0,d=0,b=0,f=0
 for(const a of own){
 const k=sum(a.slice(-3),old)
 for(const j of ys){
 let x=+bonus(a,k,j)
 n++;b+=x;f+=Number(x>0)
 if(k+x===j)t++
 if(k+x>j){w++;d+=Math.floor((k+x)/3)}
 }}
 assert(n>t)
 console.log(label,[100*f/n,b/n,100*w/(n-t),d/(n-t),100*t/n,d/w].map(v=>v.toFixed(4)).join(' '))
}
console.log('条件 触发% 期望加值 最终胜率% 每次交锋造伤 首掷平局% 胜时造伤')
test('旧两档',undefined,hands,hands,true)
test('基准')
for(const p of [1,2,3])test('常驻'+p,()=>p)
test('首领四选三',undefined,dice(4))
test('对凡人',undefined,hands,dice(2))
for(const [p,s,t] of [[0,2,4],[1,3,5],[2,4,6]]){
 test('组合'+p+s+t,a=>triple(a)?t:straight(a)?s:pair(a)?p:0)
}
for(const [name,fn] of Object.entries({
 指定对子:a=>a[1]===1,小对子:a=>pair(a,1),中对子:a=>pair(a,2),大对子:a=>pair(a,3),
 任意对子:a=>pair(a),三连顺:straight,三条:triple,全小:a=>a[2]<=2,全大:a=>a[0]>=5,
 三色:a=>a[0]<=2&&a[1]>=3&&a[1]<=4&&a[2]>=5,
 含1:a=>a[0]===1,落后1:(_,k,j)=>k===j-1
}))for(const p of [1,2,3,4,5,6])test(name+'+'+p,(...args)=>p*fn(...args))
// 同阶双方全耐久、无秘仪、每轮互攻一次。平局在同一轮解决。
for(const old of [true,false]){
 let win=0,hist={}
 for(const a of hands)for(const b of hands)if(sum(a,old)>sum(b,old)){
 const d=Math.floor(sum(a,old)/3);hist[d]=(hist[d]||0)+1;win++
 }
 const memo=new Map()
 function rounds(h,g){
 if(h<=0||g<=0)return 0
 const key=h+','+g
 if(!memo.has(key))memo.set(key,1+Object.entries(hist).reduce((s,[d,c])=>s+c*(rounds(h-d,g)+rounds(h,g-d))/(2*win),0))
 return memo.get(key)
 }
 console.log(old?'旧决斗':'新决斗',rounds(9,9),hist)
}
