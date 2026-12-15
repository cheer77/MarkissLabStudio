import * as T from './three.js'
const W=innerWidth,H=innerHeight,wide=W>H, R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
R.setSize(W,H)
const gl=R.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
window.device=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)
const scene=new T.Scene(), camera=new T.PerspectiveCamera(2*Math.atan((wide?475:840)/1600)*180/Math.PI,W/H,1,4000)
let c
function plane(w,h,z,scale=1){
 const canvas=document.createElement('canvas')
 canvas.width=w*scale;canvas.height=h*scale
 c=canvas.getContext('2d');c.scale(scale,scale);c.translate(w/2-500,h/2-500)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 map.generateMipmaps=false;map.minFilter=T.LinearFilter
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
 mesh.position.z=z;scene.add(mesh);return map
}
const ink='#302742',white='#fff7dd',mint='#55dbb6',gold='#ffb747',coral='#fb655b',pi=Math.PI
function finish(f,b){if(f){c.fillStyle=f;c.fill()}if(b){c.lineWidth=b;c.strokeStyle=ink;c.stroke()}}
function oval(x,y,a,d,f,b=0,r=0){c.beginPath();c.ellipse(x,y,a,d,r,0,2*pi);finish(f,b)}
function box(x,y,w,h,r,f,b=0){c.beginPath();c.roundRect(x,y,w,h,r);finish(f,b)}
function path(s,f,b=0){let p=new Path2D(s);if(f){c.fillStyle=f;c.fill(p)}if(b){c.strokeStyle=ink;c.lineWidth=b;c.stroke(p)}}
function group(x,y,r,fn,s=1){c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);fn();c.restore()}
function line(x,y,a,d,f,b){c.beginPath();c.moveTo(x,y);c.lineTo(a,d);c.lineCap='round';c.lineWidth=b;c.strokeStyle=f;c.stroke()}
plane(2700,2700,-500)
let g=c.createLinearGradient(0,-600,0,1000);g.addColorStop(0,'#427886');g.addColorStop(1,'#b1e5cc')
box(-850,-850,2700,2700,0,g)
for(let i=-850;i<1800;i+=130){line(i,-850,i,1800,'#ffffff22',3);line(-850,i,1800,i,'#ffffff22',3)}
for(let x of [-440,535]){
 box(x,-150,820,850,90,'#51828b',12);box(x+30,-120,760,790,70,'#c1f3de',10)
 for(let j=0;j<7;j++)oval(x+95+j*97,520,45,95+j%3*70,'#9bdecf')
 box(x+400,-120,25,790,5,'#629fa0')
 path('M'+(x+90)+' 70 l75 -120 h120 l-300 480 v-200Z','#ffffff55')
}
plane(2300,2100,-180)
for(let x of [-430,930]){
 box(x,608,480,34,10,'#486079',7)
 for(let j=0;j<4;j++)group(x+70+j*109,607,0,()=>{
 box(-24,-180,48,98,10,'#e1fff2',6);box(-43,-114,86,111,20,'#e1fff2',6)
 box(-35,-80,70,69,12,[coral,mint,gold,'#a494eb'][j]);box(-32,-193,64,28,6,'#52607b',6)
 oval(-22,-67,6,15,white)
 })
}
for(let x of [165,835]){
 line(x,-600,x,0,ink,9);box(x-30,-80,60,78,15,ink)
 oval(x,0,54,38,white,6);path('M'+(x-113)+' 2 q18 -85 113 -85 t113 85Z','#ffb751',8)
}
if(wide)c.translate(0,218)
box(337,-154,326,76,38,ink)
c.fillStyle=white;c.textAlign='center';c.font='bold 34px sans-serif';c.fillText('MARKISS LAB',500,-104)
const art=plane(1900,1780,0,1.35)
c.lineJoin='round'
const ease=gsap.parseEase('power2.inOut'),step=(t,a,b)=>ease(Math.max(0,Math.min(1,(t-a)/(b-a))))
function flower(t){
 const grow=step(t,4.2,5.25),bounce=Math.max(0,t-5.15),sway=32*Math.sin(bounce*8)*Math.exp(-bounce*1.35)+6*Math.sin(t*3)
 const x=742+sway,y=600-grow*325
 for(let [color,b] of [[ink,24],['#45ae82',13]]){
 c.beginPath();c.moveTo(742,639);c.bezierCurveTo(675,580,810,y+100,x,y);c.strokeStyle=color;c.lineWidth=b;c.stroke()}
 for(let j of [-1,1])group(743,490+j*28,j*.69,()=>{
 oval(j*50,0,64,28,mint,7);line(0,0,j*85,0,ink,4)
 },grow)
 group(x,y,sway*.004,()=>{
 for(let i=0;i<9;i++)group(0,0,i*pi*2/9,()=>oval(0,-77,36,63,'#ff7461',7))
 oval(0,0,68,68,'#ffda57',8)
 for(let i of [-1,1]){oval(i*25,-4,7,9,ink);oval(i*42,13,11,6,'#ff9856')}
 path('M-12 10 Q0 32 12 10',null,6)
 },.07+.93*step(t,4.92,5.52)+.18*Math.sin(bounce*10)*Math.exp(-bounce*2)*grow)
 for(let i=0;i<10;i++){
 const a=i*2.4,r=125+85*step(t,5.1,6.1)
 group(x+Math.cos(a)*r,y+Math.sin(a)*r,t,()=>path('M0 -23 Q2 -2 17 0 Q2 2 0 23 Q-2 2 -17 0 Q-2 -2 0 -23',white,3),step(t,5.1,5.5)-step(t,5.65,6.5))
 }
}
window.draw=t=>{
 const S=(a,b)=>step(t,a,b),press=S(2.36,2.61)-S(2.88,3.13),reach=S(1.05,2.28)-S(3,3.8)
 const shock=S(4.62,5.08)-S(6.3,7.45),curious=S(3.21,4.37)-S(4.65,5.1)
 const happy=S(6.66,7.35),breath=Math.sin(t*3)*4,turn=S(8,8.6)-S(9.7,10.4)
 const x=296+curious*61-44*shock+reach*18,y=401+breath+curious*35-shock*52+press*15+happy*Math.sin(t*6)*6
 c.clearRect(-450,-390,1900,1780)
 box(-450,737,1900,680,0,'#426379',8)
 box(-450,730,1900,120,0,'#ffd899',8)
 box(-450,845,1900,30,0,'#ee9864',8)
 for(let i=-430;i<1450;i+=365){box(i,912,340,270,24,'#345066',7);box(i+110,940,120,24,12,'#8ebfbc',6)}
 oval(296,748,162,20,'#60384440')
 // coat, seams and badge
 path('M159 740 Q150 515 '+x+' '+(y+78)+' Q437 508 430 740Z',white,10)
 path('M220 546 L304 654 L370 535Z',mint,8)
 line(303,654,303,734,ink,6)
 box(205,652,62,51,10,'#86dacc',6);line(219,664,253,664,ink,4)
 const arm=(sx,sy,ex,ey,hx,hy)=>{
 for(let [b,color] of [[84,ink],[66,white]]){
  c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo(ex,ey,hx,hy);c.strokeStyle=color;c.lineWidth=b;c.stroke()}
 oval(hx,hy,45,38,gold,8)
 }
 arm(206,610,93,695,163,727)
 for(let j=0;j<3;j++)line(144+j*17,740,146+j*17,752,ink,4)
 group(x,y,.13*curious-.18*shock+.05*Math.sin(t*2)+.09*turn,()=>{
 // ears and face
 path('M-159 -16 Q-190 -201 -149 -190 L-51 -118 Q0 -135 56 -120 L145 -190 Q180 -194 158 -26 C237 154 -213 190 -159 -16Z',gold,10)
 for(let j of [-1,1])group(j*125,-113,j*.4,()=>oval(0,0,21,39,'#f77d62'))
 oval(12,61,125,55,white)
 const blink=Math.max(...[.69,2.65,4.54,6.6,8.33,10.26].map(a=>Math.exp(-(((t-a)/.058)**2))))
 const gaze=1-turn,up=S(4.26,5.1)-turn
 for(let j of [-1,1]){
 const u=15+j*64
 oval(u,0,64,65,ink);oval(u,0,55,56,'#ecffff')
 oval(u+48*j,55,20,10,'#ff8368')
 if(blink>.8||happy>.8&&turn>.6)path('M'+(u-22)+' 8 q22 -33 44 0',null,8)
 else{
 const a=u+22*gaze,b=14*gaze-32*up
 oval(a,b,21+shock*4,(29+shock*6)*(1-blink),ink)
 oval(a-6,b-10,7,8*(1-blink),white)
 }
 group(u,-78-shock*14+curious*j*11,j*(.14-.42*curious),()=>line(-19,0,19,0,ink,9))
 }
 oval(16,54,10,7,ink)
 if(shock>.1)oval(16,81,10+shock*9,8+shock*13,ink)
 else path('M-9 75 Q16 '+(83+happy*33-curious*16)+' 42 75',null,7)
 for(let j of [-1,1])for(let i=0;i<2;i++)line(j*133,39+i*18,j*187,32+i*33,ink,5)
 })
 flower(t)
 oval(740,772,143,23,'#60384450')
 path('M635 633 L666 764 Q740 790 817 764 L850 633Z','#df684e',9)
 box(622,610,239,57,15,'#ff9369',9)
 oval(742,715,29,29,white,6);path('M731 726 Q716 702 758 697 Q760 734 731 726Z','#36b98f',4)
 oval(509,767,98,17,'#60384445')
 box(435,673+press*28,149,67,30,press||t>2.6?mint:coral,9)
 box(418,716,183,45,12,'#756799',9)
 oval(509,738,11,8,t>2.53?mint:gold,4)
 const hx=364+145*reach+58*shock,hy=719-84*reach-83*Math.sin(reach*pi)+28*press-154*shock-65*happy
 arm(380,605,433+36*reach,735-125*shock,hx,hy)
 for(let j=-1;j<2;j++)line(hx+j*17,hy+11,hx+j*17,hy+25,ink,4)
 camera.position.set(-29+57*S(0,6)-23*S(7,11),15-38*S(0,4)+60*S(4,6),1600-104*S(0,4)+122*S(4.5,5.7)-115*S(6,11))
 art.needsUpdate=true;R.render(scene,camera)
 return R.domElement.toDataURL('image/jpeg',.97).split(',')[1]
}
