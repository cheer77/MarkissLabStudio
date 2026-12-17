window.LoreDirection=(()=>{
 const ease=(t,a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
 // Normalized load, drive, overshoot, settle. Endpoints are exact.
 function effort(t,start,contact,end){
   if(!(start<contact&&contact<end))throw RangeError('Cue order')
   const u=(t-start)/(contact-start),v=(t-contact)/(end-contact)
   return -.12*ease(u,0,.24)+1.12*ease(u,.24,1)+.09*(ease(v,0,.24)-ease(v,.24,1))
 }
 function arc(a,b,u,height){
   return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-4*height*u*(1-u)]
 }
 function shot(c,view,x,y,z,roll,paint){
   if(!Number.isInteger(view)||Math.abs(view)>3)throw RangeError('Fixed view')
   c.save()
   try{
     c.translate(480,270);c.rotate(roll);c.scale(z,z);c.translate(-x,-y)
     paint(pose=>window.LoreActing.actor(c,{...pose,view}))
   }finally{c.restore()}
 }
 return {effort,arc,shot}
})()
