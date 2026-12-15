import * as T from './three.js'
import {pose} from './rig.js'
import {model,paint,brushes,ink,cream,sun,aqua} from './cat.js'
const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true,antialias:true})
renderer.setSize(1920,1080)
const gl=renderer.getContext(), ext=gl.getExtension('WEBGL_debug_renderer_info')
window.device=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(Math.atan(.36)*360/Math.PI,16/9,1,2000)
function layer(z,w,h){
 const canvas=document.createElement('canvas');canvas.width=w*1.6;canvas.height=h*1.6
 const ctx=canvas.getContext('2d');ctx.scale(1.6,1.6);ctx.translate(w/2-640,h/2-360);ctx.lineJoin=ctx.lineCap='round'
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=false;map.minFilter=T.LinearFilter
 const plane=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
 plane.position.z=z;scene.add(plane);return {ctx,map,...brushes(ctx)}
}
const bg=layer(-240,1900,1100)
const grad=bg.ctx.createLinearGradient(0,-100,0,660)
grad.addColorStop(0,'#303463');grad.addColorStop(1,'#7780a9')
bg.rect(-310,-190,1900,1100,0,grad)
for(let x=-260;x<1600;x+=110)bg.line(x,0,x,700,'#ffffff14',3)
for(let x of [-136,1020]){
 bg.rect(x,15,398,456,104,'#26284b',7)
 bg.rect(x+16,31,366,424,90,'#828fbd')
 bg.rect(x+29,45,340,394,80,'#364178',5)
 for(let i=1;i<37;i++)bg.oval(x+54+i*113%288,86+i*71%300,1+i%3,1+i%3,'#cccfff')
 bg.oval(x+184,222,72,72,x<0?'#8896eb':'#ffc390')
 bg.at({x:x+184,y:222,a:-.36},()=>bg.rect(-130,-8,260,16,8,'#fff6decd'))
 bg.rect(x+14,409,370,38,12,'#626b96',5)
}
bg.rect(430,5,420,60,30,ink,5)
bg.ctx.fillStyle=aqua;bg.ctx.textAlign='center';bg.ctx.font='900 30px sans-serif';bg.ctx.fillText('MARKISS LAB    /    02',640,46)
for(let j of [308,965])bg.rect(j,-170,14,610,7,'#91eae7')
const {ctx:c,map,oval,line,rect,at,path}=layer(0,1480,840)
const ease=gsap.parseEase('power2.inOut'),pi=Math.PI
const clamp=x=>Math.max(0,Math.min(1,x))
function shadow(x,y,w,h){
 at({x,y},()=>{c.scale(1,h/w);oval(0,0,w,w,'#17132f55')})
}
function star(x,y,r,a,f){
 at({x,y,a},()=>{
 c.beginPath()
 for(let i=0;i<10;i++){let b=i*pi/5-pi/2,d=i%2?r*.56:r;c.lineTo(Math.cos(b)*d,Math.sin(b)*d)}
 c.closePath();c.fillStyle=f;c.fill();if(r>20){c.lineWidth=4;c.strokeStyle=ink;c.stroke()}
 })
}
window.draw=t=>{
 c.clearRect(-100,-60,1480,840)
 const S=(a,b)=>ease(clamp((t-a)/(b-a)))
 const u=Math.min(8,t/.48),walk=1-S(3.35,3.94),swing=Math.cos(pi*u)*walk
 const reach=S(5.15,6.85),lift=S(7.05,8.68),shock=S(9.58,10.06)-S(10.69,12.12)
 const joy=S(11.45,12.4),show=S(13.15,14.4),pulse=S(9.35,9.89)
 const wave=S(13,14)-S(15.6,16.75)
 const x=550+(u-8)*88+reach*23-lift*28-shock*25+show*18+5*Math.sin(pi*u)*walk
 const y=459-8*Math.sin(pi*u)**2+15*(S(3.7,3.98)-S(4,4.6))+12*(reach-lift)+17*(S(9.18,9.6)-S(9.6,9.88))-8*shock+2*Math.sin(3*t)+joy*5*Math.sin(t*5)
 const legs=[0,1].map(i=>{
  const progress=Math.max(0,u-i)
  const n=Math.floor(progress/2),k=Math.min(1,progress-2*n)
  const stride=176*(n+(1-Math.cos(k*pi))/2)
  return {target:[-154+(i?44:-44)+stride,585-36*Math.sin(k*pi)],rotation:-.15*Math.sin(2*k*pi)}
 })
 const torso=.075*walk+.32*(reach-lift)-.16*shock+.05*show
 const blink=Math.max(...[1.4,3.97,5.5,7.36,9.55,11.62,13.71,15.95].map(a=>Math.exp(-(((t-a)/.065)**2))))
 const eyeTurn=S(12.85,13.4)-S(15,15.57)
 const eyes=[-1,1].map(j=>({pupilX:15-14*eyeTurn,pupilY:5+6*reach-9*lift-5*show,
  lid:Math.max(blink,j<0?S(14.44,14.55)-S(14.78,14.91):0),browY:-9*shock+j*4*(reach-lift),brow:j*(.12-.43*shock-.25*joy),size:.95-.32*shock}))
 const r=pose(model,{x,y,torso,head:-torso*.65+.12*S(4,5)-.24*shock-.19*show+.04*Math.sin(t*4),
 legs,arms:[
 {target:[x-93+39*swing-105*shock-34*joy-wave*(50+22*Math.sin(t*10)),y+25-18*swing-140*shock-35*joy-174*wave],rotation:1.55+shock*2+wave*(3+.45*Math.sin(t*10)),bend:-1},
 {target:[x+96-55*swing+reach*(722-x-96)-lift*40+shock*6+show*25,
 y+22+reach*(370-y-22)-lift*75-45*show+12*shock-37*Math.sin(reach*pi)],rotation:1.2*(1-reach)-.24*show,bend:-1}
 ],face:{eyes,mouth:{open:shock+.85*(joy-show),smile:.35+.65*joy}}})
 for(const [i,l] of r.legs.entries()){
  const [tx,ty]=legs[i].target
  if(ty===585&&Math.hypot(l.tip.x-tx,l.tip.y-ty)>.01)throw Error('Foot slip at '+t)
 }
 rect(-100,505,1480,300,0,'#9393ba',6)
 rect(-100,514,1480,18,0,'#67688e')
 for(let j=-900;j<2100;j+=190)line(j,535,640+(j-640)*1.8,790,'#797ca6',3)
 for(let j of [570,646,754])line(-100,j,1380,j,'#797ca6',3)
 shadow(766,602,117,19)
 rect(710,425,114,169,22,'#616984',6)
 rect(727,442,80,130,12,ink)
 for(let i=0;i<4;i++)rect(744,469+i*21,46,9,4,i<2?sun:aqua)
 rect(677,570,180,31,13,'#abb8d2',6)
 rect(677,413,180,38,12,'#bbc7df',6)
 rect(706,428,122,8,4,ink)
 shadow(x,603,113,15)
 for(const l of r.legs)shadow(l.tip.x+6,605,46,8)
 const hand=r.arms[1].tip
 const X=t<6.85?765:hand.x+43,Y=t<6.85?370:hand.y
 shadow(765,411,43-lift*31,6-lift*4)
 paint(c,r,()=>{
  c.save();c.shadowColor='#ffe970';c.shadowBlur=65*pulse
  oval(X,Y,42,42,pulse>.5?'#ffed97':'#8fcddb',5);c.restore()
  star(X,Y,30,(t-9.5)*pulse*1.6,pulse>.5?sun:cream)
  oval(X-23,Y-20,6,9,cream)
  for(let i=0;i<9;i++){
   const k=(t-9.4+i*.13)%1.6/1.6,b=i*2.39+t*.19,d=50+k*84
   star(X+d*Math.cos(b),Y+d*Math.sin(b),pulse*(5+i%4)*Math.sin(pi*k),b,'#ffec92')
  }
 })
 camera.position.set(-75+75*S(0,4)+18*S(5,9),-12+8*S(2,7),1030-145*S(3.9,9.5)+65*S(9.55,10.48)-75*S(11,16))
 map.needsUpdate=true;renderer.render(scene,camera)
 return renderer.domElement.toDataURL('image/jpeg',.97).split(',')[1]
}
