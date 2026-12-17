// Timing changes exposures only. Never synthesise new artwork.
import assert from 'node:assert/strict'
export const rhythms = {
  reach: [2,1.35,1,1,.9,.9,1,1.35,2],
  recoil: [1,1,1.2,1.6,2.4],
  windup: [1.8,1.2,1,.75],
  breath: [2,1.3,1,1.3,2],
  blink: [1,2,1],
  release: [1.6,1.2,1,1,1.4,2],
  coast: [1,1,1,1.2,1.5,2.5],
  even: [1]
}
export function timeDrawings(ids,frames,rhythm='even'){
  const weights=Array.isArray(rhythm)?rhythm:rhythms[rhythm]
  assert(ids.length && ids.every(Boolean) && Number.isSafeInteger(frames) && frames>=ids.length)
  assert(weights?.length && weights.every(n=>n>0 && Number.isFinite(n)))
  const w=ids.map((_,i)=>weights[Math.round(i*(weights.length-1)/Math.max(ids.length-1,1))])
  const total=w.reduce((x,y)=>x+y)
  let t=0
  return ids.map((id,i)=>{
    const start=Math.round(t)
    t+=1+(frames-ids.length)*w[i]/total
    return [id,Math.round(t)-start]
  })
}
export const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
// Horizontal contact window. Edges must each intersect their assigned subject.
export function alphaGap(rgba,width,[left,top,right,bottom]){
  assert([left,top,right,bottom,width].every(Number.isSafeInteger) && width>0)
  assert(left>=0&&left<right&&right<=width&&top>=0&&top<bottom&&bottom*width*4<=rgba.length)
  let gap=right-left
  for(let y=top;y<bottom;y++){
    let holes=0
    for(let x=left;x<right;x++)if(rgba[(y*width+x)*4+3]<125)holes++
    gap=Math.min(gap,holes)
  }
  return gap
}
export function continuity(samples,fps,limits={}){
  const {step=20,accel=35,turn=110,hold=.5,size=.05}=limits
  assert(Number.isFinite(fps)&&fps>0)
  let prev,velocity={},base,still=0
  return samples.map((s,i)=>{
    const warnings=[],motion={},sizes={}
    if(!i||s.cut){prev=null;velocity={};base=s;still=0}
    const flagged=(label)=>warnings.push(label)
    const points=s.points
    for(const [k,q] of Object.entries(points)){
      assert(q.length===2 && q.every(Number.isFinite),k)
      const p=prev?.points[k]
      if(!p)continue
      const v=q.map((x,j)=>x-p[j]), delta=distance(p,q)
      const u=velocity[k]
      const a=u?distance(v,u):0
      const angle=u&&delta>2&&Math.hypot(...u)>2?
        Math.abs(Math.atan2(u[0]*v[1]-u[1]*v[0],u[0]*v[0]+u[1]*v[1])*180/Math.PI):0
      motion[k]={delta,speed:delta*fps,acceleration:a*fps*fps,angle}
      if(!s.accent && delta>step)flagged('jump '+k)
      if(!s.accent && !prev.accent && a>accel)flagged('accel '+k)
      if(!s.accent && angle>turn)flagged('reversal '+k)
    }
    const last=velocity
    velocity={}
    for(const [k,q] of Object.entries(points)){
      if(prev?.points[k])velocity[k]=q.map((x,j)=>x-prev.points[k][j])
      // A repeated cel has zero velocity. Remember the previous non-zero
      // direction separately for corners separated by exposures.
      const u=last[k+'Direction'],v=velocity[k]
      if(!v)continue
      const moving=Math.hypot(...v)>2
      if(moving&&u){
        const angle=Math.abs(Math.atan2(u[0]*v[1]-u[1]*v[0],u[0]*v[0]+u[1]*v[1])*180/Math.PI)
        motion[k].arc=angle
        if(!s.accent&&angle>turn&&!warnings.includes('reversal '+k))flagged('reversal '+k)
      }
      velocity[k+'Direction']=moving?v:u
    }
    for(const [k,v] of Object.entries(s.sizes??{})){
      assert(v>0&&Number.isFinite(v))
      const ref=base.sizes?.[k]
      if(!ref)continue
      sizes[k]=v/ref-1
      if(Math.abs(sizes[k])>size)flagged('size '+k)
    }
    const errors={}
    for(const {feature,target,radius=0,tolerance} of s.contacts??[]){
      assert(points[feature]&&target.length===2&&target.every(Number.isFinite)&&radius>=0&&tolerance>=0)
      errors[feature]=Math.abs(distance(points[feature],target)-radius)
      if(errors[feature]>tolerance)flagged('contact '+feature)
    }
    still=prev?.id===s.id?still+1:1
    if(still>fps*hold&&!s.intentional)flagged('hold')
    prev=s
    return {...s,still,motion,sizesDelta:sizes,errors,warnings}
  })
}
