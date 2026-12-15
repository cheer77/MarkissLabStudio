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
