const ring='M48 0A48 48 0 1 1 -48 0A48 48 0 1 1 48 0Z'
const curve='M-31 -37 Q0 -59 31 -37'
const petal='M-9 0Q-6 -6 5 -3L9 0Q0 6 -9 0Z'
const ray='M-1 0L1 0L0 -28Z'
const layer=(path,color,ms,from,to,more={})=>({path,color,ms,at:0,paint:'stroke',width:1.5,from,to,...more})
const example={format:'wm-art-1',items:[
 {id:'TR02',layers:[
 layer(ring,'#a3eef2',980,[0,0,.8,.8,0,1],[0,0,2.4,2.4,0,0],{copies:3,delay:326,repeat:true,ease:'linear'}),
 layer(curve,'#eed89f',1530,[0,0,1,1,0,.94],[0,0,1.7,1.7,123,0],{copies:4,rotateStep:90,width:2}),
 layer('M0 -5 L3 0 L0 5 L-3 0Z','#eeecdd',1080,[0,-44,1,1,0,.92],[0,-94,.7,.6,45,0],{copies:16,rotateStep:22.5,delay:20,paint:'fill'})]},
 {id:'IM02',layers:[
 layer(curve,'#99e7fa',690,[0,0,.52,.52,0,1],[0,0,3.2,2.4,17,0],{copies:4,rotateStep:90}),
 layer(ring,'#efe3a9',500,[0,0,.8,.4,0,1],[0,0,2.5,1,0,0],{at:100,width:2.5}),
 layer(ray,'#d4f8ff',670,[0,-31,1,1,0,.97],[0,-121,.5,.27,32,0],{copies:24,rotateStep:15,delay:3,paint:'fill'})]},
 {id:'TR01',layers:[layer('M36 0L96 -5L131 4L126 -4L186 6L217 -6L214 0L283 -5L277 4L364 0','#9dd5f1',350,[0,0,.48,.62,0,.8],[0,0,.48,1.1,0,.28],{space:'axis',repeat:true}),layer('M36 0L150 7L144 -6L221 6L219 -3L364 0','#ffe5b0',350,[0,0,1,1,0,1],[0,0,1,1,0,0],{at:1180,width:3,space:'axis'})]},
 {id:'IM01',layers:[layer('M20 -269L5 -134L25 -141L-12 -48L3 -53L0 0','#fbeab7',370,[0,0,1,1,0,1],[0,0,1,1,0,0],{width:5}),layer(ray,'#ffc778',606,[0,-32,2,1,0,1],[0,-133,.8,1,-9,0],{copies:16,rotateStep:22.5,paint:'fill'})]},
 {id:'VL02',layers:[layer(petal,'#d9ac78',5500,[0,-40,1,1,12,1],[48,68,.77,.45,238,.16],{paint:'fill',copies:75,delay:131,space:'scatter',repeat:true,ease:'linear'})]},
 {id:'WX01',layers:[layer('M1 -9L-3 8','#9fc5d7',1130,[0,0,.8,.9,0,.68],[0,0,.8,.9,0,.15],{repeat:true,width:1,copies:174,delay:38,space:'scatter',ease:'linear'})]},
 {id:'TH02',layers:[layer(petal,'#ffefcc',2220,[0,0,.5,.4,0,.8],[12,65,.6,.45,159,0],{ease:'linear',copies:46,space:'scatter',paint:'fill'})]},
 {id:'ST08',path:'M8 0L15 3V7Q14 13 8 16Q2 13 1 7V3ZM8 3L4 7L8 13L12 7Z'},
 {id:'NV02',path:'M4 4L18 18M3 8L8 3M20 4L6 18M16 3L21 8M6 13L11 18M13 18L18 13'}
]}
module.exports=example
