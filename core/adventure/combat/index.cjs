const {pose}=require('../movements/index.cjs')
const {blend,attach,move}=require('../animation/body.cjs')
const {smooth}=require('../animation/curve.cjs')
const styles=require('../presets/styles.cjs')
function sequence(steps,defaults={}){
 let cursor=0
 const clips=steps.map(([name,options={}])=>{
 const o={...defaults,...options},start=o.at??cursor,duration=o.duration??1/styles[o.style||'Kit'].tempo
 cursor=start+duration/(o.speed||1)
 return {name,start,end:Math.min(cursor,o.until??Infinity),o:{...o,duration}}
 }).sort((a,b)=>a.start-b.start)
 return t=>{
 let p=pose('idle',t,defaults)
 for(let {name,start,end,o} of clips){
 if(t<start)break
 const fade=Math.min(o.fade??.09,(end-start)*.28)
 if(t>=end+fade)continue
 const w=fade?smooth((t-start)/fade)*(1-smooth((t-end)/fade)):1
 p=blend(p,pose(name,Math.min(end,t)-start,o),w)
 }
 return p
 }
}
function choreograph(cast,beats){
 const tracks=Object.fromEntries(Object.keys(cast).map(id=>[id,[]]))
 for(let e of [...beats].sort((a,b)=>a.at-b.at))for(let id of [].concat(e.id)){
 const list=tracks[id]
 if(!list)throw Error('Missing actor '+id)
 if(e.interrupt)for(let [,o] of list)if(o.at<e.at)o.until=Math.min(o.until??Infinity,e.at)
 list.push([e.name,{...e}])
 }
 const seq=Object.fromEntries(Object.entries(cast).map(([k,o])=>[k,sequence(tracks[k],o)]))
 return t=>{
 const poses=Object.fromEntries(Object.entries(seq).map(([k,fn])=>[k,fn(t)]))
 for(const e of beats)if(e.bind){
 const {start,end,to,fade=.08,...cfg}=e.bind
 if(t<start-fade||t>end+fade)continue
 const weight=fade?smooth((t-start+fade)/fade)*(1-smooth((t-end)/fade)):1
 for(const id of [].concat(e.id))contact(poses[id],typeof to==='string'?poses[to]:to,{...cfg,weight})
 }
 return poses
 }
}
function contact(a,b,{part='hands',index=1,zone='shoulder',joint=0,radius=0,weight=1}={}){
 const q=b[zone]??b,point=Array.isArray(q[0])?q[joint]:q
 const angle=Math.atan2(a.shoulder[1]-point[1],a.shoulder[0]-point[0])
 return attach(a,part,index,[point[0]+radius*Math.cos(angle),point[1]+radius*Math.sin(angle)],weight)
}
module.exports={sequence,choreograph,contact}

// Partner blocking in the thrower's local floor space, with two wrist constraints.
function grapple(name,time,options={},partner={}){
 if(!['grab','lift','throw','counterThrow'].includes(name))throw Error('Unknown grapple: '+name)
 const actor=pose(name,time,options), u=actor.phase
 const {scale:s,ground:y}=actor, [x]=options.origin||[0,0], d=options.direction||1
 const ease=(a,b)=>smooth((u-a)/(b-a)), counter=name==='counterThrow', toss=counter||name==='throw'
 const side=counter?-1:1, up=ease(.19,.44), arc=ease(.26,.65), land=ease(.49,.81)
 const grip=ease(.08,.26)*(1-ease(toss?.46:.68,toss?.58:.93))
 const lift=name==='grab'?0:toss?up*(1-land):up*(1-ease(.63,.91))
 const travel=toss?ease(.29,.83):0
 const dx=184+((counter?-284:294)-184)*travel-(counter?0:34)*grip
 const height=(options.liftHeight??(counter?258:toss?191:132))*lift
 const size=partner.scale??s
 const victim=pose('idle',time,{enemy:true,style:'Grappler',...partner,direction:-d,origin:[x+dx*d*s,y],scale:size})
 const angle=d*side*(toss?1.39*arc:.48*lift),co=Math.cos(angle),si=Math.sin(angle)
 const bounce=toss?32*Math.sin(Math.PI*ease(.81,.96))*(options.force??1):0
 const Y=victim.hip[1]+(toss?73*land*size:0)-s*(height+bounce)
 for(const point of [victim.head,victim.shoulder,...victim.hands,...victim.feet]){
  const X=point[0]-victim.hip[0],H=point[1]-victim.hip[1]
  point[0]=victim.hip[0]+co*X-si*H
  point[1]=Math.min(y-size*11,Y+si*X+co*H)
 }
 victim.head[1]=Math.min(y-size*(partner.enemy===false?66:48),victim.head[1])
 victim.hip[1]=Y;victim.angle+=angle;victim.spin+=angle;victim.air=lift
 // Maintain silhouette clearance before solving the joined wrists.
 const radius=s*(options.enemy?48:66)+size*(partner.enemy===false?66:48)+4*s
 const gap=Math.hypot(victim.head[0]-actor.head[0],victim.head[1]-actor.head[1])
 if(gap<radius){
  const yGap=victim.head[1]-actor.head[1]
  const xGap=(victim.head[0]-actor.head[0])*d
  if(counter&&lift>.25)move(victim,0,-Math.sqrt(radius*radius-xGap*xGap)-yGap)
  else move(victim,d*(Math.sqrt(radius*radius-yGap*yGap)-xGap),0)
 }
 if(lift||travel)victim.lock=[false,false]
 for(let i=0;i<2;i++){
  const hand=victim.hands[1-i]
  const joint=hand.map((v,j)=>.24*(v+actor.hands[i][j])+.26*(actor.shoulder[j]+victim.shoulder[j]))
  attach(actor,'hands',i,joint,grip)
  attach(victim,'hands',1-i,joint,grip)
 }
 return {actor,victim,grip,landed:toss&&u>=.81}
}
module.exports.grapple=grapple
