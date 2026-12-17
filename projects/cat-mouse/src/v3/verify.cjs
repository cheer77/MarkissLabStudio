const {stage}=require('./scene.cjs'),{hypot,min,max,round}=Math
let issues={},prev,stats={}
const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1])
function mark(key,v,i){
 const ar=issues[key]??=[],t=round((18+i/60)*100)/100
 if(!ar.length||ar.at(-1)[1]<t-.065)ar.push([t,t,round(v)])
 else {const r=ar.at(-1);r[1]=t;r[2]=max(round(v),r[2])}
}
for(let i=0;i<1320;i++){
 const frame=stage(i),ids=['s','k','a','p']
 for(let [j,id] of ids.entries()){
 const b=frame[id],{head,hip,shoulder,hands,feet,scale}=b,R=scale*('sk'.includes(id)?(id==='k'?66:48):(id==='p'?66:48))
 if(![...head,...hip,...shoulder,...hands.flat(),...feet.flat()].every(Number.isFinite))throw Error(i)
 if(prev&&dist(head,prev[id].head)>38)mark(id+' speed',dist(head,prev[id].head),i)
 for(let [n,qs,base] of [['arm',hands,shoulder],['leg',feet,hip]])for(let q of qs)if(dist(base,q)>174*scale)mark(id+n,dist(base,q),i)
 for(let id2 of ids.slice(j+1)){
 const other=frame[id2],gap=R+other.scale*('kp'.includes(id2)?66:48)-dist(head,other.head)
 if(gap>5)mark(id+id2,gap,i)
 }
 for(let w of ['spear','nun'])if(frame[w]){
 const hit=frame[w].hit(head,R)
 if(hit.gap<0)mark(w+id,-hit.gap,i)
 }
 }
 let n=frame.nun
 if(n&&Math.abs(dist(...n.chain)-36*n.scale)>1e-6)throw Error('chain')
 prev=frame
}
console.log(issues)
