import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import fs from 'node:fs'
import {checkStage} from './stage-schema.mjs'
const window={}
vm.runInNewContext(fs.readFileSync(new URL('../../library/animations/hybrid.js',import.meta.url),'utf8'),{window})
const {joint,cel}=window.Hybrid
test('fixed length throughout crank and no unreachable poses',()=>{
 for(let i=0;i<360;i++){
 const x=105+27*Math.cos(i),y=36+27*Math.sin(i)
 const [a,b]=joint([0,0],[x,y],82,82)
 assert.ok(Math.abs(Math.hypot(a,b)-82)<1e-8&&Math.abs(Math.hypot(x-a,y-b)-82)<1e-8)
 }
 assert.throws(()=>joint([0,0],[100,0],30,40))
})
test('atlas frame registration and exact exposure totals',()=>{
 const atlas={columns:2,rows:2,holds:[2,1,3]}
 assert.deepEqual([...cel(atlas,3,200,100)],[0,50,100,50])
 assert.throws(()=>cel(atlas,0,201,100))
 const shot={in:0,out:6,cast:[],animation:[],camera:{},layers:['a'],stage:{sprites:[{target:'a',atlas}],effects:[]}}
 checkStage(shot,new Map())
 shot.out=7
 assert.throws(()=>checkStage(shot,new Map()),/exposure/)
})
