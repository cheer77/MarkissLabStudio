// Presentation shared by character studies. Feet and hands are solved before drawing.
const {Path2D}=require('@napi-rs/canvas')
const {space}=require('./contact.cjs')
const {sin,cos,PI}=Math
function pens(c){
 c.lineCap=c.lineJoin='round'
 const move=(x,y,r=0,s=1)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(s,s)}
 const back=()=>c.restore()
 function paint(p,f,l,w=4){if(f){c.fillStyle=f;c.fill(p)}if(l){c.strokeStyle=l;c.lineWidth=w;c.stroke(p)}}
 function line(points,l,w){let p=new Path2D();p.moveTo(...points[0]);points.slice(1).forEach(v=>p.lineTo(...v));paint(p,null,l,w)}
 function oval(x,y,a,b,f,l,w,r=0){let p=new Path2D();p.ellipse(x,y,a,b,r,0,2*PI);paint(p,f,l,w)}
 function box(x,y,a,b,r,...args){let p=new Path2D();p.roundRect(x,y,a,b,r);paint(p,...args)}
 function grad(y,h,...colors){let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 const d=(s,...args)=>paint(new Path2D(s),...args)
 return {move,back,paint,line,oval,box,d,grad,clip:s=>c.clip(new Path2D(s)),save:()=>c.save(),flip:i=>c.scale(i,1),fade:a=>c.globalAlpha*=a,
  bell:(t,x,w)=>Math.exp(-(((t-x)/w)**2)),mix:(a,b,u)=>a+(b-a)*u}
}
module.exports=function players(c,cast){
 const api=pens(c),{move,back,oval,d,line,box}=api
 const ink='#211d35',fur='#bc8b6a',light='#eab789',bars='#593b3a'
 function finShape(){
   d('M-87 5 C-55 -30 -61 -94 -84 -137 Q-25 -138 25 -78 L14 -72 34 -68 Q60 -44 77 5 Z','#334160',ink,5)
   d('M-80 -134 Q-5 -113 26 -18 L-59 -2 Q-19 -58 -80 -134','#243252')
   d('M-70 -132 Q-22 -127 22 -79 L10 -78 Q-18 -114 -70 -132 M28 -65 Q55 -43 73 -2 L59 -11Z','#927083')
 }
 const cat=require('./markiss.cjs')({...api,finShape}),human=require('./travelers.cjs')(c,cast)
 function limb(a){
   const {root:r,joint:e,end:b}=a
   const cuff=e.map((v,i)=>v*.73+b[i]*.27)
   line([e,b],ink,21);line([e,b],fur,14)
   for(let f of [.4,.59])line([f,f+.06].map(u=>e.map((v,i)=>v+(b[i]-v)*u)),bars,14)
   line([r,e,cuff],ink,28);line([r,e,cuff],'#e8e4ef',21)
   line([[r[0],r[1]-3],[e[0],e[1]-3]],'#fffaf3',9)
   move(...cuff,Math.atan2(b[1]-e[1],b[0]-e[0]))
   box(-6,-13,11,26,4,'#c7c3d6',ink,3);line([[0,-9],[0,2]],'#fff',3);back()
 }
 function paw(a){
   const {end:b,joint:e,spread=0,grip=0,palm=0}=a
   const angle=Math.atan2(e[0]-b[0],b[1]-e[1])
   move(...b,angle+grip*Math.atan2(sin(a.surface-angle),cos(a.surface-angle))+palm*Math.atan2(sin(a.ground-angle),cos(a.ground-angle)))
   c.scale(a.mirror??a.side,1)
   if(grip<.98)oval(0,0,13+3*palm,13-5*palm,light,ink,3)
   // Negative space between thumb and fingers leaves the handle visible.
   oval(-11,-4-4*grip,6,9,light,ink,2.4,-.33)
   for(let j=-1;j<=1;j++){
     move(j*(8+spread*3+palm*3),6+grip*2-4*palm,spread*j*-.24)
     oval(0,3-6*grip,5.6,7+spread*(j?4:6),light,ink,2.3)
     oval(-1,4-6*grip,3,3,'#ffdbab');back()
   }
   if(spread>.38)oval(0,0,6,4,'#d48378')
   back()
 }
 const place=g=>move(g.x,g.y,g.r,g.z)
 function drawCat(p,t){
   const {g,body,arms,legs,look,shock,smug,tilt,fin}=p
   place(g)
   // Keep the tail trailing along the ground as the pelvis rolls back.
   move(0,-52,-g.r)
   c.scale(1,.46);move(0,52);cat.tail(t*.39,shock,0);back();back()
   for(const [i,l] of legs.entries()){
     line([l.root,l.joint,l.end],ink,23);line([l.root,l.joint,l.end],'#383151',16)
     move(...l.end,l.angle||0);cat.shoe(0,11,i?1:-1);back()
   }
   limb(arms[0])
   place(body);cat.coatBody(t)
   move(1,-159,tilt);cat.head(t,shock,smug,look,0,fin);back();back()
   limb(arms[1])
   for(const a of arms)paw({...a,ground:-g.r})
   back()
 }
 function actor(p,t){
   if(p.body)return drawCat(p,t)
   place(p.g)
   // The actor applies the cast scale internally.
   c.scale(1/p.g.z,1/p.g.z)
   human(p.id,0,0,t,{...p.o,pose:p.pose})
   back()
 }
 function hat(id,h){place(h);human.hat(id);back()}
 function fingertips(g,a){
   place(g);paw({...a,ground:-g.r});back()
 }
 return {actor,hat,api,fingertips}
}
module.exports.pens=pens
