const {sin,cos,PI,exp,max,min,abs}=Math
const cues=require('./cues.json'),sound=require('./sound.json')
const K='#191622',W='#fff7e6',orange='#f4a449',stripe='#82442a'
exports.create=({cast,motion})=>(c,{t})=>{
 const {group,oval,line,box,path,grad,actor}=require('./actors.cjs')(c,cast)
 const E=(a,b)=>motion.smooth((t-a)/(b-a)),P=(a,b,d,f)=>E(a,b)-E(d,f),bell=(a,w)=>exp(-(((t-a)/w)**2))
 const T=n=>cues[n]/60
 const hit=T('hit'),q=max(0,t-hit),drag=E(T('pull')-.26,T('pull')+.47),tap=E(17.46,17.78)
 const wx=465+1330*Math.pow(1-E(T('slide'),hit),.81)-23*sin(23*q)*exp(-7*q)-74*drag-13*tap
 c.lineCap=c.lineJoin='round'
 let z=1.84,cx=873,cy=456
 if(t<1.1){cx=465+900*(t-hit)-58;cy=427;z=2.15-.45*E(0,1.1)}
 else if(t<hit){cx=1068-455*E(2.07,2.69);cy=392+164*E(1.9,2.68);z=2.65+.48*E(1.1,1.93)-1.83*E(1.96,2.65)}
 else if(t<4.13){cx=400+32*E(hit,4.13);cy=427;z=2.88-.55*E(hit,4.13)}
 else if(t<13){cx=1040-172*E(5.72,7.53)+40*E(7.6,9.3)+50*E(9.7,10.4);cy=433+30*E(5.8,8.2)-20*E(9.7,10.4);z=2.27-.36*E(5.68,7.6)+.25*E(9.7,10.4)}
 else {cx=958-304*E(13.13,15.46)-30*drag;cy=443-87*E(13.16,15.43);z=2.16-1.16*E(13.1,15.44)}
 if(t>=15.55){let v=E(15.55,16.75);cx+=(513-cx)*v;cy+=(152-cy)*v;z+=1.67*v}
 c.translate(640+17*sin(118*q)*exp(-10*q),360+9*sin(88*q)*exp(-9*q));c.scale(z,z);c.translate(-cx,-cy)
 // desktop wallpaper
 box(-3200,-150,5500,1020,0,grad(0,720,'#55bcff','#a5e8ff','#fff3ce','#56b7ed'))
 oval(1003,146,82,82,grad(64,161,'#ffb661','#ffebac'))
 for(let i=-9;i<6;i++)group(i*331+sin(i)*94+t*2,106+sin(i*33)*79,0,1,1,()=>{
 path('M-100 0 Q-50 -9 -27 -6 Q-9 -32 10 -16 Q34 -52 63 -10 L129 0Z','#ffffffb8')})
 for(let i=-6;i<4;i++)group(i*570,330+sin(i*32)*65,0,1,1,()=>{
 path('M-320 223 L-142 77 -123 82 1 -58 95 14 112 8 358 225Z','#80cbe9')
 path('M-101 57 L1 -58 95 14 42 0 64 34 -8 -9 -4 17 -38 8Z','#fffdf4')})
 for(let j=0;j<3;j++){
 let col=['#48abc9','#237cb6','#1c559d'][j]
 for(let i=-9;i<6;i++){let x=i*326,y=540+j*65+sin(i*91+j)*37
 oval(x,y+163,294,212,col)
 for(let k=0;k<11;k++){let a=k*27-140,h=23+20*cos(i*67+k*31)
 path(`M${x+a-15} ${y-17} l15 ${-h-23} 15 ${h+23}Z`,col)}}
 }
 box(-3000,625,5500,160,1,grad(625,115,'#a4eafb','#499dde'), '#e8ffff',3)
 // dock and desktop icons
 function folder(x,y,home){group(x,y,0,1,1,()=>{
 path('M-37 23 V-24 Q-37 -29 -32 -29 H-9 L0 -22 H31 Q37 -22 37 -16 V23Z','#2e89d6','#235a98',2)
 box(-37,-16,75,47,6,grad(-16,48,'#a5efff','#4aaeef'),'#2671ac',2)
 if(home)path('M-17 6 L0 -8 17 6 12 6 12 21 3 21 3 10 -3 10 -3 21 -12 21 -12 6Z','white')
 })}
 folder(1160,103,true);folder(1160,211,false)
 box(339,655,610,59,18,'#d7faff94','#ffffffa8',2)
 for(let i=0;i<10;i++)group(382+i*58,684,0,1,1,()=>{
 box(-21,-21,42,42,10,['#2988fe','#29cd85','#ff725a','#fff','#ffbb3c'][i%5])
 if(i===0){box(-19,-19,20,38,7,'#adebff');line('M-11 -7v4 M10 -7v4 M-11 5 Q0 14 11 5',K,2)}
 else if(i%3===0){oval(0,0,17,17,'#268ad6');path('M-10 12 L-3 -3 10 -12 3 3Z','#ff5143')}
 else if(i%3===1)path('M-13 9 L-9 5 Q-16 -14 5 -11 Q20 -7 10 5 Q5 11 -6 8Z','white')
 else line('M-8 9 L-8 -7 8 -11 8 6 M-13 9h5 M3 6h5','white',5)
 })
 const blink=(...ts)=>max(...ts.map(v=>bell(v,.051)))
 function talk(id,start){let f=(t-start)*60,i=Math.floor(f),a=sound[id]||[];return (a[i]||0)*(1-f+i)+(a[i+1]||0)*(f-i)}
 const watch=E(12.81,13.16),fear=P(1.29,1.56,6.1,6.72),arms=P(8.18,8.59,9.57,10.01),ask=P(10.03,10.29,10.8,11.23)
 const flinch=bell(2.56,.31),breath=sin(t*3)*2.2
 oval(1077,626,81,8,'#10569066')
 group(1077,625,0,-1,1,()=>actor('pip',t,{bob:breath+flinch*37+10*bell(1.45,.12)-9*bell(1.7,.19)+7*bell(4.44,.15)-7*arms+5*sin(16*t)*ask,lean:6+fear*13+flinch*17-19*ask-8*watch,tilt:-.14+.29*fear-.19*E(4.48,4.95)+.24*arms-.15*ask-.21*watch,eye:-.32+1.32*E(1.2,1.39)-.75*P(5,5.23,5.68,5.87),blink:max(blink(1.22,4.35,5.97,9.9,12.77,16.3),P(2.26,2.4,3.8,4.26)),alarm:fear+.69*arms+.5*watch,open:max(talk('pip',10.1),fear*.64*P(1.47,1.7,2.12,2.3),.4*P(4.6,4.8,5.41,5.7)),shrug:arms+.8*flinch,point:ask,step:flinch,up:watch,wind:flinch+bell(2.82,.33)}))
 const peek=E(6,6.45),walk=E(6.89,7.53),kitX=608+67*peek+151*walk,kSpeak=P(11.45,11.67,12.67,12.9)
 if(t>5.85){
 oval(kitX,625,72,8,'#10569066')
 group(kitX,625,0,.92,.92,()=>actor('kit',t,{bob:6+breath+22*(1-walk)-17*bell(7.23,.14)+7*bell(7.49,.1)+kSpeak*4*sin(t*12),lean:42*peek-46*walk+9*kSpeak-10*watch,tilt:.41*(1-walk)+.2*P(8.29,8.6,9.05,9.72)-.24*kSpeak+.23*watch,eye:1-1.96*E(12.58,12.79),blink:blink(6.76,8.2,10.87,12.32,15.77),alarm:.8*(1-walk)+.54*P(8.1,8.54,8.86,9.23)+.48*watch,open:talk('kit',11.55),shrug:0,point:kSpeak*.92,step:sin(walk*PI),up:watch,walk,reach:peek-walk}))
 }
 if(t>1.3&&t<2.1)group(943,346,0,fear,fear,()=>{
 for(let j=-1;j<2;j++)oval(-12-9*(j===0),j*20,13,4,K,null,0,-.52*j)})
 group(wx,190,0,1,1,()=>{
 box(5,11,266,432,18,'#20427145')
 box(0,0,264,431,15,'#f8fdff','#223654',4)
 box(2,2,260,43,13,grad(0,48,'#ffffff','#cce0f7'))
 line('M3 44H261','#8296bc',2)
 for(let i=0;i<3;i++)oval(19+i*21,22,7,7,['#ff5b56','#ffbf30','#26ce49'][i])
 for(let i=0;i<2;i++)line(`M${93+i*16} 17 l${i?5:-5} 5 ${i?-5:5} 5`,'#6a7f9b',2.4)
 box(195,14,55,17,8,'#b8cfe6')
 oval(206,21,4,4,null,'#fff',1.8);line('M209 24l4 4','white',2)
 box(3,46,57,376,7,'#e1edfc')
 for(let i=0;i<6;i++)box(13,65+i*27,35,7,3,'#acc4e1')
 for(let i=0;i<6;i++){let x=116+(i%2)*89,y=110+Math.floor(i/2)*118
 group(x,y,0,.76,.76,()=>folder(0,0,false));box(x-21,y+33,42,6,3,'#bed1e4')}
 line('M1 43V353','#223654',3)
 if(t>6&&t<7.28)oval(264,262,14*(peek-E(7.04,7.28)),17*(peek-E(7.04,7.28)),K)
 cat()
 })
 const tip=t<hit?465+900*(t-hit):wx+12
 group(tip,427,t<hit?.025*sin(t*19):.21*sin(q*67)*exp(-3.9*q),1,1,()=>{
 if(t<hit)for(let i=0;i<5;i++)line(`M${-249-i*16} ${i*8-16}h${-58-55*sin(i*7+21*t)}`,'#ffffffe3',2+i%3)
 box(-251,-5,226,10,4,'#c58148',K,2.8)
 path('M-44 -18 L0 0 -44 18 -37 0Z','#afeaff',K,3.4)
 path('M-37 0H-5L-40 14Z','#5489ad')
 path('M-182 -4 L-207 -19 -257 -19 -236 0 -257 19 -207 19 -182 4Z','#80254b',K,2.7)
 line('M-239 0H-186 M-234 -17L-220 0 -234 17 M-216 -17L-202 0 -216 17','#ff9d67',2.5)
 for(let j=0;j<4;j++)line(`M${-47-j*4} -5v10`,K,2)
 })
 if(t>=hit&&q<.48)group(wx,427,0,1,1,()=>{
 if(q<.117)path('M-62 -54 L-9 -16 2 -67 9 -21 54 -39 22 -6 70 11 15 13 34 56 -4 23 -41 60 -27 13 -81 8 -24 -8Z','#fff8a0')
 for(let i=0;i<12;i++){let a=i*2.39,d=q*(193+i*17);c.globalAlpha=1-E(hit+.13,hit+.47);group(cos(a)*d,sin(a)*d+343*q*q,a+q*7,1,1,()=>box(-8,-2,15,5,2,i%2?'#ffcd30':'white','#774026',.9))}
 })
 function cat(){
 const tug=bell(16.08,.24),meow=bell(16.95,.19),press=bell(17.53,.1),paw=E(17.18,17.42)-tap
 group(106+22*tug,0,0,1,1,()=>{
 let fur=grad(-102,105,'#ffcb71',orange,'#ffcc7b')
 // tail with curved bands
 let tail='M-42 -26 C-111 -19 -112 -96 -166 '+(-51+16*sin(4*t))
 line(tail,K,34);line(tail,orange,27)
 let ty=-51+16*sin(4*t)
 for(let i=1;i<=9;i+=2){let u=i/10,v=1-u
 const x=-42*v**3-333*v*v*u-336*v*u*u-166*u**3,y=-26*v**3-57*v*v*u-288*v*u*u+ty*u**3
 let a=Math.atan2(7*v*v-154*v*u+(ty+96)*u*u,-69*v*v-2*u*v-54*u*u)
 group(x,y,a,1,1,()=>line('M0 -10 Q-5 0 0 10',i===9?W:stripe,i===9?8:6))}
 oval(-166,ty,13.4,13.4,W)
 oval(-8,-31,63,31,fur,K,3.5)
 for(let i=-1;i<2;i++)oval(-33+i*16,-49+(i===-1?6:1),4.6,9,stripe,null,0,-.4)
 path('M-38 -34 Q-64 -34 -59 -11 Q-56 2 -31 0 L-14 0 Q-4 -9 -18 -15 L-32 -16',orange,K,3.5)
 oval(-21,-7,11,6,W)
 line('M15 -24 L38 -9',K,23);line('M15 -24 L38 -9',W,16)
 group(40-9*tug,-58+9*tug-10*meow+sin(4*t)*2,.1+press*.17-meow*.21,1,1,()=>{
 path('M-45 0 Q-51 -15 -45 -46 Q-41 -52 -20 -34 Q0 -40 17 -35 Q38 -58 40 -43 L43 -16 Q57 9 36 23 Q18 36 -20 29 Q-46 26 -45 0Z',fur,K,3.6)
 path('M-41 -25L-40 -41 -28 -30 M24 -31L35 -41 36 -26','#ff7b71')
 for(let i=0;i<3;i++)oval(-17+i*13,-27,3.8,8.4,stripe,null,0,-.38)
 oval(10,17,24,12,W)
 for(let i of [-1,1]){
 let x=9+i*19,op=1-blink(15.68,16.91,17.93)
 group(x,-5,0,1,max(.02,op),()=>{
 path('M-14 0 Q-12 25 6 16 Q13 12 13 0Z','#a3e525')
 oval(5,7,4.6,7,K)})
 line(`M${x-13} -4h27`,K,3.4)
 for(let j=-1;j<=1;j++)line(`M${9+i*24} ${11+j*5}l${i*22} ${j*5}`,K,2.1)
 }
 path('M4 10Q10 7 16 10L10 15Z','#ff7571',K,1.8)
 line('M10 15v3l-5 4 M10 18l5 4',K,2)
 if(meow>.05)oval(10,20,5,meow*6,K)
 })
 group(88-22*tug,10,0,1,1,()=>{
 path('M0 0 L4 48 15 37 25 57 36 51 24 31 42 29Z','white',K,3.5)})
 let px=90+12*paw-22*tug,py=8-39*paw
 let arm=`M-4 -19 Q22 ${-5+11*tug} ${px} ${py}`
 line(arm,K,25);line(arm,orange,18)
 for(let j of [.28,.43]){
 let v=1-j;group(-4*v*v+44*v*j+px*j*j,-19*v*v+2*v*j*(-5+11*tug)+py*j*j,.34-paw*.47,1,1,()=>line('M0 -7v14',stripe,4.5))}
 oval(px,py,15,12,W,K,3)
 line(`M${px} ${py+10}v-5m6 4v-5`,stripe,1.8)
 })
 }
}
