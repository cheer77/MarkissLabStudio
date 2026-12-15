const c=document.querySelector('canvas').getContext('2d'),A={}, {S,lines}=D,{ink,sun,mint,paper,coral,sky}=S.palette
const {sin,cos,PI,abs}=Math,cl=x=>Math.max(0,Math.min(x,1)),ease=x=>1-(1-cl(x))**3,pop=gsap.parseEase(S.motion.ease)
let clock={t:0}
window.__timelines={main:gsap.timeline({paused:true}).to(clock,{t:45,duration:45,ease:'none',onUpdate:()=>paint(clock.t)})}
window.ready=Promise.all([document.fonts.load('900 80px Inter'),...Object.entries(D.files).map(async([k,v])=>{let a=A[k]=new Image;a.src=v;await a.decode()})])
function sprite(k,x,y,h,r=0){
 if(h<=0)return
 let a=A[k],w=h*a.width/a.height
 c.save();c.translate(x,y);c.rotate(r);c.drawImage(a,-w/2,-h/2,w,h);c.restore()
}
function oval(x,y,w,h,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()}
function ring(x,y,r,color,width=9,p=1){
 c.beginPath();c.strokeStyle=color;c.lineWidth=width;c.arc(x,y,r,-PI/2,PI*(2*p-.5));c.stroke()
}
function label(s,x,y,size,color=paper,box=true,max=924){
 c.font='900 '+size+'px Inter'
 let w=c.measureText(s).width
 if(w>max)return label(s,x,y,size*max/w,color,box,max+0.01)
 if(box){c.fillStyle=ink;c.beginPath();c.roundRect(x-w/2-26,y-size*.77,w+52,size*1.54,size*.45);c.fill()}
 c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
 if(!box){c.strokeStyle=ink;c.lineJoin='round';c.lineWidth=size*.135;c.strokeText(s,x,y+size*.06)}
 c.fillText(s,x,y+size*.02)
}
function arrow(x,y,X,Y,p){
 c.save();c.translate(x,y);c.rotate(Math.atan2(Y-y,X-x))
 let d=Math.hypot(X-x,Y-y)*p
 for(let [color,width] of [[ink,28],[sun,14]]){
 c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.beginPath();c.moveTo(0,0);c.lineTo(d,0);c.lineTo(d-36,-29);c.moveTo(d,0);c.lineTo(d-36,29);c.stroke()}
 c.restore()
}
const objects='coffee-mug books pencils flask beaker test-tube-rack microscope pipette goggles burner petri-dish pipette-drop screwdriver wrench atom magnet'.split(' ')
const cuts=[0,4.32,8.65,14.24,20.3,27.62,31.72,40.36]
function stage(i,t){
 let u=t-cuts[i],z=cl(u/6),wave=sin(t*3),lab='laboratory-',bg=[lab+'main',lab+'workbench','city-zero-gravity','earth','ocean-atmosphere',lab+'main',lab+'workbench',lab+'main'][i]
 let H=2010+z*104
 sprite(bg,540+32*sin(t*.9),960+27*cos(t),H)
 c.fillStyle='#06163a24';c.fillRect(0,0,1080,1920)
 function bot(k,x,y,h,r=0){
 if(i!=3&&i!=4&&i!=2&&i!=1)oval(x,Math.max(1260,y+h*.45),h*.29,h*.041,'#09162d46')
 sprite(k,x,y+wave*11,h,r+.025*wave)}
 if(!i){
 let press=ease((u-1.6)*6)
 label('GRAVITY',540,396,144+8*wave,paper,false)
 label(press?'OFF • 5 SEC':'WHAT IF?',540,569,94,sun)
 bot('pressing-button',505,1024,812+u*26-42*sin(press*PI))
 if(press&&u<2.54){c.globalAlpha=cl((2.54-u)*1.6);ring(673,1250,95+220*(u-1.6),sun,18);c.globalAlpha=1}
 for(let j=0;j<3;j++)sprite(objects[j],130+j*402,1720-80*j,165,.25*wave)
 }
 if(i===1||i===6){
 const fall=i===6,b=fall?cl((u-1.15)*2):0
 label(fall?'GRAVITY ON':'WEIGHTLESS',540,320,81,fall?sun:mint)
 for(let j=0;j<16;j++){
 let side=j%2?1:-1,row=j>>1
 let x=540+side*(373+31*sin(4*j)+(u-2)*(j%3-1)*15),y=553+row*174+(u-2)*(j%5-2)*7
 let h=j<3?211:107+j%4*13
 if(fall){
 let a=u-1.14-j*.048,ground=1327+(j%4)*120
 y=535+row*109
 let flight=Math.sqrt((ground-y)/1650),q=a-flight
 y=q<0?y+1650*Math.max(a,0)**2:ground-64*abs(sin(q*10))*Math.exp(-4*q)
 x=540+side*(300+121*sin(j*8)+30*cos(j*2))
 if(j===1){x=530+365*ease((u-3.95)*1.6);y=524+175*cl((u-3.39)/.56)**2+690*cl((u-4)/.62)**2}
 }
 sprite(objects[j],x,y,h,(j%2?1:-1)*(.18+Math.min(u,fall?2:6)*(.13+j*.02)))
 }
 if(!fall)bot(u<3?'floating':'surprised',478+u*35,880+u*17,608+48*ease(u-2.85),-.23+.11*u)
 else{
 let hit=Math.exp(-((u-4)**2)/.024)
 bot(u<1.2?'frightened':u<3.86?'neutral':u<4.96?'surprised':u<7?'thoughtful':'joyful',530,845+215*b+61*hit,600+25*wave,-.14*hit)
 if(hit>.12)label('!',774,704,104*hit,sun,false)
 }
 }
 if(i===2){
 let jump=cl((u-2.35)/3)
 label(u<2.35?'LESS GRIP':'TINY JUMP',540,340,86,sun)
 if(!jump){
 let x=240+u*200
 c.fillStyle=ink;c.beginPath();c.roundRect(x-165,490,330,99,36);c.fill()
 c.fillStyle=sun;c.beginPath();c.roundRect(x-100,438,180,95,34);c.fill()
 for(let a of [-90,90]){oval(x+a,591,48,48,ink);ring(x+a,591,23,paper,9,.76)}
 arrow(x+155,495,x+317,495,ease(u*3))
 }else arrow(462,1200,865,491,ease(jump*3))
 bot(jump?'floating':'thoughtful',752-48*u+331*jump,1190-625*jump,426+80*jump,-jump*.66)
 }
 if(i===3){
 label(u<2?'EARTH SPINS':'INERTIA',540,326,96,sun)
 let x=540+32*sin(t*.9),y=960+27*cos(t)-H*.027,r=H*.246
 c.save();c.beginPath();c.arc(x,y,r,0,7);c.clip();c.translate(x,y);c.rotate(.099*u);sprite(bg,0,H*.027,H);c.restore()
 ring(x,y,r,sky,5)
 for(let j=0;j<15;j++){
 let a=u*1.46-j*.059
 if(cos(a)>0)oval(x+r*sin(a),y+105*cos(a),16-j*.85,16-j*.85,mint)}
 if(u>2){
 let q=cl((u-2.14)/3.52)
 arrow(540,480,928,480,ease(q*2))
 oval(540+388*q,480,34,34,ink);oval(540+388*q,480,25,25,paper)
 label('STRAIGHT PATH',540,708,52,mint)
 }
 bot('thoughtful',203,1238,328)
 }
 if(i===4){
 for(let j=0;j<3;j++)ring(585,1230,821+j*48+16*sin(t+j),'#86f9ff9f',10+4*j)
 label(u<3.96?'AIR + WATER':'STILL HERE!',540,350,84,sun)
 for(let j=0;j<10;j++)sprite('drop-'+String(j+1).padStart(2,'0'),(j%5===0?385:120+j%5*197)+48*sin(j*5+u*.58),527+j*83+64*cos(u*.92+j),65+j*10,.18*sin(j+t))
 bot(u<4?'surprised':'thumbs-up',775,1156,410,-.11)
 }
 if(i===5){
 let j=t<29.24?0:t<30.52?1:2,q=cl((t-[27.88,29.24,30.52][j])/1.27)
 oval(540,611,267,267,ink);ring(540,611,254,j===2?coral:sun,22,1-q)
 label(String(3-j),540,610,276+54*sin(q*PI),paper,false)
 bot(j?'frightened':'surprised',540+18*sin(t*16),1152,535+24*j,.08*wave)
 }
 if(i===7){
 c.fillStyle='#12295477';c.fillRect(0,0,1080,1920)
 for(let j=0;j<15;j++)oval(540+461*sin(j*4+u*.32),900+585*cos(j*4+u*.32),7+j%5,7+j%5,[sun,mint,paper][j%3])
 label('MARKISS',540,426,178*pop(cl((u+.13)*2)),paper,false)
 label('LAB',540,628,193*pop(cl((u+.03)*1.7)),sun,false)
 bot(u<2.51?'thoughtful':'thumbs-up',540,1097,685+wave*20)
 sprite('atom',145,936+42*wave,158,u*.6);sprite('flask',885,1181-56*wave,198,.22*wave)
 }
}
function paint(t){
 let i=cuts.findLastIndex(v=>t>=v),u=t-cuts[i]
 if(i&&u<S.transition.seconds){
 stage(i-1,t);let r=1190*ease(u/S.transition.seconds);c.save();c.beginPath();c.arc(540,960,r,0,7);c.clip();stage(i,t);c.restore();ring(540,960,r,sun,24)
 }else stage(i,t)
 label('MARKISS LAB    /    001',315,187,38,mint)
 let l=lines.findLastIndex(v=>t>=v.start)
 let a=lines[l],w=a.words,k=Math.max(0,w.findLastIndex(v=>v.start<=t+.018))
 if(t>a.end+.18&&l!==16)return
 let groups=[[3,5,9],[3,5],[2],[4,8,11,13],[5],[4,7],[3,5,9],[4,7],[1],[1],[1],[3],[4],[1],[3,7],[3,6],[3]][l]
 let start=0
 for(let end of [...groups,w.length]){
 if(k<end){
 let words=w.slice(start,end),size=68
 let width=()=>{c.font='900 '+size+'px Inter';return words.map(v=>c.measureText(v.word).width)}
 let widths=width()
 let total=()=>widths.reduce((x,y)=>x+y,0)+17*(words.length-1)
 while(total()>855){size--;widths=width()}
 let x=509-total()/2,y=1524+12*(1-ease((t-words[0].start+.06)*7))
 c.fillStyle=ink;c.beginPath();c.roundRect(x-32,y-62,total()+64,128,42);c.fill()
 words.forEach((v,j)=>{c.fillStyle=start+j===k?sun:paper;c.textAlign='left';c.textBaseline='middle';c.fillText(v.word,x,y+3-(start+j===k?5:0));x+=widths[j]+17})
 break
 }start=end}
}
