const {curve,lerp}=require('../animation/curve.cjs')
function clock(t,impacts=[],slow=[]){
 for(let [a,b,rate] of slow)if(t>a)t-=(Math.min(b,t)-a)*(1-rate)
 for(let e of impacts){
 const dt=t-e.time,hold=e.stop??.043
 if(dt>=0&&dt<hold*4)return e.time+Math.max(0,dt-hold)*4/3
 }
 return t
}
function camera(c,t,keys,{track,weight=1,events=[],size=[1280,720]}={}){
 let [x,y,z,angle=0]=curve(t,keys)
 if(track){x=lerp(x,track[0],weight);y=lerp(y,track[1],weight)}
 if(![x,y,z,angle].every(Number.isFinite))throw Error('camera')
 for(let e of events){
 let d=t-e.time
 if(d<0||d>.4)continue
 let a=e.force*Math.exp(-14*d)*Math.sin(96*d)
 x+=a*9*e.direction;y+=a*4;z+=.016*a
 }
 c.translate(size[0]/2,size[1]/2);c.rotate(angle);c.scale(z,z);c.translate(-x,-y)
}
module.exports={clock,camera}
