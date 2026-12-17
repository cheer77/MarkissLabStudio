// Run on a compiled cel project and its registered artwork. Coordinates in a
// 520-wide field before camera zoom. Repeated exposures keep zero velocity.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import {compileCels} from '../../library/animations/cels.mjs'
import {continuity,distance,alphaGap} from '../../library/animations/temporal.mjs'
import {temporaryDir} from './storage.mjs'

const read=f=>JSON.parse(fs.readFileSync(f))
const [project,config,out]=process.argv.slice(2)
const p=read(project+'/src/cels.json'), recipe=read(config)
const {timeline,used}=compileCels(p)
const images={}
for(const id of used){
  assert(/^[\w-]+$/.test(id)&&/^[\w-]+$/.test(p.pack))
  images[id]=await sharp(temporaryDir(project)+'/'+p.pack+'/art/'+id+'.png')
    .ensureAlpha().resize(520,500,{fit:'fill'}).raw().toBuffer()
}
function patch(src,dst,[x,y,r,rx,ry]){
  // Sparse RGB-alpha patch match with bounded search, no feedback across cels.
  assert(x-r-rx>=0&&y-r-ry>=0&&x+r+rx<520&&y+r+ry<500)
  let min=Infinity,at
  const offsets=[]
  const stride=Math.max(2,Math.floor(r/5))
  for(let j=y-r;j<=y+r;j+=stride)for(let i=x-r;i<=x+r;i+=stride)offsets.push(4*(520*j+i))
  for(let b=-ry;b<=ry;b++)for(let a=-rx;a<=rx;a++){
    const shift=4*(520*b+a)
    let err=0
    for(const k of offsets){
      for(let j=k;j<k+4;j++)err+=Math.abs(src[j]-dst[j+shift])
      if(err>min)break
    }
    if(err<min){min=err;at=[x+a,y+b]}
  }
  return [at,min/(offsets.length*4)]
}
function box(data,[l,t,r,b]){
  let x=r,y=b,u=l,v=t,count=0
  for(let j=t;j<b;j++)for(let i=l;i<r;i++)if(data[(520*j+i)*4+3]>127){
    x=Math.min(x,i);u=Math.max(u,i);y=Math.min(y,j);v=Math.max(v,j);count++
  }
  assert(count>0)
  return [x,y,u,v,count]
}
const observations={}
for(const id of used){
  const cfg=recipe.views[p.poses[id].view]
  assert(cfg,id)
  const data=images[id],points={},scores={},sizes={},contacts=[]
  for(const [name,settings] of Object.entries(cfg.templates??{})){
    const [point,score]=patch(images[cfg.ref],data,settings)
    points[name]=point;scores[name]=score
  }
  for(const [name,region] of Object.entries(cfg.boxes??{})){
    const [x,y,u,v,count]=box(data,region)
    points[name]=[(x+u)/2,v]
    if(cfg.groundBox===name)points.sole=[0,v+1]
    sizes[name+'Width']=u-x+1
    sizes[name+'Area']=count
  }
  Object.assign(points,recipe.manual?.[id])
  for(const [name,[a,b]] of Object.entries(cfg.spans??{}))
    sizes[name]=distance(points[a],points[b])
  for(const c of cfg.contacts??[])if(!c.ids||c.ids.includes(id))contacts.push(c)
  const gaps=(cfg.seams??[]).filter(s=>s.ids.includes(id)).map(s=>({
    name:s.name, gap:alphaGap(data,520,s.window), tolerance:s.tolerance
  }))
  observations[id]={id,points,sizes,contacts,scores,gaps}
}
const table=[]
for(const [index,s] of p.shots.entries()){
  const seq=timeline.map((r,frame)=>({...r,frame})).filter(r=>r.index===index)
  for(const [j,t] of s.tracks.entries()){
    const rows=seq.map(({frame,layers,local})=>{
      const id=layers[j]
      const accent=recipe.accents?.find(([a,b])=>frame>=a&&frame<=b)?.[2]
      return {...observations[id],frame,index,owner:t.owner,accent,cut:!local,
        intentional:recipe.holds?.some(([a,b])=>frame>=a&&frame<=b)}
    })
    for(const [n,row] of continuity(rows,p.fps,recipe.limits).entries()){
      const a=images[row.id],b=images[rows[Math.max(n-1,0)].id]
      let diff=0,union=0,returning=0
      if(a!==b){
        for(let k=3;k<a.length;k+=4){
          const u=a[k]>127,v=b[k]>127
          if(u||v)union++
          if(u!==v)diff++
        }
        let m=n+1
        while(m<rows.length&&rows[m].id===row.id)m++
        if(m<rows.length){
          const c=images[rows[m].id]
          for(let k=3;k<a.length;k+=4)if((a[k]>127)!==(b[k]>127)&&(b[k]>127)===(c[k]>127))returning++
        }
      }
      row.silhouette=diff/(union||1)
      row.contourReturn=returning/(union||1)
      if(!row.accent&&row.silhouette>.14)row.warnings.push('silhouette')
      if(row.contourReturn>.045)row.warnings.push('outline return')
      for(const s of row.gaps)if(s.gap>s.tolerance)row.warnings.push('gap '+s.name)
      for(const [key,err] of Object.entries(row.scores))if(err>40)row.warnings.push('inspect template '+key)
      table.push(row)
    }
  }
}
fs.writeFileSync(out,JSON.stringify({observations,table},(k,v)=>typeof v==='number'?+v.toFixed(5):v))
console.log(out,table.length,'track frames',table.filter(r=>r.warnings.length).length,'for inspection')
