// Floor in scene space is y = 0. Camera transforms the complete stage.
const {createCanvas,Path2D}=require('@napi-rs/canvas')
const {PI,sin,cos,min,max,hypot,floor,abs,exp}=Math
const TAU=2*PI,clip=u=>min(1,max(0,u)),mix=(a,b,u)=>a+(b-a)*u,E=(t,a,b)=>(t=clip((t-a)/(b-a)),t*t*(3-2*t)),bell=(t,o,w)=>exp(-(((t-o)/w)**2))
const k='#171730',snow='#fff3d4',gold='#ffbb32',red='#ff544e',blue='#51edeb',teal='#20b7bc'
module.exports=function stage(dir,seconds,vertical,cast,observe){
 let c,canvas,bg,W,H,t,actor
 const move=(x,y,r=0,z=1)=>{c.save();c.translate(x,y);if(r)c.rotate(r);if(z!==1)c.scale(z,z)}
 const back=()=>c.restore(),fade=a=>c.globalAlpha*=clip(a)
 function ink(p,f,l,w=4){if(f){c.fillStyle=f;c.fill(p)}if(l){c.lineWidth=w;c.strokeStyle=l;c.stroke(p)}}
 function d(s,...a){ink(new Path2D(s),...a)}
 function line(pts,l,w=4){let p=new Path2D;p.moveTo(...pts[0]);for(let a of pts.slice(1))p.lineTo(...a);ink(p,null,l,w)}
 function oval(x,y,a,b,...args){let p=new Path2D;p.ellipse(x,y,a,b,0,0,TAU);ink(p,...args)}
 function box(x,y,a,b,r,...args){let p=new Path2D;p.roundRect(x,y,a,b,r);ink(p,...args)}
 function grad(y,h,...colors){let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
 function label(s,x,y,size,color,weight='bold'){c.font=weight+' '+size+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(s,x,y)}
 function elbow(a,b,L,U,sign=1){
  let dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy)||.001
  let h=(l*l+L*L-U*U)/(2*l),z=Math.sqrt(max(0,L*L-h*h))*sign
  return [a[0]+(h*dx-z*dy)/l,a[1]+(h*dy+z*dx)/l]
 }
 const paintCat=require('./markiss.cjs')({move,back,save:()=>c.save(),line,d,oval,fade,grad,E,bell,mix,elbow,flip:s=>c.scale(s,1),clip:p=>c.clip(new Path2D(p))})
 function use(v){c=v.getContext('2d');c.lineJoin='round';c.lineCap='round'}
 function kitchen(){
   bg=createCanvas(3000,1640);use(bg)
   box(0,0,3000,1640,0,grad(0,1330,'#13173a','#295580','#faad72'))
   for(let i=0;i<6;i++){
     let x=i*500
     box(x+3,392,494,745,27,grad(392,730,'#3f7d96','#2c4969','#152246'),'#142343',6)
     box(x+39,434,422,634,16,null,'#6596a44d',9)
     box(x+42,443,416,630,14,null,'#15274b68',7)
     for(let j of [88,290])box(x+j,500,118,22,10,'#86aaba','#233753',7)
     for(let j=0;j<4;j++)box(x+j*125,314,125,57,3,j%2?'#e59253':'#edad64','#653d52',4)
   }
   box(0,361,3000,42,12,'#293051',k,5);box(0,367,3000,9,4,'#faca94')
   for(let x of [230,480,2390,2050]){
     box(x,115,200,234,50,'#49748b','#1d3658',7);box(x,108,200,46,16,'#c36e57',k,5)
     box(x+39,190,122,109,18,'#ebb982');oval(x+99,245,30,30,'#8b4e56')
   }
   box(930,-12,830,360,12,'#192549',k,12)
   for(let i=0;i<2;i++){
    box(969+387*i,0,355,303,7,grad(0,314,'#494177','#f28389','#ffc877'))
    for(let j=0;j<9;j++){let h=33+64*(.5+.5*cos(j*22+i));box(969+387*i+j*39,303-h,40,h,0,'#393963')}
   }
   oval(1188,140,44,44,'#ffe9b7');glow(1188,140,164,'#ffb88688')
   for(let i=0;i<3;i++){let x=480+i*1000;box(x,0,8,189,1,k);d('M'+(x-103)+' 215 q18 -77 104 -76 q83 0 102 76Z','#203150',k,5);oval(x,217,96,10,'#ffdf95');glow(x,242,230,'#fbc17999')}
   box(0,1136,3000,300,0,grad(1136,220,'#21324e','#111631'))
   box(0,1133,3000,14,0,'#5086a2');box(0,1148,3000,12,0,'#263453')
   for(let x of [290,1170,2070,2730]){
    move(x,1129)
    for(let i=0;i<5;i++){
      move(0,-95,(i-2)*.24)
      box(-11,-284,22,302,9,'#354467','#202343',4)
      if(i%2)oval(0,-284,35,63,'#354467','#202343',5)
      else {box(-39,-318,78,100,21,'#354467','#202343',5);for(let n=-1;n<=1;n++)box(n*18-4,-304,8,66,4,'#596282')}
      back()
    }
    box(-110,-189,220,195,66,grad(-185,184,'#4d869b','#28345e'),k,7)
    box(-120,-198,240,40,17,'#7096aa',k,5)
    line([[-103,-180],[74,-180]],'#a4c0c6',5)
    back()
   }
   for(let x of [450,1520,2540]){glow(x,929,730,'#f4af823a');glow(x,1180,500,'#9284e525')}
 }
 let fast=0
 function room(scroll=0){
  fast=scroll
  const dx=-784-100*sin(scroll/970)
  c.drawImage(bg,dx,-1353)
  for(let n=-2;n<=4;n++){
    move(318+n*600-(scroll*.4%600),-140)
    box(-36,-21,72,24,10,'#575a75',k,3)
    box(-29,-18,58,10,5,'#ffb069');glow(0,-9,143,'#ff964654');back()
  }
  box(-2000,-120,5500,1960,0,grad(-120,690,'#a86657','#e3a167','#984455','#241932'))
  line([[-2000,-115],[3000,-115]],'#ffcf87',7)
  for(let i=-6;i<8;i++){
   let x=i*380-(scroll%380)
   line([[x,-110],[x+(x-640)*1.5,900]],'#70385672',5)
  }
  for(const yy of [-68,35,206,491]){
    line([[-2000,yy],[3000,yy]],'#56274677',4)
    line([[-2000,yy+4],[3000,yy+4]],'#ffcd865b',4)
  }
  glow(630,0,600,'#ffb23832')
  for(let j=0;j<60;j++){
   let x=((j*837-scroll*.17+t*9)%2200+2200)%2200-420
   oval(x,-1060+(j*127)%969+18*sin(t*1.6+j),2+j%3,2+j%3,'#ffeda744')
  }
 }
 function shadow(x,y,r){oval(x,y,r,r*.122,'#31143168');oval(x,y,r*.72,r*.06,'#220e3240')}
 function vac(x,y=0,z=1,opt={}){
  const {off=0,home=0,tilt=0,crash=0}=opt
  move(x,y,tilt,z);shadow(0,0,338)
  for(let q of [-1,1]){
   move(q*206,-28);box(-49,-24,98,51,18,k);for(let i=0;i<4;i++)box(-48+((i*24+t*(off?0:105))%96),-15,5,21,1,'#595574');back()
  }
  for(let j=0;j<5;j++){
   let a=j*TAU/5+t*(off?0:15)
   line([[240,-27],[240+134*cos(a),-20+11*sin(a)],[240+150*cos(a+.13),-12+10*sin(a)]],k,14)
   oval(240+145*cos(a),-16+9*sin(a),14,6,'#6979a0')
  }
  box(-309,-232,618,194,71,grad(-240,200,'#77c3df','#27345e','#161937'),k,8)
  box(-326,-264,652,175,86,grad(-264,160,'#fff6dd','#b2d8e2','#7192bc'),k,8)
  box(-269,-243,524,12,6,'#ffffffaa')
  box(-103,-283,206,32,14,'#536188',k,6);box(-78,-296,156,22,10,home?blue:gold,k,5)
  // Home icon, bezel and battery indicator.
  move(-158,-176);oval(0,0,48,48,'#44527a',k,5)
  d('M-28 1 L0 -24 L28 1 H20 V23 H6 V8 H-6 V23 H-20 V1Z',home?blue:snow);back()
  box(-73,-219,343,94,47,'#293557',k,7);box(-60,-207,319,66,34,'#0e122c')
  let col=off?'#35416b':home?blue:red
  for(let j=0;j<2;j++){
    let xx=65+98*j+19*sin(t*2.7);glow(xx,-175,65,col+'65')
    if(crash){line([[xx-14,-189],[xx+14,-161]],red,8);line([[xx-14,-161],[xx+14,-189]],red,8)}
    else {move(xx,-175,(j?1:-1)*(home?0:.35));box(-27,-9,54,18,8,col);back()}
  }
  box(-274,-92,522,24,9,'#171a36',k,3)
  for(let i=0;i<22;i++)box(-260+i*23,-87,9,12,3,'#445380')
  if(!off&&!home){move(253,-164);fade(.16+.05*sin(10*t));d('M0 0 L710 -120 L710 166Z',red);back()}
  if(!off)for(let i=0;i<9;i++){
   let f=(t*1.7+i*.231)%1;move(324+(1-f)*(113+21*i),-30-(1-f)*9*i)
   fade(sin(f*PI)*.57);line([[0,0],[36,-3]],snow,3);back()
  }
  back()
 }
 function mouse(x,y,z=1,o={}){
   const {speed=0,turn=0,sad=0,tilt=0,face=1}=o
   move(x,y,tilt,z);c.scale(face,1)
   if(!o.tether){
   d('M-62 -40 C-165 -43 -134 -92 -195 -57',null,k,13)
   d('M-62 -40 C-165 -43 -134 -92 -195 -57',null,'#f07878',7)
   }
   for(let j of [-1,1]){
    move(j*49,-22,t*speed);oval(0,0,24,24,k);oval(0,0,16,16,gold);line([[-10,0],[10,0]],k,5);oval(0,0,5,5,snow);back()
   }
   move(-38,-81,-.24)
   box(-6,-46,12,55,4,gold,k,4)
   c.scale(.16+.84*abs(cos(turn)),1)
   for(let j of [-1,1]){oval(j*16,-47,17,17,gold,k,4);oval(j*16,-47,7,7,'#474060')}
   back()
   d('M-91 -27 Q-104 -89 -30 -96 Q40 -104 105 -40 Q92 -21 42 -21Z',grad(-96,85,'#acfff2','#22c6bc','#1788a0'),k,5)
   oval(9,-91,25,26,teal,k,5);oval(9,-90,15,16,'#ffb49a')
   oval(102,-41,12,11,red,k,4)
   oval(56,-58,10,12-sad*10,k)
   if(sad<.7)oval(59,-62,3,3,snow)
   for(let i=0;i<3;i++)line([[76,-39],[42,-43+8*i]],k,2.6)
   back()
 }
 function cookie(x,y,r=104,angle=0){
  move(x,y,angle,r/100);oval(0,0,100,100,'#ab5036',k,6);oval(-3,-8,96,91,'#f9b74d','#d57435',5)
  for(let j=0;j<19;j++){let a=2.4*j,u=18*Math.sqrt(j);move(u*cos(a),u*sin(a)-6,a);oval(0,0,9+j%4,8+j%3,'#733530','#9f5034',3);oval(1,-4,4,1.8,'#da8561');back()}
  back()
 }
 function spark(x,y,u,col=snow,n=11){
   if(u<=0||u>=1)return
   move(x,y);fade(sin(PI*u));for(let i=0;i<n;i++){move(0,0,i*TAU/n);line([[0,18+72*u],[0,30+u*(108+i%4*11)]],col,6);back()}back()
 }
 function init(mode,width,fps){
  if(vertical!==(mode==='portrait'))throw Error('Use authored composition')
  W=vertical?720:1280;H=vertical?1280:720;canvas=createCanvas(width,width*H/W);kitchen();use(canvas);actor=require("./travelers.cjs")(c,cast,observe);c.scale(width/W,width/W)
  return seconds
 }
 function frame(time,shot){
   t=time
   const cam=(x,y,z,shake=0)=>{move(W*.5+shake*sin(t*73),H*.5+shake*cos(t*51),0,z);c.translate(-x,-y)}
   const cat=(x,y,t,z,o)=>{const pose=paintCat(x,y,t,z,o);observe?.({x,y,t,pose,id:"cat",o});return pose}
   const api={c,actor,move,back,fade,cam,room,cat,vac,cookie,mouse,spark,shadow,d,line,oval,box,grad,glow,label,k,snow,gold,red,blue,teal,clip,mix,E,bell,PI,sin,cos,max,min}
   c.save();c.fillStyle=k;c.fillRect(0,0,W,H);dir(t,api,shot);c.restore()
   return canvas
 }
 return {init,frame}
}

module.exports.scene=(direct,observe)=>({tl,cast})=>{
 const player=module.exports(direct,tl.seconds,tl.mode==='portrait',cast,observe)
 player.init(tl.mode,tl.width,tl.fps)
 return (_,s)=>player.frame(s.t,tl.list[s.index])
}
