const fs=require('fs')
const render=new Function(fs.readFileSync("conductor.js","utf8")+";return stationBuffer")()
for(let i=0;i<4;i++){
let channels=[]
render({createBuffer:(n,size)=>({getChannelData:j=>channels[j]=new Float32Array(size)})},i)
let peak=0,sum=0
for(let ch of channels)for(let v of ch){peak=Math.max(peak,Math.abs(v));sum+=v*v}
let rms=Math.sqrt(sum/(2*channels[0].length))
if(!(rms>.025&&peak<1))throw Error('audio level')
console.log(i,channels[0].length/24000,peak.toFixed(3),rms.toFixed(3))
}
