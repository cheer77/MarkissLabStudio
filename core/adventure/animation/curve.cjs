const {smooth,clip,lerp}=require('../motion.cjs')
const mix=(a,b,q)=>a.map((v,i)=>lerp(v,b[i],q))
function curve(t,keys){
 const j=keys.findIndex(k=>k[0]>=t)
 if(j<1)return keys[j<0?keys.length-1:0].slice(1)
 const a=keys[j-1],b=keys[j]
 return mix(a.slice(1),b.slice(1),smooth((t-a[0])/(b[0]-a[0])))
}
const pulse=(t,a,b,c,d)=>smooth((t-a)/(b-a))-smooth((t-c)/(d-c))
const bell=(t,a,w)=>Math.exp(-(((t-a)/w)**2))
module.exports={curve,mix,pulse,bell,smooth,clip,lerp}
