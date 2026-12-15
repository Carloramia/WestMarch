// Standalone GLB reader for the optional Owlbear Dice 2.0 rounded tool mesh.
const roundedMesh=(()=>{
 const model=document.querySelector('#rounded-d6')
 if(!model)return null
 const bytes=Uint8Array.from(atob(model.textContent.trim()),x=>x.charCodeAt(0))
 const offset=new DataView(bytes.buffer).getUint32(12,true)+28
 const coords=new Float32Array(bytes.buffer,offset,193*3)
 const unique=new Map()
 for(let j=0;j<coords.length;j+=3){
 let v=Array.from(coords.subarray(j,j+3),x=>62.5*x)
 unique.set(v.join(),v)
 }
 return [...unique.values()]
})()
function roundedHull(axes,i){
 const [u,v,w]=axes
 let pts=roundedMesh.map(([x,y,z])=>[x*u[0]+y*v[0]+z*w[0],x*u[1]+y*v[1]+z*w[1]]).sort((a,b)=>a[0]-b[0]||a[1]-b[1])
 function half(){
 let h=[]
 for(let p of pts){
 while(h.length>=2){
 let a=h.at(-2),b=h.at(-1)
 if((b[0]-a[0])*(p[1]-a[1])>(b[1]-a[1])*(p[0]-a[0]))break
 h.pop()
 }
 h.push(p)
 }
 h.pop();return h
 }
 let left=half();pts.reverse()
 g.beginPath();for(let p of left.concat(half()))g.lineTo(...p);g.closePath()
 let shine=g.createLinearGradient(-40,-46,33,53)
 ;[i?'#ffe1bc':'#d8f1ff','#fff3c3',i?'#a63e20':'#52687b',i?'#4d1420':'#101728','#ffe3ab',i?'#75251e':'#384d62'].forEach((col,k)=>shine.addColorStop([0,.09,.21,.73,.88,1][k],col))
 g.fillStyle=shine;g.fill();g.clip()
}
