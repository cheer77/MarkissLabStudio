import {createRequire} from 'node:module'
const require=createRequire(import.meta.url)
const test=require('node:test'),a=require('node:assert/strict')
const {articulatedRig:rig,plan,solve,camera,leap}=require('../../library/animations/adventure.cjs'),{init,frame,grab,luggage,toss}=require('../../projects/first-class/src/stage101.cjs')
const story=require('../../projects/first-class/src/story.json'),cast=require('../../projects/first-class/src/cast.json'),shots=require('../../projects/first-class/src/shots.cjs')
const length=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])
const near=(x,v=0,tol=.00001)=>a.ok(Math.abs(x-v)<tol,x+' != '+v)
test('timeline boundaries and random access',()=>{
 for(let fps of [30,60]){
  const p=plan(story.shots,fps)
  a.equal(p.frames,32.5*fps)
  for(let shot of p.list){
   a.equal(p.at(shot.start).name,shot.name)
   a.equal(p.at(shot.end-1).index,shot.index)
   a.ok(shots[shot.name])
  }
  a.throws(()=>p.at(p.frames));a.throws(()=>p.at(-1))
 }
})
test('11, 12 and 13 minutes fit and have no lost frames',()=>{
 for(const mins of [11,12,13])for(const fps of [30,60]){
  let p=plan(Array.from({length:mins*12},()=>['pass',5]),fps)
  for(let i=0;i<mins*60*fps;i++)a.equal(p.at(i).index,Math.floor(i/(fps*5)))
  a.equal(p.frames,mins*60*fps)
 }
})
test('rejected inputs',()=>{
 for(let spec of [[],[['a',0]],[['a',NaN]],[['a',.0001]]])a.throws(()=>plan(spec,30))
 a.throws(()=>camera('portrait',721,shots.carry))
})
test('local voice slots are nonoverlapping and allow a silent rescue',()=>{
 let cut=0
 for(let line of story.lines){a.ok(line.at>=cut&&line.until>line.at);cut=line.until}
 a.ok(cut<=plan(story.shots,60).seconds)
 a.ok(!story.lines.some(l=>l.at<23.35&&l.until>20.25))
})
test('reachable, coincident and distant targets use constant bone lengths',()=>{
 for(let target of [[0,0],[90,100],[-9,-5],[36,0]]){
  const chain=solve([0,0],target,30)
  near(length(chain.joint,chain.end),30)
  near(length([0,0],chain.joint),30)
  near(length(chain.end,target),chain.miss)
 }
})
for (let walk of [false,true])test((walk?'walking':'running')+' supports stay planted at both character scales',()=>{
 for(let id of Object.keys(cast)){
  const scale=cast[id].size,speed=walk?116:360,period=walk?.72:.52
  let prev=[null,null],support=0
  for(let i=0;i<400;i++){
   let clock=i/60
   const r=rig({clock,speed:speed/scale,move:1,walk,period})
   r.legs.forEach((leg,j)=>{
    near(length(leg.end,leg.joint),39)
    near(length(leg.root,leg.joint),39)
    if(leg.plant){
      const x=clock*speed+leg.end[0]*scale
      near(leg.end[1],-11); near(leg.miss)
      if(prev[j]!==null)near(x,prev[j])
      prev[j]=x;support++
    }else prev[j]=null
   })
  }
  a.ok(support>100)
 }
})
test('jump starts and ends at ground level',()=>{
 near(leap(0,105));near(leap(.5,105),105);near(leap(1,105))
})
test('rescue at full contact uses the same point in world space',()=>{
 let count=0
 for(let i=0;i<186;i++){
  const g=grab(i/60)
  if(g.reach<.999999)continue
  let p=rig(g.po).arms[0],k=rig(g.ko).arms[0]
  near(p.miss);near(k.miss)
  near(length([g.px-p.end[0],g.py+p.end[1]],g.at))
  near(length([g.kx+k.end[0]*cast.kit.size,g.ky+k.end[1]*cast.kit.size],g.at))
  count++
 }
 a.ok(count>=70)
})
test('bottom corners of luggage clear the pier in the carry and toss',()=>{
 for(let i=0;i<360;i++)for(let running of [true,false]){
  let l=i/60
  if(!running&&l>1.22)continue
  const p=running?luggage(l):toss(l)
  const hand=p.hand||[p.hx,p.hy]
  const arm=rig({clock:l,move:running?1:0,lean:p.lean??.34,bend:p.bend||0,hands:[null,hand]}).arms[1]
  near(arm.miss)
  const lower=arm.end[1]+109*Math.cos(p.angle)+76*Math.abs(Math.sin(p.angle))
  a.ok(lower< -8)
 }
})
for(let [mode,width] of [['portrait',180],['wide',320]])test('backwards seek gives matching pixels in '+mode,()=>{
 let tl=init(mode,width,60)
 const hash=i=>require('crypto').createHash('sha256').update(frame(i).data()).digest('hex')
 const frames=tl.list.map(o=>[o.start,Math.floor((o.start+o.end)/2),o.end-1]).flat()
 let values=frames.map(hash)
 for(let i=values.length-1;i>=0;i--)a.equal(values[i],hash(frames[i]))
})
const {stage}=require('../../projects/last-percent/src/platform101.cjs')
const night=require('../../projects/last-percent/src/stage101.cjs')
const {footprints}=require('../../library/animations/adventure.cjs')
test('moving shoulder line follows the upper body, independent of hips',()=>{
 for(let f=0;f<=120;f++){
   const lean=Math.sin(f/20)*.87, p=rig({lean,bend:f/120,shift:6})
   const [right,left]=p.arms.map(a=>a.root)
   near(length(right,left),38);near(length(p.legs[0].root,p.legs[1].root),16)
   near(Math.atan2(right[1]-left[1],right[0]-left[0]),lean)
   a.ok(p.arms.every(x=>length(x.root,p.neck)>17))
 }
 a.throws(()=>rig({span:0}));a.throws(()=>rig({hip:0}));a.throws(()=>rig({legLength:-2}))
})
test('unreachable or folded arms report the miss without stretching',()=>{
 for(const hands of [[[1200,45],[-19,-111]],[[19,-111],[0,900]]]){
  const p=rig({hands})
  for(const arm of p.arms){a.ok(arm.miss>0);near(length(arm.root,arm.joint),42);near(length(arm.joint,arm.end),42)}
 }
})
test('bag windup uses a constant length through elbow rotation',()=>{
 for(let f=0;f<=73;f++){
   const t=f/60,g=toss(t)
   const {arms}=rig({...g,hands:[null,[g.hx,g.hy]],rolls:[0,Math.PI*f/73]})
   const p=arms[1]
   near(p.miss);near(Math.hypot(length(p.joint,p.root),p.jointZ),42)
   near(Math.hypot(length(p.end,p.joint),p.jointZ),42)
 }
})
test('First Class lift and release have no elbow teleport or planted hero foot drift',()=>{
 let last
 for(let f=0;f<186;f++){
   const q=grab(f/60)
   const pair=[rig(q.po),rig(q.ko)]
   for(let [i,p] of pair.entries()){
     for(let [j,arm] of p.arms.entries()){
       near(arm.miss)
       if(last)a.ok(length(arm.joint,last[i].arms[j].joint)<6.5)
     }
   }
   for(let j=0;j<2;j++){near(pair[0].legs[j].miss);if(last)near(length(pair[0].legs[j].end,last[0].legs[j].end))}
   last=pair
 }
})
test('distance-based steps reject a zero stride and retain ground contact through acceleration',()=>{
 a.throws(()=>footprints(4,0,10));a.throws(()=>footprints(14,150,0))
 for(let i=0;i<1000;i++)a.ok(footprints(327*i/1000,327,8).some(f=>f.plant))
})
test('station walk preserves fixed floor contacts at both speeds',()=>{
 for(let fps of [30,60]){
  let last
  for(let f=0;f<fps*44;f++){
    const m=stage(f/fps)
    for(const key of ['red','teal'])for(const [i,l] of m[key].legs.entries()){
      near(l.miss)
      if(!l.plant)continue
      near(l.end[1],354-11*1.1)
      if(last?.[key].legs[i].plant)near(length(l.end,last[key].legs[i].end))
    }
    last=m
  }
 }
})
test('station shoulders stay distinct, hands reach targets and elbows stay continuous',()=>{
 let last
 for(let f=0;f<2640;f++){
  const m=stage(f/60)
  for(const key of ['red','teal']){
    const actor=m[key]
    near(length(actor.arms[0].root,actor.arms[1].root),46.2)
    for(let [j,arm] of actor.arms.entries()){
      near(arm.miss);near(length(arm.end,actor.targets[j]))
      for(let end of [arm.root,arm.end])near(Math.hypot(length(arm.joint,end),arm.jointZ*1.1),45*1.1)
      if(last)a.ok(length(last[key].arms[j].joint,arm.joint)<5)
    }
  }
  last=m
 }
})
test('a plug has an owner up to handoff, then seats at the defined socket',()=>{
 let both=0
 for(let f=0;f<44*60;f++){
   const t=f/60,m=stage(t)
   const right=length(m.red.arms[1].end,m.plug)<=13
   const left=length(m.teal.arms[0].end,m.plug)<=13
   if(t<28.46)a.ok(right||left,'loose plug at '+t)
   else near(length(m.plug,[m.usb[0],m.usb[1]-12]))
   if(left&&right)both++
   if(t>=39.58&&t<=41.02)a.ok(length(m.red.arms[1].end,m.secondPlug)<12)
   if(t>=41.02)near(length(m.secondPlug,[m.socket[0],m.socket[1]+11]))
   if(t<41.96)near(length(m.teal.arms[1].end,m.handle))
 }
 a.ok(both>=7)
})
test('station framing stays within the illustrated stage at every rendered frame',()=>{
 for(let f=0;f<1320;f++){
   const [x,y,z]=night.shot(f/30)
   a.ok(x-400/z>=-1e-5&&x+400/z<800.0001)
   a.ok(y-225/z>=-1e-5&&y+225/z<450.0001)
 }
})
test('station reseeks reproduce exact pixels at the handoff and reveal',()=>{
 night.init(480)
 const hash=t=>require('crypto').createHash('sha256').update(night.frame(t).data()).digest('hex')
 const times=[0,3.98,7,10,17.2,25.9,26.1,27.7,28.5,31,34.9,39.9,41.02,43.96],samples=times.map(hash)
 for(let i=times.length-1;i>=0;i--)a.equal(samples[i],hash(times[i]))
})

