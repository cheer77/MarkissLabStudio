const A=require('../../../../core/adventure/index.cjs'),{events,hits}=require('./events.cjs')
const {sin,cos,PI,max,min,abs}=Math
const style={k:'Kit',p:'Pip',s:'Spearman',a:'Acrobat'}
const direction={k:-1,p:1,s:1,a:-1}
// Screenspace marks for the leads, in model units. Body acting is supplied by the library.
const blocking={
 k:[[18,826],[19.3,819],[20,810],[20.7,839],[21.2,820],[21.65,777],[22.08,757],[22.5,798],[23.16,821],[23.97,773],[24.49,746],[24.9,728],[25.35,763],[26.06,695],[26.76,694],[27.49,707],[28.1,741],[28.6,803],[29.1,853],[29.88,1017],[30.3,1090],[30.62,1098],[31.15,1365],[31.68,1452],[32.5,1426],[33.5,1397],[34.25,1431],[35,1437],[36.3,1392],[37,1405],[40,1389]],
 p:[[18,1077],[19.5,1064],[20.35,1056],[20.84,1019],[21.3,1060],[21.99,1308],[22.7,1491],[23,1454],[23.5,1400],[24.1,1455],[24.46,1426],[25.2,1386],[25.95,1286],[26.3,1284],[27.15,875],[27.52,870],[28.1,921],[28.65,949],[29.25,1078],[30.1,1297],[30.34,1248],[30.65,1259],[31.15,1268],[32,1261],[33.47,1306],[34.05,1260],[34.6,1320],[35.42,1292],[36.3,1251],[37.25,1268],[40,1277]],
 s:[[18,143],[18.75,312],[19.22,467],[19.78,450],[20.12,564],[20.47,548],[20.81,493],[21.2,614],[21.65,609],[22.29,522],[22.63,506],[23.4,493],[24.05,517],[24.47,559],[24.91,582],[25.29,489],[25.85,424],[26.32,445],[27.3,491],[28.13,514],[28.55,521],[28.97,410],[29.7,397],[30.34,433],[31.2,416],[31.94,515],[32.73,646],[33.44,763],[34.37,803],[35.22,843],[36,890],[40,890]],
 a:[[18,1745],[18.99,1650],[19.71,1417],[20.1,1413],[20.49,1316],[20.8,1371],[21.12,1345],[22.05,1241],[22.37,1277],[22.95,1261],[23.5,1201],[24,1039],[24.46,1031],[24.89,1020],[25.35,954],[25.78,1006],[26.33,1070],[27.29,1096],[27.88,1082],[28.55,661],[28.99,603],[29.5,628],[30.3,619],[30.8,739],[31.24,773],[31.89,790],[32.85,985],[33.37,1018],[34.05,1055],[34.67,988],[35.42,1013],[36.2,1061],[40,1071]]
}
// [start, end, clip, optional facing, modifiers]
const acts={
 k:[[18.91,19.86,'block'],[19.35,21.13,'duck'],[20.55,21.43,'parry'],[21.25,22.05,'legTrip'],[21.97,22.8,'recovery'],[22.78,23.72,'dodge',-1,{variant:1}],[23.64,24.38,'dash'],[24.32,24.99,'cross'],[24.62,25.24,'hook'],[25.31,26.24,'fallBackward',1],[26.18,26.87,'stunned',1],[26.85,27.78,'getUp',1],[27.68,28.86,'duck',-1],[28.62,29.3,'recovery',1],[29.24,30.05,'sprint',1],[29.93,30.68,'jump',1,{height:120}],[30.5,31.35,'jump',1,{height:281}],[31.23,31.87,'hardLanding',-1,{height:0}],[31.82,32.98,'block',-1],[32.86,33.89,'parry',-1],[33.89,34.62,'dodge',-1],[34.51,35.48,'recovery',-1],[35.52,36.57,'duck',-1],[36.6,37.39,'block',-1]],
 p:[[19.05,19.85,'jab'],[19.98,20.92,'backbend'],[21,22.76,'frontFlip',1,{height:336}],[22.55,23.22,'hardLanding',-1,{height:0}],[22.76,23.22,'block',-1],[23.13,23.87,'flyingKick',-1,{height:58}],[23.8,24.6,'suddenStop',-1],[24.7,26,'jump',-1,{height:126}],[25.9,26.5,'landing',-1,{height:0}],[26.14,27.36,'aerialTwist',-1,{height:265}],[27.03,27.72,'grab',-1],[27.58,28.57,'backbend',1],[28.45,29.2,'recovery',1],[29.07,30.19,'longJump',1,{height:149}],[30.07,30.87,'grab',-1],[30.61,31.37,'lift',-1],[31.41,32.48,'suddenStop',-1],[32.39,33.33,'dodge',-1],[33.55,34.5,'sideKick',-1],[34.18,35.21,'stumble',-1],[35.28,36.51,'block',-1],[36.38,37.38,'recovery',-1]],
 s:[[18.5,19.4,'sprint'],[19.38,20.13,'dash'],[20,20.64,'jab'],[20.5,21,'dodge'],[20.85,21.54,'cross'],[21.64,22.61,'fallBackward'],[22.5,23.35,'getUp'],[23.3,24.25,'stumble'],[24.15,24.89,'block'],[24.89,25.75,'knockback'],[25.61,26.44,'hardLanding',1,{height:0}],[26.45,27.45,'recovery'],[27.39,28.4,'dash'],[28.54,29.25,'fallBackward'],[29.2,30.35,'getUp'],[30.4,31.34,'lossOfBalance'],[31.24,32.5,'run'],[32.35,33.55,'sprint'],[33.54,34.79,'recovery'],[34.66,35.86,'dash'],[35.9,36.62,'wallImpact'],[36.56,37.26,'groundBounce'],[37.2,40,'slideOnGround']],
 a:[[18.68,19.88,'sideFlip',-1,{height:177}],[19.66,20.2,'landing',-1,{height:0}],[20.13,20.84,'hook'],[20.85,22.33,'cartwheel'],[22.14,22.72,'recovery',1],[22.66,23.31,'jab',1],[23.49,24.34,'fallBackward',1],[24.23,24.97,'handspring',-1,{height:114}],[24.94,25.76,'flyingKick',-1,{height:81}],[25.6,26.48,'stumble'],[26.43,27.5,'duck',-1,{height:120}],[27.46,28.87,'flyingKick',-1,{height:208}],[28.55,29.21,'trip'],[29.02,30.01,'getUp',1],[30,31.2,'cartwheel',1],[31.17,32.14,'recovery',1],[32.08,33.02,'dash',1],[33.07,34.98,'jump',1,{height:237}],[34.1,34.93,'knockback',1,{height:102}],[34.94,35.89,'stunned',1],[35.9,36.66,'wallImpact',1],[36.56,37.19,'fallBackward',1],[37.1,40,'slideOnGround',1]]
}
const shift=t=>A.curve(t,[[35,0],[35.38,38],[35.9,212],[36.3,349],[36.51,274],[36.8,289]])[0]
const top=t=>A.curve(t,[[24.4,775],[24.91,351],[25.15,388],[25.39,376]])[0]
function raw(id,t){
 const enemy=id==='s'||id==='a',scale={s:.89,a:.87,k:.86,p:.91}[id]
 let [x]=A.curve(t,blocking[id]),dir=direction[id]
 const E=(a,b)=>A.smooth((t-a)/(b-a)),P=(...args)=>A.pulse(t,...args)
 let y=625
 if(id==='p')y-=249*(P(25.15,25.82,26.37,27.12)+E(29.34,29.97))
 if(id==='k')y-=249*E(30.03,31.04)
 if(id==='k'){
 x+=32*P(19.81,19.98,20.5,20.72)+21*P(21.5,21.59,21.72,21.85)
 x+=47*P(20.96,21.21,21.64,21.92)-34*P(27.15,27.48,27.89,28.27)+67*P(32.4,32.8,36.03,36.48)
 y+=71*P(30.42,30.73,31.08,31.24)
 }
 if(id==='p'){
 x+=46*P(20.27,20.44,20.79,21.02)+49*P(27.18,27.47,28.26,28.44)
 y-=46*P(21.22,21.43,21.89,22.17)
 }
 if(id==='s')x-=83*P(25.57,25.9,26.75,27.19)
 if(id==='a')x+=24*P(33.55,33.96,34.21,34.54)
 if(id==='s')x=Math.max(x,642+shift(t)+39*E(35.9,36.3))*E(35.85,35.96)+x*(1-E(35.85,35.96))
 if(id==='a')x+=48*E(36.01,36.29)
 if(id==='p')x-=44*P(21.16,21.31,21.41,21.53); if(id==='p')x+=39*P(27.1,27.28,27.55,27.75)+53*P(30.49,30.7,30.77,30.95)-49*P(33.65,33.95,34.2,34.41)-44*P(23.27,23.5,23.6,23.86)
 if(id==='k')x+=35*P(28.15,28.43,28.52,28.72)+31*P(27.7,27.93,28.17,28.29)
 if(id==='s')x-=28*P(27.6,28,28.2,28.48)
 if(id==='a')x-=48*P(25.15,25.32,25.39,25.56)
 const sample=(name,v,d,o={})=>{
 let p=A.pose(name,v,{scale,direction:d,enemy,style:style[id],duration:1,origin:[x,y],...o})
 return A.move(p,x-p.hip[0],0)}
 let p=sample('idle',t,dir)
 for(let [start,end,name,d=dir,o] of acts[id]){
 if(t<start)break
 const fade=Math.min(.18,(end-start)*.25)
 if(t>end+fade){dir=d;p=sample('idle',t,d);continue}
 const u=A.clip((t-start)/(end-start))
 const q=sample(name,u,d,o)
 p=A.blend(p,q,E(start,start+fade)*(1-E(end,end+fade)))
 dir=d
 }
 if(id==='k'&&t>=25.98&&t<27.31)p=A.blend(p,sample('fallBackward',1,1),P(25.98,26.18,26.91,27.3))
 if(id==='p'&&t>=30.57&&t<31.29){
 let v=P(30.57,30.76,31.04,31.29);A.move(p,0,85*v);p.ground-=85*v;for(let f of p.feet)f[1]=Math.min(f[1],365)
 }
 if(enemy&&t>36.18){
 const w=P(36.18,36.3,36.46,36.73)
 for(let point of [p.hip,p.head,p.shoulder,...p.feet,...p.hands])point[0]=x+(point[0]-x)*(1-.66*w)
 }
 if(enemy&&t>36.44){
 const v=E(36.44,36.95)
 const q=sample('fallBackward',1,id==='s'?1:-1)
 A.move(q,x-q.hip[0],0)
 for(let pt of [q.head,q.shoulder,...q.feet,...q.hands])pt[0]=x+.44*(pt[0]-x)
 p=A.blend(p,q,v)
 }
 if(id==='a'){
 const w=P(27.93,28.22,28.47,28.62)
 A.attach(p,'feet',0,[p.hip[0]+74-102*E(28.32,28.46),p.hip[1]-59],w)
 p.feet[1][1]-=42*w
 }
 if(id==='p'&&t>=30.57&&t<31.29){
 let v=P(30.57,30.76,31.04,31.29)
 p.hip[1]-=34*v
 }
 return A.cap(p,169)
}
const frames=Array.from({length:1320},(_,i)=>A.clock(18+i/60,hits))
const actors=Object.fromEntries(Object.keys(acts).map(id=>[id,A.plant(frames.map(t=>raw(id,t)),{stride:62,stepFrames:12})]))
function stage(i){
 const t=frames[i],E=(a,b)=>A.smooth((t-a)/(b-a)),P=(...args)=>A.pulse(t,...args)
 const [p,k,s,a]=['p','k','s','a'].map(id=>structuredClone(actors[id][i]))
 let spear,nun
 if(t<22.74){
 let [x,y,r]=A.curve(t,[[18,237,450,-.7],[19.25,583,475,-.43],[19.77,552,479,-.35],[20.1,712,387,.02],[20.31,704,388,.04],[20.77,601,465,-.27],[21.2,732,454,-.1],[21.65,720,402,-.42],[21.85,701,339,-1.34],[22.74,865,-340,-6.17]])
 if(t<21.81){
 let jab=P(20,20.105,20.27,20.42)
 x=s.shoulder[0]+93+18*jab
 y=s.shoulder[1]+13-115*jab
 r=-.08-.15*P(18,19.3,19.6,20)+.48*P(20.7,21.13,21.53,21.68)
 x+=29*P(19.7,19.82,19.89,20.05)+15*P(20.24,20.33,20.55,20.81)
 y=A.lerp(y,402,P(19.78,19.92,20.56,20.79))
 x+=19*P(20.59,21,21.55,21.76)
 x-=30*P(21.31,21.47,21.62,21.76)
 const v=E(21.56,21.81)
 x=A.lerp(x,710,v);y=A.lerp(y,350,v);r=A.lerp(r,-1.34,E(21.58,21.81))
 }
 spear=A.weapon('spear',{origin:[x,y],angle:r,scale:.76})
 A.hold(s,spear,[1,0],1-E(21.65,21.82))
 A.attach(k,'hands',0,spear.grips[1],P(20.96,21.2,21.57,21.71))
 A.attach(k,'hands',1,spear.parts[0][1].map((v,j)=>A.lerp(v,spear.origin[j],.44)),P(21.14,21.43,21.57,21.71))
 }
 if(t<24.41){
 let [x,y,r,w]=A.curve(t,[[18,1660,435,1,6],[19.2,1551,253,5.9,9],[19.73,1324,450,9.3,5],[20.13,1310,374,12,11],[20.43,1203,394,15.7,1],[20.73,1282,487,16.9,6],[21.18,1270,491,18.3,5],[21.6,1302,349,21.5,9],[22.05,1164,474,20.36,0],[22.42,1179,437,22,6],[22.93,1153,421,24.3,6],[23.5,1098,449,27.8,6],[24.46,866,676,32,1]])
 if(t<=23.5){
 const turn=P(19.01,19.52,20.06,20.31)+P(21.99,22.18,22.66,22.95)
 x=a.shoulder[0]-99+29*P(20.66,20.73,20.9,21.1)
 y=a.shoulder[1]+(20-91*P(20.08,20.39,20.59,20.91))+21*turn
 r=PI+1.04*sin(12*t)*turn-.94*P(20.81,21.25,21.96,22.11)
 w=3.5*cos(12*t)*turn+2.6*sin(17*t)*P(19.45,19.7,20.86,21.14)
 y=Math.min(y,473)+18*P(21.27,21.32,21.93,22.03)+20*P(21.42,21.65,21.7,21.95)
 x-=20*P(18.9,18.99,19.27,19.47)
 x-=10*P(20.68,20.71,20.74,20.78)
 r-=.53*P(21.22,21.31,21.42,21.56)
 
 
 }else{
 let v=(t-23.5)/.9;x=1121-222*v-111*sin(PI*v);y=473+195*v-344*sin(PI*v);r=PI+2*PI*v;w=3*sin(PI*v)
 }
 nun=A.weapon('nunchaku',{origin:[x,y],scale:.63,angle:r,omega:w})
 A.hold(a,nun,[0],1-E(23.5,23.61))
 }
 const link=(actor,other,tm,part='hands',index=1,zone='shoulder',radius=19,span=.18,joint=0)=>{
 let w=P(tm-span,tm,tm+.045,tm+span+.08)
 if(w)A.contact(actor,other,{part,index,zone,radius,weight:w,joint})
 }
 A.attach(s,'feet',1,[705,604],P(21.25,21.6,21.7,21.92))
 link(k,s,21.65,'feet',0,'feet',8,.2,1)
 link(a,p,23,'hands',1,'hands',11,.16,0)
 link(p,a,23.5,'feet',1,'shoulder',22)
 link(k,s,24.5,'hands',1,'hands',8,.15,1)
 link(k,s,24.9,'hands',1,'head',45)
 link(a,k,25.35,'feet',1,'shoulder',21)
 link(a,s,28.55,'feet',1,'shoulder',23)
 link(p,a,34.05,'feet',1,'head',48)
 function rescue(start,end,height){
 const w=P(start-.21,start,end,end+.17)
 if(!w)return
 const target=[(p.shoulder[0]+k.shoulder[0])/2+(start>30?16:0),A.lerp(height,(p.shoulder[1]+k.shoulder[1])/2,.6)]
 A.attach(k,'hands',1,target,w);A.attach(p,'hands',0,target,w)
 }
 rescue(27.5,27.86,467-27*E(27.5,27.86))
 rescue(30.3,30.58,341-80*E(30.31,30.69))
 for(let body of [p,k,s,a])A.cap(body,182)
 return {p,k,s,a,spear,nun,t}
}
exports.stage=stage
const shots=[[1.95,'Spearman and acrobat'],[2.15,'Catch and trip'],[2.3,'Disarm'],[2.9,'New platform'],[2.7,'Rescue'],[2.6,'Pull up'],[2.4,'Counter'],[2,'The cursor'],[3,'Aftershock']]
exports.shots=shots.map(([d,f],i)=>['action'+i,d,f])
exports.create=api=>{
 const bg=require('./desktop.cjs').create(api)
 return (c,{t:local})=>{
 const i=Math.round(local*60),real=18+local
 const {t,p,k,s,a,spear,nun}=stage(i)
 const {group,line,oval,box,path,grad}=A.paint(c)
 const E=(a,b)=>A.smooth((t-a)/(b-a)),P=(...args)=>A.pulse(t,...args)
 A.camera(c,real,[[18,513,152,2.67,0],[18.19,513,152,2.67,0],[19.43,957,339,.824,-.025],[20.2,943,384,.971,.018],[21.4,983,332,.876,-.028],[22.53,974,333,.866,.02],[23.5,991,392,.92,.012],[24.49,935,365,.91,-.03],[25.46,978,344,1,.028],[26.57,941,325,1.035,-.028],[27.49,837,389,1.16,-.018],[28.33,774,378,1.13,.023],[29.24,846,349,.92,0],[30.39,986,330,.917,-.02],[30.91,1020,277,.82,0],[31.68,963,344,.866,0],[32.96,1072,316,.991,-.021],[34,1176,320,.94,.02],[34.47,920,328,.861,0],[35.02,529,158,2.19,0],[35.72,951,338,.952,.023],[36.33,1129,363,1.22,-.031],[37.33,1157,344,1.18,0],[38.35,820,152,2.48,0],[40,809,146,2.77,0]],{events:hits})
 bg(c,{t:real,shift:shift(t)})
 const Y=top(t)
 if(t>24.4)group(1160,Y,0,1,1,()=>{
 box(7,8,388,249,15,'#142d5c44');box(0,0,388,249,15,grad(0,248,'#eefaff','#cce4fd'),'#23385b',4)
 line('M1 43H387','#6886ad',2)
 for(let j=0;j<3;j++)oval(21+22*j,22,7,7,['#ff5b56','#ffbf30','#26ce49'][j])
 box(130,16,130,12,6,'#a4bfda')
 for(let j=0;j<3;j++)group(72+124*j,127,0,1,1,()=>{
 path('M-42 -18V-32H-13L-4 -24H42V24H-42Z','#389ce4','#244c83',2)
 box(-42,-17,84,48,6,grad(-17,48,'#a8efff','#56adf8'),'#3676a7')
 box(-27,50,54,7,3,'#9bbeda')})
 })
 for(const e of events)if(e.kind&&abs(t-e.time)<.7&&e.kind==='dust')A.effect(c,e,t)
 for(const [id,o] of Object.entries({s,a,k,p})){
 const skin=id==='p'?'pip':id==='k'?'kit':'enemy'
 const alarm=id==='p'?max(P(19.34,19.74,20.51,20.9),P(25.18,25.47,26.11,26.4)):id==='k'?P(25.24,25.35,27.3,27.86):0
 let blink=max(...(id==='p'?[20.36,22.72,25.9,27.15,31.12,35.86,37.31]:[19.28,21.58,25.48,26.2,28.11,31.25,36.31]).map(v=>A.bell(t,v,.06)))
 const opt={skin,time:t,alarm,blink,calm:t>36.9,wind:18*sin(t*12)*o.air}
 oval(o.hip[0],o.ground,71-28*o.air,7,'#123b7445')
 let fast=id==='a'?[19.3,21.65,24.57,28.17,33.64]:id==='p'?[21.8,23.46,26.69,29.61]:id==='s'?[20.05,28.67,35.96]:[21.56,25.72,30.77]
 let v=max(...fast.map(x=>A.bell(t,x,.116)))
 if(v>.12&&i>3){
 c.save();c.globalAlpha=v;A.trail(c,f=>actors[id][Math.max(0,Math.round(f*60))],local,q=>A.draw(c,q,opt),2,.03)
 const old=actors[id][i-4]
 A.smear(c,old.hip,o.hip,28,skin==='enemy'?'#53163c89':'#16192373')
 A.speed(c,o.hip,Math.atan2(o.hip[1]-old.hip[1],o.hip[0]-old.hip[0]),109*v)
 c.restore()}
 const drawActor=()=>{
 const front=A.draw(c,o,{...opt,defer:true})
 if(id==='s'&&spear)A.drawWeapon(c,spear)
 if(id==='a'&&nun)A.drawWeapon(c,nun)
 front()}
 if(skin==='enemy'&&t>36.14){
 let squash=P(36.14,36.3,36.44,36.62)
 group(o.hip[0],625,0,1-.42*squash,1+.07*squash,()=>{c.translate(-o.hip[0],-625);drawActor()})
 }else drawActor()
 }
 for(let e of events)if(e.kind==='impact')A.effect(c,e,t)
}
}
