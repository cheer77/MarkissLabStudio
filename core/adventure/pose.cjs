// Torso-local polar paths. A single bend sign is maintained through every action.
const {sin,cos,PI,hypot,atan2}=Math
const mix=(x,y,k)=>x+(y-x)*k
function pose({run=0,clock=0,lean=0,load=0,jump=0,fear=0,fall=0,brace=0,targets=[],weights=[],span=27,length=39,twist=0}){
 const beat=clock*2*PI/.45, swing=sin(beat-.35)*run
 const press=14*load+3.5*run*cos(beat*2)
 const rot=lean+.18*run-.09*brace+.04*jump
 const origin=[0,-52+press]
 const toWorld=([x,y])=>[x*cos(rot)-(y+52)*sin(rot),origin[1]+x*sin(rot)+(y+52)*cos(rot)]
 const arms=[-1,1].map((side,i)=>{
   const root=toWorld([side*span,-105+4*brace])
   // Swing trails the chest. Raised paws splay out before the landing.
   const radial=67-12*run-9*fear+6*jump+8*brace
   const angle=rot*-1+side*(.23+.78*jump+.81*fall+.52*fear+.42*brace+.24*run)+.58*swing*side
   const w=weights[i]??(targets[i]?1:0)
   let r=radial,a=angle
   if(w){
     const [x,y]=targets[i],dx=x-root[0],dy=y-root[1],da=atan2(dx,dy)-angle
     a+=w*atan2(sin(da),cos(da))
     r=mix(radial,hypot(dx,dy),w)-7*sin(PI*w)
   }
   if(r>2*length-.2||r<14)throw Error('Restage target: '+JSON.stringify({root,r,targets,clock}))
   const end=[root[0]+r*sin(a),root[1]+r*cos(a)]
   // Rotate the elbow plane towards the viewer before closing the grip.
   // Preserve the bend in 3D even when its projection passes the wrist line.
   const roll=.45+1.97*w+.44*fear*(1-w)+.58*jump*(1-w)
   const radius=Math.sqrt(length*length-r*r/4)
   const bend=side*radius*cos(roll),jointZ=radius*sin(roll)
   const joint=[root[0]+r*.5*sin(a)+bend*cos(a),root[1]+r*.5*cos(a)-bend*sin(a)]
   return {root,joint,jointZ,end,side,w,length,twist:i?twist:0,wrist:atan2(joint[0]-end[0],end[1]-joint[1])}
 })
 return {arms,rot,press,origin}
}
module.exports=pose
