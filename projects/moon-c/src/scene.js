import {speechAt} from './lips.js'
const say=speechAt((await (await fetch('/speech.json')).json()).cues)
const art={}
await Promise.all('01-wide 02-console 03-luna 04-switch 01off 02off 03off press 01-watch 02-curious 03-reach 04-shock 05-check 06-turn 07-shrug 08-finger 09-mouth'.split(' ').map(async n=>{
 const a=art[n]=new Image();a.src='/'+n+'.png';await a.decode()
}))
const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
canvas.width=1920;canvas.height=1080;c.imageSmoothingQuality='high'
const {sin,cos,PI}=Math
function ease(t,a,b){let q=Math.min(1,Math.max(0,(t-a)/(b-a)));return q*q*(3-2*q)}
function wash(x,y,r,color,k){
 if(k<=0)return
 c.save();c.globalAlpha=k;c.globalCompositeOperation='screen'
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color+'00')
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
}
function talk(t,n){
 const {open,width}=say(t)
 if(open<.036)return
 const [x,y,a]=n===6?[544,266,.07]:[526,273,.314]
 c.save();c.translate(x,y);c.rotate(a)
 const scale=width<.72?.64:1
 const w=30*scale*Math.min(1,.43+open*2),h=open*32
 const zone=width<.72?[769,513,81,39]:open<.28?[289,705,205,49]:open<.48?[771,708,212,73]:open<.66?[1256,246,209,59]:[1256,745,207,144]
 c.beginPath();c.moveTo(-w,9);c.quadraticCurveTo(-w*.54,9,0,-.8);c.quadraticCurveTo(w*.54,9,w,9)
 c.bezierCurveTo(.68*w,9+h*1.21,-.65*w,9+h*1.21,-w,9);c.closePath()
 c.globalAlpha=ease(open,0,.15);c.fillStyle='#411c1b';c.fill()
 c.strokeStyle='#25120e';c.lineWidth=1.6;c.stroke();c.clip()
 c.drawImage(art['09-mouth'],zone[0]-zone[2]/2,zone[1]-zone[3]/2,zone[2],zone[3],-w,-1,w*2,h+11)
 c.restore()
}
function blink(t,n){
 let k=0
 for(const a of [7.28,8.925,11.06]) k+=ease(t,a,a+.075)-ease(t,a+.116,a+.242)
 if(!k)return
 for(const [x,y,angle,w,h] of n===6?[[482,177,.39,31,11],[603,190,-.15,31,11]]:[[483,172,.56,32,12],[595,215,.12,26,10]]){
 c.save();c.translate(x,y);c.rotate(angle)
 const v=-h+2*h*k
 c.beginPath();c.moveTo(-w,-1);c.quadraticCurveTo(0,-2.36*h,w,-1);c.quadraticCurveTo(0,v*2.35,-w,-1)
 const g=c.createLinearGradient(0,-h,0,h);g.addColorStop(0,'#805438');g.addColorStop(1,'#e8bc90');c.fillStyle=g;c.fill()
 c.beginPath();c.moveTo(-w,-1);c.quadraticCurveTo(0,v*2.35,w,-1);c.strokeStyle='#241411';c.lineWidth=3.4;c.stroke();c.restore()
 }
}
const names='- 01-watch 02-curious 03-reach 04-shock 05-check 06-turn 07-shrug 08-finger'.split(' ')
function actor(t,n,x,y,s,a=0,px=530,py=660){
 c.save();c.translate(x+s*px,y+s*py);c.rotate(a);c.scale(s,s);c.translate(-px,-py)
 c.drawImage(art[names[n]],0,0)
 if(n===6||n===7){talk(t,n);blink(t,n)}
 c.restore()
}
function plate(name,k=1){
 c.save();c.globalAlpha=k;c.drawImage(art[name],0,0);c.restore()
}
function camera(z,x=960,y=540){
 c.translate(960,540);c.scale(z,z);c.translate(-x,-y)
}
function desk(name){
 c.save();c.clip(new Path2D('M0 759 L269 722 L263 583 Q263 558 287 557 L564 541 Q603 541 605 578 L607 694 L995 660 L999 644 L1040 632 L1310 605 L1610 660 L1920 669 V1080 H0Z'));plate(name);c.restore()
}
function collapse(t){
 const q=ease(t,4.01,4.35),p=ease(t,4.25,4.84)
 plate('03off')
 plate('03-luna',1-q)
 wash(1009,457,740,'#6befff',.25+.64*sin(PI*q)-.25*p)
 if(q>0&&p<1){
  c.save();c.translate(1012,453);c.globalCompositeOperation='screen';c.globalAlpha=sin(PI*q)
  c.scale(1.13,Math.max(.013,1-q));wash(0,0,538,'#beffff',sin(PI*q))
  c.strokeStyle='#edffff';c.lineWidth=8;c.beginPath();c.arc(0,0,325*(1-q*q),0,2*PI);c.stroke();c.restore()
  wash(1012,451,1490,'#bfffff',Math.exp(-((t-4.297)**2)/.0038))
 }
}
for (let [name,src] of [['soft','01off'],['close','02off']]){
 const tmp=document.createElement('canvas');tmp.width=1920;tmp.height=1080
 let g=tmp.getContext('2d');g.filter='blur(8px) brightness(68%)';g.drawImage(art[src],-24,-14,1968,1108);art[name]=tmp
}
window.device='The Moon Incident'
window.draw=t=>{
 c.save();c.fillStyle='#14223b';c.fillRect(0,0,1920,1080)
 if(t<1.4){
  camera(1+.066*ease(t,0,1.48));plate('01-wide')
  actor(t,1,-1,67+5*sin(3*t),1.04,-.026+.054*ease(t,.25,1.36))
  desk('01-wide');wash(1180,380,766,'#43dfff',.24+.05*sin(6*t))
 }else if(t<2.2){
  let q=ease(t,1.35,2.18);camera(1.045+.042*q,958,533)
  plate('02-console');actor(t,2,-487+54*q,57+19*q,1.31,-.07+.119*q)
  wash(1215,383,908,'#6cdfff',.29)
 }else if(t<2.8){
  let q=ease(t,2.16,2.87);camera(1.175,1031,498);plate('01-wide')
  actor(t,3,-13+50*q,51+13*q,.935,-.16+.08*q)
  desk('01-wide');wash(1212,386,796,'#49eaff',.28)
 }else if(t<3.8){
  let q=ease(t,2.78,3.3),p=ease(t,3.287,3.384)-ease(t,3.49,3.61),u=ease(t,3.49,3.83)
  camera(1.04+.04*q,940,530);plate('04-switch');plate('press',p)
  let x=676-100*(1-q)-70*u,y=468-452*(1-q)+78*p-612*u
  wash(684,493,400,'#ff401e',.17+.5*p)
  c.save();c.globalAlpha=.43*q*(1-u);c.fillStyle='#4b0d17';c.beginPath();c.ellipse(x,y+15,86,26,0,0,7);c.fill();c.restore()
  actor(t,8,x-1500*.82,y-854*.82,.82,-.10*(1-q),1500,854)
 }else if(t<4.5){
  camera(1.035+.108*ease(t,3.81,4.35),979,521);collapse(t)
 }else if(t<5.55){
  let q=ease(t,4.46,4.72),r=ease(t,4.72,5.21)
  camera(1.09+.085*q-.07*r,940,515);plate('soft')
  actor(t,4,43-82*q+35*r,121-42*q+15*r,1.37,.145-.223*q+.083*r)
  wash(1172,417,1510,'#bdffff',.76*(1-ease(t,4.44,4.76)))
 }else if(t<6.87){
  let q=ease(t,5.46,6.12),u=ease(t,6.44,6.87)
  camera(1.24+.055*q,1020,518);plate('01off')
  actor(t,5,37+74*q-38*u,22+47*q-26*u,.905,-.102+.167*q-.079*u)
  desk('01off')
 }else if(t<9.2){
  let q=ease(t,6.83,7.27),a=ease(t,8.17,8.46)-ease(t,8.46,8.79)
  camera(1.06+.091*ease(t,6.89,8.19),979,520);plate('close')
  actor(t,6,-208+76*q,61+12*q+21*a+4*sin(4*t),1.99,.097-.134*q+.051*a,545,345)
 }else{
  let q=ease(t,9.17,9.59),a=ease(t,10.22,10.53)-ease(t,10.53,10.93)
  camera(1.024+.06*ease(t,9.23,11.69));plate('soft')
  actor(t,7,67+42*q,78-30*q+13*a+5*sin(t*4),1.58,-.083+.103*q-.031*a)
  wash(1758,934,710,'#43dbff',.27*(ease(t,11.3,11.36)-ease(t,11.36,11.69)))
 }
 c.restore()
 if(t<4.8){
   let a=t<4.5?.7:.55*(1-ease(t,4.5,4.78))
   wash(1420,420,1040,'#5adfff',a*.18)
 }
 if(t<2.8||t>=3.8&&t<4.2){
  let [x,y,rx,ry]=t<1.4?[1200,389,257,69]:t<2.2?[1220,447,401,94]:t<2.8?[1180,398,311,79]:[1010,457,497,123]
  let a=t*2.7+.35
  wash(x+rx*cos(a),y+ry*sin(a)-rx*.22*cos(a),49,'#78efff',.73)
 }
 for(let i=0;i<42;i++){
  const x=(i*411.65+9*t)%2040-60,y=1110-(i*373+t*(14+i%9))%1140
  wash(x,y,3+i%6,'#ffe5ae',.1+.08*sin(i+t*2))
 }
 const v=c.createRadialGradient(960,452,454,960,500,1186);v.addColorStop(0,'#0d0e2000');v.addColorStop(1,'#100921a5');c.fillStyle=v;c.fillRect(0,0,1920,1080)
 return canvas.toDataURL('image/jpeg',.98).split(',')[1]
}
