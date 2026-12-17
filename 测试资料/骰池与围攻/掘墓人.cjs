// 2026-12-16 讨论试算，非正式规则。node 掘墓人.cjs
const N=100000,fs=require('node:fs')
let seed
function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
function roll(n){
 let a=0,b=0
 while(n--){let x=1+Math.floor(random()*6);if(x>a){b=a;a=x}else if(x>b)b=x}
 return a+b
}
const damage=x=>Math.max(1,Math.floor(x/3))
function duel({dice=2,clash=0,harm=1,mode='反转',refill=false,reset=false,limit=Infinity,bonus=1,weapon=2},s){
 let hp=9,soil=1,k=0,r=0,used=0,re=0,charge=true
 while(k<limit&&hp>0){
 let foe=6
 if(reset)soil=1
 while(foe>0&&hp>0){
 r++
 let b=roll(dice)
 // 收敛占攻击，未接敌前无免费行动
 if(!soil&&refill){soil++;re++;let hit=damage(b+harm);s.hit(1,hit);hp-=hit;continue}
 let a=roll(3),diff=a-b-clash
 if(bonus==='平胜')diff+=Number(diff===0)
 else if(bonus==='险平')diff+=Number(diff===-1)
 else if(bonus==='一次'){if(charge&&(diff===-1||diff===0)){diff++;charge=false}}
 else diff+=bonus
 if(soil&&mode==='反转'&&diff<=0&&diff>=-2){diff+=2;soil--;used++}
 if(soil&&mode==='盲埋'){diff+=2;soil--;used++}
 if(diff>0){let d=damage(a+weapon);s.hit(0,d);foe-=d}
 if(diff<0){
 let d=damage(b+harm)
 if(soil&&mode==='减造伤'&&damage(b+harm-2)<d){d=damage(b+harm-2);soil--;used++}
 s.hit(1,d)
 let old=hp;hp-=d
 if(hp>0&&soil&&mode==='跨段'&&Math.ceil(hp/3)<Math.ceil(old/3)){hp+=3;soil--;used++}
 if(hp>0&&soil&&mode==='回一点'){hp++;soil--;used++}
 }
 }
 if(foe<=0)k++
 }
 return [r,k,hp>0,Math.max(hp,0),used,re]
}
function boss({hp=32,moves=2,power=2,support=true,spread=false},s){
 let team=[9,9,9,9],r=0,soil=1
 while(hp>0&&team.some(x=>x>0)){
 r++
 let ids=[0,1,2,3].filter(i=>team[i]>0)
 for(let j=ids.length-1;j>0;j--){let i=Math.floor(random()*(j+1));[ids[i],ids[j]]=[ids[j],ids[i]]}
 // 每人一次，首领最多与不同玩家各拼一次，随机同分顺序
 let duels=ids.slice().sort((a,b)=>spread?team[b]-team[a]:team[a]-team[b]).slice(0,moves)
 for(let i of ids){
 let a=roll(3),b=duels.includes(i)?roll(4):0,diff=a+Number(i===0)-b-power
 if(b&&soil&&team[0]>0&&i===0&&support&&diff<=0&&diff>=-2){diff+=2;soil--}
 if(!b||diff>0){let d=damage(a+(i===0?2:1));s.hit(0,d);hp-=d}
 else if(diff<0){let d=damage(b+4);s.hit(1,d);team[i]=Math.max(0,team[i]-d)}
 if(hp<=0)break
 }
 }
 return [r,team.filter(x=>!x).length,hp<=0,team.reduce((a,b)=>a+b),1-soil,0]
}
function run(label,f,args){
 seed=20261216
 let counts=[{},{}],rounds=[],kills=[],sum=[0,0,0,0,0,0],hist={},first=0,winRounds=[],winHP={}
 const s={hit(i,d){let c=counts[i];c[d]=(c[d]||0)+1}}
 for(let j=0;j<N;j++){
 let v=f(args,s);rounds.push(v[0]);kills.push(v[1]);hist[v[0]]=(hist[v[0]]||0)+1
 if(v[2]){winRounds.push(v[0]);winHP[v[3]]=(winHP[v[3]]||0)+1}
 if(v[1]>=5)first++
 for(let i=0;i<6;i++)sum[i]+=+v[i]
 }
 function quantiles(a){a.sort((a,b)=>a-b);return a.length?[.1,.5,.9].map(p=>a[Math.ceil(p*a.length)-1]):[]}
 let unitHist={}
 for(let n of kills)unitHist[n]=(unitHist[n]||0)+1
 return {label,args,means:sum.map(x=>x/N),rounds:quantiles(rounds),units:quantiles(kills),five:first/N,counts,hist,unitHist,winRounds:quantiles(winRounds),winHP}
}
const rows=[]
for(let dice of [2])for(let args of [{limit:1},{limit:1,mode:'无'},{},{mode:'无'},{mode:'盲埋'},{mode:'减造伤'},{mode:'回一点'},{mode:'跨段'},{refill:true},{reset:true},{clash:1},{clash:1,limit:1}]){
 rows.push(run(dice+'D '+(args.mode||'反转')+(args.limit?' 单':args.refill?' 收':args.reset?' 重置':args.clash?' 双加':''),duel,{dice,...args}))
}
for(let args of [{},{hp:24},{hp:40},{moves:3},{moves:3,power:1},{support:false},{spread:true}])rows.push(run('首领'+JSON.stringify(args),boss,args))
for(let limit of [1,Infinity,5])rows.push(run('2D 仅拼点 '+limit,duel,{clash:1,harm:0,limit}))
rows.push(run('2D 五人',duel,{limit:5}))
for(let bonus of [0,'平胜','险平','一次',2,3])rows.push(run('加值'+bonus,duel,{bonus}))
for(let weapon of [1,3])rows.push(run('伤害'+weapon,duel,{weapon}))
for(let mode of ['反转','无'])rows.push(run('普通武器'+mode,duel,{bonus:0,weapon:1,mode}))
fs.writeFileSync(__dirname+'/掘墓人9耐久.json',JSON.stringify({N,seed:20261216,rows},(k,v)=>v===Infinity?'无限':v,2))
for(let x of rows)console.log(x.label,x.means.slice(0,3).map(n=>n.toFixed(3)).join(' '),x.rounds.join('/'),x.units.join('/'),x.five)
