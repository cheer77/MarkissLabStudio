import * as T from './three.js'
import {walk,solve,ramp,mix,arc,follow,spring} from './motion.js'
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
 const w=walk(model,t,{end:550,floor:605,stride:88})
 const {phase:p,fade:f,legs}=w
 const beat=(a,b,d,e)=>ramp(t,a,b)-ramp(t,d,e)
 const reach=beat(5.34,6.83,7.36,8.83), shock=beat(9.55,9.96,10.43,11.67)
 const joy=ramp(t,11.33,12.58),show=ramp(t,12.9,14.22),pulse=S(9.35,9.89)
 const anticipate=beat(4.75,5.28,5.28,5.98),dip=beat(9.06,9.51,9.51,9.83)
 const wave=beat(13.18,14.29,15.43,16.75),settle=spring(t,3.8,11,4),bounce=spring(t,9.91,13,4)
 const x=w.x+28*reach-13*anticipate-26*shock+10*show+5*settle+3*Math.sin(t*2)*(1-f)
 const y=w.y+13*settle+12*reach+19*dip-15*shock+10*bounce+3*Math.sin(t*3)*(1-f)
 const turn=q=>1-.52*ramp(q,3.29,4.35)+.12*ramp(q,5,6.55)-.25*ramp(q,7.65,8.8)-.35*ramp(q,12.58,13.93)
 const yaw=turn(t),view=turn(t+.26)+.24*beat(8.65,9.32,9.5,10.16)
 const lean=q=>.092*(1-ramp(q,3.48,4.18))+.31*(ramp(q,5.32,6.89)-ramp(q,7.45,8.75))-.175*(ramp(q,9.55,9.92)-ramp(q,10.55,11.7))
 const torso=lean(t)-.085*anticipate+.08*dip+.049*bounce+.034*Math.sin(p-.55)*f
 const stretch=1-.044*dip+.039*shock-.025*settle+.012*Math.sin(2*p)*f
 const nod=q=>.11*Math.sin(2.6*q)*(1-ramp(q,4.15,5.3))+.16*ramp(q,4.2,5)-.27*ramp(q,7.6,8.78)+.13*ramp(q,11.2,12.36)
 const head=nod(t)-follow(lean,t,.115)*.76+.05*Math.sin(2*p-1.6)*f-.12*shock+.093*bounce+.072*Math.sin(t*4)*joy
 const blink=Math.max(...[1.44,3.88,5.29,7.49,9.44,11.5,13.11,15.95].map(a=>Math.exp(-(((t-a)/.071)**2))))
 const eyes=[-1,1].map(j=>({pupilX:11-12*ramp(t,12.44,12.85),pupilY:5+5*reach-10*ramp(t,7.2,8.44),
 lid:Math.max(blink,j<0?beat(14.44,14.55,14.78,14.91):0,.32*dip),browY:-9*shock+j*6*reach+5*dip,brow:j*(.12-.43*shock-.25*joy),size:.95-.32*shock}))
 const arm=model.arm[0]+model.arm[1],swing=Math.cos(p-.34)*f
 const idle=[x+87-63*swing-66*f,y+arm*.28-18*swing*swing]
 const grab=[722,370],hold=arc([690,293],[707,252],show,10,-10)
 const handGoal=arc(arc(idle,grab,ramp(t,5.33,6.82),14,-42),hold,ramp(t,7.22,8.79),14,9)
 handGoal[1]+=dip*16-15*shock+8*spring(t,8.76)+7*bounce+2*Math.sin(t*3)*joy
 const other=arc([x-91+70*swing+72*f-35*reach,y+35-16*swing*swing-12*reach],[x-187+25*Math.sin(t*10),y-179+12*Math.cos(t*10)],wave,-50,21)
 const grip=ramp(t,6.78,7.16)
 const r=solve(model,{x,y,legs,yaw,stretch,torso,head,
 arms:[{target:arc(other,[x-197,y-135],shock,-22,14),bend:wave>.5?1:-1,
  extension:Math.sin(pi*wave)**4,rotation:1.55-.42*swing+shock*2+wave*(3+.45*Math.sin(t*10-.5))},
 {target:handGoal,bend:-1,rotation:1.25*(1-ramp(t,5.52,6.88))+.35*swing-.19*show}],
 face:{view,eyes,mouth:{open:shock+.85*(joy-show),smile:.36+.64*joy-.72*dip}},
 detail:{grip,coat:.055*swing+.27*(lean(t-.15)-lean(t)),ear:.14*Math.sin(2*p-2)*f+.31*bounce-.21*dip+.084*Math.sin(t*4),
 tail:13*Math.sin(t*3.1)+28*reach-35*shock,tip:23*Math.sin(t*3.1-.85)+30*reach-51*shock+26*bounce}})
 const lift=ramp(t,7.22,8.79)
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
 const X=t<7.22?765:hand.x+43,Y=t<7.22?370:hand.y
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

