import test from 'node:test'
import assert from 'node:assert/strict'
import motion from '../../core/adventure/motion.cjs'
import legacy from '../../library/animations/adventure.cjs'
import {selectShots} from './adventure.mjs'
import qc from '../../projects/maximum-suction/work/qc.cjs'
import {space} from '../../core/adventure/contact.cjs'
test('Unequal arms report the full unreachable arc without stretching',()=>{
 assert.equal(legacy.armAt,motion.armAt)
 const distances=[]
 const shoulder=[24,-106]
 for(let frame=3060;frame<=3303;frame++){
   const t=frame/30,x=65+5*Math.sin(7*t),y=-74-5*Math.cos(7*t)
   const d=Math.hypot(x,y)
   const {miss,end,joint,jointZ}=motion.armAt(shoulder,[24+x,-106+y],[37,35],-1,0,1,1,.6)
   const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],jointZ)
   assert.ok(Math.abs(length(shoulder,joint)-37)<1e-8)
   assert.ok(Math.abs(length(joint,end)-35)<1e-8)
   assert.ok(miss>21&&Math.abs(miss+72-d)<1e-8)
   distances.push(d)
 }
 assert.deepEqual([distances.length,Math.min(...distances).toFixed(2),Math.max(...distances).toFixed(2)],[244,'93.49','103.49'])
 assert.equal(motion.armAt([0,0],[0,0],[37,35],1,0,1).miss,2)
 assert.equal(motion.armAt([0,0],[20,15],42,1,0,1).length,42)
})
test('World transform inverts rotation and cast scale',()=>{
 const g=space(-5,17,-2.14,.92)
 const [x,y]=g.local(g.world([12,34]))
 assert.ok(Math.hypot(x-12,y-34)<1e-10)
})
test('Preview selection requires whole shots and preserves absolute frame numbers',()=>{
 const plan=motion.plan([['a',1],['b',2],['c',3]],30)
 assert.deepEqual(selectShots(plan,'30-180'),plan.list.slice(1))
 for(const range of ['1-30','30-0','30-181','b','0-179'])assert.throws(()=>selectShots(plan,range))
})
test('All 840 poses respect contacts, support, bend, prop ownership and framing',()=>qc.audit())
test('Random and reverse access reproduce pixels and drawing order',()=>qc.compareFrames())
