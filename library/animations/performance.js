// Shot-local curves, all times in integer film frames. No playback state.
window.Performance2D=(()=>{
 function track(keys){
  if(keys.length<2||keys.some(([f,v],i)=>!Number.isInteger(f)||!Number.isFinite(v)||(i&&f<=keys[i-1][0])))throw Error('Invalid pose times')
  const slopes=keys.slice(1).map(([f,v],i)=>(v-keys[i][1])/(f-keys[i][0]))
  const tangent=keys.map((_,i)=>{
   const a=slopes[i-1],b=slopes[i]
   return a*b>0?2*a*b/(a+b):0
  })
  return f=>{
   const i=keys.findIndex(k=>k[0]>f)
   if(i<=0)return keys[i===0?0:keys.length-1][1]
   const [start,a]=keys[i-1],[end,b]=keys[i],dt=end-start,u=(f-start)/dt
   return a+(b-a)*u*u*(3-2*u)+dt*u*(1-u)*((1-u)*tangent[i-1]-u*tangent[i])
  }
 }
 function decay(frame,start,period,halfLife){
  const n=frame-start
  return n<0?0:Math.sin(2*Math.PI*n/period)*2**(-n/halfLife)
 }
 // Perspective with a fixed horizon. Distance rather than scale is animated.
 function project(vp,near,distance){
  if(!(distance>0&&Number.isFinite(distance)))throw RangeError('Camera plane')
  const scale=1/distance
  return {x:vp[0]+(near[0]-vp[0])*scale,y:vp[1]+(near[1]-vp[1])*scale,scale}
 }
 function chain(root,tip,lengths,bend=1){
  const joint=window.Hybrid.joint(root,tip,...lengths,bend)
  for(const [p,i] of [[root,0],[tip,1]]){
   const d=Math.hypot(joint[0]-p[0],joint[1]-p[1])
   if(!Number.isFinite(d)||Math.abs(d-lengths[i])>1e-6)throw RangeError('Bone length')
  }
  return [root,joint,tip]
 }
 // Registered cel exposures. To reuse a drawing, repeat its index only.
 function exposure(cels,frame){
  let end=0
  for(const [id,n] of cels){
   if(!Number.isInteger(n)||n<1)throw Error('Invalid hold')
   end+=n
   if(frame>=0&&frame<end)return id
  }
  throw RangeError('Outside exposure')
 }
 function begin(c,color='#071727'){
  c.reset()
  c.fillStyle=color
  c.fillRect(0,0,c.canvas.width,c.canvas.height)
 }
 return {track,decay,project,chain,exposure,begin}
})()