test('two distinct grips, both cables and phone supports through the exchange',()=>{
 for(let i=0;i<2640;i++){
   const t=i/60,m=stage(t)
   near(length(m.red.arms[0].end,[m.phone[0]-20,m.phone[1]+11]))
   if(t>=33.78)near(length(m.teal.arms[0].end,[m.phone2[0]-20,m.phone2[1]+12]))
   if(t>=26.01&&t<=26.16){
     near(length(m.red.arms[1].end,[m.plug[0]+12,m.plug[1]+1]))
     near(length(m.teal.arms[0].end,[m.plug[0]-11,m.plug[1]-2]))
   }
   if(t>=39.02&&t<=41.04)near(length(m.red.arms[1].end,[m.secondPlug[0]+10,m.secondPlug[1]+5]))
   near(length(m.jack,[m.phone[0],m.phone[1]+42]))
   near(length(m.aux,[m.B+94,271]))
 }
})
test('actual pilot poses, world supports, arm layers, release and shuffled seeks',()=>{
 const film=require('../../projects/first-class/src/stage101.cjs')
 const hash=i=>require('crypto').createHash('sha256').update(frame(i).data()).digest('hex')
 for(const [mode,width,fps] of [['wide',256,30],['portrait',144,60]]){
   const tl=init(mode,width,fps),previous=new Map(),samples=new Map()
   let shot,maxMiss=0,maxDrift=0,maxElbow=0,plantCount=0
   film.observe(({id,x,y,t,f,s,o,pose})=>{
     const {name,start}=shot,l=t-start/fps
     const key=name+id+(t>=17.7&&t<18.34?'insert':'')
     const old=previous.get(key)
     const consecutive=old&&t-old.t<1.01/fps
     const pan=['carry','hurry'].includes(name)?360*l:name==='return'?-236*l:0
     const world=([u,v])=>[x+pan+f*s*u,y+s*v]
     const feet=pose.legs.map(leg=>leg.plant&&y===0?world(leg.end):null)
     for(const [j,arm] of pose.arms.entries()){
       maxMiss=Math.max(maxMiss,arm.miss,pose.legs[j].miss)
       if(consecutive){
         a.equal(!!o.forward,old.forward)
         maxElbow=Math.max(maxElbow,length(arm.joint,old.pose.arms[j].joint)*fps/60)
         if(feet[j]&&old.feet[j]){
           maxDrift=Math.max(maxDrift,length(feet[j],old.feet[j]))
           plantCount++
         }
       }
     }
     if(o.prop)near(length(pose.arms[1].end,o.hands[1]))
     if(name==='hold')near(length(world(pose.arms[0].end),[82,-6]))
     if(name==='help'&&l>=.42&&l<=1.65)near(length(world(pose.arms[0].end),grab(l).at))
     previous.set(key,{t,pose,feet,forward:!!o.forward})
   })
   try{
     for(let i=0;i<tl.frames;i++){
       shot=tl.at(i)
       if(i%37===0||i===shot.start||i===shot.end-1)samples.set(i,hash(i))
       else frame(i)
     }
   }finally{film.observe(null)}
   console.log({mode,maxMiss,maxDrift,maxElbow,plantCount})
   near(maxMiss);near(maxDrift);a.ok(plantCount>100);a.ok(maxElbow<12)
   for(const i of [...samples.keys()].sort((x,y)=>x*7919%997-y*7919%997))a.equal(hash(i),samples.get(i))
 }
 const release=toss(1.22)
 near(film.approach(1.22).x,-71);near(release.hx,60);near(release.hy,-150);near(release.angle,-.35)
 near(grab(2.42).ky)
})
