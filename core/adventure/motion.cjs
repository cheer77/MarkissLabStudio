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
function rig(o={}){
 const {clock=0,speed=360,period=.52,walk=false,move=0,bend=0,lean=.23*move,air=0,idle=0}=o
 const g=gait(clock,speed,period,walk),waist=[0,-74+move*g.bounce+22*bend+idle]
 const shoulder=[waist[0]+49*sin(lean),waist[1]-49*cos(lean)]
 const legs=g.feet.map((p,i)=>{
   let target=[lerp(i?20:-20,p.x,move),-11+p.y*move]
   if(air>0)target=[lerp(target[0],i?52:-49,air),lerp(target[1],i?-30:-55,air)]
   return {...solve(waist,target,39,1),angle:lerp(p.angle*move,i?-.19:.95,air),plant:!air&&(p.plant||move===0)}
 })
 const arms=[0,1].map(i=>{
   let swing=(i?-1:1)*g.pump,aim=o.hands?.[i]||[shoulder[0]+lerp(i?-16:15,17+41*swing,move),shoulder[1]+lerp(64,20-21*swing,move)]
   return solve(shoulder,aim,38,-1)
 })
 return {legs,arms,waist,shoulder}
}
module.exports={plan,camera,solve,gait,leap,rig}

// World-space actions. Characters supply dimensions and cadence, never shot names.
const ease=(t,a,b)=>smooth((t-a)/(b-a))
const look=(t,a,b,from,to)=>lerp(from,to,ease(t,a,b))
function travel(t,point,dir,body,{distance,steps,duration,ramp=.18,run=false}){
 if(!(steps>=2&&steps%2===0&&distance>0&&duration>0&&ramp>0&&ramp<=.5))throw Error('stride parameters')
 const u=clip(t/duration), edge=x=>x*x/(2*ramp)
 const x=(u<ramp?edge(u):u>1-ramp?1-ramp-edge(1-u):u-ramp/2)/(1-ramp)
 const d=distance*x, stride=distance/steps
 const speed=clip(Math.min(u,1-u)/ramp), phase=x*steps
 // Heel to heel: lift one foot at a time; the endpoints of every support are absolute.
 const feet=[0,1].map(i=>{
   let n=Math.floor((phase-i)/2)*2+i
   const at=k=>k<0?(i?1:-1)*body.stance:k>=steps-2?distance+(i?1:-1)*body.stance:(k+1.5)*stride
   const f=n<0?0:clip((phase-n)/(run&&n<steps-1?1.13:.94))
   const h=Math.sin(PI*f)
   return {x:point[0]+dir*lerp(at(n-2),at(n),smooth(f)),y:point[1]-body.lift*(run?1.6:1)*h,plant:f===0||f===1,angle:dir*h*.32}
 })
 const stop=Math.sin(PI*clip((u-1+ramp)/ramp))
 return {x:point[0]+dir*d,y:point[1],dir,feet,speed,lean:dir*((run?.26:.1)*speed-.145*stop),
   bob:body.bob*speed*cos(2*PI*phase)+stop*body.bob, swing:sin(PI*phase)*speed}
}
function rest(point,dir,body){
 return {x:point[0],y:point[1],dir,feet:[-1,1].map(i=>({x:point[0]+i*dir*body.stance,y:point[1],plant:true,angle:0})),speed:0,lean:0,bob:0,swing:0}
}
function jump(t,point,dir,body,{distance,height,flight=.62,prep=.23,settle=.26}){
 const u=clip((t-prep)/flight), air=leap(u,1)
 const pose=rest([point[0]+dir*distance*u,point[1]-air*height],dir,body)
 pose.bob=body.bob*(3*leap(t/prep,1)+4*leap((t-prep-flight)/settle,1))
 pose.lean=dir*(air*.15+pose.bob*.011)
 for(let [i,f] of pose.feet.entries()){f.x+=dir*(i?1:-1)*air*body.stance;f.y-=air*(i?8:body.lift);f.plant=!air}
 return pose
}
function skeleton(p,b){
 const hip=[p.x,p.y-b.hip+p.bob]
 const legs=p.feet.map(f=>solve(hip,[f.x,f.y-b.sole],b.leg,p.dir))
 if(legs.some(l=>l.miss>1e-6))throw Error('Foot out of reach '+JSON.stringify(p))
 return {...p,hip,legs,shoulder:[hip[0]+b.torso*sin(p.lean),hip[1]-b.torso*cos(p.lean)]}
}
function carry(p,b,grip,side=-p.dir){
 const a=solve(p.shoulder,grip,b.arm,side)
 if(a.miss>1e-6)throw Error('Grip out of reach '+a.miss)
 return {...a,grip:a.end}
}
function pair(a,b,grip){
 const first=carry(...a,grip),second=carry(...b,grip)
 return {first,second,grip}
}
Object.assign(module.exports,{ease,look,travel,rest,jump,skeleton,carry,pair,lerp,smooth,clip})

// Local +X is forward. 0 is the forward shoulder and 1 is the rear shoulder.
// Bend signs are selected for the shot, never guessed from the current target.
function armAt(root, point, len, side, turn, flex, weight=1, roll=0){
 if(Array.isArray(len))return require("./contact.cjs").reach(root,len,side,turn,flex,point,weight,roll)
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
function articulatedRig(o={}){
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
Object.assign(module.exports,{articulatedRig,armAt,footprints})
