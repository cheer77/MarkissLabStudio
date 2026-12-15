import sharp from 'sharp'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const dir='assets/characters/markiss/'
const m=JSON.parse(fs.readFileSync(dir+'pack2/manifest.json'))
import {segments as pivots} from '../../../assets/characters/markiss/pack2/tail.mjs'
assert.equal(m.assets.length,100)
for(const a of [...m.assets,...m.references]){
 const bytes=fs.readFileSync(dir+a.file)
 assert.equal(createHash('sha256').update(bytes).digest('hex'),a.sha256,a.file)
 if(!a.size_px)continue
 const image=sharp(bytes),meta=await image.metadata()
 assert.deepEqual([meta.width,meta.height],a.size_px)
 assert(meta.hasAlpha)
 if(a.group!=='tail_segments')continue
 const data=await image.extractChannel(3).raw().toBuffer()
 const alpha=([x,y])=>data[y*meta.width+x]
 const [base,tip]=pivots[a.index-1]
 for(const x of [base,tip].filter(Boolean)){
  for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++)assert(alpha([x+i,196+j])>200,a.file)
 }
 console.log(a.index,alpha(a.pivot_px),'->',alpha([base,196]))
}
console.log(m.assets.length,'sprites,',m.references.length,'references OK')
