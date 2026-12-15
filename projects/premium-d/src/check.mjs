import fs from 'node:fs'
import {gsap} from 'gsap'
import assert from 'node:assert/strict'
globalThis.gsap=gsap
const {acting}=await import('./acting.js')
const rig=new URL('../../../library/animations/rig.js',import.meta.url)
const code=fs.readFileSync(new URL('./motion.js',import.meta.url),'utf8').replace('./rig.js',rig.href)
const {motion,geometry}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))
const sample=motion(acting,13.5)
const stats={}
let slide=0
for(let n=0;n<405;n++){
 const p=sample(n/30),g=geometry(p)
 for(const [i,id] of ['leg','backLeg'].entries()){
  const x=i?680:388,y=i?1337:1373
  const [u,v]=g[id](x,y)
  const {lift,at}=p.feet[i]
  if(lift<.0001)slide=Math.max(slide,Math.hypot(u+p.travel-at-x,v-y))
 }
 for(const [part,x0,x1,y0,y1] of [['leg',398,504,1024,1260],['backLeg',602,708,960,1260],['fore',286,344,613,837],['upper',311,394,341,553],['far',754,805,502,711],['body',388,752,695,1030],['tail',121,216,790,1016]]){
  const q=stats[part]??={min:5,max:0,negative:0}
  const fn=g[part]
  for(let x=x0;x<x1;x+=8)for(let y=y0;y<y1;y+=8){
   const [u,v]=fn(x,y),[a,b]=fn(x+1,y),[c,d]=fn(x,y+1)
   const area=(a-u)*(d-v)-(b-v)*(c-u)
   assert(Number.isFinite(area))
   if(area<q.min){q.min=area;q.where=[n,x,y]}
   if(area>q.max){q.max=area;q.peak=[n,x,y]}
   if(area<0)q.negative++
  }
 }
}
console.table(stats)
console.log('Maximum planted sole drift (source px)',slide)
assert(slide<.01)
assert(Object.values(stats).every(s=>s.negative===0))
let left=100,right=100,under=100
for(let n=0;n<405;n++){
 const p=sample(n/30),g=geometry(p)
 if(!p.insert)continue
 for(const [x,y] of [[274,734],[276,757],[277,801],[278,835],[289,866],[312,888],[345,899],[375,876],[388,829],[381,789],[359,758]]){
  const [u,v]=g.fore(x,y)
  const [ax,ay]=g.pocket(421,689),[bx,by]=g.pocket(541,698)
  if(v<ay+(u-ax)*(by-ay)/(bx-ax))continue
  const t=(v-ay)/177
  left=Math.min(left,u-g.pocket(421-29*t,689+177*t)[0])
  right=Math.min(right,g.pocket(541-30*t,698+181*t)[0]-u)
  under=Math.min(under,g.pocket(439,869)[1]-v)
 }
}
console.log('Sampled pocket clearance',left,right,under)
assert(Math.min(left,right,under)>0)
