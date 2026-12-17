import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'
const window={}
for(const name of ['turns','acting'])vm.runInNewContext(readFileSync(new URL('../../library/animations/'+name+'.js',import.meta.url),'utf8'),{window})
const {sample,pulse}=window.LoreTurns
test('seven independent head drawings and continuous landmarks',()=>{
 assert.equal(new Set(pulse.map(v=>v.face.join())).size,7)
 for(let i=0;i<7;i++){
 const yaw=i/3-1
 const a=sample(pulse,yaw-1e-7),b=sample(pulse,yaw+1e-7)
 for(const [k,values] of Object.entries(pulse[i]))values.forEach((v,j)=>{
 assert.ok(Math.abs(a[k][j]-v)<.001&&Math.abs(b[k][j]-v)<.001)
 })
 }
 assert.equal(pulse[0].eyes[1],0)
 assert.equal(pulse[6].eyes[3],0)
})
test('no reflection or stretch during a full head turn',()=>{
 let curves=0
 const c=new Proxy({},{get:(_,key)=>(...args)=>{
 if(key==='scale')assert.deepEqual(args,[1,1])
 if(key==='bezierCurveTo')curves++
 assert.ok(args.every(Number.isFinite))
 }})
 for(let f=0;f<=60;f++)window.LoreActing.actor(c,{x:0,y:0,t:f/30,yaw:f/30-1})
 assert.equal(curves,122)
})
