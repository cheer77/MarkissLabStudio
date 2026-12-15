import * as T from './three.module.js'
import {createMarkiss} from './display.js'
const hero=await createMarkiss()
const lab=new Image();lab.src='/lab.png';await lab.decode()
const surface=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d')}
const frame=surface(1920,1080)
frame.filter='blur(19px)';frame.drawImage(lab,-65,-1260,2050,3600);frame.filter='none'
frame.fillStyle='#0f133578';frame.fillRect(0,0,1920,1080)
const bg=await createImageBitmap(frame.canvas)
const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true})
renderer.setSize(1920,1080)
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,10)
camera.position.z=2
const tex=new T.CanvasTexture(frame.canvas)
tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter
scene.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({map:tex})))
const p={turn:0,brow:0,gaze:0,lid:0,lean:0,tilt:0,lift:0,flex:0,roll:0,other:0,elbow:0}
const tl=gsap.timeline({paused:true,defaults:{ease:'sine.inOut'}})
function key(t,duration,values){tl.to(p,{duration,...values},t)}
for(const t of [.72,2.7,4.7,6.51,8.17,10.22,12.25]){
 key(t,.075,{lid:1});key(t+.11,.115,{lid:0})
}
key(.95,.16,{gaze:10})
key(1.13,.37,{turn:21,tilt:.076,brow:8})
key(1.4,.4,{lean:.033})
key(1.97,.41,{turn:0,tilt:0,lean:0,gaze:0,brow:0})
key(4.44,.27,{tilt:-.07,lean:-.024})
key(4.65,.53,{lift:.71,flex:1.55,roll:-.28})
key(5.2,.25,{flex:1.41,roll:-.09,brow:15})
key(5.92,.59,{lift:0,flex:0,roll:0,tilt:0,lean:0})
key(6.39,.18,{gaze:-10})
key(6.61,.39,{turn:-23,tilt:-.086,brow:3})
key(7.31,.27,{turn:-8,tilt:.1,brow:26,lean:.04})
key(7.62,.45,{turn:0,gaze:0,tilt:.03,brow:14,lean:0})
key(8.35,.49,{tilt:0,brow:0})
key(9.03,.54,{other:.81,elbow:1.14,lean:.026,tilt:.08,gaze:-6})
key(9.68,.37,{other:.64,elbow:1.46,tilt:-.04,gaze:0})
key(10.49,.62,{other:0,elbow:0,lean:0,tilt:0})
key(11.57,.23,{tilt:.083,brow:13});key(11.84,.54,{tilt:0,brow:0})
const clamp=x=>Math.min(1,Math.max(0,x))
function pose(t){
 tl.seek(t)
 const u=clamp((t-2.28)/2.04)*4,walk=Math.sin(Math.PI*u)
 const travel=96*(u<1?u*u/2:u<3?u-.5:3-(4-u)**2/2)
 const ease=x=>.5-.5*Math.cos(Math.PI*clamp(x))
 const steps={}
 for(const [i,s] of ['left','right'].entries()){
  const lift=Math.max(0,i?-walk:walk)**2
  const foot=i?192*ease(u-1)+96*ease(u-3):96*ease(u)+192*ease(u-2)
  const angle=(travel-foot)/421
  steps[s]={angle,lift:lift*34,roll:-.07*lift,dx:foot-travel}
 }
 return {...p,travel,steps,lean:p.lean+.019*walk,tilt:p.tilt+.009*Math.sin(t*3),
  tail:Array.from({length:6},(_,i)=>.135*Math.sin(t*2.7-i*.53)+.046*walk),
  arms:{left:{lift:p.lift+.086*walk,flex:p.flex,roll:p.roll,hand:p.flex>.66?'point_up':null},
   right:{lift:p.other-.086*walk,flex:p.elbow,roll:0,hand:p.elbow>.6?'open_palm':null}}}
}
window.inspect=name=>{
 if(name==='plate')return hero.plate.toDataURL().split(',')[1]
 const c=surface(2048,1536);c.fillStyle='#637197';c.fillRect(0,0,2048,1536)
 c.drawImage(hero.front,0,0);c.translate(1024,0);hero.draw(c,pose(0))
 return c.canvas.toDataURL().split(',')[1]
}
window.device=renderer.capabilities.isWebGL2
window.draw=t=>{
 const state=pose(t),close=t>=6.35&&t<8.95
 const scale=close?1.27:.66,x=close?960:811+scale*state.travel
 frame.drawImage(bg,0,0)
 frame.save();frame.translate(x,close?66:43);frame.scale(scale,scale);frame.translate(-530,0)
 if(!close){
  frame.save();frame.translate(530,1506);frame.scale(1,.116)
  const g=frame.createRadialGradient(0,0,0,0,0,310)
  g.addColorStop(0,'#090723ed');g.addColorStop(1,'#09072300')
  frame.fillStyle=g;frame.fillRect(-314,-314,628,628);frame.restore()
 }
 if(!close)for(const s of ['left','right']){
  const foot=state.steps[s]
  frame.save()
  frame.translate((s==='left'?660:370)+foot.dx,1507)
  frame.scale(1,.1)
  const shade=frame.createRadialGradient(0,0,0,0,0,135)
  shade.addColorStop(0,'#090723dd');shade.addColorStop(1,'#09072300')
  frame.globalAlpha=1-foot.lift/46;frame.fillStyle=shade;frame.fillRect(-135,-135,270,270)
  frame.restore()
 }
 hero.draw(frame,state);frame.restore()
 tex.needsUpdate=true;renderer.render(scene,camera)
 return renderer.domElement.toDataURL('image/jpeg',.965).split(',')[1]
}
