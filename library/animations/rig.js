// Canvas coordinates, radians, left/right in screen order. World targets override FK.
export function joint(parent,x,y,a=0){
 const c=Math.cos(parent.a),s=Math.sin(parent.a)
 return {x:parent.x+c*x-s*y,y:parent.y+s*x+c*y,a:parent.a+a}
}
export function limb(base,[l,m],control={},bend=1){
 let a=base.a+(control.angle??0),b=control.flex??0
 if(control.target){
  const [x,y]=control.target,dx=x-base.x,dy=y-base.y
  const d=Math.min(l+m,Math.max(Math.abs(l-m),Math.hypot(dx,dy)))
  b=(control.bend??bend)*Math.acos(Math.max(-1,Math.min(1,(d*d-l*l-m*m)/(2*l*m))))
  a=Math.atan2(dy,dx)-Math.atan2(m*Math.sin(b),l+m*Math.cos(b))
 }
 const start={...base,a},mid=joint(start,l,0,b),tip=joint(mid,m,0,control.roll??0)
 tip.a=control.rotation??tip.a
 return {start,mid,tip}
}
export function pose(model,p){
 const root={x:p.x,y:p.y,a:p.pelvis??0},body=joint(root,0,0,p.torso??0)
 const neck=joint(body,0,-model.neck,p.head??0)
 const pair=fn=>[-1,1].map((side,i)=>fn(side,i))
 return {root,body,neck,face:p.face??{},
  arms:pair((s,i)=>limb(joint(body,s*model.shoulder,-model.chest),model.arm,p.arms?.[i],-s)),
  legs:pair((s,i)=>limb(joint(root,s*model.hip,0),model.leg,p.legs?.[i],1))}
}
