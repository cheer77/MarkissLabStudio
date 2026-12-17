import path from 'node:path'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {adventure} from './adventure.mjs'
import {root} from '../../tools/lore/storage.mjs'
export async function review({id,source,shots,inputs=[],width=1920,fps=60,take}){
 if(!/^[a-z0-9_-]+$/.test(id))throw Error('id')
 const dir=path.join(root,'temporary',id,'input',id),src=dir+'/src/'
 fs.mkdirSync(src,{recursive:true})
 const save=(file,data)=>fs.writeFileSync(src+file,JSON.stringify(data,null,2))
 const engine=import.meta.dirname
 const deps=fs.readdirSync(engine,{recursive:true}).filter(x=>x.endsWith('.cjs')).map(f=>path.join(engine,f))
 save('dependencies.json',Object.fromEntries([...deps,...inputs,source].sort().map(f=>[path.relative(root,f),createHash('sha256').update(fs.readFileSync(f)).digest('hex')])))
 save('adventure.json',{stage:'review.cjs',profile:'review',story:'story.json',board:'board.json'})
 fs.writeFileSync(src+'review.cjs','module.exports=require('+JSON.stringify(source)+')')
 save('cast.json',{});save('story.json',{id,title:id,shots})
 save('board.json',{art:['dependencies.json'],events:[],shots:Object.fromEntries(shots.map(([n,d,f])=>[n,{wide:[640,360,1],focus:n,change:f}]))})
 for(let op of ['validate','plan','check',...(take?['render']:[])])await adventure(dir,[op,'wide',String(width),String(fps),take])
}
