const {style:S,rows,total,images}=window.job;
const C=document.querySelector('canvas').getContext('2d'),P=S.palette,M=S.motion;
const fps=S.tempo.fps,cache=new Map(),pi=Math.PI;
const ease=gsap.parseEase(M.ease),clamp=x=>Math.min(1,Math.max(0,x));
const clock={frame:0};
let loaded=false;
function local(x,y,r,z,fn){
 C.save();C.translate(x,y);C.rotate(r);C.scale(z,z);fn();C.restore();
}
function card(x,y,w,h,r,color,line=M.stroke){
 C.beginPath();C.roundRect(x,y,w,h,r);C.fillStyle=color;C.fill();
 if(line){C.lineWidth=line;C.strokeStyle=P.ink;C.stroke()}
}
function dot(x,y,r,color){
 C.beginPath();C.arc(x,y,r,0,2*pi);C.fillStyle=color;C.fill()
}
function burst(x,y,r,a){
 local(x,y,a,1,()=>{
  C.beginPath();
  for(let j=0;j<16;j++){
   const k=j*pi/8,d=r*(j%2?.48:1);
   C.lineTo(Math.cos(k)*d,Math.sin(k)*d)
  }
  C.closePath();C.fillStyle=P.sun;C.fill();C.lineWidth=6;C.strokeStyle=P.ink;C.stroke()
 })
}
function font(size,weight=900){C.font=weight+' '+size+'px '+S.font;C.textAlign='center';C.textBaseline='middle'}
function label(text,x,y,size,color,width){
 font(size);C.fillStyle=color;C.fillText(text,x,y,width)
}
function wrap(words,opt,width){
 for(let size=opt.size;size>=opt.size*.69;size-=2){
  font(size,opt.weight);
  const lines=[[]];let w=0;
  if(words.some(x=>C.measureText(x).width>width))continue;
  for(const [j,x] of words.entries()){
   const len=C.measureText(x).width;
   if(w+len>width){lines.push([]);w=0}
   lines.at(-1).push({x,j,len});w+=len+size*.3
  }
  if(lines.length<=opt.lines)return {lines,size}
 }
 throw Error('Сократи текст: '+words.join(' '))
}
function copy(s,f){
 const {lines,size}=wrap(s.title.split(/\s+/),S.title,835);
 C.fillStyle=P.ink;
 lines.forEach((line,i)=>C.fillText(line.map(v=>v.x).join(' '),507,375+(i-(lines.length-1)/2)*size*1.1));
 const j=s.words.findLastIndex(w=>w.at<=f),n=S.captions.words,start=Math.floor(j/n)*n;
 if(j<0||f>=s.speechEnd)return;
 const group=wrap(s.words.slice(start,start+n).map(w=>w.word),S.captions,785);
 const h=group.size*1.27;
 card(66,1376-h*group.lines.length/2-21,882,h*group.lines.length+42,42,P.ink,0);
 group.lines.forEach((line,i)=>{
  const y=1376+(i-(group.lines.length-1)/2)*h;
  let x=507-(line.reduce((a,b)=>a+b.len,0)+(line.length-1)*group.size*.3)/2;
  for(const word of line){
   const active=start+word.j===j;
   if(active)card(x-7,y-group.size*.57,word.len+14,group.size*1.14,13,P[S.captions.highlight],0);
   C.fillStyle=active?P.ink:P.paper;
   C.fillText(word.x,x+word.len/2,y);x+=word.len+group.size*.3
  }
 })
}
function panel(key,x,y,w,h,u,front,scale,sign){
 local(x,y,sign*M.tilt*pi/180*(1-u),scale,()=>{
  card(-w/2+12,-h/2+15,w,h,64,P.ink,0);
  card(-w/2,-h/2,w,h,64,P.paper,0);
  C.save();C.clip();
  const pan=sign*(u*2-1)*M.pan;
  function layer(file,depth){
   const im=cache.get(file);
   const fit=depth===1?Math.max((w+2*M.pan)/im.width,h/im.height):Math.min(w/im.width,h/im.height)*.92;
   const z=fit*(1+u*M.zoom*depth);
   C.drawImage(im,pan*depth-im.width*z/2,-im.height*z/2+(depth===1?0:M.float*Math.sin(2*pi*u)),im.width*z,im.height*z);
  }
  layer(key,1);if(front)layer(front,M.depth);
  C.restore();C.beginPath();C.roundRect(-w/2,-h/2,w,h,64);C.strokeStyle=P.ink;C.lineWidth=M.stroke;C.stroke()
 })
}
function laboratory(s,u){
 const {file,camera}=s.lab;
 const p=(1-Math.cos(pi*u))/2;
 function plane(key,d){
  const im=cache.get(key);
  const z=Math.max((1080+2*Math.abs(camera.pan)*d)/im.width,1920/im.height)*(1+camera.zoom*p*d);
  const w=im.width*z,h=im.height*z;
  C.drawImage(im,540+(2*p-1)*camera.pan*d-w/2,960-h/2,w,h);
 }
 plane(file,1);
 if(s.labLayer)plane(s.labLayer,camera.depth);
}
function host(s,t){
 const {pose,file,side,bob,tilt}=s.bot,im=cache.get(file);
 const m=S.bot.motion,air=pose==='floating',floor=s.lab.floor;
 const x=s.botX??(s.image&&s.type!=='comparison'?(side==='left'?260:780):s.botSide?(side==='left'?260:780):507);
 const h=Math.min(im.height,s.type==='comparison'?290:S.bot.height*(s.image?1:1.13));
 const wave=Math.sin(t*(air?2.8:3.7)),pulse=Math.exp(-(((t-.26)/.095)**2));
 const lift=air?64-m*bob*wave:pose==='surprised'?m*22*pulse:0;
 const z=Math.min(1,h/im.height*(1+m*(.009*wave-.11*(1-ease(clamp(t/.4)))-(pose==='pressing-button'?.028*pulse:0))));
 const width=im.width*z;
 local(x+s.lab.lightOffset,floor,0,1,()=>{
  C.scale(width*(.57+lift*.002),17+lift*.17);
  const g=C.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,'rgba(9,21,55,'+(.55/(1+lift*.024))+')');
  g.addColorStop(1,'rgba(9,21,55,0)');dot(0,0,1,g)
 });
 local(x,floor-lift,m*tilt*pi/360*Math.sin(2.6*t),z,()=>{
  C.shadowColor='rgba(19,31,67,.23)';C.shadowBlur=10;C.shadowOffsetY=5;
  C.drawImage(im,-im.width/2,-im.height+16)
 });
}
function draw(){
 if(!loaded)return;
 const i=Math.min(total-1,Math.round(clock.frame)),s=rows.findLast(v=>v.at<=i),idx=rows.indexOf(s);
 const f=i-s.at,u=f/(s.n-1),t=f/fps,end=s.type==='ending';
 laboratory(s,u);
 const pop=delay=>.78+.22*ease(clamp((t-delay)/M.pop));
 card(64,268,886,214,44,P.paper);
 local(507,234,-.025,pop(0),()=>{
  card(-224,-39,448,78,35,P.ink,0);
  label(end?S.ending.brand:S.ending.brand+'   /   '+(s.type==='fact'?'ФАКТ':String(idx+1).padStart(2,'0')),0,0,39,P.paper,390)
 });
 if(s.type==='comparison'){
  panel(s.image,291,705,365,364,u,null,pop(0),-1);
  panel(s.second,729,705,365,364,u,null,pop(.13),1);
  local(510,705,0,pop(.25),()=>{card(-52,-43,104,86,42,P.sun);label('↔',0,0,62,P.ink,94)})
 }else if(s.image){
  const left=(s.botX??(s.bot.side==='left'?260:780))<520;
  const x=left?701:317;
  panel(s.image,x,end?768:780,430,end?320:448,u,s.foreground,pop(0),left?1:-1);
 }else if(s.type==='intro'||s.type==='fact'){
  burst(814,647,75*pop(.12),t*.24);
  label(s.type==='fact'?'!':'?',814,647,52,P.ink,56)
 }
 if(end)local(507,s.image?547:665,0,pop(.18),()=>{
  card(-368,-46,736,92,46,P.sun);label(S.ending.cta,0,0,48,P.ink,660)
 })
 host(s,t);
 copy(s,f);
 card(96,1522,822,12,6,'#17234840',0);
 card(96,1522,822*(i+1)/total,12,6,P.ink,0);
 const d=Math.min(idx?f:Infinity,idx<rows.length-1?s.n-f:Infinity);
 const phase=1-d/(S.transition.seconds*fps/2);
 if(S.transition.type==='iris'&&phase>0)dot(540,960,1120*phase,P[S.transition.color])
}
window.validateText=()=>{for(const s of rows)for(let j=0;j<s.words.length;j+=S.captions.words)copy(s,s.words[j].at);draw()};
window.__timelines={main:gsap.timeline({paused:true}).to(clock,{frame:total,duration:total/fps,ease:'none',onUpdate:draw})};
// The shared renderer seeks to zero immediately after the page load event.
// Paint synchronously during load, even if GSAP is already at zero.
for(const file of images){
 const im=new Image();im.hidden=true;document.body.append(im);im.src=file;cache.set(file,im)
}
const fonts=[S.title,S.captions].map(v=>document.fonts.load(v.weight+' '+v.size+'px '+S.font,'ЯAa'));
window.ready=new Promise((resolve,reject)=>{
 window.addEventListener('load',()=>{
  try{
   for(const [key,im] of cache)if(!im.naturalWidth)throw Error('Не удалось загрузить '+key);
   loaded=true;draw();resolve()
  }catch(error){reject(error);throw error}
 },{once:true})
}).then(()=>Promise.all(fonts)).then(draw);
