// Canvas-bound drawing factory. Cast and model scale are supplied by the caller.
const {Path2D}=require('@napi-rs/canvas')
const {articulatedRig:rig}=require('./motion.cjs')
const {sin}=Math,TAU=2*Math.PI,sat=x=>Math.max(0,Math.min(1,x))
module.exports=function travelers(c,hero,observe){
 const ink='#162337',snow='#fff5d6',gold='#ffc936',cherry='#f04731'
const save=()=>c.save(),back=()=>c.restore(),move=(x,y,r=0,s=1)=>{save();c.translate(x,y);if(r)c.rotate(r);if(s!=1)c.scale(s,s)};
function paint(p,fill,edge,width){if(fill){c.fillStyle=fill;c.fill(p)}if(edge){c.lineWidth=width||4;c.strokeStyle=edge;c.stroke(p)}}
function d(path,f,l,w){paint(new Path2D(path),f,l,w)}
function line(points,color,width=4){let p=new Path2D();p.moveTo(...points[0]);for(let i=1;i<points.length;i++)p.lineTo(...points[i]);paint(p,null,color,width)}
function oval(x,y,rx,ry,f,l,w=4,a=0){let p=new Path2D();p.ellipse(x,y,rx,ry,a,0,TAU);paint(p,f,l,w)}
function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function grad(y,h,...colors){let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function fade(a){c.globalAlpha*=sat(a)}
function box(x,y,w,h,r,f,l,b){let p=new Path2D();p.roundRect(x,y,w,h,r);paint(p,f,l,b)}
function head(h,x,y,ang,o,t){
 move(x,y,ang)
 if(o.bare)oval(0,-14,56,46,'#101d32',ink,5)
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
  if(!o.bare)rainHat(h)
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
function rainHat(h){
  d('M-59 -15 L-45 -65 Q-28 -85 26 -68 Q48 -66 49 -52 L61 -17Z',grad(-69,63,h.lit,h.coat,'#f48b12'),ink,5)
  d('M-45 -59 Q-23 -72 -5 -69 Q-34 -55 -32 -28 L-53 -27Z','#ec8b14')
  d('M-54 -28 Q0 -42 56 -30 L62 -14 L-60 -14Z','#43aba9',ink,4)
  d('M-76 -1 Q-78 -17 -53 -21 Q20 -41 74 -16 Q91 -3 74 -5 Q-2 -15 -67 1Z',gold,ink,5)
  d('M-67 -6 Q-37 -25 44 -18 Q-28 -20 -67 -6Z','#fff7ad')
  oval(-33,-32,11,11,cherry,ink,3);line([[-37,-36],[-29,-28]],snow,3);line([[-29,-36],[-37,-28]],snow,3)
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

function actor(id,x,y,t,o={}){
 const h={...require("./travelers.json")[id],...hero[id]},s=h.size,f=o.face||1
 move(x,y);c.scale(f*s,s)
 const v=o.move||0,pose=o.pose||rig({...o,clock:o.clock??t,idle:o.idle??4*v})
 observe?.({id,x,y,t,f,s,o,pose})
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
  if(i&&o.cuff){
    const u=l.joint.map((x,j)=>l.end[j]+(x-l.end[j])*.42)
    line([u,l.end],ink,22);line([u,l.end],h.glove,15)
  }
  hand(l.end,h,0)
 }
 if(!o.forward)limb(0)
 move(...w,o.lean??.23*v)
 box(-26,-62,56,71,14,h.coat,ink,5)
 d('M-21 -48 Q-12 1 23 -4 L23 3 L-21 4Z',h.dark)
 line([[13,-48],[13,4]],ink,3);line([[18,-47],[18,-13]],h.lit,3)
 box(-16,-23,18,11,2,h.dark,ink,2)
 move(-15,-53)
 if(o.wind!=null){
   const u=o.wind
   move(0,0,-.55*u)
   for(let j of [1,0]){
     const dx=-38+122*u,dy=36+13*j
     line([[0,0],[dx*.52,dy*.36],[dx,dy+u*7*sin(17*t+j)]],ink,17)
     line([[0,0],[dx*.52,dy*.36],[dx,dy+u*7*sin(17*t+j)]],j?'#ad443d':h.scarf,11)
   }
   back()
 }else scarf(h,t,v)
 back()
 box(-31,-65,65,21,9,h.scarf,ink,4);back()
 head(h,a[0]+5+v*9,a[1]-50,(o.angle||0)+.025*v*sin(t*12),o,t)
 if(o.forward)limb(0)
 limb(1)
 back()
 return pose
}
actor.hat=id=>rainHat({...require("./travelers.json")[id],...hero[id]})
return actor
}
