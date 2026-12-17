const {mix,pulse,smooth}=require('./curve.cjs')
const {abs,min,max,hypot,sin,PI}=Math
function move(p,dx,dy){
 for(let q of [p.hip,p.head,p.shoulder,...p.hands,...p.feet]){q[0]+=dx;q[1]+=dy}
 p.ground+=dy;return p
}
function blend(a,b,w){
 const p={...a}
 for(let k of ['hip','shoulder','head'])p[k]=mix(a[k],b[k],w)
 for(let k of ['feet','hands'])p[k]=a[k].map((q,i)=>mix(q,b[k][i],w))
 for(let k of ['face','air','low','slide','curl','stretch','spin','angle','ground','scale'])p[k]+=w*(b[k]-a[k])
 p.lock=a.lock.map((v,i)=>w>=1?b.lock[i]:v&&b.lock[i])
 return p
}
// Constrain a sampled trajectory in world space. A stance ends in a lifted step.
function plant(frames,{stride=88,stepFrames=9,platform=()=>0}={}){
 for(let leg=0;leg<2;leg++){
 let start=-1,anchor=0
 for(let f=0;f<frames.length;f++){
 const p=frames[f],foot=p.feet[leg],offset=platform(f)
 if(!p.lock[leg]||abs(foot[1]-(p.ground-11*p.scale))>2*p.scale){start=-1;continue}
 if(start<0){anchor=foot[0]-offset;start=f}
 const dx=foot[0]-offset-anchor
 if(abs(dx)>stride*p.scale*(leg?.83:1)){
 const n=min(f-start,stepFrames)
 for(let j=1;j<n;j++){
 let q=frames[f-n+j],v=j/n
 q.feet[leg]=[anchor+dx*smooth(v)+platform(f-n+j),q.ground-q.scale*(11+27*sin(PI*v))]
 q.lock[leg]=false
 }
 anchor+=dx;start=f
 }
 foot[0]=anchor+offset
 }
 }
 return frames
}
function attach(p,part,i,point,w=1){
 const limb=p[part][i]=mix(p[part][i],point,w)
 if(part==='feet'&&w>0)p.lock[i]=false
 return limb
}
function cap(p,maxReach=173){
 for(const [part,base] of [['hands',p.shoulder],['feet',p.hip]])for(let q of p[part]){
 const len=hypot(q[0]-base[0],q[1]-base[1])
 if(len>p.scale*maxReach)for(let k=0;k<2;k++)q[k]=base[k]+(q[k]-base[k])*p.scale*maxReach/len
 }
 return p
}
module.exports={move,blend,plant,attach,cap}
