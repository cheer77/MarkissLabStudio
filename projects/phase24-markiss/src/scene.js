import * as T from './three.module.js'
import {display} from './display.js'
const pack=await (await fetch('/character.json')).json()
async function load(src){const img=new Image();img.src=src;await img.decode();return img}
const hero=display(pack,await load(pack.art)), lab=await load('/lab.png')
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
const p={turn:0,tilt:0,lean:0,lid:0,brow:0,gaze:0,ear:0,smile:0,arm:0,flex:0,wrist:0}
const timeline=gsap.timeline({paused:true,defaults:{ease:'sine.inOut'}})
function key(t,duration,values){timeline.to(p,{duration,...values},t)}
for(const t of [.86,3.54,5.75,7.88]){
 key(t,.08,{lid:1});key(t+.115,.13,{lid:0})
}
key(1.13,.14,{gaze:5})
key(1.23,.48,{turn:22,tilt:.08,brow:-8,ear:.09})
key(1.4,.51,{lean:.026})
key(1.84,.32,{ear:-.03,tilt:.045})
key(2.42,.25,{lean:-.018,tilt:-.045})
key(2.57,.54,{arm:-.57})
key(2.69,.55,{flex:-.98,wrist:-.27})
key(3.21,.28,{wrist:.03,flex:-.84})
key(3.52,.44,{gaze:0,turn:0,tilt:-.095,smile:8})
key(4.23,.69,{arm:0,lean:0})
key(4.31,.72,{flex:0,wrist:0})
key(5.2,.32,{tilt:0,brow:0,smile:0})
key(5.84,.23,{turn:-19,gaze:-4,tilt:-.11,brow:-13,ear:-.12,lean:-.024})
key(6.11,.41,{ear:.05,tilt:-.05,lean:-.01})
key(6.99,.17,{gaze:0})
key(7.13,.51,{turn:0,tilt:.06,lean:0,brow:-5,smile:10,ear:0})
key(7.86,.42,{tilt:0})
window.device=renderer.capabilities.isWebGL2
window.draw=t=>{
 timeline.seek(t)
 const close=t>=5.6,s=close?1.31:.664
 hero.group.scale.setScalar(s)
 hero.group.position.set(960-530*s,close?-62:-(1045-1510*s),0)
 hero.update({torso:p.lean,head:p.tilt+.009*Math.sin(t*3),turn:p.turn,smile:p.smile,
  gaze:[p.gaze,p.gaze],lids:[p.lid,p.lid],brows:[p.brow*.36,p.brow],ears:[p.ear,-p.ear*.8],
  tail:.105*Math.sin(t*2),arms:[{angle:2.04+.012*Math.sin(3*t)},{angle:pack.arms[1].angle+p.arm,flex:.09+p.flex,roll:p.wrist}]})
 renderer.render(scene,camera)
 ctx.drawImage(bg,0,0)
 if(!close){
  ctx.save();ctx.translate(960,1042);ctx.scale(1,.111)
  const g=ctx.createRadialGradient(0,0,0,0,0,272)
  g.addColorStop(0,'#090723ed');g.addColorStop(1,'#09072300')
  ctx.fillStyle=g;ctx.fillRect(-273,-273,546,546);ctx.restore()
 }
 ctx.drawImage(renderer.domElement,0,0)
 return canvas.toDataURL('image/jpeg',.965).split(',')[1]
}
