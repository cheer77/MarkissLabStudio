const assert=require('node:assert/strict')
const motion=require('../../../library/animations/adventure.cjs')
const cast=require('./cast.json'),{blocking}=require('./stage.cjs')
const q=Object.fromEntries(require('./board.json').events.map(e=>[e.id,e.at]))
const close=(p,q)=>assert.ok(Math.hypot(p[0]-q[0],p[1]-q[1])<1e-6)
let prev={},frames=0
for(let f=0;f<60*44;f++){
 const t=f/60,p=blocking(t,q,motion,cast)
 for(const id of ['A','B']){
   const b=id==='A'?cast.rush:cast.pride
   for(let [i,l] of p[id].legs.entries()){
     const foot=p[id].feet[i]
     close(l.end,[foot.x,foot.y-b.sole])
     if(foot.plant&&prev[id]?.feet[i].plant)close(l.end,prev[id].legs[i].end)
   }
 }
 close(p.aHands[1].end,[p.phoneA[0]-17,p.phoneA[1]+23])
 if(t>=q.meet&&t<q.meet+.2)close(p.aHands[0].end,p.bHands[1].end)
 if(t>=q.draw&&t<q.meet)close(p.aHands[0].end,p.grip)
 if(t>=q.meet&&t<q.plug-.04)close(p.bHands[1].end,p.grip)
 if(t>=q.disconnect&&t<=q.share)close(p.aHands[0].end,p.mainTip)
 if(t>=q.share)close(p.mainTip,[p.phoneB[0],p.phoneB[1]+49])
 prev=p;frames++
}
console.log(frames,'poses, locked supports and connector anchors OK')
