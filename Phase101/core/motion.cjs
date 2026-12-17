// Timeline in integer frames. Pose sampling is independent of drawing and history.
const {sin,cos,hypot,sqrt,min,max,PI}=Math
const clip=x=>max(0,min(1,x)), smooth=x=>(x=clip(x),x*x*(3-2*x)),lerp=(a,b,u)=>a+(b-a)*u
function plan(shots,fps){
 if(!Number.isInteger(fps)||fps<=0||!shots.length)throw Error('Missing shots or invalid frame rate')
 let end=0,seconds=0
 const list=shots.map(([name,duration,intent],index)=>{
   if(!name||!Number.isFinite(duration)||duration<=0)throw Error('Invalid shot')
   let start=end; seconds+=duration;end=Math.round(seconds*fps)
   if(end<=start)throw Error('Shot shorter than a frame')
   return {name,index,start,end,intent,seconds:duration}
 })
 function at(frame){
   if(!Number.isInteger(frame)||frame<0||frame>=end)throw RangeError('Outside movie')
   let a=0,b=list.length-1
   while(a<b){const m=(a+b)>>1;if(list[m].end<=frame)a=m+1;else b=m}
   const s=list[a],u=(frame-s.start)/(s.end-s.start)
   return {...s,u,t:frame/fps,local:u*s.seconds}
 }
 return {fps,list,frames:end,seconds:end/fps,at}
}
function camera(mode,width,framing){
 if(!['portrait','wide'].includes(mode))throw Error('Unknown format')
 const vertical=mode==='portrait',w=vertical?720:1280,h=vertical?1280:720,scale=width/w,height=h*scale
 if(!Number.isInteger(height)||height%2||width%2||width<=0)throw Error('Choose a valid even size')
 const [cx,cy,zoom]=framing[mode]
 return {width,height,w,h,scale,cx,cy,zoom}
}
// A chain with a reachable target. Project far targets, never stretch bones.
function solve(a,target,length,side=1){
 const dx=target[0]-a[0],dy=target[1]-a[1],d=hypot(dx,dy),ux=d?dx/d:0,uy=d?dy/d:1
 const l=min(2*length,d),z=sqrt(max(0,length**2-l*l/4))*side
 const b=[a[0]+l*ux,a[1]+l*uy]
 return {end:b,joint:[a[0]+l*.5*ux+uy*z,a[1]+l*.5*uy-ux*z],miss:max(0,d-l)}
}
function gait(clock,speed=360,period=.52,walk=false){
 const cycle=clock/period, duty=walk?.57:.32,range=speed*period*duty
 const feet=[0,.5].map(off=>{
   const f=((cycle+off)%1+1)%1,swing=clip((f-duty)/(1-duty)),lift=sin(PI*swing)
   if(f<duty)return {x:range*(.5-f/duty),y:0,angle:0,plant:true}
   return {x:range*(-.5+smooth(swing))-(walk?5:21)*sin(2*PI*swing),
    y:-(walk?14:42)*lift*(1+.43*cos(PI*swing)),angle:lift*((walk?.25:.63)+.69*cos(PI*swing)),plant:false}
 })
 return {feet,cycle,bounce:(walk?2.5:6.5)*cos(4*PI*(cycle-duty/2)),pump:cos(2*PI*(cycle-duty/2))}
}
function leap(u,h){u=clip(u);return 4*h*u*(1-u)}
// Local +X is forward. 0 is the forward shoulder and 1 is the rear shoulder.
// Bend signs are selected for the shot, never guessed from the current target.
function armAt(root, point, len, side, turn, flex, weight=1, roll=0){
 const extend=(p,ang)=>[p[0]+len*sin(ang),p[1]+len*cos(ang)]
 const j=extend(root,turn),free=extend(j,turn-side*flex)
 if(!point||weight<=0)return {root,joint:j,end:free,miss:0,length:len}
 const aim=[lerp(free[0],point[0],weight),lerp(free[1],point[1],weight)]
 const dx=aim[0]-root[0],dy=aim[1]-root[1],d=hypot(dx,dy)
 // Leave a small bend at full extension. Avoid folding the wrist into the shoulder.
 const r=max(.46*len,min(1.993*len,d)),theta=d>1e-8?Math.atan2(dx,dy):turn-side*flex*.5
 const end=[root[0]+r*sin(theta),root[1]+r*cos(theta)]
 // An elbow turning towards the camera projects a shorter segment on the screen.
 const onPlane=solve(root,end,len,side*cos(roll)),jointZ=sin(roll)*sqrt(max(0,len*len-r*r/4))
 return {root,length:len, ...onPlane, jointZ,miss:Math.abs(r-d)}
}
// Position-controlled steps for starting and stopping. Arguments are in model units.
// Select even count for the same lead foot at the destination. Mirror at draw time.
function footprints(distance,travel,count,lift=16){
 if(!Number.isInteger(count)||count<=0||!(travel>0)||!Number.isFinite(distance))throw Error('Invalid walking path')
 const stride=travel/count,d=clip(distance/travel)*travel
 const i=min(count-1,Math.floor(d/stride)),u=clip(d/stride-i)
 const progress=clip((u-.065)/.87),v=sin(PI*progress)
 return [0,1].map(j=>{
   const supporting=i%2===j
   const x=(i+(supporting?.5:-.5+2*smooth(progress)))*stride-d
   const h=supporting?0:lift*v*v
   return {point:[x,-11-h],plant:h<1e-8,angle:supporting?0:.46*v*v*cos(PI*progress)}
 })
}
function rig(o={}){
 const {clock=0,speed=360,period=.52,walk=false,move=0,bend=0,lean=.23*move,air=0,idle=0,
   shift=0,span=19,hip=8,armLength=42,legLength=39,stance=22,shoulderY=37}=o
 if(!(span>0&&hip>0&&armLength>0&&legLength>0))throw Error('Invalid proportions')
 const g=gait(clock,speed,period,walk),waist=[shift,-74+move*g.bounce+22*bend+idle]
 const body=(x,y)=>[waist[0]+x*cos(lean)-y*sin(lean),waist[1]+x*sin(lean)+y*cos(lean)]
 const neck=body(0,-49)
 const legs=g.feet.map((p,i)=>{
   const sign=i?-1:1,root=[shift+sign*hip,waist[1]]
   let target=[lerp(sign*stance,p.x,move),-11+p.y*move]
   if(air>0)target=[lerp(target[0],i?52:-49,air),lerp(target[1],i?-30:-55,air)]
   if(o.steps?.[i]){
     const step=o.steps[i]
     return {root,...solve(root,step.point,legLength,1),angle:step.angle,plant:step.plant}
   }
   if(o.feet?.[i])target=o.feet[i]
   return {root,...solve(root,target,legLength,1),angle:lerp(p.angle*move,i?-.19:.95,air),plant:!air&&(p.plant||move===0)}
 })
 const arms=[0,1].map(i=>{
   const sign=i?-1:1,swing=-sign*g.pump,side=o.elbows?.[i]??-1
   const root=body(sign*span,-shoulderY)
   const turn=lerp(sign*.32+side*.53,side*(walk?.31:.72)+(walk?.53:.91)*swing,move)
   const flex=lerp(1.13,walk?.64:1.55,move)
   return armAt(root,o.hands?.[i],armLength,side,turn,flex,o.weights?.[i]??1,o.rolls?.[i]??0)
 })
 return {legs,arms,waist,neck,shoulder:neck}
}
module.exports={plan,camera,solve,gait,leap,rig,armAt,footprints}
