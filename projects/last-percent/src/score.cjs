// Night service. Original brushed percussion, tremolo keys and a two-tone ticket motif.
module.exports=tl=>{
 const {sin,PI,exp,min,max,pow}=Math,P=2*PI,events=[]
 const add=(at,duration,pan,wave)=>events.push({at,duration,pan,wave})
 const tone=(at,key,duration,vol,pan=0,kind=0)=>{
   const w=P*440*2**((key-69)/12)
   add(at,duration,pan,(s,u)=>{
     const x=w*s+.035*sin(s*32)
     const amp=vol*exp(-(kind===1?2:kind===2?5:3.2)*u)*min(1,s*(kind===1?28:360))
     return amp*(sin(x+(.28+kind*.34)*sin(x*2)*exp(-13*s))+.21*sin(x*2.002)+.09*sin(3*x))
   })
 }
 const noise=i=>{let k=Math.imul(i+234541,1597334677);k=Math.imul(k^(k>>>15),2246822519);return (k^(k>>>13))/2147483648}
 const air=(t,d,v,pan,step=12,attack=.1)=>add(t,d,pan,(s,u,i)=>{
   let k=Math.floor(i/step),f=i/step-k
   return v*min(1,u/attack)*(1-u)**1.8*(noise(k)*(1-f)+noise(k+1)*f)
 })
 const thud=(at,v)=>add(at,.27,0,s=>v*sin(P*(57*s+2.3*(1-exp(-38*s))))*exp(-16*s))
 const sweep=(at,f,g,d,v,p=0)=>add(at,d,p,(s,u)=>sin(P*s*(f+(g-f)*u*.5))*v*sin(PI*u)**.7)
 for(let i=0;i<2;i++)add(0,tl.seconds,i?-.6:.6,(s,u,k)=>{
   const n=k+132*i
   return (.014*noise(n)+.015*noise(n>>5)+.013*sin(s*P*98+i))*(.67+.26*sin(s*2.5+i))*min(1,(1-u)*40)
 })
 air(.05,5,.075,-.48,57,.23);sweep(0,245,143,4,.038,-.5)
 const chords=[[38,53,57,60,64],[34,53,57,60,62],[43,55,58,62,65],[33,52,55,61,64]]
 const melody=[74,0,69,72,77,0,76,0,74,0,0,69,72,0,65,69]
 for(let j=0;j<176;j++){
   const k=j%16,at=j*.25+(j%2?.037:0),chord=chords[(j>>3)%4]
   const mute=[[4.19,5.63],[19.85,22.07],[33.6,35.88],[38.88,40.93],[42,44]].some(([a,b])=>at>=a&&at<b)
   if(mute)continue
   const v=at<10?1:at<14?.85:at<28?.74:1
   if(k%4===0){
     thud(at,.19*v);tone(at,chord[0]+(k%8?7:0),.66,.196*v,0,1)
   }
   if(k%8===0)chord.slice(1).forEach((m,i)=>tone(at+.026*i,m,1.66,.055*v,(i-1.6)*.23,1))
   if(k%4===2){air(at,.18,.114*v,.31,4);tone(at,69,.064,.043*v,.24,2)}
   air(at,.096,.047*v,-.24,2)
   if(melody[k]&&(at<4||at>=10&&at<16||at>24&&at<33||at>40))
     tone(at,melody[k]-(at>=10&&at<16?12:0),.38,.093*v,-.29,2)
 }
 for(const e of tl.events){
   const t=e.sample/48000
   switch(e.sound){
     case 'tap':air(t,.11,.29,.12,7);thud(t,.18);break
     case 'snap':air(t,.066,.36,.15,3);tone(t,87,.09,.16,.13,2);thud(t,.14);break
     case 'slide':air(t,.51,.18,.12,6,.45);break
     case 'thud':thud(t,.52);air(t,.22,.21,-.4);break
     case 'roll':for(let i=0;i<18;i++)air(t+i*.175,.16,.073,-.5+i*.02,26);break
     case 'rattle':for(let i=0;i<5;i++)air(t+i*.19,.14,.17,-.05,9);break
     case 'down':sweep(t,770,280,.29,.165,.22);tone(t+.31,59,.36,.15);break
     case 'buzz':for(let i=0;i<2;i++)add(t+i*.26,.19,.32,s=>.126*Math.tanh(3*sin(P*151*s))+.05*sin(P*164*s));break
     case 'up': [62,69,74,81].forEach((m,i)=>tone(t+i*.13,m,.49,.138,.07,2));break
     case 'chime':[69,76].forEach((m,i)=>tone(t+i*.14,m,.71,.143,i*.24,2));break
     case 'yes':air(t,.63,.1,.42);sweep(t,324,586,.4,.06,.37);tone(t,86,.74,.116);break
   }
 }
 ;[38,50,53,57,64,69,74].forEach((m,i)=>tone(42.32+.052*i,m,1.36,.091,(i-3)*.17,1))
 return events
}
module.exports.gainDb=4
