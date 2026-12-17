// Validation is independent of the frame cache. Compare two world-space
// landmarks after projecting through the same camera as the renderer.
import {projection} from './contact.cjs'
export const distance=(a,b,z=0)=>Math.hypot(a[0]-b[0],a[1]-b[1],z)
export function measurements(width,height){
 const peaks={}
 let margin=Infinity,at=-1
 function frame(f,camera){
   const screen=projection(camera,width).world
   function record(name,n){
     if(!Number.isFinite(n))throw Error('Invalid measurement '+name+' frame '+f)
     const r=peaks[name]??={max:-1,frame:-1,count:0}
     if(n>r.max){r.max=n;r.frame=f}
     r.count++
   }
   function bounds(p){
     const [x,y]=screen(p),v=Math.min(x,width-x,y,height-y)
     if(v<margin){margin=v;at=f}
   }
   const contact=(name,a,b)=>record(name,distance(screen(a),screen(b)))
   function link(l,lengths,side){
     const {joint,root,end,jointZ=0}=l
     const [a,b]=lengths
     const cross=(joint[0]-root[0])*(end[1]-root[1])-(joint[1]-root[1])*(end[0]-root[0])
     if(!(side*cross>=-1e-7))throw Error('Bend reversed at frame '+f)
     record('links',Math.max(Math.abs(distance(root,joint,jointZ)-a),Math.abs(distance(joint,end,jointZ)-b)))
     record('miss',l.miss)
   }
   return {record,bounds,contact,link}
 }
 return {frame,report:()=>({peaks,margin,at})}
}
