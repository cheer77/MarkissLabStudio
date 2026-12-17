const {createCanvas,Path2D}=require('@napi-rs/canvas')
const {stage,E,L,pulse,mix}=require('./platform.cjs')
const {PI,sin,cos,min,max,abs}=Math
const n='#0b1634',blue='#41e0d9',orange='#ffc943',cream='#fff4d0',red='#ff594f',mint='#39ffc2'
let c,v,sc,backdrop
const begin=(x,y,r=0,z=1)=>{c.save();c.translate(x,y);if(r)c.rotate(r);if(z!==1)c.scale(z,z)}
const end=()=>c.restore()
function ink(p,f,l,w=4){if(f){c.fillStyle=f;c.fill(p)}if(l){c.lineWidth=w;c.strokeStyle=l;c.stroke(p)}}
function box(x,y,a,b,r,f,l,w){let p=new Path2D;p.roundRect(x,y,a,b,r);ink(p,f,l,w)}
function disc(x,y,a,b,f,l,w){let p=new Path2D;p.ellipse(x,y,a,b,0,0,PI*2);ink(p,f,l,w)}
function line(pts,l,w=3){let p=new Path2D;p.moveTo(...pts[0]);for(let a of pts.slice(1))p.lineTo(...a);ink(p,null,l,w)}
const path=(a,...args)=>ink(new Path2D(a),...args)
function text(a,x,y,h,f,align='center'){c.fillStyle=f;c.font='bold '+h+'px sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillText(a,x,y)}
function wash(y,h,...colors){let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function glow(x,y,r,col){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');box(x-r,y-r,2*r,2*r,0,g)}
function seg(x,y,X,Y,col,w){line([[x,y],[X,Y]],col,w)}
function bolt(x,y,s,col){begin(x,y,0,s);path('M-3 -25 L15 -25 L4 -6 L17 -6 L-9 26 L-3 5 L-15 5Z',col,n,2.4);end()}
function station(){
 box(-160,-62,1120,400,0,wash(-25,219,'#38376e','#d75b8e','#ffb47e'))
 glow(665,56,110,'#ffb25b9c');disc(665,56,31,31,'#ffdf95')
 for(let z=0;z<2;z++)for(let i=-5;i<28;i++){
  const h=55+Math.round(74*(sin(i*164.312+z*.8)*.5+.5)),x=i*35+z*13,y=175-h+z*21
  box(x,y,35,h,0,z?'#25264e':'#504475');seg(x+7,y,x+7,y-14,z?'#242549':'#504475',3)
  for(let k=0;k<4;k++)for(let j=0;j<7;j++)if(sin(245*i+j+23*k)>.09)box(x+4+k*8,y+7+12*j,4,6,.5,j%3?'#85b9eb99':'#ffd78b')
 }
 box(-100,150,1020,128,0,wash(150,120,'#b3d9eb','#6783af','#3e4e71'),n,5)
 box(-100,158,1000,3,0,'#defaff')
 box(-100,166,1000,68,0,n)
 for(let x=-130;x<900;x+=147){
  box(x,171,93,57,6,wash(171,57,'#ffac72','#ffe7a2'))
  path('M'+(x+18)+' 171h17l-26 57H'+x+'v-14Z','#fff2c969')
  for(let j=0;j<2;j++){let q=x+22+j*48;disc(q,204-j*4,9,12,'#844363');disc(q,225-j*2,20,8,'#783957')}
  box(x+99,163,43,107,5,'#506588',n,3)
  for(let j=0;j<2;j++)box(x+103+j*19,171,16,54,4,'#ffd191',n,2)
  seg(x+120,170,x+120,268,n,2)
 }
 box(-150,242,1100,6,0,'#ff785e')
 box(-150,272,1100,225,0,wash(274,184,'#516887','#2e3e66','#141f42'))
 for(let i=-7;i<9;i++)seg(402+i*58,271,402+i*176,490,'#1b2b4a',2)
 for(let y of [281,304,339,386,449]){seg(-100,y,900,y,'#162649',2);seg(-100,y+2,900,y+2,'#90dfff30',1)}
 box(-100,275,1000,5,0,orange)
 for(let x=-90;x<900;x+=11)box(x,276,6,2,1,'#c3845a')
 for(let i=0;i<70;i++){let x=i*157%840,y=290+(i*81%170);seg(x,y,x+3+i%35,y,i%3?'#95ccff27':'#ffb3822e',1.3)}
 for(let x of [-28,167,641,843]){
    box(x-11,-52,22,330,3,'#334569',n);seg(x-4,-20,x-4,188,'#839bbc',2)
    seg(x,60,x-77,-30,n,7);seg(x,49,x+59,-26,n,6)
    box(x-18,237,36,43,4,n);box(x-18,246,36,5,1,orange)
 }
 box(-100,-15,1000,29,1,'#101937')
 for(let x of [190,308])seg(x,12,x,36,n,4)
 box(149,29,193,51,9,'#0e1b36','#5c78a1',3);box(156,35,38,38,5,orange)
 text('7',175,55,26,n);text('23:59',251,55,27,cream)
 line([[312,45],[322,55],[312,65]],orange,4);seg(303,55,321,55,orange,3)
 box(43,83,42,5,2,'#d7faff');glow(64,84,46,'#acffff45')
 box(491,10,89,6,3,'#e1ffff');glow(535,15,54,'#b5faff48')
}
function clock(t){
 begin(405,45)
 disc(0,0,36,36,cream,n,5)
 for(let j=0;j<12;j++){begin(0,0,j*PI/6);seg(0,-29,0,-25,n,2.5);end()}
 seg(0,0,-3,-17,n,4);seg(0,0,-1,-25,n,3)
 begin(0,0,2*PI*(t+12)/60);seg(0,4,0,-25,red,2);end()
 disc(0,0,3,3,n);end()
}
function barrier(t){
 let ok=t>=30.98,bad=t>=5.12&&t<30.98,co=ok?mint:bad?'#ff5263':'#7eeaff'
 begin(695,224)
 disc(10,131,84,10,'#0b153668')
 begin(14,-2,-1.47*E(t,31.03,31.77))
 box(0,-14,202,29,10,cream,n,5)
 for(let i=10;i<180;i+=37)path('M'+i+' 12l14 -24h18l-14 24Z',red)
 end()
 box(-31,-24,80,155,12,wash(-17,139,'#7f95b7','#233356'),n,5)
 box(-45,-59,92,115,16,'#3e5a80',n,5)
 box(-41,-58,80,110,15,'#152440',n,5)
 box(-35,-52,68,97,11,'#101a37',co,3)
 seg(-13,78,11,78,co,4);glow(0,0,57,co+'4b')
 if(ok)line([[-19,-2],[-7,12],[18,-17]],mint,8)
 else if(bad){seg(-15,-18,14,12,co,8);seg(14,-18,-15,12,co,8)}
 else for(let j=0;j<3;j++){c.globalAlpha=.6+.4*sin(7*t-1.6*j);line([[-18+13*j,-15],[-11+13*j,-4],[-18+13*j,7]],co,4)}
 end()
}
function phone(p,mode,t,flash=0){
 begin(...p)
 box(-24,-43,49,86,8,'#445372',n,4);box(-21,-40,42,78,5,'#08132a')
 if(mode==='code'||mode==='ok'){
   box(-19,-36,38,69,4,cream)
   box(-19,-36,38,19,3,mode==='ok'?'#059b89':'#f34352')
   text(mode==='ok'?'2%':'1%',-6,-26,11,cream)
   box(6,-30,10,7,1,null,cream,1.3);seg(17,-28,17,-26,cream,1)
   for(let j=0;j<11;j++)for(let i=0;i<11;i++)if((j<4&&(i<4||i>6))||(j>6&&i<4)?(j%7===0||i%7===0||j%7===3||i%7===3):sin(11*j+i*8)>.08)box(-16+3*i,-10+3*j,3,3,0,n)
   seg(-9,27,9,27,'#8796a2',1.8)
 }else if(mode==='empty'||mode==='power'){
   let color=mode==='empty'?'#ff475e':mint
   glow(0,-4,40,color+'42')
   box(-10,-19,20,35,3,null,color,2.5);box(-4,-23,8,4,1,color)
   if(mode==='empty')box(-7,10,14,3,1,color)
   else bolt(0,-1,.76,color)
 }
 if(flash>0){c.globalAlpha=flash;glow(0,0,77,'#69ffdda0')}
 end()
}
function trolley(state,t){
 const {B,press}=state,lit=E(t,17.21,17.38)
 begin(B,0)
 for(let i of [-69,67]){
   disc(i,342,12,12,n);disc(i,342,6,6,'#a8b7cc')
   begin(i,342,B/12);disc(3,0,2,2,cream);end()
 }
 box(-82,228,37,42,5,null,n,9);box(-82,228,37,42,5,null,'#97bad1',3)
 box(-90,254,191,79,13,'#416587',n,5);box(-92,254,174,79,13,'#bde6ec',n,5)
 box(-83,262,156,62,7,'#102344',n,2)
 for(let j=0;j<4;j++){
   let x=-78+37*j,q=E(t,17.21+j*.14,17.42+j*.14)
   box(x,267,34,52,4,'#24365b')
   if(q){box(x,319-q*52,34,q*52,3,wash(267,55,'#1bf2b2','#00b998'));box(x+4,321-52*q,26,3,1,'#bdffdf')}
 }
 bolt(-6,293,1.13,cream)
 if(lit){c.globalAlpha=lit*.23;glow(-6,292,126,'#3dffc6bd');c.globalAlpha=1}
 box(34,248+press*5,20,7,3,lit?mint:orange,n,2.5);box(60,249,20,7,3,n);box(65,250,10,3,1,cream)
 box(88,263,15,33,4,orange,n,3);box(96,249,21,13,4,'#748aa5',n,3)
 end()
}
function body(a,b,t){
 const color=b?blue:red,dark=b?'#147184':'#bc314c'
 for(let [i,l] of a.legs.entries()){
   let path=[l.root,l.joint,l.end]
   line(path,n,16);line(path,i?'#263556':'#384b6e',8)
   begin(...l.end,l.angle)
   box(-11,-9,22,18,4,dark,n,4);box(-13,-3,40,14,6,color,n,4);seg(-10,6,24,6,cream,3)
   seg(3,-1,8,-1,cream,2);end()
 }
 begin(...a.waist,a.lean)
 if(!b){
  const k=a.move,r=4*sin(5*t),x=-47-41*k,y=-16-30*k+r
  const p='M-14 -53Q-39 -47 '+x+' '+y
  const scarf=p+' l-8 -5 l1 14 l11 -2 Q-32 -36 -14 -40Z'
  path(scarf,orange,n,3.5)
 }
 box(-26,-62,52,72,10,dark,n,5)
 box(-17,-58,42,61,6,color)
 seg(-18,-5,22,-5,dark,5)
 if(b){path('M-16 -57 L0 -13 L15 -57Z',cream,n,3);path('M-4 -46L3 -46L6 -28L0 -16L-6 -28Z','#29536b')}
 else {seg(6,-54,6,3,n,3);box(-21,-22,17,11,3,dark,n,2.5)}
 box(-30,-67,60,21,9,color,n,4);end()
}
function face(a,b,t){
 const eye=(...v)=>v.reduce((q,x)=>max(q,pulse(t,x,.053)),0)
 const blink=eye(...(b?[12.93,15.38,18.42,25.15,27.28,30.86,33.66,35.87,41.08]:[1.13,4.75,7.67,9.43,13.43,18.11,21.95,26.22,29.28,33.28,37.28,42.23]))
 const nod=b?.17*pulse(t,17.2,.29)+.14*pulse(t,27.99,.65)+.16*pulse(t,35.32,.56)-.09*pulse(t,42.48,.2):.14*pulse(t,5.25,.25)-.12*pulse(t,9.57,.35)-.16*pulse(t,40.86,.39)
 const shocked=b?E(t,34.49,34.79)*(1-E(t,40.94,41.40)):E(t,4.51,4.87)*(1-E(t,16.9,17.41))+E(t,35.25,36.03)*(1-E(t,37.26,37.6))
 const grin=b?E(t,15.35,15.7)*(1-E(t,24.21,24.71))+E(t,29.5,29.8)*(1-E(t,33.45,33.83))+E(t,41.13,41.65):E(t,18,18.54)*(1-E(t,21.8,22.26))+E(t,28.92,29.48)*(1-E(t,35.14,35.74))+E(t,37.42,38.01)
 const look=b?1:1-2*E(t,9.37,9.55)+2*E(t,29.05,29.26)-2*E(t,35.12,35.31)
 const down=b?E(t,16,16.41)-E(t,18.51,19.01)+E(t,23.91,24.38)-E(t,28.93,29.64)+E(t,33.51,34.61)-E(t,41.1,41.4):.48+E(t,21.8,22.15)*.52-E(t,28.77,29.46)*.81
 begin(a.neck[0]+sin(a.lean)*31,a.neck[1]-45,nod+.34*a.lean)
 disc(0,0,50,53,n,n,4);disc(1,-2,48,49,wash(-54,99,'#26315b','#101b39','#101b39'))
 path('M-46 5 Q-40 44 -1 49 Q-27 53 -43 26Z',b?'#246382':'#833956')
 if(!b){
  path('M-48 5 C-55 -70 37 -80 50 -11',null,n,15)
  path('M-48 5 C-55 -70 37 -80 50 -11',null,orange,8)
  path('M-44 -21 Q-37 -36 -22 -43',null,cream,2.6)
  disc(-45,9,16,24,orange,n,4);disc(-45,9,10,17,red);seg(-48,3,-48,11,cream,3)
 }else{
  box(-38,-73,77,43,9,blue,n,5);box(-36,-51,72,11,1,'#11738a');box(13,-57,13,16,2,orange,n,3)
  box(-52,-43,108,14,7,blue,n,4);seg(-44,-39,8,-39,cream,2)
 }
 const cx=(b?11:3)+7*look
 for(let k of [-1,1]){
    let x=cx+k*15,y=-1+4*down
    let h=(12+3*shocked-1.6*grin)*(1-.96*blink)
    disc(x,y,9,h,cream)
    if(h>2)disc(x+3.1*look,y+down*2,4,Math.min(h*.68,7),n)
    let by=y-19-3*shocked
    seg(x-k*6,by+3-6*shocked-3*grin,x+k*6,by-2+4*shocked, b?cream:orange,3.8)
 }
 const cy=26+down
 if(shocked>.54)disc(cx,cy,4.7,7*shocked,n,'#ff8366',2)
 else path('M'+(cx-10)+' '+cy+' q10 '+(-5+20*grin)+' 20 0',null,cream,3.7)
 if(grin>.75){disc(cx+22,17,4,1.8,'#ff927a87');disc(cx-22,17,4,1.8,'#ff927a87')}
 end()
}
function sleeve(l,b){
 const clr=b?blue:red
 line([l.root,l.joint,l.end],n,19)
 line([l.root,l.joint,l.end],clr,11.8)
 const a=L(l.root,l.joint,.16),z=L(l.root,l.joint,.77)
 seg(a[0],a[1]-2,z[0],z[1]-2,b?'#d6ffef':'#ffb569',2)
 const p=L(l.end,l.joint,.28)
 begin(...p,Math.atan2(l.end[1]-l.joint[1],l.end[0]-l.joint[0]))
 box(-3,-8,8,16,2,b?'#196d87':'#952444',n,2);end()
}
function palm(l,b,grip=1,dir=1){
 const clr=b?cream:orange
 begin(...l.end);c.scale(dir,1)
 box(-10,-10,20,20,7,clr,n,3.3)
 box(-1,-10,11+(1-grip)*7,8,4,clr,n,2.2)
 seg(-3,-5,5,-5,clr,3)
 seg(4,2,9,2,n,1.8);end()
}
function cord(a,b,slack,col,leave=0,turn=0){
 const dist=Math.abs(a[0]-b[0])
 const low=Math.max(a[1],b[1])+slack
 const entry=[b[0]+30*turn,b[1]-14*turn]
 const line='M'+a.join(' ')+' C'+[a[0]+leave,low,entry[0]+dist*.045,low,...entry].join(' ')+' Q'+[b[0]+6*turn,b[1]-24*turn,...b].join(' ')
 path(line,null,n,9);path(line,null,col,4.7)
}
function tip(p,r,col){
 begin(...p,r)
 box(-5,-15,10,11,1.5,cream,n,2.5);box(-8,-7,16,17,3,col,n,3)
 seg(-3,-3,3,-3,cream,1.5);end()
}
function effects(x,y,col,t,at){
 let u=(t-at)/.48
 if(u<0||u>1)return
 begin(x,y);c.globalAlpha=sin(PI*u)
 for(let i=0;i<5;i++){
   begin(0,0,(i-2)*.74);seg(0,-11-22*u,0,-18-29*u,col,3);end()
 }
 end()
}
function shot(t){
 const cams=[
   [0,400,225,1],[3.32,608,189,2.15],[5.16,544,227,1.58],[7.32,551,173,2.04],
   [9.47,400,225,1],[13.21,384,175,1.63],[16.65,312,268,2.33],
   [19.08,422,210,1.4],[21.5,497,211,1.72],[24.36,401,210,1.59],
   [27.31,374,249,2.29],[29.44,600,188,2.05],[31.8,400,225,1],
   [33.78,374,177,1.85],[36.21,472,167,1.77],[38.44,419,231,1.59],[42.05,400,225,1]]
 const k=cams.findLastIndex(([a])=>a<=t),[a,x,y,z]=cams[k],f=E(t,a,cams[k+1]?.[0]??44)
 const zoom=z*(1+f*(k===16?.055:k===6?.07:.02))
 return [max(400/zoom,min(800-400/zoom,x)),max(225/zoom,min(450-225/zoom,y)),zoom]
}
function init(w=1920){
 sc=w/800;v=createCanvas(w,Math.round(w*9/16))
 backdrop=createCanvas(2400,1350);c=backdrop.getContext('2d');c.scale(3,3);station()
 c=v.getContext('2d');c.lineJoin='round';c.lineCap='round';c.scale(sc,sc)
}
function frame(t){
 const m=stage(t),{teal,red:r,B,R,phone:p,phone2:q,usb,aux,plug,secondPlug,jack,socket,score}=m
 const [x,y,z]=shot(t)
 begin(400,225,0,z);c.translate(-x,-y)
 c.drawImage(backdrop,0,0,800,450)
 for(let i=0;i<62;i++){let px=(i*167+850-10*t)%840,py=(i*139+182*t)%290;seg(px,py,px-1.4,py+9,'#b1e6ff3c',1)}
 clock(t);barrier(t)
 for(let a of [teal,r]){
   disc(a.x,356,a===teal?112:64,9,'#0b113571')
   body(a,a===teal,t)
 }
 trolley(m,t)
 const connected=t>28.37,powered=t>29.33
 const wireBack=E(t,26.55,27.8),up=E(t,27.67,28.44)
 const cableBase=[plug[0]+9*sin(PI*wireBack),plug[1]+8*cos(PI*wireBack)]
 cord(jack,cableBase,58+26*E(t,22,24.45)-17*up+sin(t*5)*r.move,orange,0,wireBack)
 cord(aux,[secondPlug[0],secondPlug[1]+8],37+5*E(t,39,41),'#62eeea',11)
 for(let a of [teal,r]){
  face(a,a===teal,t)
  for(let l of a.arms)sleeve(l,a===teal)
 }
 if(m.reveal>0){begin(0,0);c.globalAlpha=min(1,m.reveal*5);phone(q,t<41?'empty':'power',t,pulse(t,41.12,.28));end()}
 phone(p,t<4.53?'code':!powered?'off':t<30.39?'power':'ok',t,pulse(t,29.58,.27))
 tip(plug,-PI*wireBack,orange)
 tip(secondPlug,0,blue)
 if(connected){disc(368,252,2,2,mint)}
 palm(teal.arms[1],true,1,-1)
 palm(teal.arms[0],true,1-.87*pulse(t,25.7,.28))
 palm(r.arms[0],false)
 palm(r.arms[1],false,1-.82*pulse(t,26.51,.22)-.8*pulse(t,39.16,.22),-1)
 effects(B+44,254,cream,t,17.22);effects(362,235,cream,t,28.4)
 effects(p[0],p[1]-39,mint,t,29.43);effects(q[0],q[1]-35,orange,t,34.56)
 effects(q[0],q[1]-39,mint,t,41.04);effects(695,170,mint,t,31.02)
 end();return v
}
module.exports={init,frame,shot}
if(require.main===module){
 let [mode,w,...times]=process.argv.slice(2)
 init(+w)
 if(mode==='still')for(let t of times)require('fs').writeFileSync('temporary/n'+t+'.png',frame(+t).toBuffer('image/png'))
 else if(mode==='pipe'){
  const {once}=require('node:events')
  ;(async()=>{for(let i=0;i<1320;i++)if(!process.stdout.write(frame(i/30).data()))await once(process.stdout,'drain')})()
 }else throw Error('Expected pipe or still')
}
