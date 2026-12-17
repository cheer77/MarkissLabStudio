// Coordinates in model units, y down. Bend side is invariant under a parent transform.
const {sin,cos,hypot,sqrt,min,max,atan2,PI}=Math
function space(x,y,r=0,z=1){
 const c=cos(r),s=sin(r)
 return {x,y,r,z,world:([u,v])=>[x+z*(c*u-s*v),y+z*(s*u+c*v)],
  local:([u,v])=>[(c*(u-x)+s*(v-y))/z,(-s*(u-x)+c*(v-y))/z]}
}
function chain(root,target,lengths,side,roll=0){
 const [a,b]=lengths
 if(!(a>0&&b>0&&Math.abs(side)===1))throw Error('Invalid chain')
 const dx=target[0]-root[0],dy=target[1]-root[1],d=hypot(dx,dy)
 const r=max(Math.abs(a-b),min(a+b,d)),u=d?dx/d:0,v=d?dy/d:1
 const along=r?(r*r+a*a-b*b)/(2*r):0
 const h=sqrt(max(0,a*a-along*along)),perp=side*h*cos(roll)
 return {root,lengths,side,end:[root[0]+u*r,root[1]+v*r],joint:[root[0]+u*along+v*perp,root[1]+v*along-u*perp],
   jointZ:h*sin(roll),miss:Math.abs(d-r)}
}
// Blend a bent FK gesture into the target along the shortest angular arc.
function reach(root,lengths,side,turn,flex,goal,weight=0,roll=0){
 const [a,b]=lengths
 const x=a*sin(turn)+b*sin(turn-side*flex),y=a*cos(turn)+b*cos(turn-side*flex)
 let angle=atan2(x,y),r=hypot(x,y)
 if(goal&&weight>0){
   const dx=goal[0]-root[0],dy=goal[1]-root[1],delta=atan2(dx,dy)-angle
   angle+=weight*atan2(sin(delta),cos(delta))
   r+=(hypot(dx,dy)-r)*weight
 }
 return chain(root,[root[0]+r*sin(angle),root[1]+r*cos(angle)],lengths,side,roll)
}
function keys(t,...p){
 for(let j=2;j<p.length;j+=2)if(t<=p[j]){
   let u=max(0,(t-p[j-2])/(p[j]-p[j-2]))
   return p[j-1]+(p[j+1]-p[j-1])*u*u*(3-2*u)
 }
 return p.at(-1)
}
function projection(camera,width){
 const z=width/1280*camera[2]
 return space(width*.5-camera[0]*z,width*9/32-camera[1]*z,0,z)
}
function view(ctx,camera,width){
 const {x,y,z}=projection(camera,width)
 ctx.setTransform(z,0,0,z,x,y)
}
module.exports={space,chain,reach,keys,view,projection}
