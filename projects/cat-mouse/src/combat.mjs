import {adventure} from '../../../core/adventure/adventure.mjs'
import fs from 'node:fs'
import path from 'node:path'
const project=path.resolve(import.meta.dirname,'..'),dir=project+'/work/cat-mouse',dest=dir+'/src/'
fs.mkdirSync(dest,{recursive:true})
const save=(name,data)=>fs.writeFileSync(dest+name,typeof data==='string'?data:JSON.stringify(data,null,2))
const read=name=>fs.readFileSync(project+'/src/'+name,'utf8')
const art=['actors.cjs','arena.cjs','fight-cues.json','poses.cjs']
for(let f of [...art,'fight.cjs','cast.json'])save(f,read(f))
save('adventure.json',{stage:'fight.cjs',story:'story.json',board:'board.json',profile:'review'})
let shots=[['ambush',2,'Two sentries close in'],['evade',2.4,'High thrust and backbend'],['vault',2.6,'Low sweep and forward rotation'],['trip',2.6,'Kit slides under the guard, both enemies collide'],['catch',2,'Falling spear changes hands'],['duel',3.4,'Kit blocks and pins the point'],['counter',3.6,'Flying kick, domino fall'],['witness',3.4,'A disinterested witness']]
save('story.json',{id:'cat-mouse',title:'The Cat Has the Mouse • 18–40',shots})
save('board.json',{shots:Object.fromEntries(shots.map(([n,d,f])=>[n,{wide:[640,360,1],focus:n,change:f}])),art,events:Object.entries(JSON.parse(read('fight-cues.json'))).map(([id,f])=>({id,at:f/60-18,kind:'contact'}))})
for(const op of ['validate','plan','check',...(process.argv[2]?['render']:[])])await adventure(dir,[op,'wide','1920','60',process.argv[2]])
