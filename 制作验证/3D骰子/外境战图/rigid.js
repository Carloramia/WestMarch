// Seeded 3D box trajectories. The numbering is fixed once for the entire throw.
let lastThrow
function simulate(e,trial){
 const key=e.pools.flat().join('')
 if(!trial&&lastThrow?.key===key)return lastThrow.frames
 const {World,Body,Box,Vec3:V}=Rigid
 let seed=trial||castSeeds[Number(key)%castSeeds.length],rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 let world=new World({gravity:new V(0,0,-39),allowSleep:true})
 world.solver.iterations=12
 Object.assign(world.defaultContactMaterial,{friction:.19,restitution:.29,contactEquationRelaxation:4})
 function add(x,y,z,a,b,c,mass=0){
 let body=new Body({mass,shape:new Box(new V(a,b,c)),position:new V(x,y,z),angularDamping:.41,linearDamping:.18,sleepSpeedLimit:.19,sleepTimeLimit:.1})
 world.addBody(body);return body
 }
 add(0,0,-1,10,6,1)
 for(let x of [-7.1,0,7.1])add(x,0,3,.15,4,4)
 for(let y of [-1.69,1.69])add(0,y,3,9,.15,4)
 let dice=e.pools.flat().map((n,j)=>{
 let d=j<3?1:-1,k=j%3,b=add(-d*(6.12-k*1.59),(k-1)*.51,1.16+rand()*.7,.5,.5,.5,1)
 b.quaternion.setFromEuler(rand()*3,rand()*3,rand()*3)
 b.velocity.set(d*(8+rand()*5),rand()*8-4,1+rand()*3)
 b.angularVelocity.set(rand()*28-14,d*(10+rand()*15),rand()*24-12)
 return b
 })
 let frames=[],basis=[new V(1,0,0),new V(0,1,0),new V(0,0,1)]
 for(let j=0;j<178;j++){
 world.step(1/120)
 frames.push(dice.map((b,t)=>({x:450+b.position.x*59,y:95+b.position.y*59,z:(b.position.z-.5)*59,i:+(t>=3),k:t%3,n:Number(key[t]),axes:basis.map(v=>b.quaternion.vmult(v).toArray())})))
 if(j>108&&dice.every(b=>b.sleepState===Body.SLEEPING))break
 }
 // Pick the upward normal and the most readable quarter-turn around it.
 frames.at(-1).forEach(({axes},j)=>{
 let h=axes.reduce((m,v,l)=>Math.abs(v[2])>Math.abs(axes[m][2])?l:m,0),s=Math.sign(axes[h][2])
 let a=(h+1)%3,b=(h+2)%3
 if(Math.abs(axes[b][0])>Math.abs(axes[a][0]))[a,b]=[b,a]
 let sign=Math.sign(axes[a][0]),other=sign*s*(a===(h+1)%3?1:-1)
 for(let f of frames){
 let p=f[j],v=p.axes
 p.axes=[v[a].map(x=>x*sign),v[b].map(x=>x*other),v[h].map(x=>x*s)]
 }
 })
 lastThrow={key,frames};return frames
}
function jewel(p){
 const [u,v,h]=p.axes,neg=v=>v.map(x=>-x),n=p.n
 const sides=[1,2,3].filter(a=>a!==Math.min(n,7-n))
 let scale=59+Math.max(0,p.z)*.05
 g.save();g.scale(scale/100,scale/100)
 if(roundedMesh)roundedHull(p.axes,p.i)
 for(let [a,b,z,num] of [[u,v,h,n],[neg(u),v,neg(h),7-n],[neg(h),v,u,sides[0]],[h,v,neg(u),7-sides[0]],[u,neg(h),v,sides[1]],[u,h,neg(v),7-sides[1]]]){
 if(z[2]<.002)continue
 g.save();g.transform(a[0],a[1],b[0],b[1],49*z[0],49*z[1])
 if(roundedMesh)g.scale(.88,.88)
 g.fillStyle='#211722';g.fillRect(-50,-50,100,100);mineral(num,p.i)
 let light=.82*z[2]-.34*z[0]-.46*z[1]
 g.fillStyle='rgba(10,4,21,'+Math.max(0,.57-.67*light)+')';g.fillRect(-50,-50,100,100)
 let flash=Math.max(0,light-.86)*2
 if(flash){g.fillStyle='rgba(255,238,202,'+flash+')';g.fillRect(-49,-49,98,98)}
 g.restore()
 }
 g.restore()
}





const castSeeds=[6,24,25,26,32,34,37,42,97,103,113,117,122,123,129,144,146,155,161,168,170,177,181,187,202,212,214,217,220,227,232,242,271,282,283,288,289,308,322,323,324,330,333,338,344,348,352,365,366,369,370,373,375,383,396,398,408,414,416,425,429,438,446,466]
