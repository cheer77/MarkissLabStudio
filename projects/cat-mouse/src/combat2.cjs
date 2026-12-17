const {sin,cos,PI,max,min,abs,exp,hypot}=Math
const ink='#15141f',cream='#fff9ea',plum='#4c1736',cues=require('./beats.json')
exports.create=api=>{
const bg=require('./arena.cjs').create(api)
return(c,s)=>{
const time=s.t+18,{t,key,u,E,B,P,sides}=require('./moves.cjs')(time)
const {group,oval,line,box,path,grad}=require('./actors.cjs')(c,api.cast)
let [cx,cy,z,tilt]=key([[18,513,152,2.67,0],[18.2,513,152,2.67,0],[19.37,940,343,.765,-.033],[19.98,940,375,.83,0],[20.33,954,410,1.035,.043],[20.93,930,388,.84,0],[21.67,971,331,.86,-.054],[22.14,927,358,.868,.01],[22.68,914,330,.831,.027],[23.43,868,367,.929,0],[24.5,932,403,1.23,-.032],[25.18,940,394,1.13,.01],[26.5,932,418,1.21,.04],[27.64,952,425,1.18,-.045],[28.24,939,436,1.15,0],[28.96,940,367,1.06,.02],[29.92,942,392,1.16,-.02],[30.4,940,402,1.11,.007],[30.99,940,378,.77,.026],[31.43,940,372,.797,0],[32.9,940,408,1.158,-.044],[33.5,942,391,1.07,0],[34.3,952,393,1.22,.037],[34.96,940,406,1.13,.008],[35.8,940,414,1.115,-.02],[37.25,940,392,1.11,0],[38.47,513,152,2.67,0],[40,513,152,2.77,0]])
if(![cx,cy,z,tilt].every(Number.isFinite))throw Error("Camera at "+t)
let shake=0
for(let [n,f] of Object.entries(cues)){
 let dt=time-f/60;if(dt>=0&&dt<.32&&f<2200)shake+=(['smack','double','bonk','clash'].includes(n)?13:5)*sin(dt*93)*exp(-14*dt)}
c.translate(640+shake,360+shake*.65);c.rotate(tilt);c.scale(z,z);c.translate(-cx,-cy)
bg(c,{t:time})
function streak(x,y,d,w,h,color='#ffffffd9'){
 group(x,y,0,d,1,()=>path(`M0 0 Q${-w*.45} ${h} ${-w} ${h*.65} Q${-w*.35} ${h*.48-7} 0 0`,color))
}
function flash(time,x,y,size=1){
 let v=u(time,time+.35);if(v<=0||v>=1)return
 group(x,y,0,size,size,()=>{
 c.globalAlpha=1-v*v
 for(let i=0;i<10;i++)group(0,0,i*2.4,1,1,()=>{
 let f=12+v*(85+i*6)
 path(`M${f} -4 l${42*(1-v)} 3 -39 5Z`,i%2?'#ffbf35':'#fff')})
 if(v<.29)path('M-80 -43L-14 -17 -2 -82 12 -23 69 -55 23 -6 99 17 20 17 18 74 -8 19 -60 59 -25 6 -96 3 -26 -7Z','#fffad5')
 })
}
function dust(time,x,d){
 let v=u(time,time+.57);if(!v||v===1)return
 group(x,621,0,d,1,()=>{
 c.globalAlpha=1-v
 for(let i=0;i<8;i++){
 let dx=(45+i*18)*v+5*i,y=-sin(v*PI)*(13+21*abs(sin(i*12)))
 oval(dx,y,5+17*v,3+12*v,'#ffffffcd')
 }
 streak(12,0,-1,167*v,-56*(1-v))
 })
}
function fighter(o){
 let {hip,head,hero,pip,angle,lean,roll,air,face,shoulder,hands,feet,scale:S,down,slide,spin,id,stretch}=o
 const color=hero?ink:plum,[x,y]=hip,d=face>0?1:-1
 function limb(a,b,side,isLeg){
 let dx=b[0]-a[0],dy=b[1]-a[1],L=max(1,hypot(dx,dy)),len=S*(isLeg?132:115)
 let arch=min(62,Math.sqrt(max(0,len*len-L*L))*.49+5)
 let ox=(isLeg?d*arch:side*arch*.76)*min(1,abs(dy)/46),oy=(isLeg?-1:1)*arch*min(1,abs(dx)/73)
 if(down){ox*=1-down;oy*=.42}
 const mx=a[0]+dx*.5+ox,my=a[1]+dy*.5+oy
 const w=(isLeg?17:14)*S*(hero?1:1.13)*max(.78,min(1.08,1.24-L/465))
 line(`M${a} C${mx} ${my} ${mx} ${my} ${b}`,color,w)
 }
 for(let i=0;i<2;i++){
 let foot=feet[i]
 limb(hip,foot,2*i-1,true)
 group(...foot,spin+air*(i-.5)*1.3+down*lean*.48,d*S,S,()=>{
 oval(3,0,hero?28:23,12,color)
 if(hero)path('M-22 3 Q0 8 30 2 Q24 15 -16 11Z',cream,ink,1.7)
 })
 }
 const curl=13*sin(lean*1.6)+6*sin(9*t)*air
 line(`M${hip} Q${(x+shoulder[0])/2+curl} ${(y+shoulder[1])/2} ${shoulder} Q${shoulder[0]-curl*.42} ${shoulder[1]-9} ${head}`,color,hero?24:32)
 if(pip){
 let flap=sin(t*9)*9+sin(t*6)*6+42*air
 let scarf=angle-.17+air*.52+.28*sin(6*t)*B(22.54,.41)
 scarf+=1.55*P(20,20.26,20.44,20.78)
 group(...shoulder,scarf,face||.001,1,()=>{
 path(`M4 0 Q-50 ${-36-flap} -139 ${-21-flap} Q-117 ${-12-flap} -101 ${-3-flap} Q-130 ${-6-flap} -150 ${26-flap} C-67 ${-2-flap} -69 ${56-flap} 8 16Z`,grad(-28,64,'#ff5534','#ef1724'),ink,3.8)
 line(`M-8 12 Q-42 9 -67 ${-7-flap*.6}`,ink,2.4)})
 }
 for(let i=0;i<2;i++){
 let dx=(2*i-1)*(hero?34:9)
 limb([shoulder[0]+dx*cos(angle)-12*sin(angle),shoulder[1]+dx*sin(angle)+12*cos(angle)],hands[i],2*i-1,false)
 }
 if(hero)group(...shoulder,angle,S/(stretch**.43),S*stretch,()=>{
 const a=api.cast[id]
 path(`M-24 -6 L-59 12 -46 42 -32 35 Q${-35+curl} 60 -35 81 q35 9 70 0 Q${33+curl} 56 32 35 L46 42 59 12 23 -6Z`,grad(0,92,a.shirt,a.shirt,a.shadow),ink,3.4)
 line('M-32 35 L-30 27 M32 35 L30 27',ink,3)
 if(pip)path('M-29 -6 Q-9 10 34 -3 Q39 21 21 20 Q-17 18 -29 -6Z','#ff3030',ink,3.6)
 })
 return ()=>{
 let squash=1+.38*(stretch-1)-.11*B(35.64,.09)
 group(...head,spin+lean*.63+.053*sin(t*8),S/squash,S*squash,()=>{
 if(!hero){
 oval(0,0,48,48,grad(-48,96,'#3f152e','#591535'))
 box(-31,0,62,11*(1-.82*down),1,'#a7f2ff')
 }else{
 oval(0,0,66,66,grad(-62,121,'#1c1b27','#101019'))
 const eyes=face*(1-E(37.19,37.58))-.87*E(37.19,37.58)*(pip?1:-1)
 let fear=max(P(18.86,19.26,19.64,20.18),P(30.42,30.5,31.43,31.7),P(20,20.2,20.56,20.84))
 let bl=max(...(pip?[19.71,21.09,22.43,25.4,28.27,30.7,31.58,35.04,36.27]:[19.35,20.26,21.37,23.2,25.65,29.9,30.87,33.51,35.14,36.85]).map(v=>B(v,.05)))
 for(let i of [-1,1])group(i*21+eyes*17,-3,0,1,max(.04,1-bl),()=>{
 oval(0,0,13,17+5*fear,cream)
 oval(eyes*10,1,6.6,10,ink)
 if(fear<.25&&t<37.2)path(`M${-i*16} -5 L${i*16} -17 V-25 H${-i*16}Z`,ink)
 })
 group(eyes*15,29,0,1,1,()=>{
 if(fear>.5)oval(0,0,9,7,cream)
 else if(pip)path('M-13 0 Q1 5 14 -5 Q6 17 -13 0',cream)
 else line('M-9 1L10 -1',cream,3.4)})
 }
 })
 hands.forEach(h=>oval(...h,hero?14:12,hero?14:12,color))
 }
}
for(const {d,h,a,weapon,marks} of sides)group(940,0,0,d,1,()=>{
 for(const obj of [a,h])oval(obj.hip[0],625,76-obj.air*34+obj.down*53,7,'#103e8540')
 for(const [tm,x] of [[d>0?19.45:19.2,507],[22.3,552],[28.1,110],[31.42,543],[35,418],[35.6,161],[36,195]])for(let sign of [-1,1])dust(tm,x,sign)
 for(const o of [a,h]){
 if(o.air>.43&&abs(sin(o.spin/2))>.31){
 group(...o.hip,o.spin,1,1,()=>{for(let j of [0,PI])group(0,0,j,1,1,()=>path('M-126 -121 Q67 -240 160 -38 Q67 -218 -126 -121','#ffffffda'))})
 }
 let blur=o.hero?B(21.69,.13)+B(31.07,.15)+B(32.45,.12):B(28.91,.1)+B(35.28,.13)
 if(blur>.1)for(let i of [2,1]){c.save();c.globalAlpha=.14*blur;c.translate((t>32&&t<33?1:-1)*i*32*blur,0);fighter(o)();c.restore()}
 }
 let back=fighter(a),front=fighter(h)
 if(weapon){
 const {x,y,r}=weapon
 group(x,y,-r,-1,1,()=>{
 box(-44,-5,175,10,4,'#ce8341',ink,3)
 line('M-39 -2H127','#ffe1a0',2)
 for(let j=0;j<4;j++)line(`M${114+j*4} -5l-3 10`,ink,2.5)
 path('M129 -17 L150 0 129 17Z','#b5f4ff',ink,3.5)
 path('M131 0L147 0 131 15Z','#539bc7')
 })
 }
 back();front()
 for(let {time:hit,point:[x,y],size,sg} of marks){
 const f=B(hit-.075,.047)
 if(f>.08)for(let j=-1;j<2;j++)streak(x+sg*14,y+j*10,-sg,104*f,18*j)
 flash(hit-.016,x,y,size*.76)
 }
 if(d<0){flash(21.49,380,599,.49);flash(22.98,305,386,.47);flash(23.68,248,461,.81)}
 if(d>0){flash(22.09,0,431,.87);flash(24.49,0,404,.71);flash(34.89,0,404,1.12)}
 if(t>19.99&&t<20.5)streak(116,395,-1,308*B(20.24,.13),-6)
})
}
}
