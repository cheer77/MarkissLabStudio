import fs from 'node:fs'
import {compileCels} from '../../library/animations/cels.mjs'
import {timeDrawings} from '../../library/animations/temporal.mjs'
import assert from 'node:assert/strict'
import {temporaryDir} from './storage.mjs'

export function stage(dir,pack,beats,edit='edit.json'){
  const read=f=>JSON.parse(fs.readFileSync(f))
  assert(/^[\w-]+$/.test(pack) && /^[\w-]+\.json$/.test(edit))
  const p=read(dir+'/src/'+edit)
  const {assets}=read(temporaryDir(dir)+'/'+pack+'/manifest.json')
  p.pack=pack
  p.poses={}
  assert.equal(p.shots.length,beats.length)
  for(const [i,s] of p.shots.entries()){
    if(!s.tracks.length)continue
    const columns=Array.isArray(beats[i])?beats[i]:[beats[i]]
    assert.equal(columns.length,s.tracks.length)
    for(const [j,t] of s.tracks.entries()){
      // Syntax: "frames/rhythm cel cel | frames cel". No retiming of shots.
      // Old annotations describe different art. Require a separate QC recipe.
      if(t.contact){
        const view=read(dir+'/src/motion.json').views[t.view]
        assert(view.contacts?.length,'missing contact recipe')
        delete t.contact
      }
      t.exposures=[]
      for(const block of columns[j].split('|')){
        const [duration,...ids]=block.trim().split(/\s+/)
        const [n,rhythm]=duration.split('/')
        const exposures=timeDrawings(ids,Number(n),rhythm)
        for(const [k,id] of ids.entries()){
          const source=assets[id]?.source
          assert(source,'missing '+id)
          p.poses[id]??={owner:t.owner,view:t.view,source,action:source,emotion:s.intent,
            role:k===0||k===ids.length-1?'key':'between'}
        }
        t.exposures.push(...exposures)
      }
    }
  }
  compileCels(p)
  fs.writeFileSync(dir+'/src/cels.json',JSON.stringify(p,null,2))
}
