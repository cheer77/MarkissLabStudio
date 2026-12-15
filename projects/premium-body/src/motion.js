import {pose,limb} from './rig.js'
const smooth=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u)}
const bell=(x,w)=>smooth(w,0,Math.abs(x))
const model={neck:454,chest:323,shoulder:160,hip:95,arm:[188,176],leg:[360,243]}
const bind={x:553,y:747}
const shoulder={x:720,y:421,a:0}
const alpha=Math.atan2(187,58),beta=Math.atan2(168,64)
const rest=limb(shoulder,model.arm,{angle:alpha,flex:beta-alpha})
const orbit=(x,y,c,a)=>{
 const u=x-c.x,v=y-c.y
 return [c.x+Math.cos(a)*u-Math.sin(a)*v,c.y+Math.sin(a)*u+Math.cos(a)*v]
}
// Fixed time steps keep delayed fabric and tail motion identical on random frame seeks.
export function springs(read){
 const cache=[],states={}
 function follow(id,target,hz,z){
  const s=states[id]??={x:target,v:0}
  const w=2*Math.PI*hz
  s.v+=((target-s.x)*w*w-2*z*w*s.v)/120
  s.x+=s.v/120
  return s.x
 }
 for(let i=0;i<=840;i++){
  const p=read(i/120)
  const hip=p.weight-120*p.lean
  const hem=follow('cloth',hip,1.36,.42)-hip
  const cuff=follow('sleeve',p.flex,2.4,.56)-p.flex
  const root=follow('root',p.tail-.002*hip,1.58,.72)
  const tip=follow('tip',root,1.12,.54)
  cache.push({hem,cuff,root,tip,pants:follow('pants',p.weight,2.7,.61)-p.weight})
 }
 return t=>cache[Math.round(120*t)]
}
export function deform(mesh,arm,p,s){
 const r=pose(model,{x:bind.x+p.weight,y:bind.y+p.drop,pelvis:p.hips,torso:p.lean})
 const angle=r.body.a,ca=Math.cos(angle),sa=Math.sin(angle)
 const bx=r.body.x-bind.x*ca+bind.y*sa,by=r.body.y-bind.y*ca-bind.x*sa
 const roll=(x,y)=>p.shoulder*smooth(250,420,y)*smooth(690,440,y)*(x-551)/185
 const shoulderY=roll(720,421)
 const a=mesh.geometry.attributes.position
 const uv=mesh.geometry.attributes.uv
 for(let i=0;i<a.count;i++){
  const x=uv.getX(i)*1122,y=(1-uv.getY(i))*1402
  let u=x,v=y
  if(arm){
   const bend=smooth(527,684,y+.22*(x-776)),wrist=smooth(716,821,y)
   const hold=smooth(357,462,y)
   const [ex,ey]=orbit(x,y,rest.tip,p.wrist*wrist)
   const [fx,fy]=orbit(ex,ey,rest.mid,p.flex*bend)
   const [gx,gy]=orbit(fx,fy,shoulder,p.arm)
   u+=(gx-x)*hold+s.cuff*11*bell(y-598,61)
   v+=(gy-y+shoulderY)*hold
  }else{
   v+=roll(x,y)
   const fall=smooth(685,1270,y)
   const tail=smooth(277,220,x)*smooth(705,785,y)
   const coat=smooth(690,1055,y)*smooth(1115,1042,y)
   const side=smooth(555,365,x)+smooth(651,792,x)
   const knee=bell(y-1114,165)
   const torsoX=ca*x-sa*v+bx,torsoY=sa*x+ca*v+by
   const legX=x+p.weight*(1-fall)+knee*(-.18+.35*smooth(493,570,x))*p.weight
   const legY=y+(p.drop+p.hips*(x-553))*(1-fall)
   const k=smooth(635,925,y)
   u=torsoX*(1-k)+legX*k
   v=torsoY*(1-k)+legY*k
   u+=s.hem*.78*coat*side + s.pants*knee*.56
   v+=s.hem*.23*coat*(1-2*smooth(465,558,x))+knee*(s.pants*.74+p.drop*.29)*Math.sin((y-1090)/36)
   if(tail){
    const dist=smooth(282,141,x),end=smooth(982,790,y)
    const [tx,ty]=orbit(x,y,{x:299,y:967},dist*(s.root+end*(s.tip-s.root)*.82))
    u+=tail*(tx-x+p.weight*fall)
    v+=tail*(ty-y+p.drop*fall)
   }
   a.setXYZ(i,u,-v,0);continue
  }
  a.setXYZ(i,ca*u-sa*v+bx,-(sa*u+ca*v+by),0)
 }
 a.needsUpdate=true
}
