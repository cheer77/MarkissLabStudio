const {sin,cos,hypot,PI}=Math
const {space}=require('../contact.cjs'),{collision,flight,cast,impact}=require('../physics/surfaces.cjs')
const paint=require('../characters/paint.cjs')
const types=['spear','staff','bow','arrow','shield','nunchaku']
function weapon(type,{origin=[0,0],angle=0,scale=1,omega=0,time=0,draw=0,lag=.14}={}){
 if(!types.includes(type))throw Error(type)
 let r=angle+omega*time,T=space(...origin,r,scale).world
 let grips=[T([-37,0]),T([37,0])],parts=[],chain=[],p=T([-118,0]),q=T([118,0])
 switch(type){
 case 'spear':p=T([-60,0]);q=T([168,0]);break
 case 'arrow':p=T([-176,0]);q=T([0,0]);break
 case 'shield':p=T([0,-84]);q=T([0,84]);grips=[T([-6,-32]),T([-6,32])];break
 case 'bow':p=T([-27,-99]);q=T([-27,99]);grips=[T([12,0]),T([-30-84*draw,0])];break
 case 'nunchaku':{
 p=T([-13,0]);q=T([77,0])
 const a=r-lag*omega+.39*sin(r*2+.7),b=a-.72*lag*omega+.29*sin(r-1)
 const extend=(v,theta,len)=>[v[0]+scale*len*cos(theta),v[1]+scale*len*sin(theta)]
 let end=extend(q,a,36),tip=extend(end,b,90)
 chain=[q,end];parts.push(chain,[end,tip]);grips=[origin,extend(end,b,73)];break
 }}
 parts.unshift([p,q])
 return {type,origin,angle:r,scale,parts,grips,draw,chain,hit:(point,radius)=>parts.map(([a,b])=>collision(a,b,point,radius+6*scale)).sort((a,b)=>a.gap-b.gap)[0]}
}
function hold(body,w,indices=[0,1],weight=1){
 const {attach}=require('../animation/body.cjs')
 indices.forEach((id,i)=>attach(body,'hands',id,w.grips[i],weight))
}
function release(w,options,t){
 let state=flight({origin:w.origin,angle:w.angle,...options},t)
 return {...weapon(w.type,{...state,scale:w.scale,omega:options.spin}),bounce:state.bounce}
}
function arrow(origin,target,rect,speed,material='wood',force=1){
 const h=cast(origin,target,rect),dx=target[0]-origin[0],dy=target[1]-origin[1]
 const duration=hypot(dx,dy)/speed,time=h?h.fraction*duration:Infinity
 return {event:h&&impact(time,h.point,material,force,Math.sign(dx)),sample(t){
 let f=Math.min(t,time)/duration,d=Math.max(0,t-time)
 return weapon('arrow',{origin:[origin[0]+dx*f,origin[1]+dy*f],angle:Math.atan2(dy,dx)+.23*sin(d*74)*Math.exp(-6*d)*force})}}
}
function drawWeapon(c,w){
 const {group,line,path,oval,box}=paint(c),K='#171526'
 if(w.chain.length){
 w.parts.forEach(([a,b],i)=>{
 line('M'+a+'L'+b,K,w.scale*(i===1?6:20))
 line('M'+a+'L'+b,i===1?'#cee8ff':'#e7953e',w.scale*(i===1?3:12))
 if(i!==1)for(let f of [.12,.2,.81,.9])oval(...a.map((x,j)=>x+(b[j]-x)*f),7*w.scale,7*w.scale,K)
 });return
 }
 group(...w.origin,w.angle,w.scale,w.scale,()=>{
 if(w.type==='shield'){
 oval(0,0,45,84,'#5478aa',K,5);oval(0,0,35,71,'#a5e5ff',K,3);oval(0,0,16,24,'#ffb438',K);return}
 if(w.type==='bow'){
 line('M-27 -99 Q55 0 -27 99',K,15);line('M-27 -99 Q55 0 -27 99','#d8924e',8)
 line('M-27 -99L'+(-30-w.draw*84)+' 0L-27 99',K,3);return}
 const a=w.type==='arrow',s=w.type==='spear'
 box(a?-176:s?-60:-118,-5,a?156:s?195:236,10,5,'#cb823e',K,3)
 if(a||s)group(a?0:168,0,0,1,1,()=>{
 path('M-40 -15 L0 0 -40 15Z','#a0eaff',K,3.4);path('M-38 0H-5L-38 12Z','#56a1c3')
 for(let i=0;i<4;i++)line('M'+(-42-i*4)+' -5l-3 10',K,2.7)})
 if(a)path('M-133 0L-153 -12H-181L-166 0L-181 12H-153Z','#be3658',K,2)
 })
}
module.exports={types,weapon,hold,release,arrow,drawWeapon}
