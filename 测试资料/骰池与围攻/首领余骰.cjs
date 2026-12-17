// 讨论模拟。node 首领余骰.cjs > file（或直接查看输出）
const N=100000
function simulate(n,power=2,rule='全计'){
 let seed=20261216
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function roll(d){
  let a=0,b=0,c=0,e=0,sum=0
  while(d--){
   let x=1+Math.floor(rand()*6);sum+=x
   if(x>a)[x,a]=[a,x]
   if(x>b)[x,b]=[b,x]
   if(x>c)[x,c]=[c,x]
   if(x>e)e=x
  }
  return [a+b,sum-a-b,c+e]
 }
 let wins=0,draws=0,down=0,turns=0,taken=0,dealt=0,rounds=[],ko=0,hits=0
 const hist=()=>Array(9).fill(0),get={win:hist(),loss:hist(),tie:hist()},give={...Object.fromEntries(['win','loss','tie','free'].map(k=>[k,hist()]))}
 for(let t=0;t<N;t++){
  let hp=32,pc=[9,9,9,9],soil=1,r=0
  while(hp>0&&pc.some(x=>x>0)){
   r++
   let ids=[0,1,2,3].filter(i=>pc[i]>0)
   for(let j=ids.length-1;j>0;j--){let i=Math.floor(rand()*(j+1));[ids[i],ids[j]]=[ids[j],ids[i]]}
   let duels=ids.slice().sort((a,b)=>pc[a]-pc[b]).slice(0,2)
   for(let i of ids){
    let [a,res]=roll(3);a+=i===0?2:1
    let key='free',d=Math.floor(a/3),h=0
    if(duels.includes(i)){
     let [b,all,two]=roll(n);b+=power
     if(i===0&&soil&&a<=b&&a>=b-2){soil--;b-=2}
     if(a>b){
      key='win';h=rule==='无反击'?0:Math.floor((rule==='取二'?two:all)/3)
      if(rule==='封顶一')h=Math.min(h,1)
      if(h>=pc[i])ko++
     }else if(a<b){
      key='loss';h=Math.floor(b/3);d=rule==='无反击'?0:Math.floor(res/3)
     }else{key='tie';d=0}
     get[key][h]++;hits++
    }
    give[key][d]++;taken+=Math.min(pc[i],h);dealt+=Math.min(hp,d)
    pc[i]=Math.max(0,pc[i]-h);hp-=d
    if(hp<=0)break
   }
  }
  turns+=r;rounds[r]=(rounds[r]||0)+1
  let dead=pc.filter(x=>!x).length;down+=dead
  if(hp<=0){if(dead===4)draws++;else wins++}
 }
 function q(p){let sum=0;return rounds.findIndex(x=>(sum+=x||0)>=N*p)}
 const sum=a=>a.reduce((s,x)=>s+x,0),pct=x=>+(100*x).toFixed(3)
 function stats(a){let m=sum(a);return {count:m,avg:+(a.reduce((s,x,i)=>s+i*x,0)/m).toFixed(3),pct:a.map(x=>pct(x/m)),ge3:pct(sum(a.slice(3))/m)}}
 const summarise=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,stats(v)]))
 return {n,power,rule,win:pct(wins/N),draw:pct(draws/N),round:turns/N,p1090:[q(.1),q(.5),q(.9)],down:down/N,hpLost:taken/N,bossLost:dealt/N,clashWin:pct(sum(get.win)/hits),winKO:pct(ko/sum(get.win)),received:summarise(get),inflicted:summarise(give)}
}
for(let [p,r] of [[2,'全计'],[2,'取二'],[2,'封顶一'],[2,'无反击'],[1,'全计'],[4,'全计']]){
 for(let n of [4,5,6]){let x=simulate(n,p,r)
 console.log(JSON.stringify(p===2&&r==='全计'?x:[n,p,r,x.win,x.round,x.received.win.avg,x.received.win.ge3]))}
}
