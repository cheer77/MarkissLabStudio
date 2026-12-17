// Stateless Canvas actors. Origin at boot contact. Angles in radians.
function stageKit(c){
const {sin,cos,PI}=Math, ease=x=>.5-.5*cos(PI*Math.max(0,Math.min(1,x)))
function at(x,y,k,r,fn){c.save();c.translate(x,y);c.rotate(r);c.scale(k,k);fn();c.restore()}
function box(x,y,w,h,f,r=0){c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function dot(x,y,r,f,h=r){c.fillStyle=f;c.beginPath();c.ellipse(x,y,r,h,0,0,7);c.fill()}
function line(f,w,...p){c.strokeStyle=f;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke()}
function poly(f,...p){c.fillStyle=f;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.fill()}
const ink='#152036',red='#f04634',gold='#ffbb43',white='#fff3cb'
function lamp(x,y,on){
line(ink,4,x-10,y+18,x,y,x+10,y+18)
box(x-14,y+16,28,38,ink,6);box(x-10,y+20,20,26,on?white:'#4a647d',3)
if(on){let g=c.createRadialGradient(x,y+30,2,x,y+30,130);g.addColorStop(0,'#ffd469bb');g.addColorStop(1,'#ffb32f00');dot(x,y+30,130,g)}
}
function actor(t,{yaw=0,gait=0,run=false,jump=0,bend=0,fall=0,wave=0,shock=0,smile=0,carry=null,coat=red,reach=0}={}){
let p=t*(run?12:7),bob=5*gait*cos(2*p)+2*sin(3*t),hip=-78+bob+22*bend
at(0,-jump*85,1,fall*1.35,()=>{
for(let d of [-1,1]){
let x=d*(18+gait*32*sin(p)),y=-9-((run?42:25)*gait*Math.max(0,d*cos(p))**2)-jump*(20+12*d)
line(d<0?ink:'#293955',22,d*13,hip,x*.55+10+15*bend,-44+y*.45+10*bend,x,y)
box(x-13,y-12,32,20,ink,7);box(x-13,y+4,33,5,'#677486',2)}
at(0,hip,1,bend*.77+gait*.15+.028*sin(3*t),()=>{
poly(gold,-8,-65,-88,-57+9*sin(t*5),-101,-42+8*sin(t*5),-8,-48)
box(-35,-70,70,83,coat,24);box(-36,-9,72,17,'#ac2736',6)
line(gold,3,9*yaw,-48,9*yaw,4)
for(let d of [-1,1]){
let x=d*42-32*d*gait*sin(p)+reach*50,y=-5-12*gait+d*4
if(d===1){x+=wave*(23+14*sin(t*9));y-=wave*104+reach*46}
line(d<0?'#ab2938':coat,22,d*26,-49,d*41+reach*17,-28-40*wave*(d>0),x,y)
dot(x,y,12,ink);if(d>0&&carry!==null)at(x,y,1,.19*sin(t*5)-bend*.77,()=>lamp(0,0,carry))}
at(3*yaw,-102,1,-.28*bend+.05*sin(t*3-.4),()=>{
dot(0,0,50,ink);dot(0,0,47,coat);dot(10*yaw,4,39,ink)
dot(18*yaw,8,33-6*Math.abs(yaw),'#f69d70',32)
dot(22*yaw,6,29-5*Math.abs(yaw),'#ffd19d',27)
dot(47*yaw,11,6,'#ed875e')
for(let d of [-1,1]){
let x=26*yaw+d*13*(1-.5*Math.abs(yaw))
if(d*yaw>.81)continue
dot(x,6,4,ink,Math.abs(sin(t*1.7))<.08?1:6+2*shock)
line(ink,3,x-5,-4-shock*6,x+4,-5-shock*6+d*3)}
if(shock>.4)dot(yaw*29,23,5,ink,7)
else line(ink,3,yaw*28-6,21,yaw*28,22+4*smile,yaw*28+6,21)
box(-39,-28,78,21,gold,10);dot(-8,-49,12,gold)})
box(-39,-73,78,18,gold,9)
})})}
function snow(t,n=210,rain=false){for(let j=1;j<=n;j++){
let z=1+j%4,x=(j*337+t*z*36)%1340-180,y=(j*157+t*z*29)%640-50
line('#e8ffff99',z*.63,x,y,x+z,y+z*(rain?5:.8))}}
function route(points,u){for(let i=1;i<points.length;i++){let [x,y]=points[i-1],[a,b]=points[i],v=ease(u*(points.length-1)-i+1);line(gold,5,x,y,x+(a-x)*v,y+(b-y)*v);dot(x,y,6,white)}}
function gauge(n,max){for(let j=0;j<max;j++)box(j*14,0,10,20,j<n?gold:ink,3)}
return {at,box,dot,line,poly,actor,lamp,snow,route,gauge,ease,ink,red,gold,white}
}
