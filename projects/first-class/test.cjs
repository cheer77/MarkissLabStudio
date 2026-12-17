const test=require('node:test'),a=require('node:assert/strict')
const {rig,plan,solve,camera,leap}=require('./core/motion.cjs'),{init,frame,grab,luggage,toss}=require('./src/film.cjs')
const story=require('./src/story.json'),cast=require('./src/cast.json'),shots=require('./src/shots.cjs')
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
    near(length(r.waist,leg.joint),39)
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
  let p=rig(g.po).arms[1],k=rig(g.ko).arms[1]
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
