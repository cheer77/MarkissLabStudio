// Browser compositor. Source cels are indivisible. No joint or landmark animation.
window.expose = function(frame) {
  const {index,local,layers}=plan.timeline[frame]
  const shot=p.shots[index], c=document.querySelector('canvas').getContext('2d')
  const u=local/Math.max(1,shot.frames-1), ease=u*u*(3-2*u)
  const [z0,z1,fx,fy]=shot.camera
  const zoom=z0+(z1-z0)*ease
  c.save()
  c.imageSmoothingQuality='high'
  const view=(z)=>c.setTransform(z,0,0,z,fx*(1-z),fy*(1-z))
  view(1+(zoom-1)*(shot.depth??.75))
  c.drawImage(art.get(shot.background),0,0,1920,1080)
  view(zoom)
  function bloom(x,y,r,weight,tint='255,187,78',aspect=1){
    c.save()
    c.globalCompositeOperation='screen'
    c.translate(x,y)
    c.scale(1,aspect)
    const light=c.createRadialGradient(0,0,0,0,0,r)
    for(const [d,a] of [[0,1],[.12,.72],[.4,.28],[1,0]])
      light.addColorStop(d,'rgba('+tint+','+Math.min(1,weight*a)+')')
    c.fillStyle=light
    c.fillRect(-r,-r,2*r,2*r)
    c.restore()
  }
  for(const [i,id] of layers.entries()){
    const [x,y,width]=shot.tracks[i].place, im=art.get(id)
    for (const [px,py,r] of shot.tracks[i].shadows??[]){
      c.save()
      c.translate(px,py)
      c.scale(1,.096)
      const shade=c.createRadialGradient(0,0,0,0,0,r)
      shade.addColorStop(0,'rgba(5,9,25,.92)')
      shade.addColorStop(1,'rgba(5,9,25,0)')
      c.fillStyle=shade
      c.fillRect(-r,-r,r*2,r*2)
      c.restore()
    }
    const registration=p.poses[id].registration
    if(registration){
      const [ox,oy,px,py,density]=registration, unit=width/520
      c.drawImage(im,x+(ox-px*density)*unit,y+(oy-py*density)*unit,
        im.width*density*unit,im.height*density*unit)
    }else c.drawImage(im,x,y,width,width*im.height/im.width)
  }
  for(const [x,y,r,time,duration,strength] of shot.lights??[]){
    const k=strength*Math.exp(-(((local-time)/duration)**2))
    bloom(x,y,r,k)
    bloom(x,y,r*.22,k*1.45,'255,248,203')
    bloom(x,y,r*1.7,k*.37,'255,188,111',.038)
  }
  for(const [x,y,spread,reach,r] of shot.approach??[]){
    const far=shot.progress??[0,1], travel=far[0]+ease*(far[1]-far[0])
    for (const sign of [-1,1]) {
      const px=x+sign*spread*(.25+.75*travel), py=y+reach*travel
      bloom(px,py,r*(.35+travel),.42+travel)
      bloom(px,py,r*(.05+.14*travel),1.5,'255,250,231')
      for(let j=0;j<20;j++){
        const w=Math.sin(j*27+frame*.17)
        bloom(px+12*w,py+55+j*11,r*(.14+.09*w),(.12+.08*w)*travel,'255,198,115',.09)
      }
    }
  }
  for(const [x,y,width,height,count] of shot.air??[]){
    for(let i=0;i<count;i++){
      const q=frame*.013+i*9.9
      bloom(x+width*((i*.618)%1)+12*Math.sin(q),y+height*((i*.417)%1)+18*Math.cos(q),4+i%7,.2+.15*Math.sin(q))
    }
  }
  c.restore()
  return c.canvas.toDataURL('image/jpeg',.965).split(',')[1]
}
