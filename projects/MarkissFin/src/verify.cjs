const assert=require("node:assert/strict")
const {pose,elbow,init,render,catPose}=require('./film.cjs')
const hash=()=>require('node:crypto').createHash('sha256')
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
function check(fps){
 let maxHand=0,maxElbow=0,previous=null,tot=0
 for(let i=0;i<18*fps;i++){
  if(i/fps<1.6)continue
  let {a,b,upper,near,blade}=pose(i/fps)
  let farElbow=elbow(upper,a,67,67),nearElbow=elbow(near,b,77,76)
  for(let [left,right,intended] of [[upper,farElbow,67],[farElbow,a,67],[near,nearElbow,77],[nearElbow,b,76],[a,b,55],[a,blade,219]]){
   assert(Math.abs(dist(left,right)-intended)<1e-6,'Contact or length failure at frame '+i)
  }
  if(previous){
   maxHand=Math.max(maxHand,dist(previous.a,a),dist(previous.b,b))
   maxElbow=Math.max(maxElbow,dist(previous.fe,farElbow),dist(previous.ne,nearElbow))
  }
  previous={a,b,fe:farElbow,ne:nearElbow}
  tot++
 }
 console.log({fps,checkedFisherFrames:tot, maxHand,maxElbow})
}
check(30);check(60)
init(640)
const times=[0,1.9,3.8,5.25,8.52,10,12.65,14.4,17.4]
const at=t=>hash().update(render(t).data()).digest('hex')
const reference=times.map(at)
assert.deepEqual(times.slice().reverse().map(at).reverse(),reference)
console.log('Pose geometry and 9 reverse-order render checks passed.')

// Both arms must have a reachable wrist target throughout flight, landing and escape.
let total=0
for(let f=444;f<18*60;f++){
  const {left,right}=catPose(f/60)
  for(const [side,b] of [[-1,left],[1,right]]){
    const a=[side*24,-106],e=elbow(a,b,37,35,side)
    assert(Math.abs(dist(a,e)-37)<1e-6&&Math.abs(dist(e,b)-35)<1e-6,'Unreachable wrist '+f)
    total++
  }
}
console.log(total,'Markiss arm checks passed')
