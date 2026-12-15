import * as T from './three.module.js'
import {speechAt,mouthPainter} from './lips.js'
import {display} from './display.js'
const pack=await (await fetch('/character.json')).json()
async function load(src){const img=new Image();img.src=src;await img.decode();return img}
const speech=await (await fetch('/speech.json')).json()
const speak=speechAt(speech.cues)
const original=await load(pack.art)
const hero=display(pack,original,mouthPainter(original,await load('/mouth.png'),await load('/round.png'))), lab=await load('/lab.png')
const scene=new T.Scene(),camera=new T.OrthographicCamera(0,1920,0,-1080,1,2000)
camera.position.z=1000
scene.add(hero.group)
const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
renderer.setSize(1920,1080)
const canvas=document.createElement('canvas')
canvas.width=1920;canvas.height=1080
const ctx=canvas.getContext('2d')
ctx.filter='blur(18px)'
ctx.drawImage(lab,-55,-1260,2030,3600)
ctx.filter='none'
ctx.fillStyle='rgba(12,15,49,.46)';ctx.fillRect(0,0,1920,1080)
const bg=await createImageBitmap(canvas)
import {bench} from './set.js'
const [angle,shock,check]=await Promise.all(['angle','shock','check'].map(n=>load('/'+n+'.png')))
const p={lean:.038,tilt:-.03,arm:0,flex:0,wrist:0,ear:0,tail:-.04,tip:0,free:0,fold:0,
 lift:0,stretch:1,turn:25,gaze:8,brow:-10,lid:0,smile:0}
