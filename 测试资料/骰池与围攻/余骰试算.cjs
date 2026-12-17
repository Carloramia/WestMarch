// 讨论试算。node 余骰试算.cjs。仅摧毁本次拼点骰，平局抵消。
const N=100000
let seed
function die(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return 1+Math.floor(seed*6/4294967296)}
const damage=(x,min)=>x?Math.max(min,Math.floor(x/3)):0
function run([p,d,q,e],min,peer=false){
 seed=20261216
 let five=0,total=0,rounds=0,wins=0,mutual=0,ret=0,taken=0
 for(let i=0;i<N;i++){
  let hp=9,soil=peer?0:1,k=0
  while(hp>0){
   let foe=peer?9:6
   while(hp>0&&foe>0){
    rounds++
    let x=die(),y=die(),z=die(),low=Math.min(x,y,z),a=x+y+z-low
    x=die();y=die();z=peer?die():0
    let tail=Math.min(x,y,z),b=x+y+z-tail
    let diff=a+p-b-q
    // 埋葬只改本次胜负，双方同时扣耐久
    if(soil&&diff>=-2&&diff<=0){diff+=2;soil--}
    if(diff>0){foe-=damage(a+d,1);if(min!==null)hp-=damage(tail,min)}
    if(diff<0){hp-=damage(b+e,1);if(min!==null){let r=damage(low,min);ret+=r;foe-=r}taken++}
   }
   if(foe<=0&&hp<=0)mutual++
   if(foe<=0&&hp>0)k++
   if(peer)break
  }
  total+=k;if(k>=5)five++;if(k)wins++
 }
 return [total/N,five/N,rounds/N,wins/N,mutual/N,ret/taken].map(x=>x.toFixed(4)).join(' ')
}
for(let peer of [false,true])for(let cfg of (peer?[[1,1,1,1],[2,2,1,1],[3,3,1,1]]:[[1,2,0,1],[1,1,1,1],[2,2,1,1],[3,3,1,1],[1,1,0,0]])){
 for(let min of [null,1,0])console.log(peer?'同阶':'车轮',cfg.join(''),min,run(cfg,min,peer))
}
