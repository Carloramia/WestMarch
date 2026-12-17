// node 取二对照.cjs。交锋与决斗精确计算，首领战固定种子模拟。旧三档模式以基础4为基线。
const {hands,conditions}=require('./能力估值.cjs')
const assert=require('node:assert/strict')
const pc=hands(3), human=hands(2), elite=hands(4).map(a=>a.slice(1))
const f=n=>+n.toFixed(4)
for(const b of [0,1,2,3,4,'三档']){
 const p=a=>b==='三档'?4+a.reduce((s,x)=>s+Math.ceil(x/2),0):b+a.at(-1)+a.at(-2)
 const freq=arr=>{
  let m=new Map()
  for(let a of arr)m.set(p(a),(m.get(p(a))||0)+1)
  return [...m]
 }
 const targets=[freq(human),freq(pc),freq(elite),[[0,1]]]
 function calc(t,bonus=()=>0,cut=0){
  let n=0,w=0,l=0,out=0,loss=0,hist=Array(6).fill(0)
  for(let a of pc)for(let [y,c] of targets[t]){
   let x=p(a)+bonus(a),z=y-cut
   n+=c
   if(x>z){w+=c;out+=c*Math.floor(x/3);hist[Math.floor(x/3)]+=c}
   if(x<z){l+=c;loss+=c*Math.floor(z/3)}
  }
  return {win:w/(w+l),tie:1-(w+l)/n,hit:out/w,net:(out-loss)/(w+l),hist:hist.map(x=>f(100*x/w))}
 }
 // 墓土在首次相差-2至0时使用，若仍平，减2延续至该次分出胜负。命中可为零伤害。
 function duel(t,hp,foe,soil,k){
  const memo=new Map()
  function go(h,g,s,left,cut){
   if(h<=0)return [0,0]
   if(g<=0)return left===1?[1,0]:go(h,foe,s,left-1,0)
   const key=[h,g,s,left,cut].join()
   if(memo.has(key))return memo.get(key)
   let w=0,r=0,n=0,actions=0
   for(let [x,i] of targets[1])for(let [y,j] of targets[t]){
    let a=i*j, use=s&&x<=y&&x>=y-2?1:0,z=y-cut-2*use
    if(x===z&&!use)continue
    if(x!==z)actions+=a
    let [v,q]=go(h-(x<z?Math.floor(z/3):0),g-(x>z?Math.floor(x/3):0),s-use,left,x===z?2:0)
    w+=a*v;r+=a*q;n+=a
   }
   let ans=[w/n,(r+actions)/n]
   memo.set(key,ans);return ans
  }
  return go(hp,foe,soil,k,0).map(f)
 }
 const avg=fn=>[.2,.5,.2,.1].reduce((s,w,t)=>s+w*calc(t,fn).net,0)
 const baseline=avg(()=>0),unit=avg(()=>1)-baseline
 const rates={}
 for(const [key,v] of [['小对子',3],['大对子',3],['顺子',3],['对子',1],['对子',2],['三条',6],['小中大',3]]){
  rates[key+v]=f(100*(avg(a=>v*conditions[key](a))-baseline)/unit)
 }
 const m=calc(1)
 assert.equal(m.win,.5)
 // 4人各9耐久，首领32耐久2动，随机同分顺序，优先最低耐久两人。
 // 每次独立掷骰。首领4选3取高。单方面攻击直接命中。
 function battle(N=100000){
  let seed=20261216
  function random(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed*n/4294967296)}
  let wins=0,rounds=0,down=0,rolls=0
  const players=pc.map(p),boss=elite.map(p)
  for(let t=0;t<N;t++){
   const team=[9,9,9,9]
   let hp=32,soil=1
   while(hp>0&&team.some(x=>x>0)){
    rounds++
    const ids=[0,1,2,3].filter(i=>team[i]>0)
    for(let j=ids.length-1;j>0;j--){let i=random(j+1);[ids[i],ids[j]]=[ids[j],ids[i]]}
    const duels=ids.slice().sort((i,j)=>team[i]-team[j]).slice(0,2)
    for(const i of ids){
     const clash=duels.includes(i)
     let cut=0,x,y
     do{
      rolls++
      x=players[random(players.length)];y=clash?boss[random(boss.length)]-cut:0
      if(i===0&&soil&&x<=y&&x>=y-2){soil=0;cut=2;y-=2}
     }while(x===y)
     if(x>y)hp-=Math.floor(x/3)
     else team[i]-=Math.floor(y/3)
     if(hp<=0)break
    }
   }
   wins+=Number(hp<=0);down+=team.filter(x=>x<=0).length
  }
  return [wins,rounds,down,rolls].map(x=>f(x/N))
 }
 console.log('首领',b,battle())
 console.log(JSON.stringify({b,hit:f(m.hit),hist:m.hist,tie:f(m.tie),plus:f(calc(1,()=>1).win),vs2:f(calc(0).win),vs4:f(calc(2).win),peer:duel(1,9,9,0,1),one:duel(0,9,6,1,1),five:duel(0,9,6,1,5),plain:duel(0,9,6,0,5),unit:f(unit),rates}))
}
