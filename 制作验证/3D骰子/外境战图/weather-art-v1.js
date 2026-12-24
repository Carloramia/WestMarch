// RC3 ArtDelivery B3 / WX01–06. Only local renderers change. Keep climateTypes indexing and legacy uniforms.
const wjWeatherV1=(()=>{
 const speeds=[0,540,62,91,84,170,42],tau=Math.PI*2
 const motion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
 const wrap=(x,m)=>x-m*Math.floor(x/m)
 const seed=n=>wrap(Math.sin(n*127.1+311.7)*43758.5453123,1)
 function cloud(c,w,h,dx,dy,t,cover){
  for(let i=0;i<9;i++){
   const rx=w*(.16+.14*seed(i*11+3)),ry=h*(.09+.08*seed(i*17+5))
   const v=t*speeds[6]*(.6+.5*seed(i))
   const x=wrap(seed(i*23+1)*(w+2*rx)+dx*v,w+2*rx)-rx
   const y=wrap(seed(i*29+7)*(h+2*ry)+dy*v,h+2*ry)-ry
   c.save()
   c.translate(x,y);c.scale(rx,ry)
   const g=c.createRadialGradient(0,0,.1,0,0,1)
   g.addColorStop(0,'#101721');g.addColorStop(.55,'#1c273699');g.addColorStop(1,'#1c273600')
   c.globalAlpha*=.18*cover;c.fillStyle=g;c.fillRect(-1,-1,2,2)
   c.restore()
  }
 }
 function oval(c,x,y,a,b,r,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,r,0,tau);c.fill()
 }
 function paint(c,w,h,s,now,kind,dx,dy){
  const cover=s.density/100,t=motion?.matches?0:now*.001*s.wind/50
  const rotation=Math.atan2(dy,dx),opacity=c.globalAlpha
  c.save()
  try{
   c.beginPath();c.rect(0,0,w,h);c.clip()
   if(kind===6)return cloud(c,w,h,dx,dy,t,cover)
   const count=Math.min(960,Math.ceil((kind===1?110:kind===5?78:68)*cover*w*h/(960*540)))
   for(let i=0;i<count;i++){
    const z=.55+.75*seed(i),v=t*z*speeds[kind]
    const sway=kind===2||kind===4?14*Math.sin(t*(1.3+z)+i):0
    const x=wrap(seed(3*i+3)*(w+48)+dx*v-dy*sway,w+48)-24
    const y=wrap(seed(3*i+4)*(h+48)+dy*v+dx*sway,h+48)-24
    if(kind===1){
     const a=x+dx*z*15,b=y+dy*z*15,g=c.createLinearGradient(x,y,a,b)
     g.addColorStop(0,'#5d748560');g.addColorStop(1,'#b3ccdd')
     c.globalAlpha=opacity*.48*z;c.lineWidth=z>.95?1.15:.85;c.strokeStyle=g
     c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
    }else if(kind===2){
     c.globalAlpha=opacity*(z<.93?.42:.62)
     if(z<.93)oval(c,x,y,1.9*z,1.5*z,i,'#c5d0da')
     else for(let j=0;j<2;j++)oval(c,x,y,2.8*z,.92*z,i+j*tau/4,'#e2ebf2')
    }else if(kind===3){
     const pulse=.5+.5*Math.sin(t*2.8+i*2.1),r=rotation+i+t*.7
     c.globalAlpha=opacity*.7
     oval(c,x,y,3.1*z,1.35*z,r,'#38322e')
     if(pulse>.45){
      c.globalAlpha=opacity*pulse
      oval(c,x,y,2*z,.73*z,r,'#cf6634')
     }
    }else if(kind===4){
     const flip=Math.cos(t*2.3+i*1.7),r=rotation+t*.5+i
     const width=2.5*z*Math.max(.25,Math.abs(flip))
     c.globalAlpha=opacity*.68
     oval(c,x,y,4.9*z,width,r,flip<0?'#a46a76':'#e6aab6')
     if(flip>0)oval(c,x,y,3.1*z,width*.26,r,'#f7e2e6')
    }else{
     const fade=1-.55*Math.max(0,Math.min(1,(y/h-.72)/.26))
     c.globalAlpha=opacity*.48*fade
     if(i%3)oval(c,x,y,2.3*z,.95*z,rotation,'#7d6749')
     else oval(c,x,y,11*z,.72*z,rotation,'#a88b62')
    }
   }
  }finally{c.restore()}
 }
 // Wind-aligned cells, jitter bounded to keep each particle inside its tile.
 // Explicit Hermite interpolation is portable across older Skia runtimes as well.
 const shader=`
uniform float time;
uniform float2 size;
uniform float2 drift;
uniform float power;
uniform float cover;
uniform float mode;
float seedWX(float2 v){return fract(sin(dot(v,float2(27.13,67.81)))*9137.21);}
float rampWX(float a,float b,float x){
 float u=clamp((x-a)/(b-a),0.,1.);
 return u*u*(3.-2.*u);
}
float noiseWX(float2 p){
 float2 q=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(seedWX(q),seedWX(q+float2(1.,0.)),f.x),
            mix(seedWX(q+float2(0.,1.)),seedWX(q+1.),f.x),f.y);
}
float4 wxLayer(float2 p,float t,float depth,float base){
 bool rain=mode<1.5,snow=mode<2.5,dust=mode>4.5;
 float2 grid=rain?mix(float2(10.,46.),float2(18.,74.),depth):
  snow?float2(18.+14.*depth):dust?float2(9.,34.):float2(mode<3.5?22.:17.);
 float2 u=(p-float2(t*(1.-.38*depth),0.))*grid+7.1*depth;
 float2 id=floor(u);
 if(seedWX(id)>cover*(rain?.32:dust?.24:.21))return float4(0.);
 float a=seedWX(id+2.3),b=seedWX(id+6.1);
 float2 q=fract(u)-.5-(float2(a,b)-.5)*float2(rain||dust?.10:.5,.5);
 float alpha;
 float3 color;
 if(rain||dust){
  float d=abs(q.x)/(dust?.42:.32-.10*depth);
  alpha=(1.-rampWX(.72,1.,d))*(1.-rampWX(.01,.055,abs(q.y)));
  alpha*=dust?.45*base:.59-.21*depth;
  color=dust?mix(float3(.49,.40,.29),float3(.66,.55,.38),a):
   mix(float3(.36,.45,.52),float3(.70,.80,.87),clamp(.5+q.x*1.55,0.,1.));
 }else if(snow){
  q.y+=.1*sin(t*12.+a*6.);
  alpha=(.62-.20*depth)*(1.-rampWX(.025,.11-.04*depth,length(q)));
  color=mix(float3(.89,.92,.95),float3(.77,.82,.86),depth);
 }else if(mode<3.5){
  float r=length(q*float2(.75,1.35));
  float glow=(1.-rampWX(.02,.06,r))*(.5+.5*sin(t*11.+b*6.));
  alpha=.78*(1.-rampWX(.07,.11,r));
  color=mix(float3(.22,.20,.18),float3(.81,.40,.20),glow);
 }else{
  q.y+=.08*sin(t*9.+b*6.);
  float turn=cos(t*10.+a*6.);
  float r=length(q*float2(1.,1.7/max(.28,abs(turn))));
  alpha=.72*(1.-rampWX(.09,.14,r));
  color=mix(turn<0.?float3(.64,.42,.46):float3(.90,.67,.71),float3(.97,.89,.90),rampWX(.07,.13,r));
 }
 return float4(color*alpha,alpha);
}
half4 main(float2 coord){
 if(cover<=0.)return half4(0.);
 float h=max(1.,size.y);
 float2 p=float2(dot(coord,drift),dot(coord,float2(-drift.y,drift.x)))/h;
 float t=time*power/(mode<1.5?10.:mode<2.5?18.:mode<3.5?22.:mode<4.5?17.:mode<5.5?9.:4.6);
 if(mode>5.5){
  float n=.66*noiseWX((p-float2(t,0.))*float2(1.6,2.2))
   +.34*noiseWX((p-float2(.72*t,0.))*float2(3.1,3.8));
  float alpha=.26*cover*rampWX(.46,.78,n);
  return half4(float3(.07,.10,.14)*alpha,alpha);
 }
 float4 a=wxLayer(p,t,0.,1.-.55*rampWX(.72,.98,coord.y/h));
 if(mode<2.5)a+=wxLayer(p,t,1.,1.)*(1.-a.a);
 return half4(a);
}`
 return {paint,shader,motion}
})()
