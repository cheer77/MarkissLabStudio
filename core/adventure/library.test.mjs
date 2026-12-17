import test from 'node:test'
import assert from 'node:assert/strict'
import A from './index.cjs'
test('movement signatures, reflection, tempo, translation and targets',()=>{
 const unique=new Set()
 for(const n of A.names){
 const trace=[]
 for(let i=0;i<=40;i++){
 const u=i/40,a=A.pose(n,u,{duration:1}),b=A.pose(n,u/2,{duration:1,speed:2,direction:-1,scale:2,origin:[7,9]})
 const nodes=p=>[p.hip,p.head,p.shoulder,...p.hands,...p.feet]
 for(let j=0;j<7;j++){
 const [x,y]=nodes(a)[j],[X,Y]=nodes(b)[j]
 assert.ok(Math.hypot(X+2*x-7,Y-2*y-9)<1e-6,n)
 }
 trace.push(nodes(a))
 }
 unique.add(JSON.stringify(trace))
 const mode=A.attacks[n]?.[0],p=A.pose(n,mode==null?1:.5,{duration:1,origin:[50,280],direction:-1,target:[-10,174]})
 if(mode==null){assert.ok(Math.abs(p.hip[0]+10)<1e-6,n);assert.equal(p.ground,174)}
 else assert.deepEqual((mode<2?p.hands:p.feet)[mode%2],[-10,174])
 }
 assert.equal(unique.size,60)
})
test('grips, chain, surface contact, persistent damage and flight',()=>{
 for(const type of A.types)for(let f=0;f<120;f++){
 const w=A.weapon(type,{scale:.72,origin:[3,8],omega:9,time:f/60}),p=A.pose('idle',0)
 A.hold(p,w);assert.deepEqual(p.hands.map(a=>a.map(Math.round)),w.grips.map(a=>a.map(Math.round)))
 if(w.chain.length)assert.ok(Math.abs(Math.hypot(...w.chain[0].map((x,i)=>x-w.chain[1][i]))-.72*36)<1e-6)
 }
 for(let material in A.surfaces){
 const a=A.arrow([0,5],[200,5],[50,0,20,20],100,material,2)
 assert.equal(a.event.time,.5)
 assert.deepEqual(a.sample(1).origin,[50,5])
 assert.equal(A.damage([a.event],.4).hits.length,0)
 assert.equal(A.damage([a.event],3).hits.length,1)
 }
 assert.ok(A.release(A.weapon('staff'),{velocity:[20,0],floor:50},.3).bounce>0)
})
test('pair grip and interruption',()=>{
 const s=A.choreograph({a:{style:'Kit'},b:{style:'Heavy',origin:[170,0]}},[
 {id:'a',at:0,name:'jab'},{id:'a',at:.25,name:'grab',interrupt:true,bind:{to:'b',zone:'hands',start:.4,end:.65}},
 {id:'b',at:.42,name:'stumble'}])
 const {a,b}=s(.5)
 assert.deepEqual(a.hands[1],b.hands[0])
})
test('two-handed grabs and release in either direction',()=>{
 for (const n of ['grab','lift','throw','counterThrow'])for(const direction of [1,-1]){
  const o={direction,scale:.7,duration:1,origin:[340,285]}
  const {actor,victim}=A.grapple(n,.4,o)
  actor.hands.forEach((v,i)=>assert.ok(v.every((x,j)=>Math.abs(x-victim.hands[1-i][j])<1e-8)))
  const end=A.grapple(n,1,o)
  assert.equal(end.grip,0)
  if(n.toLowerCase().includes('throw')){
   assert.ok(end.landed)
   assert.equal(Math.sign(end.victim.hip[0]-340),direction*(n==='throw'?1:-1))
  }
 }
})
