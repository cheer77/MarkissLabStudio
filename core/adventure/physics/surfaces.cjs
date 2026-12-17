const {cos,sin,sqrt,min,max,hypot}=Math
const surfaces={
 glass:['#dcfbff',.31,1.3,'glass'],wood:['#bc7338',.22,2,'break'],metal:['#ffe282',.56,6,'steel'],
 stone:['#a2999d',.29,4,'heavy'],ice:['#90f6ff',.42,1.2,'glass'],earth:['#a57a55',.1,Infinity,'fall'],
 snow:['#faffff',.04,Infinity,'land'],ui:['#8bd5ff',.36,2.4,'pop']
}
function cast(a,b,rect){
 let lo=0,hi=1,normal=[0,0]
 for(let i=0;i<2;i++){
 let v=b[i]-a[i],start=rect[i],end=start+rect[i+2]
 if(!v){if(a[i]<start||a[i]>end)return null;continue}
 let u=(start-a[i])/v,w=(end-a[i])/v
 if(min(u,w)>lo){lo=min(u,w);normal=[0,0];normal[i]=-Math.sign(v)}
 hi=min(hi,max(u,w));if(lo>hi)return null
 }
 return {fraction:lo,point:a.map((x,i)=>x+lo*(b[i]-x)),normal}
}
function collision(a,b,p,r){
 let x=b[0]-a[0],y=b[1]-a[1]
 let u=max(0,min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y||1)))
 let point=[a[0]+u*x,a[1]+u*y],gap=hypot(point[0]-p[0],point[1]-p[1])-r
 return {point,gap,touch:gap<=0}
}
function flight({origin:[x,y],velocity:[vx,vy],gravity:g=1530,floor=Infinity,material='wood',angle=0,spin=0},t){
 let bounce=0
 while(t>0&&floor!==Infinity){
 const hit=(sqrt(max(0,vy*vy+2*g*(floor-y)))-vy)/g
 if(hit>t)break
 const dt=max(0,hit)
 x+=vx*dt;y=floor;angle+=spin*dt;t-=dt;bounce++
 vy=-(vy+g*dt)*surfaces[material][1];vx*=.65;spin*=-.49
 if(vy>-15||bounce>=10){t=0;break}
 }
 return {origin:[x+vx*t,y+vy*t+g*t*t/2],angle:angle+spin*t,bounce}
}
function impact(time,point,material='ui',force=1,direction=1){
 const [,elastic,limit,sound]=surfaces[material]
 return {time,point,material,force,direction,sound,broken:force>=limit,elastic}
}
function damage(events,t){
 const hits=events.filter(e=>e.time<=t)
 return {hits,broken:hits.some(e=>e.broken),compression:hits.reduce((s,e)=>s+e.force*.09*Math.exp(-13*(t-e.time))*sin(36*(t-e.time)),0)}
}
module.exports={surfaces,cast,collision,flight,impact,damage}
