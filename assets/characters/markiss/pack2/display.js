import {joint,limb} from './rig.js'

// Anatomical sides. The assembled character faces the viewer.
const sides=['right','left']
const screen={right:'left',left:'right'}
import {segments} from './tail.mjs'
const identifiers=['coat_body','coat_left_flap','coat_right_flap','hand_point_up','hand_open_palm',
 ...segments.map((_,i)=>'tail_seg_0'+(i+1)),
 ...sides.flatMap(s=>['thigh','shin','shoe','upperarm','forearm','hand_relaxed','iris','pupil','eye_white'].map(k=>k+'_'+s))]
function surface(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h
 return c.getContext('2d')
}
async function load(url){
 const im=new Image();im.src=url;await im.decode();return im
}
function at(c,{x,y,a=0},fn){
 c.save();c.translate(x,y);c.rotate(a);fn();c.restore()
}
function place(c,img,x,y,k=1){
 c.drawImage(img,-x*k,-y*k,img.width*k,img.height*k)
}
function face(images){
 const {front}=images,plate=surface(1024,475),live=surface(1024,475)
 plate.clip(new Path2D('M0 0H1024V400H658Q644 407 619 411L607 436Q548 490 449 434L438 410L389 402H0Z'))
 plate.drawImage(front,0,0)
 // Sample adjacent fur through soft masks. No baked eyes or muzzle under the controls.
 const patches=[[437,211,74,31,419,334],[623,211,74,31,545,334],[532,278,86,57,466,326]]
 for(const [x,y,w,h,sx,sy] of patches){
  const piece=surface(2*w+24,2*h+24)
  piece.drawImage(front,sx,sy,110,49,0,0,piece.canvas.width,piece.canvas.height)
  piece.globalCompositeOperation='destination-in'
  piece.filter='blur(4px)';piece.beginPath();piece.ellipse(w+12,h+12,w+3,h+3,0,0,7);piece.fill()
  plate.drawImage(piece.canvas,x-w-12,y-h-12)
 }
 const rim=surface(1024,475)
 rim.drawImage(front,0,0)
 rim.globalCompositeOperation="destination-in"
 rim.filter="blur(4px)"
 rim.fillRect(334,153,378,87)
 rim.globalCompositeOperation="destination-out"
 rim.filter="blur(3px)"
 for(const x of [440,620]){rim.beginPath();rim.ellipse(x,214,65,28,0,0,7);rim.fill()}
 const muzzle=surface(1024,475)
 muzzle.drawImage(front,0,0)
 muzzle.globalCompositeOperation='destination-in'
 muzzle.filter='blur(5px)'
 muzzle.fill(new Path2D('M427 248 Q531 213 638 246 L638 317 Q536 383 421 318Z'))
 function draw(c,p){
  live.clearRect(0,0,1024,475);live.drawImage(plate.canvas,0,0)
  if(p.muzzle)live.drawImage(p.muzzle,532-256*.52,243-80*.52,512*.52,384*.52)
  else live.drawImage(muzzle.canvas,0,0)
  live.globalAlpha=(1-p.lid)*(1-p.brow/36);live.drawImage(rim.canvas,0,0);live.globalAlpha=1
  sides.forEach((s,i)=>{
   live.save();live.translate(i?619:441,211);live.scale(i?-1:1,1)
   const k=1-p.lid,b=p.brow*(i?1:.48)
   const aperture=new Path2D()
   aperture.moveTo(-62,-16)
   aperture.quadraticCurveTo(-15,50-k*(76+b),52,7-k*16)
   aperture.quadraticCurveTo(-9,42,-62,-16)
   live.save();live.clip(aperture)
   live.drawImage(images['eye_white_'+s],-78,-59,148,104)
   live.translate((i?-1:1)*p.gaze,-10)
   live.drawImage(images['iris_'+s],-31,-31,62,62)
   if(i)live.scale(-1,1)
   live.drawImage(images['pupil_'+s],-14,-14,28,28)
   live.restore()
   live.strokeStyle='#321e1b';live.lineWidth=4
   if(k>.12){live.shadowBlur=6;live.shadowColor="#4c2418";live.stroke(aperture);live.shadowBlur=0}
   live.beginPath();live.moveTo(-62,-16);live.quadraticCurveTo(-15,50-k*(76+b),52,7-k*16)
   live.strokeStyle='#211514';live.lineCap='round';live.lineWidth=9;live.stroke()
   live.restore()
  })
  // Continuous projection across the whole face, tapering to zero at the silhouette.
  for(let u=0;u<1024;u+=4){
   const f=x=>x+p.turn*Math.max(0,1-((x-530)/272)**2)
   c.drawImage(live.canvas,u,0,4,475,f(u),0,f(u+4)-f(u),475)
  }
 }
 return {plate:plate.canvas,draw}
}
export async function createMarkiss(){
 const manifest=await (await fetch('/manifest.json')).json()
 const paths=new Map(manifest.assets.map(a=>[a.file.split('/').pop().slice(0,-4),a.file]))
 const img={front:await load('/markiss-front.png')}
 await Promise.all(identifiers.map(async id=>{img[id]=await load('/'+paths.get(id))}))
 const head=face(img)
 // Hide the square cut ends beneath soft cross sections of the adjacent fur.
 const fur=segments.map(([x,end],i)=>{
  const t=surface(384,384)
  t.drawImage(img['tail_seg_0'+(i+1)],0,0)
  t.globalCompositeOperation='destination-in'
  const fade=t.createLinearGradient(0,0,384,0)
  for(const [u,a] of [[x-40,0],[x+22,1],[end?end+16:350,1],[end?end+54:383,0]])fade.addColorStop(u/384,'rgba(0,0,0,'+a+')')
  t.fillStyle=fade;t.fillRect(0,0,384,384)
  return t.canvas
 })
 function tail(c,p){
  let base={x:370,y:1111,a:0}
  segments.forEach(([x,end,angle],i)=>{
   const a=angle*Math.PI/180+p.tail[i]
   const start={...base,a}
   // Each cross section bisects the adjacent bones. Both sides of the
   // junction therefore share one edge even while the tip is swinging.
   const before=i?(base.a-a)*.5:0
   const after=end?(segments[i+1][2]*Math.PI/180+p.tail[i+1]-a)*.5:0
   at(c,start,()=>{
    c.scale(.568,.582)
    for(let v=0;v<384;v+=3){
     const y=v-196
     const skew=(Math.tan(before)-Math.tan(after))*y/((end??325)-x)
     c.drawImage(fur[i],0,v,384,3,-x*(1+skew)-y*Math.tan(before),y,384*(1+skew),3)
    }
   })
   if(end)base=joint(start,(end-x)*.568,0)
  })
 }
 function leg(c,s,step){
  const right=s==='right',hip={x:right?453:637,y:882,a:0}
  const dx=right?-46:-3,ax=right?-21:13
  const knee=joint({...hip,a:step.angle},dx,263)
  const ankle={x:hip.x+dx+ax+step.dx,y:1303-step.lift}
  const shinAngle=Math.atan2(ankle.y-knee.y,ankle.x-knee.x)-Math.atan2(158,ax)
  const length=Math.hypot(ankle.x-knee.x,ankle.y-knee.y)/Math.hypot(158,ax)
  
  at(c,{...knee,a:shinAngle},()=>{
   c.scale(1,length);place(c,img['shin_'+s],160,48)
  })
  at(c,{...ankle,a:step.roll},()=>place(c,img['shoe_'+s],160,48))
  at(c,{...hip,a:step.angle},()=>place(c,img['thigh_'+s],160,48))
 }
 function arm(c,s,p){
  const r=s==='right',dir=r?-1:1
  const base={x:r?366:694,y:514,a:0}
  const {start,mid,tip}=limb(base,[156,152],{angle:Math.PI/2-dir*(.385+p.lift),flex:-dir*p.flex})
  const side=screen[s]
  at(c,{...start,a:start.a-Math.PI/2+dir*.59},()=>{
   c.scale(r?2.36:2.08,r?2.36:2.08)
   place(c,img['upperarm_'+side],r?98:54,r?45:43)
  })
  at(c,{...mid,a:mid.a-Math.PI/2-dir*.11},()=>{
   c.beginPath();c.roundRect(-58,-27,116,226,[52,52,15,15]);c.clip()
   c.scale(.66,.48);place(c,img['forearm_'+side],255,108)
  })
  at(c,{...tip,a:tip.a-Math.PI/2+p.roll},()=>{
   if(!p.hand)place(c,img['hand_relaxed_'+s],r?119:158,66,.52)
   else{
    c.rotate(Math.PI);if(r)c.scale(-1,1)
    place(c,img['hand_'+p.hand],320,464,.44)
   }
  })
 }
 function draw(c,p){
  tail(c,p)
  for(const s of sides)leg(c,s,p.steps[s])
  const body={x:530,y:882,a:p.lean}
  at(c,body,()=>{
   c.translate(-530,-882)
   c.save();c.clip(new Path2D('M396 420H656L629 930H431Z'))
   c.drawImage(img.front,0,0);c.restore()
   for(const id of ['coat_right_flap','coat_left_flap','coat_body'])c.drawImage(img[id],195,390)
   for(const s of sides)arm(c,s,p.arms[s])
   at(c,{x:530,y:421,a:p.tilt},()=>{c.translate(-530,-421);head.draw(c,p)})
  })
 }
 return {draw,plate:head.plate,front:img.front}
}
