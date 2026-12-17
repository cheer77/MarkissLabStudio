import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import {checkStage} from './stage-schema.mjs'
const window={}
for(const name of ['hybrid','performance'])vm.runInNewContext(fs.readFileSync(new URL('../../library/animations/'+name+'.js',import.meta.url),'utf8'),{window})
const {track,chain,project,exposure}=window.Performance2D
test('nonuniform effort does not overshoot and holds a contact',()=>{
 const curve=track([[0,10],[4,2],[9,2],[10,23],[90,25]])
 for(let f=4;f<=9;f+=.1)assert.equal(curve(f),2)
 for(let f=10;f<=90;f+=.1)assert.ok(curve(f)>=23&&curve(f)<=25)
 assert.throws(()=>track([[0,3],[0,2]]))
})
test('foreshortening and ground distance share a horizon',()=>{
 const a=project([0,5],[90,25],4)
 assert.equal(a.y,10);assert.equal(a.scale,.25)
 assert.throws(()=>project([0,0],[10,20],0))
 assert.throws(()=>chain([0,0],[180,15],[60,70]))
 assert.throws(()=>chain([0,1],[5,4],[8,9],0))
})
test('registered cel reuse supports reverse holds without duplicate images',()=>{
 const atlas={columns:2,rows:1,holds:[1,3,2],order:[0,1,0]}
 const shot={in:0,out:6,cast:[],animation:[],camera:{},layers:['a'],stage:{sprites:[{target:'a',atlas}],effects:[]}}
 checkStage(shot,new Map())
 for(let f=0;f<6;f++)assert.equal(window.Hybrid.cel(atlas,f,20,10)[0],10*exposure([[0,1],[1,3],[0,2]],f))
 atlas.order[1]=2
 assert.throws(()=>checkStage(shot,new Map()))
})
test('Codex and Claude Code point at the same Lore skill bodies',()=>{
 const base=new URL('../../',import.meta.url)
 const names=fs.readdirSync(new URL('.agents/skills/',base)).filter(s=>s.startsWith('lore-'))
 assert.equal(names.length,13)
 for(const name of names){
 const file=prefix=>new URL(prefix+'/skills/'+name+'/SKILL.md',base)
 assert.equal(fs.realpathSync(file('.claude')),fs.realpathSync(file('.agents')))
 assert.ok(fs.readFileSync(file('.agents'),'utf8').startsWith('---\nname: '+name+'\ndescription:'))
 }
})
