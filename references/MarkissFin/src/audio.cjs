// Original music and Foley. 48 kHz stereo. No samples.
const {sin,cos,PI,exp,sqrt,min,max,pow,tanh}=Math,R=48000,TAU=2*PI;
const n=18*R,L=new Float32Array(n),V=new Float32Array(n);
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
 add(0,18,(s,k)=>{let b=noise();dark+=.004*(b-dark);bright+=.092*(b-bright);mid+=.017*(b-mid);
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
function alarm(t,key){
 for(let q=0;q<2;q++){
 let r=t+q*.37;
 note(r,key+q,.22,.93,-.35,2);note(r,key+q+12,.13,.69,.32,2);
 note(r,key+q+7,.09,.64,.12,2);kick(r,.22)
 }}
function chase(t,beat,rounds,transpose=0){
 let melody=[67,70,74,72,70,67,65,66,67,70,75,74,72,70,69,66,67,74,79,77,75,74,72,70,69,72,75,78,79,74,70,66];
 let bass=[43,43,41,38,43,39,41,38];
 for(let i=0;i<rounds;i++){
 let r=t+beat*i;let k=melody[i%32]+transpose;
 if(i%4===0){kick(r,.255);note(r,bass[(i>>2)%8]+transpose,.192,.44,-.13,1)}
 if(i%4===2){note(r,bass[(i>>2)%8]+7+transpose,.14,.32,.07,1);clave(r,.118,.24)}
 if(i%2===0||i%8===5||i%8===7)note(r,k-12,.12,.33,.18*sin(i),0);
 if(i%4===3)note(r,k,.050,.27,.37);
 if(i%8===0)note(r,k-12,.075,.36,-.35,2)
 if(i%4===2){wind(r,.115,.22,.06,.52,.07,.02,3);pitch(r,.098,.096,186,130)}
 if(i%4===3)note(r,bass[(i>>2)%8]+12+transpose,.09,.16,-.09,1)
 wind(r,.09,i%2?.037:.02,.23,.91,-.38,.05,4);
 }}
function vocal(t,d,f,g,a,p){
 let ph=0;add(t,d,(s,k)=>{
 ph+=TAU*(f+(g-f)*k+17*sin(s*52))/R;
 return a*sin(PI*k)**.72*(sin(ph+.33*sin(ph*2))+.4*sin(2*ph+.2)+.16*sin(3*ph))
 },p)
}
ocean(-.81);ocean(.81);alarm(.03,38);alarm(.85,39);
wind(0,1.75,.41,.06,.37,-.34,.73,1.22);splash(.21,.36,-.42);splash(.94,.38,.26);
note(1.63,67,.12,.99,.26);note(1.9,74,.1,.76,.38);note(2.1,79,.092,.62,.27);
vocal(1.62,.45,139,184,.043,.32);
pip(2.44,.2,806,.28);clave(2.57,.14,.23);clave(2.8,.11,.14);
vocal(3.02,.26,226,568,.075,.13);pitch(3.04,.39,.07,115,416);
wind(3.32,.42,.34,.012,.2,-.33,.68);
chase(3.6,.1592,20);
function stroke(t){wind(t-.134,.27,.12,.018,.18,.17,.5);splash(t,.4,.32,.41);pitch(t+.1,.18,.058,166,91,.15,3)}
for(let i=0;i<5;i++)stroke(3.615+i/1.57);
splash(6.62,.63,-.44,.77);note(6.82,38,.22,.54,0,1);
for(let i=0;i<6;i++)pip(6.91+i*.132,.086,416+i*88,-.36);
clave(7.7,.07,.19);vocal(7.75,.29,259,469,.08,.2);
splash(8.12,.77,-.44,.68);pitch(8.13,.37,.11,398,1176,-.39,.51);
pitch(8.52,.34,.081,1135,251,-.21,.53);kick(8.89,.34);clave(8.88,.18,-.22);note(8.9,47,.2,.44,-.12,1);
// Timing the test. The needle locks on the beat.
for(let i=0;i<6;i++)clave(9.02+i*.208,.082,-.25)
clave(10.27,.20,-.26);note(10.29,89,.093,.37,-.29);note(10.33,96,.058,.31,-.23);
for(let i=0;i<5;i++){note(9.14+i*.3,[72,69,66,63,60][i],.11,.44,.28)}
vocal(11.04,.28,148,103,.043,.25);
wind(11.45,1.63,.93,.002,.07,-.32,.52,1.12);alarm(11.65,33);note(11.98,39,.235,1.56,0,2);
splash(11.89,.59,-.41,1.2);pitch(12.55,.59,.19,80,40,-.35,1.5);
pip(13.13,.16,280,.22,.2);wind(13.3,.51,.28,.013,.21,.03,.38);
chase(13.56,.129,30,2);vocal(13.70,.33,408,280,.087,.36);
for(let j=0;j<8;j++){stroke(13.56+j/1.94);if(j%2===0)clave(13.88+j/1.94,.08,.05)}
splash(17.2,.83,-.2,.86);splash(17.34,.69,.45,.62);kick(17.48,.29);
for(let i of [45,57,64,69,72,76])note(17.445,i,.105,.55,0,1);
let pcm=Buffer.alloc(n*4);
for(let a of [L,V]){for(let i=n-1;i>12000;i--)a[i]+=.089*a[i-7377]+.048*a[i-11021]}
for(let i=0;i<n;i++){let f=min(1,i/1024,(n-i)/6750);
 pcm.writeInt16LE(~~(28600*f*tanh(1.61*L[i])),4*i);pcm.writeInt16LE(~~(28600*f*tanh(1.61*V[i])),4*i+2)}
process.stdout.write(pcm);
