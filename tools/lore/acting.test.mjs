import test from 'node:test'
import assert from 'node:assert/strict'
import {stage} from './stage-schema.mjs'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'
test('flat acting tracks reject ambiguous timing and pose fields',()=>{
 const keys=[{frame:0,x:0,y:0},{frame:30,x:100,y:0}]
 const valid=()=>stage.safeParse({sprites:[{target:'bg',plane:'background',size:1,x:0,y:0,depth:1}],effects:[],performances:[keys]}).success
 assert.ok(valid())
 keys[1].frame=0
 assert.ok(!valid())
 keys[1].frame=30
 keys[0].view=keys[1].view=2
 assert.ok(valid())
 keys[1].view=-2
 assert.ok(!valid())
 keys[1].view=2
 keys[0].yaw=0
 keys[1].yaw=1
 assert.ok(!valid())
})
test('flat performance holds endpoints and interpolates pelvis',()=>{
 const window={}
 vm.runInNewContext(readFileSync(new URL('../../library/animations/acting.js',import.meta.url),'utf8'),{window})
 for(const [f,x] of [[0,0],[20,50],[40,100]]){
 let first
 const ctx=new Proxy({},{get:(_,k)=>k==='translate'?v=>first??=v:()=>{}})
 window.LoreActing.perform(ctx,[{frame:10,x:0,y:0},{frame:30,x:100,y:0}],f)
 assert.equal(first,x)
 }
})
