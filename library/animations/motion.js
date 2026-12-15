import {pose,joint} from './rig.js'
const pi=Math.PI
export const mix=(a,b,k)=>a+(b-a)*k
export function ramp(t,a,b){
 const u=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
export function arc(a,b,k,dx=0,dy=0){
 const h=4*k*(1-k)
 return [mix(a[0],b[0],k)+dx*h,mix(a[1],b[1],k)+dy*h]
}
// Secondary action sampled at absolute time, including on backwards seeks.
export function follow(sample,t,delay){
 return 1.25*sample(t-delay)-.25*sample(t-2*delay)
}
export function spring(t,start,frequency=14,damping=5){
 const u=Math.max(0,t-start)
 return Math.sin(frequency*u)*Math.exp(-damping*u)
}
// Even step count. The support foot rolls around the heel or toe, never the ankle.
export function walk(m,t,{end,floor,interval=.48,steps=8,stride=.59*(m.leg[0]+m.leg[1])}){
 const L=m.leg[0]+m.leg[1],u=Math.max(0,Math.min(steps,t/interval))
 const fade=1-ramp(u,steps-1.6,steps),cycle=pi*u
 const x=end+(u-steps)*stride+stride*.045*Math.sin(2*cycle)*fade
 const drop=L*(.055*Math.cos(2*cycle-1.14)+.008*Math.cos(cycle))*fade
 const legs=[0,1].map(i=>{
  const q=Math.max(0,u-i),n=Math.floor(q/2),k=Math.min(1,q-2*n)
  const base=end+(2*n+i-steps-.5)*stride
  const toe=.32*Math.sin(pi*ramp(k,0,.68))-.16*Math.sin(pi*ramp(k,.59,1))
  const pivot=toe>0?m.toe:-m.heel
  const roll=pivot*Math.sin(toe)+m.sole*(Math.cos(toe)-1)
  const lift=L*.156*Math.sin(pi*ramp(k,.12,.95))
  const px=base+2*stride*ramp(k,.06,.96)+pivot*(1-Math.cos(toe))+m.sole*Math.sin(toe)
  return {target:[px,floor-m.sole-roll-lift],rotation:toe,bend:1}
 })
 return {x,y:floor-m.sole-.875*L+drop,legs,fade,phase:cycle}
}
// Project attachment points with yaw. Limit pelvis height to preserve leg reach.
export function solve(m,p){
 const side=Math.abs(p.yaw),shape={...m,hip:m.hip*(1-.83*side),shoulder:m.shoulder*(1-.8*side),chest:m.chest*p.stretch,neck:m.neck*p.stretch}
 let y=p.y
 p.legs.forEach(({target:[x,h]},i)=>{
  const d=x-p.x-(2*i-1)*shape.hip
  y=Math.max(y,h-Math.sqrt(Math.max(0,(m.leg[0]+m.leg[1]-.5)**2-d*d)))
 })
 const arms=p.arms.map((ctrl,i)=>{
  if(!ctrl.extension)return ctrl
  const base=joint({x:p.x,y,a:p.torso},(2*i-1)*shape.shoulder,-shape.chest)
  const [x,h]=ctrl.target,d=Math.hypot(x-base.x,h-base.y)
  const k=mix(1,(m.arm[0]+m.arm[1])/Math.max(.001,d),ctrl.extension)
  return {...ctrl,target:[base.x+(x-base.x)*k,base.y+(h-base.y)*k]}
 })
 const r=pose(shape,{...p,y,arms})
 for(const [i,l] of r.legs.entries()){
  const [x,h]=p.legs[i].target
  if(Math.hypot(l.tip.x-x,l.tip.y-h)>.01)throw Error('Unreachable foot '+i)
  // Foreshorten the knee offset as the actor faces the viewer.
  const axis=mix(l.start.x,x,m.leg[0]/(m.leg[0]+m.leg[1]))
  l.projected={...l.mid,x:axis+(l.mid.x-axis)*mix((2*i-1)*.16,1,side)}
 }
 return {...r,...p.detail,yaw:p.yaw,stretch:p.stretch}
}
