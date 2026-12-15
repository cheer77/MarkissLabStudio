// Aperture and width targets in units of the original muzzle.
function target(c){
 if('mpb'.includes(c))return [0,.82]
 if('wuʊoɔ'.includes(c))return [c==='w'?.32:.57,.52]
 if('æaɑʌ'.includes(c))return [.98,1]
 if('ɛe'.includes(c))return [.7,1.08]
 if('ɪij'.includes(c))return [.38,1.12]
 if('fv'.includes(c))return [.17,.91]
 if('szʃʒ'.includes(c))return [.16,.98]
 if('ɚɹ'.includes(c))return [.38,.74]
 if('əɐ'.includes(c))return [.52,.92]
 return [.19,.91]
}
export function speechAt(cues){
 const phones=[]
 for(const [c,a,b] of cues){
  if(c==='ː'&&phones.length){phones.at(-1).b=b;continue}
  if(!/[\p{L}]/u.test(c))continue
  const [open,width]=target(c)
  phones.push({c,a,b,open,width})
 }
 return t=>{
  // A small visual lead and overlapping transitions prevent one-frame swaps.
  const time=t+.034
  let sum=0,height=0,span=0,seal=0
  for(const {a,b,open,width} of phones){
   const distance=Math.max(0,a-time,time-b)
   if(distance>.145)continue
   const w=Math.exp(-((distance/.046)**2))
   sum+=w;height+=w*open;span+=w*width
   if(!open)seal=Math.max(seal,Math.exp(-((distance/.033)**2)))
  }
  return {open:height/Math.max(1,sum)*(1-seal),width:sum?span/sum:1}
 }
}

// Only the oral cavity and its soft edge are sampled from the pack.
export function mouthPainter(original,source,round){
 const tile=document.createElement('canvas')
 tile.width=186;tile.height=124
 const m=tile.getContext('2d')
 m.drawImage(source,163,131,186,124,0,0,186,124)
 m.globalCompositeOperation='destination-in'
 m.filter='blur(4px)'
 m.fill(new Path2D('M15 39 Q88 -5 172 37 Q157 109 93 111 Q33 109 15 39Z'))
 // Feather a small patch of chin over the original downturned corners.
 const clean=document.createElement('canvas')
 clean.width=160;clean.height=72
 const fur=clean.getContext('2d')
 fur.drawImage(original,453,321,160,52,0,0,160,72)
 fur.globalCompositeOperation='destination-in'
 fur.filter='blur(4px)'
 fur.fill(new Path2D('M8 49 Q46 23 72 26 L88 26 Q112 23 152 49 L145 60 Q80 39 15 60Z'))
 const vowel=document.createElement('canvas')
 vowel.width=186;vowel.height=124
 const v=vowel.getContext('2d')
 v.drawImage(round,202,130,108,145,0,0,186,124)
 v.globalCompositeOperation='destination-in';v.filter='blur(4px)'
 v.fill(new Path2D('M11 41 Q93 -9 175 41 L171 91 Q92 133 15 91Z'))
 return (ctx,{open,width})=>{
  if(open<.015)return
  ctx.save()
  ctx.globalAlpha=Math.min(1,open*5)
  ctx.drawImage(clean,453,266)
  ctx.translate(533,292)
  ctx.scale(.68*width,.12+.6*open)
  ctx.globalAlpha=Math.min(1,open*5)
  const rounded=Math.max(0,Math.min(1,(.82-width)/.26))
  if(rounded<1)ctx.drawImage(tile,-93,-20)
  if(rounded>0){
   ctx.globalAlpha*=rounded
   ctx.drawImage(vowel,-93,-20)
  }
  ctx.restore()
 }
}
