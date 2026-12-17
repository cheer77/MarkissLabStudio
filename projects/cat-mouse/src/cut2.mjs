import {adventure} from '../../../core/adventure/adventure.mjs'
import fs from 'node:fs'
import path from 'node:path'
const project=path.resolve(import.meta.dirname,'..'),dir=project+'/work/v2/cat-mouse',dest=dir+'/src/'
fs.mkdirSync(dest,{recursive:true})
const save=(name,data)=>fs.writeFileSync(dest+name,typeof data==='string'?data:JSON.stringify(data,null,2))
const read=name=>fs.readFileSync(project+'/src/'+name,'utf8')
const art=['actors.cjs','arena.cjs','beats.json','moves.cjs']
for(let f of [...art,'combat2.cjs','cast.json'])save(f,read(f))
save('adventure.json',{stage:'combat2.cjs',story:'story.json',board:'board.json',profile:'review'})
let shots=[['ambush',2,'Two sentries close in'],['evade',2.4,'High thrust and backbend'],['vault',2.6,'Exchange sides'],['trip',2.6,'Close quarters'],['catch',2,'Double counter'],['duel',3.4,'Counter and recover'],['counter',3.6,'Flying kick, domino fall'],['witness',3.4,'A disinterested witness']]
save('story.json',{id:'cat-mouse',title:'The Cat Has the Mouse • 18–40',shots})
save('board.json',{shots:Object.fromEntries(shots.map(([n,d,f])=>[n,{wide:[640,360,1],focus:n,change:f}])),art,events:Object.entries(JSON.parse(read('beats.json'))).map(([id,f])=>({id:'beat_'+id,at:f/60-18,kind:'contact'}))})
for(const op of ['validate','plan','check',...(process.argv[2]?['render']:[])])await adventure(dir,[op,'wide','1920','60',process.argv[2]])
