// Original music and Foley. 48 kHz stereo. No samples.
const {sin,cos,PI,exp,sqrt,min,max,pow,tanh}=Math,R=48000,TAU=2*PI;
const n=Math.round(require("../core/motion.cjs").plan(require("./story.json").shots,60).seconds*R),L=new Float32Array(n),V=new Float32Array(n);
let seed=3421
function noise(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1}
function add(t,d,fn,pan=0){
 let q=Math.round(t*R),m=Math.ceil(d*R);
 const l=sqrt(1-pan),r=sqrt(1+pan);
 for(let i=0;i<m&&q+i<n;i++){
 let z=fn(i/R,i/m,i)*min(1,(m-i)/210,i/60);
 if(i+q>=0){L[i+q]+=z*l;V[i+q]+=z*r}}
}
function wind(t,d,a,lo,hi,p=0,attack=.13,fall=2){
 let l=0,h=0;add(t,d,(s,k)=>{
 const x=noise();l+=(x-l)*lo;h+=(x-h)*hi;
 return (h-l)*a*min(1,k/attack)*pow(1-k,fall)
 },p)
}
function ocean(p){
 let dark=0,bright=0,mid=0;
 add(0,n/R,(s,k)=>{let b=noise();dark+=.004*(b-dark);bright+=.092*(b-bright);mid+=.017*(b-mid);
 return (.39*(mid-dark)+.057*(bright-mid))*(.63+.2*sin(s*4+p)+.17*sin(s*7+2*p))},p)
}
function pitch(t,d,a,f,g,p=0,floor=2,vib=0){
 let ph=0;add(t,d,(s,u)=>{
 ph+=TAU/R*(f+(g-f)*u+vib*sin(43*s));return a*sin(ph)*pow(1-u,floor)*min(1,s*130)
 },p)
}
function pip(t,a,f,p,d=.14){
 pitch(t,d,a,f,1.58*f,p,2.4);pitch(t,d*.8,.3*a,2*f,3.2*f,p,2.4)
}
function splash(t,a,p,d=.5){
 wind(t,d,.86*a,.018,.23,p,.045,2.1);wind(t+.015,d*1.1,.42*a,.12,.65,p,.17,3.4);
 wind(t,d*.8,1.8*a,.003,.022,p,.08,2);
 for(let j=0;j<15;j++){
 let q=noise()*.5+.5;
 pip(t+.012+q*q*d*.87,a*(.061+.06*noise()),310+q*950+noise()*190,p+.17*noise(),.065+.07*q)}
}
function note(t,key,a=.14,d=.41,p=0,kind=0){
 let f=440*pow(2,(key-69)/12),w=TAU*f;
 add(t,d,(s,k)=>{
 let z=w*s;
 if(kind===1)return a*(sin(z+.75*exp(-s*20))+.32*sin(2*z)+.17*sin(3*z))*exp(-k*3.1)*min(1,s*90);
 if(kind===2)return a*(sin(z+1.4*sin(11*s))+.62*sin(z*2+.2)+.32*sin(z*3+.4)+.09*sin(z*4))*min(1,s*18)*pow(1-k,1.75);
 return a*(sin(z)*exp(-3.5*k)+.5*sin(2.005*z)*exp(-6*k)+.53*sin(3.981*z)*exp(-18*k)+.19*sin(6.03*z)*exp(-25*k))
 },p)
}
function kick(t,a){
 pitch(t,.24,a,98,35,0,2.4);wind(t,.065,.09,.07,.29,0,.03,3)
}
function clave(t,a,p){
 pitch(t,.072,a,908,772,p,4);pitch(t,.044,a*.37,1484,1254,p,4);wind(t,.042,a*.63,.12,.76,p,.06,3)
}
// Original body percussion, pizzicato, vibraphone and port ambience.
ocean(-.82);ocean(.82)
function horn(t,f,d=1){
 for(let f0 of [f,f*1.196]){
   let z=0;add(t,d,(s,k)=>{
    z+=TAU*f0*(1-.05*exp(-20*s)+.006*sin(13*s))/R
    return .062*(sin(z)+.67*sin(z*2)+.45*sin(z*3)+.16*sin(z*5)+.2*sin(z*7))*min(1,s*9)*min(1,(1-k)*3)
   },.38)
 }
 wind(t,d,.2,.004,.046,.2,.06)
}
function step(t,a,p,h=1){
 wind(t,.088,.33*a,.037,.24,p,.078,3);pitch(t,.08,.113*a,149*h,60*h,p);pitch(t,.063,.078*a,487*h,312*h,p)
}
function click(t,p){clave(t,.13,p);pitch(t,.1,.07,1453,1670,p);clave(t+.065,.1,p)}
function chord(t,ns,v,d=1.5){
 ns.forEach((key,i)=>note(t+i*.031,key,v,d,.45*sin(i*11),2))
}
function sequence(t,count,delta){
 const riff=[62,0,65,69,67,0,65,61,62,69,74,0,76,0,72,69,65,0,69,72,74,0,77,74,73,69,64,61,57,0,61,64]
 const root=[38,38,34,33]
 for(let j=0;j<count;j++){
  const t0=t+(j+(j%2?.13:0))*delta
  let k=riff[j%32],b=root[(j>>3)%4]
  if(j%4===0){
   note(t0,b,.16,.49,-.25,1);kick(t0,.17)
   if(j%8===0)chord(t0,[b+24,b+31],.036,.63)
  }
  if(j%4===2){note(t0,b+7,.116,.3,-.25,1);wind(t0,.11,.14,.08,.36,.19,.05,3);clave(t0,.057,.31)}
  if(k){note(t0,k,.095,.34,.15*sin(j),0);note(t0,k-12,.052,.23,-.33,1)}
  wind(t0,.075,.05,.22,.71,.2,.03,4)
 }
}
sequence(.01,10,.175)
for(let j=0;j<8;j++)step(.03+j*.26,.78,.2)
click(.76,-.28);click(1.34,-.21)
wind(1.83,.56,.27,.005,.14,-.3,.44,1)
horn(2.15,143,.67);horn(2.98,143,1.05);clave(3.37,.19,-.18)
sequence(4.28,24,.168)
for(let j=0;j<14;j++){
 step(4.38+j*.26,.77,.25,1.2)
 step(4.47+j*.26,.6,-.38,.83)
}
wind(7.74,.65,.56,.015,.11,.12,.24,2)
pitch(7.87,.36,.082,310,650,.24)
step(8.61,1.4,.33);kick(8.61,.12)
for(let j=0;j<3;j++)step(9.09+j*.26,.89,-.3)
chord(8.65,[50,57,65],.055,.81)
for(let j=0;j<9;j++){
 const t=9.68+j**1.3*.016
 wind(t,.088,.54,.07,.63,noise()*.37,.02,3)
 pitch(t,.089,.092,930+noise()*170,222,-.04,3)
}
kick(9.77,.27);pitch(9.82,.33,.138,650,94,-.15,1);splash(10.03,.22,-.13,.46)
sequence(10.72,12,.183)
step(10.84,.77,-.27);step(11.13,.79,-.23)
wind(11.76,.46,.39,.018,.13,.0,.32,1);pitch(11.91,.56,.066,363,854,0,1.3)
wind(12.51,.59,.22,.007,.084,.3,.28,2)
step(13,2,.48,.68);kick(13,.25);click(13.13,.44);note(13.24,81,.136,.86,.46)
pitch(14.25,.25,.07,630,846,-.78);pitch(14.51,.32,.067,809,711,-.72)
wind(14.38,.37,.31,.03,.19,-.39,.14)
for(let k=0;k<4;k++){
 let t=15.48+k*.71
 kick(t,.123);pitch(t+.16,.17,.09,76,48);note(t,38+k,.057,.76,.0,1)
}
chord(15.48,[50,53,60],.033,1.48)
wind(15.57,1.8,.089,.003,.042,-.13)
horn(17.41,125,.78);clave(18.17,.085,-.37)
sequence(18.71,10,.153)
for(let j=0;j<6;j++)step(18.8+j*.26,.91,.38-j*.16)
wind(20.24,.39,.29,.031,.2,-.25,.31)
step(20.69,1.38,.1);clave(20.705,.16,-.1)
chord(20.71,[50,57,65],.046,1.32)
wind(20.96,1.16,.33,.01,.095,-.08,.43)
for(let j=0;j<5;j++)note(21+j*.196,[53,57,60,62,65][j],.092,.47,-.15)
wind(21.86,.75,.32,.015,.15,-.41,.4);step(22.65,1.62,-.44);kick(22.67,.17)
chord(22.68,[41,53,57,60,67],.057,2.4)
horn(23.59,141,1.07);splash(23.5,.26,.7,1.3)
chord(24.43,[43,53,58,62],.044,1.7)
chord(25.74,[48,55,60,65],.043,1.56)
chord(26.98,[41,57,60,65],.045,1.38)
note(27.86,91,.106,.61,.37);note(27.87,79,.075,.79,.43)
click(28.48,-.22);click(28.78,.24);pitch(29.08,.27,.12,156,432,.15)
sequence(29.3,12,.181)
click(29.74,-.08);wind(30.42,.24,.21,.08,.32,-.32,.19);pip(30.62,.063,788,-.14)
chord(31.53,[38,50,53,57,60,64,69],.094,.95);kick(31.53,.24)
click(31.78,.23);click(32.03,.22)
const out=Buffer.alloc(n*4)
for(let i=0;i<n;i++){
 let g=min(1,(n-i)/11000,i/500)
 out.writeInt16LE(Math.round(29700*tanh(1.9*L[i])*g),4*i)
 out.writeInt16LE(Math.round(29700*tanh(1.9*V[i])*g),4*i+2)
}
process.stdout.write(out)
