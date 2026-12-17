// FIN • A self contained 2D short. Coordinates are in a 1280 x 720 stage.
const {createCanvas,Path2D}=require('@napi-rs/canvas');
const {sin,cos,PI,pow,abs,min,max,sqrt,atan2,hypot,floor,exp}=Math, TAU=2*PI;
const ink='#162337', deep='#092039', snow='#fff5d6', gold='#ffc936', cherry='#f04731';
const mix=(a,b,u)=>a+(b-a)*u, sat=x=>min(1,max(0,x)),SM=x=>sat(x)**2*(3-2*sat(x)), E=(t,a,b)=>SM((t-a)/(b-a)), bell=(t,a,w)=>exp(-((t-a)**2)/(w*w)), wrap=(x,w)=>(x%w+w)%w;
function ramp(t,...keys){for(let i=2;i<keys.length;i+=2)if(t<=keys[i])return mix(keys[i-1],keys[i+1],E(t,keys[i-2],keys[i]));return keys.at(-1)}
let seed=1;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
let c,W,H,canvas,T;
function use(cc){c=cc;c.lineCap='round';c.lineJoin='round'}
const save=()=>c.save(),back=()=>c.restore(),move=(x,y,r=0,s=1)=>{save();c.translate(x,y);if(r)c.rotate(r);if(s!=1)c.scale(s,s)};
function paint(p,fill,edge,width){if(fill){c.fillStyle=fill;c.fill(p)}if(edge){c.lineWidth=width||4;c.strokeStyle=edge;c.stroke(p)}}
function d(path,f,l,w){paint(new Path2D(path),f,l,w)}
function line(points,color,width=4){let p=new Path2D();p.moveTo(...points[0]);for(let i=1;i<points.length;i++)p.lineTo(...points[i]);paint(p,null,color,width)}
function oval(x,y,rx,ry,f,l,w=4,a=0){let p=new Path2D();p.ellipse(x,y,rx,ry,a,0,TAU);paint(p,f,l,w)}
function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function grad(y,h,...colors){let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function glow(x,y,r,co){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,co);g.addColorStop(1,co.slice(0,7)+'00');rect(x-r,y-r,2*r,2*r,g)}
function fade(a){c.globalAlpha*=sat(a)}
const ripple=(x,y,t,rx,h=2)=>{oval(x,y,rx,h,'#caffee');oval(x+rx*1.12,y,rx*.08,h*.77,'#eeffeb')};
const layers={};
function cache(id,ww,hh,draw,m=1.5){let v=createCanvas(ww*m,hh*m);let prev=c;use(v.getContext('2d'));c.scale(m,m);draw();layers[id]={v,ww,hh};use(prev)}
function draw(id,x,y){let {v,ww,hh}=layers[id];c.drawImage(v,x,y,ww,hh)}
function palm(x,y,s,r,col){
 move(x,y,r,s);
 d('M -7 0 Q 7 -67 -22 -121 L -16 -123 Q 18 -67 8 0Z',col);
 move(-18,-119);
 for(let i=0;i<8;i++){move(0,0,i*.78-.42, .65+.38*rand());d('M0 0 Q22 -29 74 1 Q50 -6 33 4 L34 0 L28 5 L26 0 L21 6 Q11 9 0 0',col);back()}
 back();back()
}
function cloud(x,y,s){
 move(x,y,0,s);d('M-246 0 Q-231 -7 -170 -9 Q-164 -31 -126 -26 Q-104 -89 -37 -67 C-11 -170 124 -155 132 -57 Q190 -76 199 -21 Q242 -26 280 -8 L351 -2 Z',grad(-143,142,'#fff9ce','#ffdbb0','#ee99a1'));
 d('M-198 -3 Q-170 -12 -106 -14 Q-96 -45 -61 -41 Q-36 -76 4 -62 Q24 -107 73 -90 Q64 -85 53 -78 Q97 -80 105 -46 Q146 -49 158 -26 Q191 -29 207 -12 L274 -4Z','#df8d9f99');
 oval(110,9,101,2,'#ffd7af');oval(-117,14,68,1.8,'#ffeabd');back()
}
function landscape(){
 seed=402;
 cache('sky',1760,780,()=>{
 rect(0,0,1760,780,grad(60,520,'#407fae','#70c1ce','#ffe8b1','#ffae79','#eb7670'));
 glow(1185,437,384,'#ffeca3bb');oval(1185,437,103,103,'#fffaaf30');oval(1185,437,84,84,'#fffdd044');oval(1185,437,77,77,'#fffbd1');
 cloud(328,364,1.24);cloud(1510,415,1.15);cloud(776,396,.56);cloud(1045,486,.32);
 for(let i=0;i<46;i++){let x=rand()*1760,y=178+rand()*352;oval(x,y,10+rand()*82, .35+rand()*1.25, '#fff0c373')}
 for(let i=0;i<6;i++)oval(1193-i*4,468+i*8,105-i*8,1+i*.36,'#ffb37289');
 },1.25);
 cache('cliffs',2304,380,()=>{
 for(let z=0;z<2;z++){
 let x=-12;
 while(x<2305){let s=.54+rand()*.83, y=376;let m=rand();move(x,y,0,s);if(m>.55)c.scale(-1,1);
 let col=z?'#556692':'#ae7293', hi=z?'#9c7d9a':'#d6848b',a=z?.9:.7;
 c.scale(1,a);
 d('M-164 4 L-100 -18 L-72 -26 L-49 -74 L-40 -76 L-24 -121 L-2 -133 L15 -122 L34 -56 L43 -52 L54 -82 L63 -83 L74 -51 L103 -22 L148 -6 L175 5Z',col);
 d('M -2 -133 L15 -122 L34 -56 L43 -52 L48 -28 L29 -49 L25 -39 L6 -91 L11 -62 L-5 -94Z M63 -83 L74 -51 L103 -22 L89 -26 L71 -41Z',hi);back();x+=210+rand()*355
 }}
 d('M208 380 L281 343 356 313 389 254 400 245 411 221 430 206 450 203 477 215 508 295 538 322 567 318 596 342 712 380Z M1650 379 L1700 349 1736 345 1762 319 1778 272 1796 280 1810 307 1822 301 1847 196 1868 185 1892 193 1941 309 2008 377Z','#395879');
 d('M429 206 L450 203 477 215 508 295 538 322 500 305 477 262 481 298 452 242 449 256Z M1855 224 L1868 185 1892 193 1941 309 1905 280 1894 237 1885 261Z','#856d87');
 for(let i=0;i<130;i++){let x=305+rand()*293;let y=375-37*sin(PI*(x-305)/293);oval(x,y,8+rand()*20,4+rand()*14,'#234765')}
 palm(442,360,.74,-.45,'#234765');palm(477,350,.46,.65,'#234765');palm(533,365,.68,.56,'#234765');palm(354,365,.42,0,'#234765');
 },1.2);
 cache('grain',640,360,()=>{let pix=c.createImageData(640,360);for(let i=0;i<pix.data.length;i+=4){let n=rand()>.5?0:255;pix.data[i]=n;pix.data[i+1]=n;pix.data[i+2]=n;pix.data[i+3]=rand()*11}c.putImageData(pix,0,0)},1)
}
function wave(x,t,i){return (3+i*1.8)*sin(x*.012-t*2.7+i*2.7)+sin(x*.029-t*3.1+i)*2.1}
function sea(t,travel,cam){
 seed=78;
 const hy=cam;
 draw("sky",-240-travel*.012+14*sin(.25*t),hy-536);
 draw('cliffs',-458-travel*.075,hy-373);
 for(let j=0;j<5;j++){let v=wrap(1380-j*57-45*t-travel*.12,1600)-150,y=hy-145-j*10+12*sin(t*1.9+j);move(v,y,.08,.42+j*.052); let sy=-10+7*sin(t*4.4-j);d('M-26 '+sy+' Q -6 -11 0 0 Q 7 -13 26 '+sy+' Q 10 -7 0 5 Q -13 -7 -26 '+sy, '#334566');back()}
 rect(0,hy,1280,720-hy,grad(hy,720-hy,'#ee9985','#65849d','#217992','#136a84','#094569'));
 for(let i=0;i<6;i++){
 let y=hy+[4,32,73,137,231,369][i]*(720-hy)/412;
 let p=new Path2D();p.moveTo(-2,735);let shift=travel*(.08+i*.11);
 for(let x=-2;x<1300;x+=8)p.lineTo(x,y+wave(x+shift,t,i));p.lineTo(1300,735);p.closePath();
 paint(p,grad(y,y<720?720-y:100,['#d69091','#7d8aa4','#47879c','#218799','#17758b','#0d5069'][i],'#073450'));
 for(let j=0;j<26;j++){let x=wrap(rand()*1536-100-shift+t*12,1536)-128,dy=rand()**1.5*(13+10*i); let l=rand()**1.6*65+10;let yy=y+wave(x+shift,t,i)+dy;
 oval(x,yy,l,1+i*.38,j%3?'#a2dbd73f':'#062c532b',null,0,.026*sin(j+t*1.8))}
 }
 let sx=945-travel*.012+14*sin(.25*t);
 for(let j=0;j<125;j++){let v=rand()**1.4,y=hy+4+v*(725-hy),x=sx+(rand()-.5)*(67+245*v)+22*sin(t*1.5+j*3);save();fade((.92-.66*v)*(.64+.36*sin(j+4*t)));oval(x,y,rand()*42+2,1.4+v*1.5,'#ffdc8d');back()}
 for(let j=0;j<63;j++){let v=rand(),x=wrap(rand()*1480-travel*(.09+.58*v)+t*8,1480)-100,y=hy+v*(725-hy);save();fade(.28+.26*sin(t*3+j));oval(x,y,10+rand()*27,1.4,'#e3ffe2');back()}
 glow(sx,hy-7,208,'#ffc07555')
}
function spray(x,y,s,t,rate=1,dir=-1,n=18){
 move(x,y,0,s);c.scale(-dir,1);
 for(let i=0;i<n;i++){
 let k=wrap(t*rate+i*.618,1),h=(24+47*(.5+.5*sin(i*84))),r=(1-k)*(4+3*sin(i*2.7))+.6;
 let xx=-k*(92+84*(.5+.5*sin(i*54))),yy=-4*k*(1-k)*h;
 oval(xx,yy,r*.71,r*1.72,i%3?'#fffbd9':'#7fe3df',null,0,atan2(4*h-8*k*h,-xx/k||50)-PI/2)}
 back()
}
function wakes(x,y,s,t,amount=1){
 move(x,y,0,s);
 for(let i=0;i<20;i++){let p=wrap(i*.618+t*1.55,1);save();fade((1-p)*.98);oval(-p*295,6+sin(i*8)*p*20,36+p*35,2+(1-p)*6,i%2?'#b9ffff':'#1dc4ce');back()}
 d('M -180 9 Q -84 3 -60 -7 Q -28 -38 4 -14 Q 30 -9 36 -20 Q 69 2 87 4 L 168 5 Q 98 18 2 12 L -40 9Z','#59d9df');
 for(let i=0;i<13;i++){let u=wrap(i/13+t*1.9,1);oval(72-u*172,2-8*sin(PI*u)+3*sin(i*13+t*19),9+7*sin(PI*u),4+(4+3*sin(i*8))*sin(PI*u),'#f8ffed')}
 if(amount>0)spray(50,-5,amount,t,2.1);back()
}
function finShape(){
 d('M-87 5 C-55 -30 -61 -94 -84 -137 Q-25 -138 25 -78 L14 -72 34 -68 Q60 -44 77 5 Z','#334160',ink,5);
 d('M-80 -134 Q-5 -113 26 -18 L-59 -2 Q-19 -58 -80 -134','#243252');
 d('M-70 -132 Q-22 -127 22 -79 L10 -78 Q-18 -114 -70 -132 M28 -65 Q55 -43 73 -2 L59 -11Z','#927083');
}
function fin(x,y,r,t,w=1){
 move(x,y,0,r);
 oval(-7,12,123,15,'#0922426b');save();c.beginPath();c.rect(-130,-148,280,149);c.clip();finShape();back();wakes(0,0,1.05,t,w);back()
}
function raft(t,run){
 oval(0,11,281,24,'#0c354f');
 for(let i=0;i<2;i++){
 move(i?-6:6,-19+i*21);
 d('M-240 -21 L235 -21 Q268 -19 257 12 Q253 24 235 24 L -240 24Z',grad(-21,45,'#f9b359','#bf602c','#7a3928'),ink,5);
 d('M-228 -16 H215 L176 -8 L-169 -10 L-94 -6 L-218 -7 M124 1 L252 -5 L199 2Z','#ffd574');
 for(let j=0;j<12;j++){let v=-219+j*38;line([[v,8*sin(j*74)+4],[v+26+19*cos(j*2.3),7*sin(j*74)+3]],'#82362b',2.4)}
 oval(-240,1,18,23,'#d58444',ink,4);oval(-240,1,11,16,null,'#91402b',3);oval(-240,1,4,8,'#91402b');
 back()}
 for(let x of [-198,184]){
 for(let i=0;i<3;i++){move(x+i*10,-13,.07);d('M-5 -28 Q1 -34 7 -28 L6 36 Q-1 41 -5 36Z','#ebbf74',ink,2.4);d('M-4 -26 L3 -28 4 -14 -4 -8Z','#ffedb9');back()}
 }
}
function foregroundWater(t,run){
 let p=new Path2D();p.moveTo(-410,208);
 for(let x=-410;x<430;x+=6)p.lineTo(x,10+5*sin(x*.032+5*t)+2*sin(x*.075+t*12));p.lineTo(420,211);p.closePath();
 paint(p,grad(11,28,'#168698','#11657700'));
 for(let i=0;i<24;i++){
 let u=wrap(i*.618+t*(.15+.46*run),1),x=263-u*534,y=11+4*sin(x*.032+5*t);
 oval(x,y+2,23+10*sin(t*4+i),2+run*2,'#83e3d6');if(i%3==0)ripple(x,y-2,t,19,1.6)}
 wakes(-218,11,.40+.65*run,t,.13+.68*run);wakes(228,12,.45+.37*run,t,.12+.59*run);
}
function mul(p,r,l=1){return [l*(cos(r)*p[0]-sin(r)*p[1]),l*(sin(r)*p[0]+cos(r)*p[1])]}
function plus(a,b){return [a[0]+b[0],a[1]+b[1]]}
function loc(p,r,x,y){return plus(p,mul([x,y],r))}
function elbow(a,b,L,U,sign=1){
 let dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy)||.0001;
 let h=(l*l+L*L-U*U)/(2*l),z=sqrt(max(0,L*L-h*h))*sign;
 return [a[0]+(h*dx-z*dy)/l,a[1]+(h*dy+z*dx)/l]
}
function arm(a,b,far){
 let e=elbow(a,b,far?67:77,far?67:76,1);
 let z=far?'#cc5d19':'#ffb318';line([a,e,b],ink,34);line([a,e,b],z,25);
 let p=[a,e,b].map(([x,y])=>[x-1,y-6]);line(p,far?'#ec941f':'#ffe565',7);
 move(...b,atan2(e[1]-b[1],e[0]-b[0]));d('M9 -16 L23 -16 L24 16 H10Z',far?'#5d6c76':'#94b6ae',ink,3.8);back();
}
function glove(x,y,r,far){
 move(x,y,r);let f=far?'#367080':'#48acb2';
 d('M -8 12 Q -20 11 -19 0 Q -19 -15 -3 -17 C 7 -20 17 -16 16 -9 Q 20 -4 17 1 Q 18 11 8 12 L-1 15Z',f,ink,4);
 d('M 2 -12 Q 13 -15 13 -8 L 2 -7Z','#94ebe0');
 d('M16 -6 L8 -5 M16 1 L8 2 M-12 -7 Q-5 -12 1 -8 Q6 -2 -5 1',null,ink,2.8);back()
}
function oar(a,b,ang){
 move(...b,-ang); // local +y points down the shaft
 line([[0,-65],[0,166]],ink,17);line([[0,-65],[0,166]],'#d87a39',10);line([[-2,-63],[-2,84]],'#ffd078',3);
 line([[-10,-65],[10,-65]],ink,14);line([[-10,-65],[10,-65]],'#f6a440',6);
 d('M-6 71 Q-7 82 -17 90 L-19 155 Q-17 163 0 165 Q17 163 19 155 L17 90 Q7 82 6 71Z','#ee4d31',ink,4.6);
 d('M1 84 L13 93 15 155 Q12 161 2 161Z','#b83028');d('M-15 111 L14 96 14 112 -15 127Z',snow);
 line([[-9,71],[9,71]],ink,6);back()
}
function boot(x,y){
 move(x,y);
 d('M-17 -32 L10 -32 L14 -17 Q37 -21 35 -5 Q34 3 19 2 L-19 2 Q-24 -6 -17 -32Z','#25465b',ink,5);
 line([[-16,-26],[8,-26]],'#6ebabb',5);line([[-17,-2],[31,-2]],'#101b30',6);back()
}
function scarf(x,y,t,speed){
 move(x,y,-.08);
 for(let i=0;i<2;i++){
 let p=new Path2D(),L=96+35*speed-27*i-(25+48*speed)*E(t,8,8.5);
 for(let j=0;j<=42;j++){let u=(j>21?42-j:j)/21;let vy=(34+44*i-55*speed)*u+(8+8*speed)*u*sin(6*u-10*t+i)+6*sin(5*u-6*t);p.lineTo(-L*u,vy+(j>21?9:-9)*(1+.18*u))}p.closePath();
 paint(p,i?'#f3432a':'#aa3040',ink,4)}
 back()
}
function fisherHead(x,y,r,t,run){
 move(x,y,r);
 let doze=1-E(t,2.42,2.62), shock=bell(t,3.21,.33)+bell(t,8.52,.23)+E(t,12.41,12.53)*(1-E(t,13.43,13.7));
 let mad=E(t,3.53,3.8)*(1-E(t,6.53,6.93))+E(t,9.21,9.62)*(1-E(t,11.67,12.1));
 let look=ramp(t,0,.4,2.42,.4,2.56,-1,3.32,-1,3.54,.9,5.48,.9,5.66,-1,6.11,-1,6.34,.9,6.84,.9,7.15,-1,7.8,-1,8.12,-.36,8.36,-1,13.36,-1,13.6,1,15.51,1,15.7,-1,16,-1,16.15,1);
 let blink=0;for(let v of [2.83,3.55,5.55,6.9,7.92,9.36,11.02,12.2,13.47,15.61,16.97])blink=max(blink,bell(t,v,.058));
 let yell=E(t,13.45,13.64), squint=E(t,9.26,9.57)*(1-E(t,12.05,12.2));
 // large soft square charcoal face in a double turned sou'wester
 d('M-65 -24 C-70 42 -37 68 18 63 Q74 60 71 4 L65 -33Z','#101d32',ink,6);
 d('M-62 -16 Q-64 44 -15 55 Q-53 40 -43 -21Z','#34425d');
 d('M-57 18 Q-55 54 -19 59 Q-62 61 -75 18 L-74 -13 -55 -13Z','#f3a322',ink,4);
 let off=12+look*14,vert=-5*E(t,11.86,12.33);
 move(off,vert);
 for(let i of [-1,1]){
 let ex=i*21,ey=10-4*shock;
 let h=(15+5*shock-9*squint)*(1-blink)*(1-doze),w=8+4*shock+3*squint;
 if(h<2)d('M'+(ex-9)+' 9 q9 8 18 0',null,snow,4);
 else{
 oval(ex,ey,w,h,snow);
 if(shock>.1){save();fade(shock);oval(ex+3*look,ey-2,3.5,6,ink);back()}
 if(mad>0){move(ex,ey-11+6*squint,-i*(.5*mad));line([[-11,0],[11,0]],ink,7);line([[-10,-1],[10,-1]],'#ffda5c',3);back()}
 }
 if(i>0||look>-.7){let xx=i*36;for(let b=-1;b<2;b++)line([[xx+b*4-1,26],[xx+b*4+1,22]],'#ff8560',1.8)}
 }
 let mouth=max(shock,yell,doze*(.4+.12*sin(7*t)));
 if(mouth>.22){oval(1,38,5+8*mouth,3+9*mouth,'#080e20','#704053',1.8);oval(2,40+5*mouth,3+5*mouth,1.8+1.6*mouth,'#ff7461')}
 else if(mad>.55&&squint<.5){d('M-11 38 Q-7 30 10 34 L12 40 L-12 42Z',snow);line([[0,36],[0,40]],ink,1.6)}
 else if(t>7.72&&t<8.24)d('M-9 34 Q0 44 10 32',null,snow,3.4);
 else line([[-7,37],[7,37+2*mad]],snow,3.5);
 back()
 // wide rain hat, brass pin, stitch and seafoam band
 d('M-74 -22 L-53 -75 Q-38 -99 38 -83 Q58 -80 62 -60 L77 -21Z',grad(-90,76,'#fff075','#ffc325','#ff8e0b'),ink,5.8);
 d('M-51 -72 C-40 -85 -14 -86 9 -84 Q-27 -80 -30 -37 L-62 -31Z','#ec8e13');
 d('M-43 -72 Q-24 -88 30 -78 Q38 -76 42 -68 Q5 -77 -43 -62Z','#fff7ad');
 d('M-67 -38 Q0 -53 69 -40 L74 -24 L-72 -20Z','#3cb4ad',ink,4);
 d('M-93 -2 Q-99 -12 -71 -30 Q19 -50 88 -24 Q103 -16 101 -9 Q99 -4 74 -8 Q-4 -19 -75 0 Q-88 4 -93 -2Z',gold,ink,5.2);
 d('M-85 -10 Q-39 -39 67 -24 Q-25 -28 -85 -10Z','#fff9bd');
 move(-43,-40,.12);oval(0,0,13,13,'#f45c34',ink,3);line([[-5,-4],[5,4]],snow,3.4);line([[-4,5],[4,-5]],snow,3.4);back();
 if(doze>.05){let f=wrap((t-1.6)*.94,1);save();fade(doze);oval(off+6+9*f,35-10*f,6+12*f,6+12*f,'#bfffff50','#dffefc',1.7);oval(off+8+13*f,32-16*f,2.5,1.6,'white');back()}
 if(shock>.16){save();fade(shock);for(let i=0;i<3;i++){move(102+shock*9,-34+i*24,-.69+.45*i);line([[0,0],[8+10*shock,0]],snow,6);back()}back()}
 if(run>.4)for(let i=0;i<3;i++){let v=wrap(t*2.45+i/3,1);save();fade(1-v);oval(-62-78*v,9-20*sin(PI*v)+i*12,6,3,'#9bfffe',null,0,-.17);back()}
 back()
}
const pace=t=>E(t,3.43,3.74)*(1-E(t,6.52,6.94))+E(t,13.43,13.72);
function pose(t){
 let run=pace(t),p=t<10?(t-3.66)*TAU*1.57:(t-13.59)*TAU*1.94;
 let shock=bell(t,3.2,.19)+bell(t,8.54,.16)+bell(t,12.58,.22);
 let brace=bell(t,3.5,.13)+bell(t,13.39,.16),nap=1-E(t,2.4,2.83);
 let lean=run*(.12+.32*cos(p+.19))-.22*nap-.15*shock+.18*brace-.08*sin(2*t)-.18*E(t,7.12,7.42)*(1-E(t,8.81,9.24))-.24*E(t,11.86,12.53)*(1-E(t,13.18,13.55));
 let hip=[80+run*13*cos(p+.05)-14*nap-12*shock,-106+run*(6*sin(p)+7)+21*brace-20*shock+10*nap+3*sin(3.2*t)];
 let sh=loc(hip,lean,0,-66),head=loc(hip,lean,0,-129+8*nap);
 let upper=loc(hip,lean,3,-67),near=loc(hip,lean,-24,-65);
 let ang=mix(1.09-.48*shock+.04*sin(t*3),.82*cos(p),run);
 let recovery=run*(1-sin(p))**2/4;
 let b=[sh[0]+76+run*(7*cos(p)-18*max(0,sin(p)))+recovery*(19+8*cos(p))+13*shock,sh[1]+60-4*shock+run*(40*sin(p)-9)];
 let a=loc(b,-ang,0,-55),blade=loc(b,-ang,0,164);
 let sub=sat((blade[1]-3)/40);
 return {run,p,lean,hip,sh,head,upper,near,ang,a,b,blade,sub,nap,shock};
}
function actor(t){
 const {run,p,lean,hip,sh,head,upper,near,ang,a,b,blade,sub,nap,shock}=pose(t);
 // boots remain fixed on deck
 for(let i of [1,-1]){
 let foot=[80+i*68,-55],top=loc(hip,lean,i*18,-1);
 let knee=elbow(top,foot,54,53,-1);
 line([top,knee,foot],ink,24);line([top,knee,foot],'#2d425a',13);
 boot(foot[0],-38)}
 arm(upper,a,true);
 move(...hip,lean);
 d('M-25 -85 Q-44 -73 -49 12 Q0 25 48 10 Q44 -54 27 -84Z',gold,ink,6);
 d('M-24 -75 Q-42 -60 -46 10 L-10 15 Q-20 -2 -5 -56Z','#f78e17');
 line([[24,-63],[31,8]],'#ae541e',3);for(let y of [-28,-8])oval(19,y,3,3,ink);
 d('M-22 -13 L6 -15 Q12 6 -6 5 Q-21 7 -22 -13Z','#efa218',ink,2.7);
 back();
 scarf(sh[0]-26,sh[1]-8,t,run);
 move(...sh,lean);d('M-41 -27 Q-13 -6 39 -22 Q54 -17 44 -1 Q21 15 -38 0 Q-50 -7 -41 -27Z',cherry,ink,4);line([[-25,-10],[3,-5]],'#ff8850',4);back();
 fisherHead(head[0]+3,head[1]+3*sin(t*4.5)+run*3*sin(p-.8),lean*.54+.14*nap+.06*sin(t*3)-.14*shock-.07*run*cos(p-.3)+.19*E(t,7.04,7.4)*(1-E(t,8.3,8.5)),t,run);
 arm(near,b,false);save();c.beginPath();c.rect(-350,-600,840,614);c.clip();oar(a,b,ang);back();glove(...a,-ang,true);glove(...b,-ang,false);
 return {blade,sub,run,p,a,b,near,upper};
}
const {drawMarkiss,performance:catPose}=require('./markiss.cjs')({
 move,back,save,line,d,oval,fade,grad,finShape,E,bell,ramp,mix,loc,elbow,
 clip:path=>c.clip(new Path2D(path)),flip:sign=>c.scale(sign,1)
});
function film(t){
 T=t;const run=pace(t), u=E(t,13.43,13.85);
 let travel=13*t+980*E(t,3.35,7.31)+max(0,t-13.45)*510*u;
 let X=695,Y=527,S=1,hy=294;
 if(t<1.6){
 sea(t,travel+t*418,232);
 const x=410+t*247,y=524+16*sin(t*5);
 fin(x,y,2.52+t*.29,t,1.1);for(let i=0;i<33;i++){let px=wrap(180*i-t*978,1540)-130;oval(px,567+i*5+12*sin(i),24+40*(1+sin(i)),1.9,'#83ecdf77')}
 return
 }
 if(t<2.6){X=776-30*(t-1.6);Y=556;S=1.18+.08*(t-1.6);hy=300}
 else if(t<3.6){S=1.94+.14*E(t,2.8,3.22);X=536;Y=798;hy=403}
 else if(t<5.2){S=.97+.1*(t-3.6);X=797+28*sin((t-3.6)*2.1);Y=523;hy=272}
 else if(t<6){S=1.69;X=434-74*(t-5.2);Y=539;hy=366}
 else if(t<9.05){X=800-199*E(t,6.41,8.92);S=1.1+.2*E(t,7.11,9);Y=558;hy=304}
 else if(t<10.55){S=2.69+.135*E(t,9.05,10.55);X=1010;Y=893;hy=451}
 else if(t<11.63){S=1.65+.08*E(t,9.05,11.63);Y=658;X=667;hy=391}
 else if(t<13.56){let z=E(t,11.63,12.92);S=mix(1.34,.83,z);X=mix(710,911,z);Y=mix(593,563,z);hy=342-111*z}
 else {X=838+32*sin(t*4)+680*E(t,16.52,17.92);Y=544;S=1.05-.23*E(t,13.6,16.8);hy=259}
 Y+=S*(6*sin(t*3.4)+run*5*sin(9*t)+9*bell(t,8.89,.1));
 let tilt=.018*sin(t*3.2)+.026*run*sin(9*t)+.042*bell(t,8.65,.18)-.044*bell(t,8.94,.11)-.064*u;
 sea(t,travel,hy);
 if(t<7.7){
 let x=ramp(t,1.6,-623,2.6,-374,3.61,-550,4.62,-472,5.35,-431,6,-437,6.82,-319);
 let r=1-.96*E(t,6.39,7.03);
 let xx=X+x*S,yy=Y+13*sin(5*t);
 if(t<7.04)fin(xx,yy,r*S*.96,t,1);
 if(t>6.49){save();fade(1-E(t,7,7.61));spray(xx,yy,1.2,t,1.85);ripple(xx-40,yy,t,95,5);back()}
 }
 if(t>11.55){
 let z=E(t,11.64,12.8);
 let fx=X-S*(667+35*sin(t*5)*run)+130*E(t,16.62,18),fy=Y-62*S;
 save();fade(E(t,11.56,12.42)*.62);
 move(fx,fy+26,0,S);
 d('M-511 8 Q-412 -60 -61 -41 Q298 -32 472 31 Q460 58 195 66 L28 152 67 72 Q-184 81 -370 39Z','#052949a8');
 for(let i=0;i<15;i++) oval(-336+50*i,26+12*sin(2*t+i),18+12*sin(2*t+i),1.6,'#76eddf47');back();back();
 let sc=3.63*S*z;
 if(sc>.01)fin(fx,fy,sc,t,.56+.42*run);
 }
 if(t>=7.4&&t<9.05){
 let k=sat((t-8.12)/.77),x=X+S*(-357+226*k),rise=E(t,7.65,8.15);
 let y=Y+S*(309-98*rise-253*k-173*4*k*(1-k)-131*tilt*k);
 save();c.beginPath();c.rect(-5,-5,1300,Y+12);c.clip();drawMarkiss(x,y,t,.23*sin(TAU*k)+tilt*k,S);back();
 if(t<8.95){save();fade(E(t,7.64,8.12)*(1-E(t,8.47,8.95)));wakes(X-354*S,Y+3,S*.8,t,.39+1.35*bell(t,8.31,.2));back()}
 }
 move(X,Y,tilt,S);raft(t,run);
 if(t>=9.05)drawMarkiss(-131,-42,t);
 const a=actor(t);
 foregroundWater(t,run);
 if(a.blade[1]>-6){
 let xx=a.b[0]+(a.blade[0]-a.b[0])*sat((12-a.b[1])/(a.blade[1]-a.b[1]));
 save();fade(sat((a.blade[1]+6)/25));wakes(xx,13,.44+run*.27,t,run*.95);back()}
 back()
 if(t>13.56){for(let i=0;i<23;i++){let x=wrap(i*242-1060*t,1550)-170,y=90+wrap(i*117,572);if(x>401&&x<1080)continue;oval(x,y,26+37*(1+sin(i)),1.2,'#fffada85')}}
 if(t>17.15){let sy=720-920*E(t,17.15,17.82);for(let j=0;j<2;j++){let p=new Path2D();p.moveTo(-2,735);for(let i=-2;i<1300;i+=5)p.lineTo(i,sy+59*j+54*sin(i*.009+t*7)+41*cos(i*.017+t*11));p.lineTo(1290,735);p.closePath();paint(p,j?'#116684':'#b0fdef')}}
}
function init(width=1920){
 W=width;H=width*9/16;canvas=createCanvas(W,H);use(canvas.getContext('2d'));landscape();c.scale(W/1280,W/1280)
}
function render(t){
 save();film(t);back();
 for(let j=0;j<2;j++)for(let i=0;i<2;i++)draw('grain',i*640,j*360);
 return canvas
}
module.exports={init,render,pose,elbow,catPose};
if(require.main===module){
 const fs=require('fs');const [mode,w,...times]=process.argv.slice(2);
 init(+w||1920);
 if(mode==='stills'){for(let t of times)fs.writeFileSync('still'+t+'.jpg',render(+t).toBuffer('image/jpeg',95))}
 if(mode==='pipe'){
 const fps=+(times[0]||60);
 (async()=>{for(let frame=0;frame<18*fps;frame++){
 let pixels=render(frame/fps).data();if(!process.stdout.write(pixels))await new Promise(r=>process.stdout.once('drain',r));
 }})()}
}
