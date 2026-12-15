export const model={toe:41,heel:24,sole:20,hip:27,shoulder:48,chest:102,neck:137,leg:[75,73],arm:[85,82]}
export const ink='#29203e',cream='#fff6dc',sun='#ffa941',aqua='#49d9c3'
export function brushes(c){
 const at=({x,y,a=0},fn)=>{c.save();c.translate(x,y);c.rotate(a);fn();c.restore()}
 function shape(f,b){if(f){c.fillStyle=f;c.fill()}if(b){c.lineWidth=b;c.strokeStyle=ink;c.stroke()}}
 function oval(x,y,w,h,f,b=0){c.beginPath();c.ellipse(x,y,w,h,0,0,7);shape(f,b)}
 function rect(x,y,w,h,r,f,b=0){c.beginPath();c.roundRect(x,y,w,h,r);shape(f,b)}
 function path(d,f,b=0){const p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(b){c.strokeStyle=ink;c.lineWidth=b;c.stroke(p)}}
 function line(x,y,u,v,f,w){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=f;c.lineWidth=w;c.stroke()}
 return {at,oval,rect,path,line}
}
export function paint(c,r,prop){
 const {at,oval,rect,path,line}=brushes(c)
 function chain({start,mid,tip},f,w){
  for(const [color,size] of [[ink,w+10],[f,w]]){
   line(start.x,start.y,mid.x,mid.y,color,size)
   line(mid.x,mid.y,tip.x,tip.y,color,size)
  }
 }
 const side=r.yaw,view=r.face.view
 at(r.root,()=>{
  const length=model.leg[0]+model.leg[1]
  c.scale(length/148,length/148)
  for(const [color,width] of [[ink,36],[sun,26]]){
   c.beginPath();c.moveTo(-26,-6)
   c.bezierCurveTo(-98,53+r.tail,-149,5+r.tail,-143,-46+r.tip)
   c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  oval(-143,-46+r.tip,13,13,cream)
 })
 for(const [index,l] of r.legs.entries()){
  chain({...l,mid:l.projected},'#485276',32)
  at(l.tip,()=>{
   if(!index)c.translate(-17*(1-side),0)
   rect(-23,-14,61,32,14,'#ff6656',5);rect(-24,9,65,11,5,cream,4)
   line(7,-9,17,-4,cream,4)
  })
 }
 const back=side>.65
 if(back)chain(r.arms[1], '#b6c4d2',35)
 at(r.body,()=>{
  c.scale(1-.27*side,r.stretch)
  c.transform(1,0,r.coat,1,r.coat*100,0)
  path('M-65 6 Q-60 -140 -38 -141 L38 -141 Q64 -139 66 6Z',cream,6)
  c.translate(31*side,0)
  path('M-35 -133 L6 -62 L39 -133Z',aqua,5)
  line(6,-60,6,5,ink,4)
  for(const y of [-44,-20])oval(17,y,4,4,ink)
  rect(-44,-57,35,32,6,'#a2e8de',4)
  line(-33,-68,-33,-48,'#ec594f',6)
 })
 r.arms.forEach((arm,i)=>{if(!i||!back)chain(arm,cream,35)})
 at(r.neck,()=>{
  c.translate(0,-71)
  c.scale(1-.12*view,1)
  for(const j of [-1,1])at({x:j*72,y:-53,a:r.ear*(j===1?.67:1)},()=>{
   path('M-29 1 Q-26 -80 -12 -71 L34 0Z',sun,6)
   path('M-18 -14 L-13 -53 L10 -14Z','#ff7263')
  })
  path('M-95 -20 Q-88 -85 0 -83 Q98 -84 97 -17 C150 115 -151 116 -95 -20Z',sun,6)
  for(let i=-1;i<=1;i++)oval(i*16,-68,5,10,'#e57c31')
  c.translate(72*view,0)
  oval(9,39,68-31*view,31,cream)
  if(view>.6)oval(27,34,11,6,cream)
  for(let i=0;i<2;i++){
   const e=r.face.eyes?.[i]??{},j=i*2-1
   const scale=i?Math.max(.001,1-view**3):1
   at({x:9+j*39*(1-view*.45)+(e.x??0),y:e.y??0},()=>{
    c.scale(scale,Math.sqrt(scale))
    oval(0,0,40,41,ink);oval(0,0,34,35,'#f1ffff')
    oval(j*24,35,12,6,'#fa7862')
    const open=1-(e.lid??0)
    if(open<.15)path('M-15 4 Q0 -10 15 4',null,5)
    else at({x:e.pupilX??0,y:e.pupilY??0},()=>{
     c.scale(e.size??1,open*(e.size??1));oval(0,0,14,19,ink);oval(-4,-7,4,5,cream)
    })
    at({x:0,y:-47+(e.browY??0),a:e.brow??0},()=>line(-12,0,12,0,ink,6))
    for(let k=0;k<2;k++)line(j*44,23+10*k,j*70,18+17*k,ink,3)
   })
  }
  c.translate(27*view,0)
  oval(9,32,6,4,ink)
  const {smile=0,open=0}=r.face.mouth??{}
  if(open>.08){oval(9,49,7+smile*9,13*open,ink);if(open>.6)oval(9,55,5+smile*4,4,'#ff8077')}
  else path('M-5 46 Q9 '+(47+smile*19)+' 23 46',null,4)
 })
 prop()
 for(const [i,arm] of r.arms.entries())at(arm.tip,()=>{
  if(i)c.scale(1,1-.16*r.grip)
  rect(-25,-15,22,30,6,aqua,4)
  oval(4,0,22,19,sun,5);oval(4+(i?11*r.grip:0),i? -13:13,10,7,sun,3)
  for(const y of [-3,5])line(16,y,23,y,ink,2.5)
 })
}

