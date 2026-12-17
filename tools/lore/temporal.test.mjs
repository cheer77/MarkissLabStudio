import test from 'node:test'
import assert from 'node:assert/strict'
import {timeDrawings,continuity,rhythms,alphaGap} from '../../library/animations/temporal.mjs'

test('cadence fits exact integer budgets without skipping drawings',()=>{
  for(const name in rhythms)for(let n=5;n<=100;n++){
    const ids=['a','b','c','d','e']
    const cells=timeDrawings(ids,n,name)
    assert.deepEqual(cells.map(x=>x[0]),ids)
    assert(cells.every(([,v])=>v>=1&&Number.isInteger(v)))
    assert.equal(cells.reduce((a,b)=>a+b[1],0),n)
  }
})
test('invalid beats rejected',()=>{
  for(const [ids,n,w] of [[[],2],[[1],0],[[1],1,'unknown'],[[1,2],2,[0]],[[1,2],1]])
    assert.throws(()=>timeDrawings(ids,n,w))
})
const pose=(x,config={})=>({id:'c'+x,points:{tip:[x,0]},...config})
test('resets velocity across cuts and after missing observations',()=>{
  const t=continuity([pose(0),pose(120,{cut:true}),{points:{}},pose(40)],30)
  assert.deepEqual(t.flatMap(t=>t.warnings),[])
})
test('velocity and acceleration in seconds',()=>{
  const t=continuity([pose(1),pose(4),pose(8)],30)
  assert.equal(t[2].motion.tip.speed,120)
  assert.equal(t[2].motion.tip.acceleration,900)
})
test('checks turning angle across holds',()=>{
  const t=continuity([pose(1),pose(7),pose(7),pose(1)],30)
  assert(t.at(-1).warnings.includes('reversal tip'))
})
test('accent suppresses jump but never contact failures',()=>{
  const r=continuity([pose(1),pose(60,{accent:'impact',contacts:[
    {feature:'tip',target:[0,0],radius:48,tolerance:1}]})],30)
  assert.deepEqual(r[1].warnings,['contact tip'])
})
test('hold duration and explicit rests',()=>{
  const t=continuity(Array.from({length:17},(_,i)=>pose(0,{intentional:i===16})),30)
  assert.deepEqual(t[15].warnings,['hold'])
  assert.deepEqual(t[16].warnings,[])
})
test('relative size comparison resets at cut',()=>{
  const r=continuity([10,12,16].map((w,i)=>pose(0,{sizes:{glass:w},cut:i===2})),30)
  assert.deepEqual(r.map(e=>e.warnings),[[],['size glass'],[]])
})
test('alpha gap measured independently of marks',()=>{
  const data=Buffer.alloc(64,255)
  for(let i=0;i<4;i++)data[16*i+7]=0
  assert.equal(alphaGap(data,4,[0,0,4,4]),1)
  data[23]=255
  assert.equal(alphaGap(data,4,[0,0,4,4]),0)
  assert.throws(()=>alphaGap(data,4,[0,0,4,5]))
})
