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
const p={turn:0,tilt:0,lean:0,lid:0,brow:0,gaze:0,ear:0,smile:0,arm:0,flex:0,wrist:0,tail:0,tip:0,settle:0}
const timeline=gsap.timeline({paused:true,defaults:{ease:'sine.inOut'}})
function key(t,duration,values){timeline.to(p,{duration,...values},t)}
// Acting beats are keyed to word starts in this recording.
const words=[]
let gap=true
for(const [phone,t] of speech.cues){
 if(phone===' '||/[?,!]/.test(phone)){gap=true;continue}
 if(gap)words.push(t)
 gap=false
}
const wondered=words[3],moon=words[9],gone=words[11],sounds=words[12],right=words[14],well=words[15],out=words[18]
for(const t of [.29,moon-.48,gone+.83,right+.55,out+.55]){
 key(t,.083,{lid:1,ease:'power1.in'});key(t+.125,.145,{lid:0,ease:'power2.out'})
}
key(.48,.38,{brow:-8,tilt:-.046,lean:-.009})
key(wondered-.18,.16,{gaze:7})
key(wondered,.45,{turn:21,tilt:.07,ear:.06,lean:.024})
key(wondered+.44,.32,{ear:-.024,tilt:.034})
key(moon-.83,.23,{arm:.05,tilt:-.034,lean:-.022})
key(moon-.57,.57,{arm:-.62,settle:.04})
key(moon-.45,.55,{flex:-1.04})
key(moon-.29,.38,{wrist:-.27})
key(moon+.14,.37,{arm:-.56,flex:-.87,wrist:.02,ear:.07,brow:-13})
key(gone-.08,.15,{gaze:0})
key(gone,.43,{turn:0,tilt:-.08,ear:-.055})
key(gone+.43,.64,{arm:0,lean:0,settle:0})
key(gone+.54,.63,{flex:0,wrist:.09,ear:0})
key(sounds-.3,.36,{brow:-2,tilt:0,wrist:0})
key(sounds,.28,{turn:-16,gaze:-5,tilt:-.088,ear:-.07})
key(sounds+.37,.37,{gaze:0,ear:.04,turn:-4,smile:6})
key(right-.07,.23,{tilt:.08,brow:-14,lean:.015,turn:0})
key(right+.27,.35,{tilt:.04,smile:12,ear:0})
key(well-.25,.36,{tilt:-.037,lean:-.01,brow:-4,smile:3})
key(well+.19,.24,{tilt:.037,ear:.047})
key(out-.32,.38,{tilt:-.025,brow:-10,lean:0,ear:-.022})
key(out+.23,.46,{smile:12,tilt:.044,brow:-5,ear:.01})
key(out+.87,.45,{tilt:0})
for(const [t,to] of [[.22,.056],[wondered,-.066],[moon-.55,.067],[gone,-.053],[gone+.98,0]]){
 key(t,.89,{tail:to});key(t+.23,.88,{tip:to*.65})
}
window.device=renderer.capabilities.isWebGL2
window.draw=t=>{
 timeline.seek(t)
 const close=t>=sounds-.45,s=close?1.31:.664
 hero.group.scale.setScalar(s)
 hero.group.position.set(960-530*s,close?-62:-(1045-1510*s),0)
 hero.update({lips:speak(t),torso:p.lean,head:p.tilt+.005*Math.sin(t*2.35),turn:p.turn,smile:p.smile,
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
