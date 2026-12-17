import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'
const window={}
for(const name of ['direction','turns','acting'])vm.runInNewContext(readFileSync(new URL('../../library/animations/'+name+'.js',import.meta.url),'utf8'),{window})
const {arc,effort,shot}=window.LoreDirection
test('contact timing and arc',()=>{
 assert.equal(effort(0,0,10,20),0)
 assert.ok(effort(2,0,10,20)<0)
 assert.equal(effort(10,0,10,20),1)
 assert.ok(effort(12,0,10,20)>1)
 assert.equal(effort(20,0,10,20),1)
 assert.deepEqual([...arc([0,5],[10,15],.5,12)],[5,-2])
 assert.throws(()=>effort(1,2,2,3))
})
test('shot pins view and restores canvas after error',()=>{
 let depth=0,view
 const c={save(){depth++},restore(){depth--},translate(){},rotate(){},scale(){}}
 const original=window.LoreActing.actor
 try{
 window.LoreActing.actor=(_,p)=>view=p.view
 assert.throws(()=>shot(c,2,0,0,1,0,draw=>{draw({view:-1});throw Error('abort')}),/abort/)
 assert.equal(view,2);assert.equal(depth,0)
 }finally{window.LoreActing.actor=original}
})
test('two independent hand targets interpolate with planted feet',()=>{
 const keys=[0,20].map(frame=>({frame,x:100,y:180,view:1,shift:frame,target:[120+frame,116],grip:[145+frame,120]}))
 const translations=[],hands=[]
 let offset
 const c=new Proxy({},{get:(_,key)=>(...p)=>{
 if(key==='translate'){translations.push(p);offset??=p}
 if(key==='ellipse'&&p[2]===15)hands.push(Math.round(p[0]+offset[0]))
 }})
 window.LoreActing.perform(c,keys,10)
 assert.deepEqual(hands,[155,130])
 assert.deepEqual(translations.slice(1,3).map(p=>p[0]+offset[0]),[119,81])
})
