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
const p={turn:0,tilt:0,lean:0,lid:0,brow:0,gaze:0,ear:0,smile:0,arm:0,flex:0,wrist:0,tail:0,tip:0,settle:0}
const timeline=gsap.timeline({paused:true,defaults:{ease:'sine.inOut'}})
function key(t,duration,values){timeline.to(p,{duration,...values},t)}
for(const t of [.86,3.54,5.75,7.88]){
 key(t,.087,{lid:1,ease:'power1.in'});key(t+.125,.15,{lid:0,ease:'power2.out'})
}
key(1.13,.14,{gaze:7})
key(1.23,.48,{turn:22,tilt:.077,brow:-8,ear:.063})
key(1.4,.51,{lean:.026})
key(1.84,.32,{ear:-.03,tilt:.045})
key(2.42,.25,{lean:-.018,tilt:-.045})
key(2.38,.19,{arm:.058,wrist:.065})
key(2.57,.54,{arm:-.62})
key(3.12,.38,{arm:-.56})
key(2.69,.51,{flex:-.99})
key(2.84,.37,{wrist:-.33})
key(3.21,.32,{flex:-.84})
key(3.24,.34,{wrist:.04})
key(3.52,.44,{gaze:0,turn:0,tilt:-.095,smile:8})
key(4.23,.69,{arm:0,lean:0})
key(4.31,.66,{flex:.034,wrist:.15})
key(4.98,.31,{flex:0,wrist:0})
key(5.2,.32,{tilt:0,brow:0,smile:0})
key(5.84,.23,{turn:-19,gaze:-7,tilt:-.11,brow:-13,ear:-.084,lean:-.024})
key(6.11,.41,{ear:.05,tilt:-.05,lean:-.01})
key(6.99,.14,{gaze:0})
key(7.13,.51,{turn:0,tilt:.06,lean:0,brow:-5,smile:13,ear:0})
key(7.86,.42,{tilt:0})
// Delayed tip accents follow the look and the release of the gesture.
key(.16,1.1,{tail:.059})
key(.44,1.15,{tip:.037})
key(1.33,1.04,{tail:-.065})
key(1.61,1.03,{tip:-.048})
key(2.52,.98,{tail:.073,settle:.04})
key(2.84,.96,{tip:.042})
key(3.76,1.1,{tail:-.051,settle:-.018})
key(4.05,1.12,{tip:-.036})
key(4.9,.7,{tail:.012,settle:0})
key(5.2,.69,{tip:0})
window.device=renderer.capabilities.isWebGL2
window.draw=t=>{
 timeline.seek(t)
 const close=t>=5.6,s=close?1.31:.664
 hero.group.scale.setScalar(s)
 hero.group.position.set(960-530*s,close?-62:-(1045-1510*s),0)
 hero.update({torso:p.lean,head:p.tilt+.005*Math.sin(t*2.35),turn:p.turn,smile:p.smile,
  gaze:[p.gaze,p.gaze],lids:[p.lid,p.lid*(.935+.065*p.lid)],brows:[p.brow*.36,p.brow],ears:[p.ear,-p.ear*.8],
  tail:p.tail,tip:p.tip,arms:[{angle:2.04+.009*Math.sin(2.6*t)+p.settle,flex:-.09-p.settle*.66},{angle:pack.arms[1].angle+p.arm,flex:.09+p.flex,roll:p.wrist}]})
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
