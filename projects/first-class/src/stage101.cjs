const {articulatedRig:rig,footprints,leap,camera,plan}=require("../../../library/animations/adventure.cjs"),story=require("./story.json");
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
function box(x,y,w,h,r,f,l,b){let p=new Path2D();p.roundRect(x,y,w,h,r);paint(p,f,l,b)}
function word(x,y,s,size,col,limit=1e3){c.font='bold '+size+'px "DejaVu Sans", "Arial", sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(s,x,y,limit)}
const hero=require('./cast.json')
function light(x,y,s){
 move(x,y,0,s)
 d('M-100 0 Q-76 -42 -26 -41 L-17 -98 L17 -98 L23 -34 Q49 -34 64 -18 L86 0Z','#414970');
 d('M-16 -96 L15 -96 L21 -38 L-22 -38Z','#f2d1aa')
 d('M-18 -81 L16 -81 L18 -67 L-19 -67Z','#cf594d');rect(-19,-104,38,9,ink)
 rect(-12,-123,24,19,ink);rect(-9,-119,18,14,'#fff1a7');d('M-20 -123 L0 -140 L20 -123Z',ink)
 glow(0,-112,36,'#ffe074af');back()
}
function bg(){
 const hy=H*.475;seed=77
 cache('port',W,H,()=>{
  rect(0,0,W,H,grad(0,hy,'#264670','#4999ae','#ffcb9c','#ff9469'))
  let sx=W*.665
  glow(sx,hy-105,380,'#ffec95cd');oval(sx,hy-97,107,107,'#ffe58455');oval(sx,hy-97,89,89,'#fff7b2')
  for(let i=0;i<5;i++)oval(sx,hy-53+11*i,100-4*i,2+i*.45,'#ffa462aa')
  cloud(32,hy-188,.88);cloud(W-28,hy-151,.59);cloud(W*.42,hy-276,.32)
  cloud(W*.8,hy-428,.65)
  for(let i=0;i<52;i++)oval(rand()*W,rand()*hy,12+rand()*74,.35+rand()*.94,'#ffd8916e')
  for(let j=0;j<3;j++){
   let x=-30;while(x<W+90){
    const h=(.24+abs(x/W-.58))*(95+rand()*165)*(1-j*.16)
    move(x,hy+.2,0,1);c.scale(1,h/165)
    d('M-140 2 L-86 -28 L-60 -90 L-46 -99 L-24 -160 L-6 -163 L25 -128 L42 -70 L62 -99 L75 -85 L99 -28 L150 2Z',['#ce7780','#905b7a','#4e5379'][j])
    d('M-6 -163 L25 -128 L42 -70 L30 -68 L-4 -139 L-14 -113Z',x>sx?'#45496a90':'#ffb37d77');back()
    x+=113+rand()*156
   }
  }
  for(let i=0;i<W*.16;i++){
   let x=rand()*W,h=(15+rand()*66)*min(1,abs(sx-x)/230+.1)
   rect(x,hy-h,22,h,'#384866')
   for(let j=0;j<4;j++)rect(x+3+j*5,hy-h+5,2,3,rand()>.42?'#ffc981':'#905676')
  }
  d('M0 '+hy+'q 60 -126 204 0','#293955');palm(59,hy-26,.96,.23,'#283957');palm(32,hy-32,.67,-.23,'#283957')
  light(W*.876,hy,.88)
  rect(0,hy,W,H-hy,grad(hy,H-hy,'#fa9b77','#528198','#1895a2','#095379','#092541'))
  for(let j=0;j<230;j++){
   let x=rand()*W,y=hy+rand()**1.8*(H-hy)
   oval(x,y,7+rand()*48,.55+rand()*2,j%2?'#80eff34d':'#082b473a')
  }
  for(let j=0;j<145;j++){
   let v=rand(),x=sx+(rand()-.5)*(69+90*v),y=hy+(H-hy)*v**1.5
   oval(x,y,rand()*51+6,.6+3*v,'#ffcd849f')
  }
 },1.5)
}
function bay(t,drift){
 const hy=H*.475
 draw('port',0,0)
 for(let j=0;j<4;j++){
  const x=wrap(180+j*68-32*t,W+200)-100
  move(x,hy-190+j*18+12*sin(2*t+j),.06,.53+j*.07)
  let v=14*sin(4*t+j)-6
  d('M-25 '+v+' Q -8 -9 0 0 Q 7 -8 26 '+v+' Q 9 -5 0 5 Q-11 -5 -25 '+v,ink);back()
 }
 seed=43
 for(let j=0;j<60;j++){
  let v=rand(),y=hy+v*v*(H-hy),x=wrap(rand()*W+21*sin(j+t)-drift*.15,W)
  oval(x,y,rand()*40,1+v*1.6,'#a4f6e675')
  save();fade(.5+sin(3*t+j)*.5);oval(.665*W+70*sin(j)+13*sin(t+j),y,7+24*rand(),1+v*2,'#fff4af');back()
 }
}
function head(h,x,y,ang,o,t){
 move(x,y,ang)
 let {look=.6,shock=0,mad=0,smile=0,blink=0,dy=0}=o
 d('M -56 -26 C-63 25 -45 53 6 52 Q57 51 58 2 L55 -33Z','#101d32',ink,5)
 d('M-54 -19 Q-54 42 -10 46 Q-41 38 -34 -19Z','#2e4364')
 const a=look*16+5
 move(a,dy)
 for(let i of [-1,1]){
  const ex=17*i
  let v=(1-blink)*(13+6*shock-4*mad)
  if(v<2)d('M'+(ex-9)+' 9q9 8 18 0',null,snow,4)
  else {
   oval(ex,6,7+5*shock,v,snow)
   if(shock>.1){save();fade(shock);oval(ex+look*4,5+dy*.5,3.8,6,ink);back()}
   if(mad>.02){move(ex,-6,-i*(.5*mad));line([[-11,0],[11,0]],ink,6);line([[-8,0],[8,0]],h.coat,2.4);back()}
  }
 }
 if(shock>.45){oval(1,30,4+4*shock,3+6*shock,'#090f23','#784860',2);oval(2,34,4,2,'#f77d6e')}
 else if(mad>.5)d('M-9 30 L7 26 L11 32 L-8 34Z',snow)
 else d('M-9 29 q10 '+(smile*16-3)+' 19 '+(-smile*4),null,snow,3.2)
 back()
 if(h.hat==='rain'){
  d('M-59 -15 L-45 -65 Q-28 -85 26 -68 Q48 -66 49 -52 L61 -17Z',grad(-69,63,h.lit,h.coat,'#f48b12'),ink,5)
  d('M-45 -59 Q-23 -72 -5 -69 Q-34 -55 -32 -28 L-53 -27Z','#ec8b14')
  d('M-54 -28 Q0 -42 56 -30 L62 -14 L-60 -14Z','#43aba9',ink,4)
  d('M-76 -1 Q-78 -17 -53 -21 Q20 -41 74 -16 Q91 -3 74 -5 Q-2 -15 -67 1Z',gold,ink,5)
  d('M-67 -6 Q-37 -25 44 -18 Q-28 -20 -67 -6Z','#fff7ad')
  oval(-33,-32,11,11,cherry,ink,3);line([[-37,-36],[-29,-28]],snow,3);line([[-29,-36],[-37,-28]],snow,3)
 } else {
  d('M-58 -19 Q-69 -52 -35 -71 Q22 -91 53 -51 Q65 -33 57 -13Z',h.coat,ink,5)
  for(let i=-2;i<3;i++)d('M -12 -72 Q '+(i*22)+' -63 '+(i*21)+' -20',null,h.dark,3)
  oval(-21,-74,15,15,'#ff9348',ink,4)
  d('M-63 -31 Q-10 -40 58 -29 Q67 -28 62 -4 Q58 1 43 -3 Q-12 -12 -56 0 Q-66 1 -63 -31',grad(-33,34,h.lit,h.coat,h.dark),ink,5)
  for(let i=-5;i<6;i++)line([[i*10,-27+i*i*.15],[i*10+1,-13+i*i*.23]],'#0c647c80',3)
  box(11,-30,23,21,3,snow,ink,2.6);line([[16,-16],[22,-23],[28,-16]],cherry,3.5)
 }
 if(shock>.32){save();fade(shock);for(let i=-1;i<=1;i++){move(78,-12+i*16,i*.53);line([[0,0],[15*shock,0]],ink,7);line([[0,0],[15*shock,0]],snow,3);back()}back()}
 back()
}
function hand(pt,h,r=0){
 move(...pt,r);box(-13,-12,28,25,10,h.glove,ink,4)
 line([[-7,-6],[2,-7]],snow,2.2);line([[2,3],[11,2]],ink,2.5);back()
}
function scarf(h,t,v){
 for(let i=1;i>=0;i--){
  let p=new Path2D()
  for(let j=0;j<=32;j++){
   let f=(j>16?32-j:j)/16
   let y=f*(42-52*v+18*i+sin(t*5-6*f+i)*10)+(j>16?8:-8)
   p.lineTo(-f*(55+54*v-i*15),y)
  }p.closePath();paint(p,i?'#ac4247':h.scarf,ink,4)
 }
}
let observer
function actor(id,x,y,t,o={}){
 const h=hero[id],s=h.size,f=o.face||1
 move(x,y);c.scale(f*s,s)
 const v=o.move||0,pose=rig({...o,clock:o.clock??t,idle:o.idle??4*v})
 observer?.({id,x,y,t,f,s,o,pose})
 const {waist:w,neck:a,legs,arms}=pose
 for(const [i,l] of legs.entries()){
  line([l.root,l.joint,l.end],ink,19);line([l.root,l.joint,l.end],i?'#293954':'#223050',9)
  move(...l.end,l.angle)
  d('M-11 -15 L9 -15 L12 -5 Q32 -8 29 9 L-14 9 Z',i?'#275272':'#1f3651',ink,4)
  line([[-12,8],[26,8]],i?h.lit:'#7090a2',3);line([[-7,-10],[5,-10]],h.coat,3);back()
 }
 function limb(i){
  let l=arms[i],c1=i?h.coat:h.dark
  line([l.root,l.joint,l.end],ink,23);line([l.root,l.joint,l.end],c1,14)
  if(i)line([[l.root[0],l.root[1]-3],[l.joint[0],l.joint[1]-3]],h.lit,3)
  if(i&&o.prop)o.prop(l.end)
  hand(l.end,h,0)
 }
 if(!o.forward)limb(0)
 move(...w,o.lean??.23*v)
 box(-26,-62,56,71,14,h.coat,ink,5)
 d('M-21 -48 Q-12 1 23 -4 L23 3 L-21 4Z',h.dark)
 line([[13,-48],[13,4]],ink,3);line([[18,-47],[18,-13]],h.lit,3)
 box(-16,-23,18,11,2,h.dark,ink,2)
 move(-15,-53);scarf(h,t,v);back()
 box(-31,-65,65,21,9,h.scarf,ink,4);back()
 head(h,a[0]+5+v*9,a[1]-50,(o.angle||0)+.025*v*sin(t*12),o,t)
 if(o.forward)limb(0)
 limb(1)
 back()
 return pose
}
function caseArt(x,y,angle,lid=0,claw=0){
 move(x,y,angle)
 // Origin on grip. Lid rotates away from camera.
 move(0,27);c.scale(1,1-lid*.55);move(0,-27)
 box(-25,-4,50,31,9,'#744331',ink,5);box(-15,6,30,17,5,'#ffbd67',ink,3)
 box(-74,16,148,34,9,'#d64621',ink,5)
 box(-70,19,140,11,5,'#ffb33b');back();back()
 if(lid>0)box(-72,38,144,26+37*lid,8,'#412841',ink,4)
 box(-74,43,148,62,7,grad(43,60,'#ff9650','#f4552c','#c23c2e'),ink,5)
 for(let i of [-1,1]){
  box(i*49-7,44,14,61,1,'#763b3f',ink,3);box(i*49-9,43,18,16,3,'#ffdb68',ink,3)
  line([[i*49-3,50],[i*49+3,50]],ink,2.2)
  box(i*65-9,88,18,18,4,'#7c3e3a',ink,3)
 }
 move(-16,73,-.26);box(-22,-15,44,30,1,'#28b5b3',snow,3)
 oval(6,-6,5,5,'#ffde5b');d('M-21 13 L-9 -4 L-1 6 L8 0 L21 13Z','#1d4265');back()
 oval(22,79,12,12,gold,snow,3);line([[16,79],[20,83],[27,74]],ink,3)
 if(claw>0){
  move(25,42-.8*claw,.12,claw)
  d('M0 4 Q-27 -17 -12 -28 L-2 -15 L3 -33 Q26 -16 0 4Z','#f34832',ink,3)
  back()
 }
 back()
}
function crab(t,k,wave){
 move(0,48-k*65,0,max(.01,k))
 for(let i of [-1,1]){
   move(0,0);c.scale(i,1)
   const a=i===1?wave:0
   line([[32,23],[55,13],[71,-10-31*a]],ink,14);line([[32,23],[55,13],[71,-10-31*a]],'#d93729',7)
   move(71,-10-31*a,-.62+a*.85)
   d('M0 7 Q-29 0 -19 -28 L-4 -15 L-6 -42 Q35 -23 20 -3 Q8 10 0 7Z','#ff5231',ink,4)
   d('M1 -35 Q25 -24 20 -12 Q13 -23 3 -23Z','#ffb475');back();back()
 }
 oval(0,12,49,33,'#f44529',ink,4);oval(-9,2,33,16,'#ff8040')
 line([[-20,-1],[-25,-18]],ink,10);line([[20,-1],[25,-18]],ink,10)
 for(let i of [-1,1]){
  oval(i*23,-17,13,16,snow,ink,3);oval(i*23-4,-17,6,9,ink)
 }
 const shade=E(t,1.3,1.67)
 move(0,-49+31*shade,-.04,shade||.0001)
 line([[-54,-9],[54,-9]],ink,7)
 for(let i of [-1,1]){
  box(24*i-20,-10,40,29,9,ink,ink,3)
  line([[24*i-14,6],[24*i-3,-5]],'#67d2cf',3);line([[24*i-5,8],[24*i+7,-4]],'#67d2cf',2)
 }
 back()
 d('M-13 18 Q2 35 19 15 Q7 34 -5 26 Z',snow,ink,3)
 back()
}
function pole(x,y,t){
 move(x,y)
 box(-19,-94,38,303,7,'#8e4f43',ink,5)
 line([[-10,-80],[-10,120]],'#df9557',4)
 for(let i=0;i<4;i++){move(0,-64+i*9,.11);box(-24,-5,48,10,5,'#e5bf74',ink,2.7);back()}
 back()
}
function pier(start,stop,travel,hole=false,fracture=0,front=false){
 let k=wrap(-travel,84), k2=wrap(-travel,336)
 if(!front){
  for(let x=k2-2352+(hole?144:0);x<stop;x+=336)if(x>=start+30){
    rect(x,29,48,750,ink);rect(x+5,29,36,750,'#663f42');rect(x+8,29,6,750,'#c27a4d')
    for(let i=0;i<3;i++)box(x-4,106+12*i,56,11,3,'#b57650',ink,3)
    if(!hole||x>=105||x<-350){line([[x+19,200],[x+min(220,stop-x-9),43]],ink,35)
     line([[x+19,200],[x+min(220,stop-x-9),43]],'#774240',24)}
  }
  rect(start,-11,stop-start,65,ink)
  for(let x=k-2772;x<stop;x+=84)if(x>=start-84){
   let a=max(start,x),b=min(x+84,stop)
   if(hole&&abs(x+42)<100)continue
   box(a,-8,b-a,46,3,grad(-13,50,'#ffdc87','#ef9354','#aa553d'),ink,3)
   line([[a+2,1],[b-2,1]],'#ffe0a2',3)
   oval(a+10,23,3,3,ink)
   if(b-a>40)line([[a+19,15],[b-16,16]],'#ab5c41',2)
  }
  if(hole){
    box(-83,-10,166,60,4,'#18243b')
    for(let i of [-1,1]){
     move(i*84,0);c.scale(-i,1);c.rotate(1.37*fracture)
     d('M0 -9 L79 -9 L91 5 L74 10 L83 27 L70 36 L0 36Z','#d17945',ink,4)
     line([[3,-4],[79,-4]],'#ffd477',5);line([[8,11],[62,11]],'#a84e40',4);back()
    }
   if(fracture>0)for(let i of [-1,1]){
    move(i*84,0);c.scale(-i,1)
    d('M-3 -8 L31 -8 L25 0 L40 8 L-3 15Z','#ec9b5b',ink,3)
    line([[0,-5],[27,-5]],'#ffdd94',3);back()
   }
  }
 }else{
  box(start,40,stop-start,24,2,'#833c34',ink,5)
  line([[start+2,45],[stop-2,45]],'#d27743',3)
  for(let x=k-2352;x<stop;x+=168)if(x>start)oval(x,53,4,4,'#efbc65',ink,2)
 }
}
function ferry(x,y,s,t,bag=false){
 move(x,y,0,s)
 for(let j=0;j<4;j++){
  const q=wrap(t*.53+j*.25,1)
  save();fade(.64*(1-q));oval(365-q*182,-240-q*158,29+q*58,26+q*34,snow);back()
 }
 box(328,-234,75,92,8,'#dc4642',ink,5)
 box(323,-249,85,25,4,ink);rect(331,-201,69,18,snow)
 line([[494,-176],[494,-290]],ink,6)
 d('M494 -290 L440 -266 L494 -251Z',cherry,ink,4)
 d('M222 0 L222 -124 L308 -124 L323 -168 L523 -168 L558 -107 L605 -107 L633 0Z',snow,ink,6)
 box(302,-181,239,19,4,'#e7452b',ink,5)
 for(let j=0;j<4;j++){
  box(334+j*48,-151,37,35,3,'#204569',ink,4)
  d('M'+(339+j*48)+' -147 l17 1 l-17 16 Z','#59adae')
 }
 for(let j=0;j<7;j++)oval(260+50*j,-58,15,15,'#205577',ink,5)
 for(let j=0;j<5;j++)line([[15+j*46,-2],[15+j*46,-51]],ink,5)
 line([[15,-51],[226,-51]],ink,6)
 d('M0 -8 H512 L533 -31 H754 Q728 71 660 98 H79 Q21 94 0 -8Z','#173459',ink,6)
 d('M4 -7 H512 L533 -31 H752 L745 -13 H538 L519 8 H10Z',cherry)
 d('M14 13 H522 L543 -7 H742 L739 0 H544 L524 20 H18Z',snow)
 for(let j=0;j<5;j++)oval(155+75*j,53,13,13,'#6dadbd',ink,5)
 for(let j of [82,585]){
  oval(j,41,33,33,snow,ink,5);oval(j,41,13,13,'#12324c',ink,4)
  for(let i=0;i<4;i++){move(j,41,i*PI/2);box(-8,-33,16,19,1,cherry);back()}
 }
 box(-19,-11,53,14,2,'#fec747',ink,3)
 for(let i=0;i<4;i++)line([[-16+i*13,1],[-9+i*13,-10]],ink,5)
 if(bag){move(116,-10,0,1);caseArt(0,-106,0);back()}
 for(let j=0;j<26;j++)oval(15+j*29,98+sin(j+t*5)*4,37,5+4*sin(2*t+j),'#ddfff3')
 back()
}
let shots=require('./board101.json').shots, Q=Object.fromEntries(require('./board101.json').events.map(e=>[e.id,e.at]))
const cueLocal={grip:.42,pull:.61,lift:1.65,letGo:1.99,ground:2.42}
const B=(t,...centers)=>max(...centers.map(u=>bell(t,u,.051)))
function shadow(x,y,s=1){oval(x,y-2,58*s,7,'#3b1b387d')}
const hScale=id=>hero[id].size
function luggage(clock) {
 const angle=.215+.128*sin(TAU*clock/.52)
 const hand=[-45+8*cos(clock*12),-141+3*sin(clock*12)]
 return {angle,hand}
}
function approach(l){
 // Integrate a linear deceleration from 360 to rest over the last .35s.
 const u=clip01((l-.37)/.35),distance=360*(min(l,.37)+.35*u*(1-u/2))
 return {x:-71-196.2+distance,v:1-u,clock:distance/360,steps:footprints(distance,196.2,5,29)}
}
function toss(l){
 const out=E(l,1.22,2.1),a=E(l,.71,1.22)
 return {hx:-43+103*a-68*out,hy:-142-8*a+8*sin(a*PI)+95*out,
   angle:.30-.65*a,lean:.25-.33*bell(l,.72,.24)+.19*bell(l,1.34,.27),bend:.31*bell(l,.82,.22)}
}
function runID(id,x,t,clock,extra={}){
 let carry=id==='pip'&&extra.bag!==false,prop=luggage(clock)

 let o={move:1,speed:360/hScale(id),clock,look:1,mad:.94,lean:.34,...extra}
 if(carry){
  o.hands=[null,prop.hand];o.rolls=[0,PI]
  o.prop=pt=>caseArt(...pt,prop.angle,0,extra.claw||0)
 }
 shadow(x,0,1-.6*(o.air||0));actor(id,x,extra.y||0,t,o)
}
function grab(l){
 const r=E(l,cueLocal.pull,cueLocal.lift),p=E(l,cueLocal.lift,cueLocal.ground),load=bell(l,.58,.18),land=bell(l,2.44,.115)
 const px=135,py=0,kx=-7*r-144*p,ky=133-162*r+29*p-leap(p,41)
 const po={lean:.82-.61*r+.06*load,bend:.91*(1-r)+.15*load,shift:7-15*r+6*p,stance:24,face:-1,idle:0,look:1,dy:4,angle:.16,mad:.9*(1-p),smile:p,forward:true}
 const ko={air:leap(p,.61),lean:.10*r-.22*land,bend:.52*land,idle:0,look:1,dy:-4,angle:-.1,shock:1-.78*p,smile:p,elbows:[-1,1],forward:true}
 const a=rig(po).arms[0].root,b=rig(ko).arms[0].root,s=hero.kit.size
 const A=[px-a[0],py+a[1]],D=[kx+b[0]*s,ky+b[1]*s]
 const at=[mix(A[0],D[0],.52),mix(A[1],D[1],.52)],reach=E(l,0,cueLocal.grip)*(1-E(l,cueLocal.lift,cueLocal.letGo))
 const right=[(at[0]-kx)/s,(at[1]-ky)/s]
 const fixed=[(82-kx)/s,(-6-ky)/s]
 po.hands=[[px-at[0],at[1]],null];po.weights=[reach,0]
 ko.hands=[[mix(fixed[0],right[0],reach),mix(fixed[1],right[1],reach)],[(-82-kx)/s,(-6-ky)/s]]
 ko.weights=[1-E(l,1.65,2.11),1-E(l,.65,1.12)]
 if(l>cueLocal.lift){
   // Coast from the last shared contact in each actor's local space.
   const last=grab(cueLocal.lift)
   const arc=leap(p,1)
   po.hands[0]=last.po.hands[0]
   ko.hands[0]=[last.ko.hands[0][0]+6*arc,last.ko.hands[0][1]-22*arc]
   ko.hands[1]=[-72,-85-37*arc];ko.weights=[1-E(l,1.87,2.52),arc*.8]
 }
 return {px,py,kx,ky,po,ko,reach,at}
}
function action(s){
 const {name,t,u}=s,l=t-s.start/tl.fps
 if(['listen','decide'].includes(name)&&!(t>=Q.insert&&t<Q.back)){
   pier(-1200,173,0);pier(-1200,173,0,false,0,true)
 }
 const deck=(f=false)=>pier(-1400,1400,0,true,1,f)
 switch(name){
 case 'carry':{
   pier(-1400,1400,360*l)
   runID('pip',0,t,t,{claw:E(t,Q.claw,Q.claw+.24)*(1-E(t,Q.hide-.21,Q.hide))});break
 }
 case 'last':{
   ferry(39,112+3*sin(t*4),.36,t)
   pole(-85,12);rect(-97,-276,24,280,ink);rect(-91,-271,12,270,'#9b5942')
   move(-85,-162,.028*sin(t*3))
   box(-115,-52,230,110,12,ink,ink,4)
   box(-109,-46,218,98,8,'#14344a','#ffdf8a',3)
   word(0,-17,'LAST FERRY',28,'#fff5d8',192)
   word(-30,20,'18:00',32,'#ffb73a',112)
   d('M37 14 L60 14 L60 5 L82 21 L60 37 L60 28 L37 28Z',gold)
   back()
   move(-85,-299);oval(0,0,72,72,ink,ink,4);oval(0,0,62,62,snow)
   for(let j=0;j<12;j++){move(0,0,PI*j/6);line([[0,-55],[0,-48]],ink,4);back()}
   line([[0,0],[0,35]],ink,8)
   move(0,0,-.17*(1-E(l,1.22,1.41)));line([[0,9],[0,-49]],cherry,5);back()
   oval(0,0,7,7,ink);back()
   pier(-1200,49,0);pier(-1200,49,0,false,0,true)
   break
 }
 case 'hurry':{
   const drift=360*l
   for(let j=0;j<4;j++)pole(500*j+315-drift,0)
   pier(-1800,1800,drift)
   runID('kit',-118,t,l+.29,{blink:B(l,.55,2.6)})
   runID('pip',110,t,l,{blink:B(l,1.12,2.55)})
   pier(-1800,1800,drift,false,0,true)
   break
 }
 case 'jump':{
   pier(-1500,1500,0,true,0)
   const x=(l-.83)*360,g=leap((t-Q.takeoff)/(Q.land-Q.takeoff),1)
   runID('pip',x,t,l+3.1,{y:-g*105,air:g,angle:.13*g})
   for(let i=0;i<2;i++)d('M'+(-45+78*i)+' -6 l14 10 -18 6 22 17',null,ink,3)
   pier(-1500,1500,0,true,0,true)
   break
 }
 case 'fall':{
   const catchEdge=E(t,Q.breakBoard,Q.breakBoard+.30)
   const p=E(t,Q.breakBoard,Q.breakBoard+.14),q=E(l,.68,1),y=128*q+7*bell(l,1.03,.095)
   pier(-1500,1500,0,true,p)
   save();fade(1-p);for(let i=0;i<2;i++)d('M'+(-45+78*i)+' -6 l14 10 -18 6 22 17',null,ink,3);back()
   const x=min(0,(l-.68)*360)
   actor('kit',x,y,t,{speed:360/.92,move:1-p,clock:l+.11,lean:.25*(1-p),mad:1-p,shock:p,look:1-p,dy:-4*p,blink:B(l,1.09),
     forward:true,elbows:[-1,1],hands:[[82/.92,-(134+y-128*q)/.92],[-82/.92,-(134+y-128*q)/.92]],weights:[catchEdge,catchEdge]})
   for(let j=0;j<13;j++){
    const s=(l-.66)*(1.02+.14*sin(j))
    if(s>0&&s<.67){move((j%2?1:-1)*(51+198*s*(1+.44*cos(j*2.7))),-335*s*(1+sin(j)*.45)+760*s*s,13*s+j);box(-7,-3,14,6,2,'#de8557',ink,2);back()}
   }
   pier(-1500,1500,0,true,p,true)
   break
 }
 case 'throw':{
   let boat=76+47*(1-exp(-(max(0,l-1.42)**2)))
   let dy=2*sin(4*l)
   ferry(boat,dy,1,t)
   pier(-1450,0,0)
   const brake=approach(l),{x,v,steps,clock}=brake
   const release=Q.release-s.start/tl.fps,g=clip01((t-Q.release)/(Q.landBag-Q.release))
   const {hx,hy,angle,lean,bend}=toss(l)
   let pose=actor('pip',x,0,t,{move:v,clock,steps,lean,bend,hands:[null,[hx,hy]],weights:[0,1-E(l,1.31,1.99)],rolls:[0,PI*(1-E(l,.69,1.16))],mad:1-E(l,2.18,2.5),smile:E(l,2.23,2.44),
     prop:l<release?pt=>caseArt(...pt,angle):null})
   if(l>=release){
    const j=clip01((l-2.29)/.29),k=clip01((l-2.58)/.19)
    const yy=mix(toss(release).hy,dy-112,g)-164*leap(g,1)-23*leap(j,1)-5*leap(k,1)
    caseArt(mix(-71+toss(release).hx,boat+116,g),yy,-.35*(1-g)+.3*sin(PI*g)+.11*sin(j*2*PI)*(1-j))
   }
   pier(-1450,0,0,false,0,true);break
 }
 case 'listen':{
   let q=E(t,Q.hear,Q.hear+.15)
   actor('pip',0,0,t,{lean:.3-.44*q,bend:.66*(1-q),angle:.15-.29*q,look:1-2*q,shock:q*.85,smile:1-q,blink:B(l,.55),dy:3*q});break
 }
 case 'hold':{
   deck()
   actor('kit',0,128+8*sin(l*5),t,{shock:.83,dy:-5,look:.72,lean:0,idle:0,blink:B(l,.63),forward:true,elbows:[-1,1],hands:[[82/.92,-(134+8*sin(l*5))/.92],[-82/.92,-(134+8*sin(l*5))/.92]]})
   deck(true)
   
   break
 }
 case 'decide':{
   if(t>=Q.insert&&t<Q.back){
     // Match the toss geography. The open stern, striped lip and toe are in one shot.
     const boat=140+30*(t-Q.insert),dy=2*sin(t*4)
     ferry(boat,dy,1,t,true)
     pier(-1200,0,0)
     actor('pip',-56,0,t,{lean:.17,bend:.25,look:1,shock:.55})
     pier(-1200,0,0,false,0,true)
     break
   }
   const look=ramp(t,0,-1,Q.lookAcross,-1,Q.insert-.03,1,Q.back,1,Q.back+.12,-1)
   const v=E(l,1.15,1.38)
   actor('pip',0,0,t,{shock:(1-v)*.84,look,dy:1-3*look,lean:-.08,blink:B(l,1.115),mad:v,angle:-.09+.14*v,bend:.35*E(l,1.51,1.7)})
   break
 }
 case 'return':{
   pier(-1400,1400,-236*l)
   runID('pip',108-124*l,t,l,{face:-1,bag:false,angle:.04})
   pier(-1400,1400,-236*l,false,0,true);break
 }
 case 'help':{
   let {px,py,kx,ky,po,ko}=grab(l)
   deck();shadow(px,0);if(l>2.21)shadow(kx,0)
   actor('kit',kx,ky,t,{...ko,blink:B(l,.85,2.25)})
   actor('pip',px,py,t,{...po,blink:B(l,.79,2.49)})
   deck(true);break
 }
 case 'leave':{
   ferry(286+58*l+27*l*l,4*sin(3*t),1,t,true)
   move(-200,0);pier(-1400,200,0,true,1);back()
   for(let i of [1,0]){
    const x=-65-i*258
    shadow(x,0);actor(i?'kit':'pip',x,0,t,{lean:.23-.16*E(l,0,2),angle:.04,look:1,shock:.35,dy:4,blink:B(l,.36+i*.42,2.48+i*.13)})
   }
   move(-200,0);pier(-1400,200,0,true,1,true);back()
   break
 }
 case 'friends':{
   let r=E(l,.47,.65),p=E(t,Q.smile,Q.smile+.29),ding=E(l,1.71,1.9)
   move(0,0);pier(-1400,220,0,true,1);pier(-1400,220,0,true,1,true);back()
   actor('kit',-114,0,t,{angle:-.26*p,look:.89,smile:p,dy:3-6*p,blink:B(l,.6,1.31),shock:.7*ding})
   actor('pip',114,0,t,{angle:.07-.13*p,look:1-2*r+2*ding,smile:p,dy:4,blink:B(l,.45,1.14),shock:.7*ding})
   break
 }
 case 'crab':{
   const k=E(l,.88,1.1),f=E(t,Q.reveal,Q.reveal+.29),q=E(l,2.24,2.53)
   move(0,4*sin(3*t),.013*sin(2*t))
   rect(-600,-9,1200,40,snow);rect(-600,10,1200,154,'#213754')
   rect(-600,3,1200,9,cherry);line([[-600,-10],[600,-10]],ink,4)
   for(let i=-5;i<=5;i++)line([[i*101,-2],[i*101,-104]],ink,6)
   line([[-700,-104],[700,-104]],ink,7)
   oval(0,-8,97,5,'#56324e89')
   move(0,-115,(.061*bell(l,.4,.12)-.065*bell(l,.64,.14))*(1-k))
   if(q>0){
    move(42,72,-.34)
    line([[0,0],[0,-235*q]],ink,5)
    move(0,-235*q,0,q+bell(l,2.56,.075)*.11)
    d('M-105 33 Q-71 -26 0 -26 Q76 -24 105 33 Q80 22 52 38 Q30 22 0 38 Q-30 22 -52 38 Q-80 22 -105 33Z',cherry,ink,4)
    d('M0 -24 Q-43 -17 -53 34 Q-30 22 0 36Z M0 -22 Q45 -18 53 34 Q78 21 102 30 Q62 -25 0 -22Z',snow)
    oval(0,-26,6,6,gold,ink,2);back();back()
   }
   caseArt(0,0,0,k)
   crab(l,f+.12*bell(l,1.39,.075),E(l,2.76,3.05)*(.73+.32*sin(13*l)))
   // front lip hides bottom of crab
   box(-69,44,138,9,3,'#ea6c34',ink,3)
   back();back();break
 }
 default:throw Error('No stage for '+name)
 }
}
function clip01(v){return max(0,min(1,v))}
let format,pixels,tl
function init(mode,width,fps,script=story){
 tl=plan(script.shots,fps)
 let m=camera(mode,width,shots[tl.list[0].name])
 W=m.w;H=m.h;pixels=width;format=mode;canvas=createCanvas(width,m.height);use(canvas.getContext('2d'));c.scale(m.scale,m.scale);bg()
 return tl
}
function frame(i){
 let s=tl.at(i),{cx,cy,zoom}=camera(format,pixels,shots[s.name]),{t,u,name}=s
 let z=zoom*(1+({hurry:-.075,last:.12,hold:.085,listen:.07,decide:.1,leave:-.13,crab:-.22,help:-.09}[name]||0)*SM(u))
 if(format==='portrait'){
   if(name==='jump')cx=-46+265*(s.local-.83)
   if(name==='throw'){cx=-203+282*E(s.local,0,1.86);z=1.19}
   if(name==='fall')cx=-195*(1-E(s.local,0,.68))
 }
 if(t>=Q.insert&&t<Q.back){cx=85;cy=-76;z=format==='wide'?2.02:1.4}
 let shake=name==='fall'?bell(s.local,.77,.13)*7*sin(t*71):0
 const bzoom=({carry:1.55,jump:1.15,fall:1.26,hold:1.32,listen:1.54,decide:1.67,return:1.21,help:1.09,friends:1.48,crab:1.22})[name]||1
 const drift=['hurry','carry','return'].includes(name)?360*s.local:0
 const q=(name==='return'?-1:1)
 const pan=['hurry','carry','return'].includes(name)?1.18:bzoom
 save(); c.translate((W-W*pan)*(.46+q*(['hurry','carry','return'].includes(name)?.43*(2*u-1):0)),(H-H*pan)*.42);c.scale(pan,pan);bay(t,q*drift);back()
 move(W*.5,H*.482+shake,0,z);c.translate(-cx,-cy);action(s);back()
 return canvas
}
function create({tl:timeline}){
 shots=Object.fromEntries(timeline.list.map(s=>[s.name,s]))
 Q=timeline.cues
 const start=timeline.list.find(s=>s.name==='help').start/timeline.fps
 for(const key of Object.keys(cueLocal))cueLocal[key]=Q[key]-start
 init(timeline.mode,timeline.width,timeline.fps)
 return (_,s)=>frame(Math.round(s.t*timeline.fps))
}
module.exports={observe:fn=>{observer=fn},create,init,frame,grab,luggage,toss,approach}
