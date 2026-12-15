export const model={hip:27,shoulder:48,chest:102,neck:137,leg:[75,73],arm:[85,82]}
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
 for(const l of r.legs){
  chain(l,'#485276',32)
  at(l.tip,()=>{
   rect(-23,-14,61,32,14,'#ff6656',5);rect(-24,9,65,11,5,cream,4)
   line(7,-9,17,-4,cream,4)
  })
 }
 at(r.body,()=>{
  path('M-65 6 Q-60 -140 -38 -141 L38 -141 Q64 -139 66 6Z',cream,6)
  path('M-35 -133 L6 -62 L39 -133Z',aqua,5)
  line(6,-60,6,5,ink,4)
  for(const y of [-44,-20])oval(17,y,4,4,ink)
  rect(-44,-57,35,32,6,'#a2e8de',4)
  line(-33,-68,-33,-48,'#ec594f',6)
 })
 for(const arm of r.arms)chain(arm,cream,35)
 at(r.neck,()=>{
  c.translate(0,-71)
  path('M-95 -20 Q-110 -132 -87 -119 L-31 -78 Q0 -88 39 -78 L88 -119 Q108 -126 97 -17 C150 115 -151 116 -95 -20Z',sun,6)
  for(const j of [-1,1])at({x:79*j,y:-79,a:j*.44},()=>oval(0,0,10,23,'#ff7263'))
  for(let i=-1;i<=1;i++)oval(i*16,-68,5,10,'#e57c31')
  oval(9,39,68,31,cream)
  for(let i=0;i<2;i++){
   const e=r.face.eyes?.[i]??{},j=i*2-1
   at({x:9+j*39+(e.x??0),y:e.y??0},()=>{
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
  oval(9,32,6,4,ink)
  const {smile=0,open=0}=r.face.mouth??{}
  if(open>.08){oval(9,49,7+smile*9,13*open,ink);if(open>.6)oval(9,55,5+smile*4,4,'#ff8077')}
  else path('M-5 46 Q9 '+(47+smile*19)+' 23 46',null,4)
 })
 prop()
 for(const [i,arm] of r.arms.entries())at(arm.tip,()=>{
  rect(-25,-15,22,30,6,aqua,4)
  oval(4,0,22,19,sun,5);oval(4,i? -13:13,10,7,sun,3)
  for(const y of [-3,5])line(16,y,23,y,ink,2.5)
 })
}
