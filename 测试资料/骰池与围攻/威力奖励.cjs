// 运行 node 威力奖励.cjs。每次平局按相同条件重新掷骰，牌型看新骰面。
const rules=[
 ['无',()=>0],['常驻+1',()=>1],['常驻+2',()=>2],
 ['两颗以上1',a=>a.filter(x=>x===1).length>=2],
 ['两颗以上6',a=>a.filter(x=>x===6).length>=2],
 ['三个小骰',(_,k)=>k===0],['三个大骰',(_,k)=>k===3],
 ['三连顺',a=>a[0]+1===a[1]&&a[1]+1===a[2]],
 ['小骰对子',a=>a.some((v,i)=>v<=3&&v===a[i+1])],
 ['大骰对子',a=>a.some((v,i)=>v>=4&&v===a[i+1])],
 ['任意对子',a=>new Set(a).size<3],
 ['恰好一个大骰',(_,k)=>k===1],['恰好两个大骰',(_,k)=>k===2],
 ['至少一颗1',a=>a.includes(1)],['三条+2',a=>2*(a[0]===a[2])],
 ['未修正时打平',(_,k,j)=>k===j],
 ['未修正时落后1',(_,k,j)=>k===j-1],
]
for(const [label,bonus] of rules){
 let n=0,t=0,w=0,d=0,b=0,f=0
 for(let i=0;i<216;i++){
 const a=[i%6+1,Math.floor(i/6)%6+1,Math.floor(i/36)+1].sort()
 const k=a.filter(x=>x>3).length
 for(const j of [0,1,1,1,2,2,2,3]){
 let x=+bonus(a,k,j)
 n++;b+=x;f+=Number(x>0)
 if(k+x===j)t++
 if(k+x>j){w++;d+=Math.floor((7+k+x)/3)}
 }
 }
 console.log(label,[100*f/n,b/n,100*w/(n-t),d/(n-t)].map(v=>v.toFixed(4)).join(' '))
}
