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
