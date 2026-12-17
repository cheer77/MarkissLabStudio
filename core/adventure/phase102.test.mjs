import test from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {createHash} from 'node:crypto'
import {schedule} from './adventure.mjs'
import M from './motion.cjs'
import stage from './stage.cjs'
import pose from './pose.cjs'
const require=createRequire(import.meta.url)
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const near=(x,y=0)=>assert.ok(Math.abs(x-y)<1e-6,x+' vs '+y)
test('a remote prop requires new blocking',()=>{
 assert.throws(()=>pose({targets:[null,[300,-90]]}),/Restage/)
})
test('five-minute profile has its own bounds',()=>{
 assert.deepEqual(require('./profiles.json').five,{min:300,max:300,modes:['wide']})
 assert.equal(require('./profiles.json').short.max,45)
})
for(const [id,mode,w] of [['trio-proof','wide',256],['red-dot','portrait',144]])test(id+' / geometry at every frame, sequential and shuffled pictures',()=>{
 const src='../../projects/'+id+'/src/',get=name=>require(src+name)
 const tl=schedule(get('story.json'),get('board.json'),mode,w,30)
 const current={},last={},samples=new Map()
 let peak=0,error=0,contacts=0
 const player=stage(get('scene.cjs').direct,tl.seconds,mode==='portrait',get('cast.json'),p=>{current[p.id]=p})
 player.init(mode,w,30)
 const hash=i=>createHash('sha256').update(player.frame(i/30,tl.list[tl.at(i).index]).data()).digest('hex')
 for(let i=0;i<tl.frames;i++){
   const h=hash(i),t=i/30
   if(i%43===0||tl.at(i).start===i)samples.set(i,h)
   const {cat,pip,kit}=current
   const world=(p,j)=>{const a=p.pose.arms[j].end;return [p.x+(p.s??1)*a[0],p.y+(p.s??1)*a[1]]}
   for(const p of [cat,kit,pip])for(const [j,a] of p.pose.arms.entries()){
     for(const x of [a.root,a.end])near(Math.hypot(dist(a.joint,x),a.jointZ??0),a.length)
     near(a.miss??0)
     if(p!==cat)continue
     if(last[j])peak=Math.max(peak,dist(last[j],a.joint))
     last[j]=a.joint
     if(a.w===1){
       contacts++
       error=Math.max(error,dist(a.end,p.o.targets[j]))
     }
   }
   if(id==='trio-proof'){
     if(t>=3.18&&t<=4.65){
       const turn=Math.PI*(M.ease(t,3.21,3.75)+M.ease(t,3.96,4.52))
       near(dist(world(cat,1),[650-39.34+5.9*Math.cos(turn),-101.66+1.45*Math.cos(turn)]))
     }
     if(t>=12.88&&t<=17.6)near(dist(world(cat,1),world(pip,1)))
     if(t>=12.18&&t<=18.78)near(dist(world(cat,0),world(kit,0)))
   }else if(t>=20.65&&t<=22.26)near(dist(world(cat,1),world(pip,1)))
 }
 assert.ok(peak<14&&contacts>40)
 near(error)
 console.log({id,contacts,error,peak})
 for(const i of [...samples.keys()].sort((a,b)=>a*71%137-b*71%137))assert.equal(hash(i),samples.get(i))
})
test('rescue at both frame rates retains the load-bearing hand, both feet and grip',()=>{
 const {grab}=require('../../projects/first-class/src/stage102.cjs')
 for(const fps of [30,60]){
   let prev
   for(let i=0;i<3.1*fps;i++){
     const l=i/fps,g=grab(l),p=M.articulatedRig(g.po),k=M.articulatedRig(g.ko)
     for(const a of [...p.arms,...k.arms,...p.legs])near(a.miss)
     for(const [j,leg] of p.legs.entries())if(prev)near(dist(leg.end,prev.legs[j].end))
     const kit=j=>[g.kx+.92*k.arms[j].end[0],g.ky+.92*k.arms[j].end[1]]
     if(l<=1.12)near(dist(kit(1),[-82,-6]))
     if(l>=.42&&l<=1.65)near(dist(kit(0),[g.px-p.arms[0].end[0],p.arms[0].end[1]]))
     prev=p
   }
   near(grab(2.42).ky)
 }
})
test('station sockets, handoff and release at 60 Hz',()=>{
 const {stage}=require('../../projects/last-percent/src/platform102.cjs')
 for(let i=0;i<2640;i++){
   const t=i/60,m=stage(t)
   for(const a of [m.red,m.teal])for(let j of [0,1])near(dist(a.arms[j].end,a.targets[j]))
   if(t<=26.16)assert.ok(dist(m.plug,m.red.arms[1].end)<13)
   if(t>=26.01&&t<=28.48)assert.ok(dist(m.plug,m.teal.arms[0].end)<13)
   if(t>=28.46)near(dist(m.plug,[m.usb[0],m.usb[1]-12]))
   if(t>=39.02&&t<=41.04)assert.ok(dist(m.secondPlug,m.red.arms[1].end)<12)
   if(t>=41.02)near(dist(m.secondPlug,[m.socket[0],m.socket[1]+11]))
 }
})