const timeline=gsap.timeline({paused:true,defaults:{ease:'sine.inOut'}})
function key(t,duration,values){timeline.to(p,{duration,...values},t)}
key(0,.61,{lean:.105,tilt:-.17,tail:.062,tip:.047,lift:-12})
key(.73,.32,{tilt:.16,arm:.085,lean:.024,lift:14})
key(.99,.48,{arm:-.69,free:.07,lean:.079})
key(1.09,.49,{flex:-1.03,wrist:.41,tilt:.069,tail:-.08})
key(1.58,.22,{arm:-.75,flex:-1.10,wrist:.56})
key(1.8,.24,{arm:-.665,flex:-.79,wrist:.52,ease:'power2.in'})
key(2.16,.36,{arm:-.76,flex:-.99,wrist:.35,tilt:-.14,lean:.052})
key(2.43,.44,{lean:.11,arm:-.708,flex:-1.02,tail:.096,tip:.023})
key(2.88,.16,{lift:31,tilt:.04,stretch:.95})
key(3.045,.22,{lift:-25,lean:-.156,tilt:.04,stretch:1.088,arm:-.35,flex:-1.26,free:.48,fold:.39,tail:-.14,ease:'power2.out'})
key(3.27,.28,{lift:11,stretch:.988,lean:-.105,flex:-1.05,free:.29,tip:-.07})
key(3.59,.31,{stretch:1,lift:0,tilt:.09,tail:.022})
key(3.99,.39,{lean:.112,tilt:-.158,arm:-.52,flex:-1.31,free:.07,fold:.12})
key(4.5,.4,{tilt:-.06,lean:.142,lift:8})
key(4.94,.37,{lean:-.018,tilt:-.057,arm:0,flex:0,wrist:0,turn:0,gaze:0})
key(5.11,.09,{lid:1})
key(5.28,.16,{lid:0,brow:-16,ear:.083})
key(5.55,.29,{brow:-3,ear:-.03,tilt:.032})
key(5.85,.29,{tilt:-.075,brow:-11,ear:.04,lean:.01})
key(6.23,.14,{gaze:8})
key(6.31,.24,{turn:18,tilt:-.013,brow:2})
key(6.68,.22,{turn:0,gaze:0,tilt:.055})
key(6.92,.31,{lean:.034,tilt:-.03,brow:-14,ear:.067,arm:-.66,free:.61})
key(7.21,.35,{flex:-1.45,fold:1.39,wrist:-.34,tilt:.069,lean:-.037})
key(7.64,.27,{tilt:-.09,brow:-7,ear:-.051})
key(7.96,.21,{lean:.035,tilt:.034,brow:-14})
key(8.27,.43,{arm:0,free:0,lean:0,tilt:0,ear:.016})
key(8.38,.49,{flex:0,fold:0,wrist:0,brow:-3,smile:8})
key(8.92,.14,{gaze:7})
key(9.03,.31,{turn:13,tilt:.064,smile:0})
for(const at of [6.68,8.58]){
 key(at,.079,{lid:1});key(at+.116,.139,{lid:0,ease:'power2.out'})
}
const clamp=v=>Math.max(0,Math.min(1,v))
// Shift the pupils inside the actual drawn sockets during the double take.
const eyes=document.createElement('canvas')
eyes.width=432;eyes.height=400
function startled(t){
 const e=eyes.getContext('2d')
 e.clearRect(0,0,432,400);e.drawImage(shock,0,0)
 const glance=clamp((t-3.13)*10)-.36*clamp((t-3.65)*13)+.29*clamp((t-3.87)*11)
 const shrink=1-.19*clamp((t-3.07)*5)+.1*clamp((t-3.56)*4)
 for(const [x,y,dx,path] of [[178,167,4,'M124 169 Q126 131 161 133 Q194 134 198 165 Q201 194 168 193 Q124 195 124 169'],[268,166,21,'M250 162 Q252 133 278 134 Q307 136 312 165 Q315 190 288 190 Q250 190 250 162']]){
  e.save();e.clip(new Path2D(path))
  const g=e.createRadialGradient(x,165,7,x,165,32)
  g.addColorStop(0,'#fff9ef');g.addColorStop(1,'#eee8d8')
  e.fillStyle=g;e.beginPath();e.arc(x,y,18.6,0,7);e.fill()
  e.translate(x+dx*glance,y-5*glance)
  e.scale(shrink,shrink)
  e.beginPath();e.arc(0,0,17.1,0,7);e.clip()
  e.drawImage(shock,-x,-y);e.restore()
 }
 return eyes
}
function portrait(c,image,state){
 const {x,y,a}=state.neck
 c.save();c.translate(x,y+p.lift);c.rotate(a)
 c.scale((image===check?-1:1)/Math.sqrt(p.stretch),p.stretch)
 if(image===angle)c.drawImage(image,-300,-434,606,524)
 else c.drawImage(image,-329,-469,677,612)
 c.restore()
}
window.device=renderer.capabilities.isWebGL2
window.draw=t=>{
 timeline.seek(t)
 const insert=t>=1.5&&t<2.4,close=t>=5.2,inspect=t>=4.1&&t<5.2
 let z=1+t*.035,x=55,y=85,focusX=930,focusY=511
 if(insert){z=2.24+.12*(t-1.5);focusX=1090;focusY=754}
 else if(inspect){z=1.48+.14*(t-4.1);focusX=943;focusY=374}
 else if(close){z=t<6.9?1.69+.06*(t-5.2):1.23+.065*(t-6.9);focusX=620;focusY=t<6.9?364:454}
 else if(t>=2.4)z=1.01+.08*clamp((t-3.04)*8)-.059*clamp((t-3.16)*3)
 const scale=1.075*z
 const X=960-focusX*z,Y=540-focusY*z
 hero.group.scale.setScalar(scale)
 hero.group.position.set(X+x*z,-Y-y*z,0)
 const state=hero.update({swap:!close,lips:speak(t),torso:p.lean,head:p.tilt,turn:p.turn,smile:p.smile,
  gaze:[p.gaze,p.gaze],lids:[p.lid,p.lid],brows:[p.brow*.34,p.brow],ears:[p.ear,-p.ear*.85],
  tail:p.tail,tip:p.tip,arms:[{angle:2.04+p.free,flex:-.09+p.fold},{angle:pack.arms[1].angle+p.arm,flex:.09+p.flex,roll:p.wrist}]})
 renderer.render(scene,camera)
 ctx.drawImage(bg,0,0)
 ctx.fillStyle='rgba(6,11,45,.49)';ctx.fillRect(0,0,1920,1080)
 ctx.save();ctx.translate(X,Y);ctx.scale(z,z)
 const tip=state.arms[1].tip
 const a=tip.a-1.19159265
 const contact=y+1.075*(tip.y+Math.max(...[[805,930],[836,940],[865,915],[788,880]].map(([u,v])=>(u-814.6)*Math.sin(a)+(v-794.7)*Math.cos(a))))
 const press=t>1.5&&t<2.66?Math.min(848,Math.max(775,contact-5)):775
 bench(ctx,t,1230,press)
 ctx.restore()
 ctx.drawImage(renderer.domElement,0,0)
 if(!close){
  ctx.save();ctx.translate(X+x*z,Y+y*z);ctx.scale(scale,scale)
  portrait(ctx,inspect?check:t>=3.06?startled(t):angle,state);ctx.restore()
 }
 if(t<3.06){
  const spill=ctx.createRadialGradient(X+1480*z,Y+392*z,100*z,X+1480*z,Y+392*z,850*z)
  spill.addColorStop(0,'#1cffff44');spill.addColorStop(1,'#0cefff00')
  ctx.globalCompositeOperation='screen';ctx.fillStyle=spill;ctx.fillRect(0,0,1920,1080);ctx.globalCompositeOperation='source-over'
 }
 const wash=ctx.createRadialGradient(960,510,475,960,510,1160)
 wash.addColorStop(0,'#00001400');wash.addColorStop(1,'#06021d82')
 ctx.fillStyle=wash;ctx.fillRect(0,0,1920,1080)
 if(t>2.96&&t<3.19){
  ctx.fillStyle='rgba(157,246,255,'+.52*(1-(t-2.96)/.23)+')';ctx.fillRect(0,0,1920,1080)
 }
 return canvas.toDataURL('image/jpeg',.965).split(',')[1]
}
