// Coordinates are in the actor's drawing space. Never scale individual bones.
window.Hybrid=(()=>{
 function joint([x,y],[X,Y],a,b,bend=1){
 const dx=X-x,dy=Y-y,d=Math.hypot(dx,dy)
 if(!d||!(a>0&&b>0)||d>a+b||d<Math.abs(a-b))throw RangeError('Unreachable contact')
 const h=(a*a-b*b+d*d)/(2*d),v=Math.sign(bend)*Math.sqrt(Math.max(0,a*a-h*h))
 return [x+(dx*h-dy*v)/d,y+(dy*h+dx*v)/d]
 }
 function cel(sheet,f,w,h){
 const {columns,rows,holds}=sheet
 let cell=0
 while(cell<holds.length-1&&f>=holds[cell])f-=holds[cell++]
 if(sheet.order)cell=sheet.order[cell]
 if(!Number.isInteger(cell)||cell<0||w%columns||h%rows||cell>=rows*columns)throw Error('Atlas registration')
 return [cell%columns*w/columns,Math.floor(cell/columns)*h/rows,w/columns,h/rows]
 }
 function camera(c,pan,zoom,depth,paint){
 const z=1+(zoom-1)*depth
 c.save()
 try{c.translate(480-pan*depth,270);c.scale(z,z);c.translate(-480,-270);paint()}finally{c.restore()}
 }
 return {joint,cel,camera}
})()
