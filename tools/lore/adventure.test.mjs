import test from 'node:test'
import assert from 'node:assert/strict'
import M from '../../library/animations/adventure.cjs'
import {schedule,shotKey} from './adventure.mjs'
import {block} from './adventure-audio.mjs'

const cast={arm:57,leg:60,stance:19,sole:10,hip:96,bob:4,torso:70,lift:20}
const input={id:'proof',title:'Night',shots:[['approach',1.65,'approach'],['stop',1.85,'hold']],lines:[{id:'one',at:.25,until:1.9,line:'Going?'}]}
const row={wide:[360,200,2],portrait:[210,170,1],focus:'hands',change:'offer'}
const board={art:[],shots:{approach:row,stop:row},events:[{id:'offer',at:1.66,kind:'contact'}]}
const plan=(inp=input,b=board)=>schedule(inp,b,'wide',320,30)
test('adventure frames, samples, distinct gates and half-open cuts',()=>{
 const p=plan(),v=schedule(input,board,'portrait',180,60)
 assert.equal(p.samples,v.samples)
 assert.equal(p.list[0].endSample,p.list[1].startSample)
 assert.equal(v.list[1].start,99)
 assert.equal(v.list[1].camera.cx,210)
 assert.equal(v.events[0].sample,79680)
 assert.notEqual(v.at(1).t,v.at(2).t)
 assert.equal(p.list[1].lines[0].id,'one')
 assert.throws(()=>plan(input,{...board,events:[...board.events,...board.events]}))
 assert.throws(()=>plan({...input,lines:[...input.lines,...input.lines]}))
 assert.throws(()=>plan(input,{...board,shots:{approach:row}}))
})
test('voice and sound effects do not invalidate picture, framing does',()=>{
 const key=p=>shotKey(['render-v1'],p.list[0])
 assert.equal(key(plan()),key(plan({...input,lines:[]})))
 assert.equal(key(plan()),key(plan(input,{...board,events:[...board.events,{id:'fx',at:1,kind:'sound'}]})))
 assert.notEqual(key(plan()),key(plan(input,{...board,shots:{...board.shots,approach:{...row,wide:[360,200,1]}}})))
})
for(const run of [false,true])test('no foot skating through start and brake '+run,()=>{
 for(const dir of [-1,1]){
   let last
   for(let f=0;f<=240;f++){
     const p=M.skeleton(M.travel(f/60,[30,270],dir,cast,{distance:500,steps:10,duration:3.6,run}),cast)
     for(const [i,foot] of p.feet.entries()){
       if(foot.plant&&last?.feet[i].plant)assert.ok(Math.abs(last.feet[i].x-foot.x)<1e-6)
       assert.ok(p.legs[i].miss<1e-6)
     }
     last=p
   }
   assert.equal(last.x,30+dir*500)
   assert.ok(last.feet.every(f=>f.plant))
 }
})
test('jump recovery, gaze, coupled hands, unreachable targets fail',()=>{
 const at=t=>M.skeleton(M.jump(t,[0,100],1,cast,{distance:170,height:75}),cast)
 assert.equal(at(0).y,100);assert.equal(at(1.3).y,100);assert.ok(at(.5).y<40)
 assert.equal(M.look(.5,0,1,-1,1),0)
 const p=M.pair([at(0),cast],[at(1.3),cast],[85,-60])
 assert.deepEqual(p.first.grip,p.second.grip)
 assert.throws(()=>M.carry(at(0),cast,[400,20]))
})
test('score tails continuous on a split sample boundary',()=>{
 const notes=[{at:.004,duration:.19,wave:(t,u)=>Math.sin(490*t)*u}]
 assert.deepEqual(block(0,12000,notes),Buffer.concat([block(0,3721,notes),block(3721,12000,notes)]))
})
test('twelve minutes of sample-clock scheduling only',()=>{
 const p=M.plan(Array.from({length:240},(_,j)=>['s'+j,j%2?3.35:2.65,'test']),30)
 assert.equal(p.frames*1600,34560000)
 for(let i=1;i<p.list.length;i++)assert.equal(p.list[i].start,p.list[i-1].end)
})
