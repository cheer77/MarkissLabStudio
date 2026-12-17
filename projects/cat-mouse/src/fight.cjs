const {sin,cos,PI,max,min,abs,exp,hypot}=Math
const ink='#15141f',cream='#fff9ea',plum='#4c1736',cues=require('./fight-cues.json')
exports.create=api=>{
const bg=require('./arena.cjs').create(api)
return(c,s)=>{
const t=s.t+18,{p,k,a,b,l,r,track,E,B,P,u}=require('./poses.cjs')(t)
const {group,oval,line,box,path,grad}=require('./actors.cjs')(c,api.cast)
const mix=(x,y,v)=>x+(y-x)*v, at=id=>cues[id]/60
let [cx,cy,z]=track([[18,513,152,2.67],[18.28,513,152,2.67],[19.55,891,354,.837],[20.34,889,361,.86],[21.12,915,417,1.035],[21.86,908,397,.935],[22.58,929,394,.905],[23.55,993,334,.863],[24.5,1020,358,.867],[25.42,978,383,.868],[26.58,892,402,.942],[27.53,852,337,.861],[28.7,865,345,.855],[29.47,868,362,.867],[30.88,870,393,.981],[31.77,857,404,.99],[32.7,883,389,.96],[33.6,899,373,.935],[34.21,864,357,.94],[35.05,767,346,.89],[36.21,729,354,.933],[37.54,714,347,.952],[38.59,510,153,2.72],[40,510,153,2.78]])
let shake=0
for(const id of ['entry','entryB','land','bump','floor','snatch','block','clang','pin','kick','crash','bounce','drop']){
 let d=t-at(id);if(d>=0)shake+=(id==='kick'?18:8)*exp(-12*d)*sin(98*d)}
c.translate(640+shake,360+shake*.78);c.scale(z,z);c.translate(-cx,-cy)
bg(c,{t})
// Ink streaks on the same curve as the action.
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
for(let obj of [a,b,k,p])oval(obj.x,625,87+abs(obj.lie)*66,8,'#103e8540')
for(let [n,x] of [['entry',352],['entryB',1449],['land',1478],['floor',741],['bounce',546],['drop',759],['pin',648],['skate',842]])for(let d of [-1,1])dust(at(n),x,d)
function weapon(o){
 const {x,y,dir,r:angle}=o
 group(x,y,angle,dir,1,()=>{
 box(-162,-5.7,310,11.4,5,'#ce8341',ink,3.4)
 line('M-157 -2H134','#ffe1a0',2)
 for(let j=0;j<5;j++)line(`M${124+j*4} -5l-3 10`,ink,2.8)
 path('M139 -18 L190 0 139 18Z','#b5f4ff',ink,3.7)
 path('M141 0L182 0 141 15Z','#539bc7')
 })
}
function fighter(o,ghost=false){
 let {id,x,y,r:lean,w,g,dir,spin,air,lie,slide,kick}=o
 const hero=id==='pip'||id==='kit',pip=id==='pip',kit=id==='kit',color=hero?ink:plum,S=kit?.92:hero?1:.94
 const rot=lean+spin,d=dir>=0?1:-1
 const tr=(i,j,ang=rot)=>[x+S*(i*cos(ang)-j*sin(ang)),y+S*(i*sin(ang)+j*cos(ang))]
 const bend=o.bend||0
 const height=hero?80:88, shoulder=tr(-12*bend,-height),head=tr(-17*bend,-(hero?146:138)+air*15+abs(lie)*16)
 if(lie)head[1]-=abs(lie)*73; if(slide)head[1]=min(head[1],562)
 const hip=[x,y],sw=sin(9*t)*.04
 function curve(A,D,bow,wide,off=0){
 let [ax,ay]=A,[dx,dy]=D,mx=(ax+dx)/2+bow,my=(ay+dy)/2+off
 line(`M${ax} ${ay} C${mx} ${my} ${mx} ${my} ${dx} ${dy}`,color,wide*S)}
 let hands=[]
 for(let i of [-1,1]){
 let foot=[x+i*w,614],knee=d*(16+max(0,y-526)*.64)+i*14
 if(air>0){
 let target=tr(i*(66+22*air),50-53*air+i*25,spin)
 foot=foot.map((v,j)=>mix(v,target[j],min(1,air*3.5)))
 }
 if(kick)foot=[mix(foot[0],x-144+(i+1)*18,kick),mix(foot[1],y+19*i,kick)]
 if(slide)foot=[mix(foot[0],x-(i<0?132:55),slide),mix(foot[1],609-(i>0?13:0),slide)]
 if(lie)foot=[mix(foot[0],x-Math.sign(lie)*(103+i*30),abs(lie)),mix(foot[1],y-i*8-11-34*B(27.93,.19)-26*B(35.77,.16),abs(lie))]
 if(!hero&&t<19.6){let v=id==='left'?sin(PI*u(18.79,19.3)):sin(PI*u(19.05,19.6));foot[1]-=v*(191+24*i)}
 if(t>24.9&&hero&&air===0&&!slide){
 const effort=pip?P(25.15,25.5,26.78,27.27)+P(29.34,29.74,31.72,32.04):P(29.92,30.31,30.7,30.96)+P(34.04,34.45,35,35.28)
 let phase=x/31+i*PI*.5
 foot[0]+=effort*24*sin(phase)
 foot[1]-=effort*max(0,cos(phase))*24
 }
 let lift=hero?0:abs(lie)*12
 curve(hip,foot,knee*(1-abs(lie))*(1-air)*(1-slide),hero?16:19,-(lift+slide*23+air*33))
 group(...foot,spin+kick*1.03+air*i*.54+lie*.64,d*S,S,()=>{
 oval(3,0,hero?28:23,12,color)
 if(hero)path('M-22 3 Q0 8 30 2 Q24 15 -16 11Z',cream,ink,1.7)
 })
 let root=tr(i*(hero?35:10),-height+15)
 let hand=tr(i*(62+19*g),14-94*g-24*i*dir*g)
 if(hero&&!slide&&!bend){
 let guard=g*(1-air)*(1-kick)*(1-(o.hold||0))
 hand[0]+=guard*dir*(i===d?9:54)
 hand[1]-=guard*(i===d?11:20)
 }
 if(bend)hand=[mix(hand[0],x-97+i*71,bend),mix(hand[1],y+78-i*24,bend)]
 if(slide)hand=[mix(hand[0],x+i*87+27,slide),mix(hand[1],608-(i<0?37:0),slide)]
 if(lie)hand=[mix(hand[0],x+Math.sign(lie)*(45+i*72),abs(lie)),mix(hand[1],min(611,y-5+i*19),abs(lie))]
 if(o.pole){let target=o.pole.at(i*47);hand=hand.map((v,j)=>mix(v,target[j],o.hold))}
 hands.push(hand)
 curve(root,hand,i*(hero?28:17)*(1-abs(lie)),hero?14:16,27*g-23*slide)
 }
 if(pip){
 let flap=sin(t*8)*7+19*B(24.61,.14)-14*B(24.79,.15)+23*B(35.22,.19)+15*sin(t*4)+32*air-33*bend
 group(...shoulder,rot-.16+.53*air+-1.11*bend,d,1,()=>{
 path(`M4 0 Q-50 ${-36-flap} -139 ${-21-flap} Q-117 ${-12-flap} -101 ${-3-flap} Q-130 ${-6-flap} -150 ${26-flap} C-67 ${-2-flap} -69 ${56-flap} 8 16Z`,grad(-28,64,'#ff5534','#ef1724'),ink,3.8)
 line(`M-8 12 Q-42 9 -67 ${-7-flap*.6}`,ink,2.4)})
 }
 if(hero)group(...shoulder,rot,S,S,()=>{
 const a=api.cast[id]
 path(`M-24 -6 L-59 12 -46 42 -32 35 Q${-35+17*bend} 57 ${-35+12*bend} 81 q35 9 70 0 Q${32+19*bend} 48 32 35 L46 42 59 12 23 -6Z`,grad(0,92,a.shirt,a.shirt,a.shadow),ink,3.4)
 line('M-32 35 L-30 27 M32 35 L30 27',ink,3)
 if(pip)path('M-29 -6 Q-9 10 34 -3 Q39 21 21 20 Q-17 18 -29 -6Z','#ff3030',ink,3.6)
 })
 else curve(hip,shoulder,lean*9,34)
 const face=()=>group(...head,rot*.66+spin*.34+sw+lie*.3,S,S,()=>{
 if(!hero){
 oval(0,0,48,48,grad(-48,96,'#3f152e','#591535'))
 box(-31,0,62,11*(1-.88*abs(lie)),1,'#a7f2ff')
 }else{
 oval(0,0,66,66,grad(-62,121,'#1c1b27','#101019'))
 const look=pip?-1+2*E(18.94,19.26)-2*E(23.62,24.3):dir
 const eyes=look*(1-E(37.19,37.58))-.85*E(37.19,37.58)*(pip?1:-1)
 let fear=pip?max(bend,P(18.86,19.26,19.64,20.18)):P(26.84,27.23,27.68,28.27)
 let bl=max(...(pip?[19.71,22.69,24.54,27.6,33.53,34.98,36.27]:[19.35,21.48,26.18,28.84,31.89,35.14,36.85]).map(v=>B(v,.05)))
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
 return ()=>{face();hands.forEach(h=>oval(...h,hero?14:12,hero?14:12,color))}
}
for(const [id,x,y,d] of [['high',1000,411,-1],['jab',847,410,1],['sweep',961,556,-1],['second',892,441,1],['tripHit',622,603,-1],['kick',961,444,-1]]){
 let f=B(at(id)-.02,.105);if(f>.05)for(let i=-1;i<=1;i++)streak(x+60*i,y+14*i,d,246*f,i*18)
}
for(const [time,x,y] of [[23.56,p.x,p.y],[29.87,l.x,l.y],[27.83,l.x,l.y],[35.17,r.x,r.y]]){
 let v=B(time,.41)
 if(v>.08)group(x,y,t*6,1,1,()=>{
 c.globalAlpha=.82*v
 for(let j=0;j<3;j++)group(0,0,j*2.094,1,1,()=>path('M-16 -179 Q135 -169 172 -52 Q129 -151 -16 -179','#ffffff'))
 })}
for(const [obj,time,d] of [[p,23.44,1],[k,26.99,-1],[a,27.2,1],[b,34.65,-1],[p,34.04,-1]]){
 let f=B(time,.146)
 if(f>.05)for(let i=2;i>=1;i--){
 c.save();c.globalAlpha=.14*f*(3-i);c.translate(-i*d*36*f,0);fighter(obj,true)();c.restore()
 }}
let ha=fighter(a);if(t>=26.8)ha();let hb=fighter(b),hk=fighter(k),hp=fighter(p)
weapon(l);weapon(r);if(t<26.8)ha()
hb();hk();hp()
for(const [id,x,y,f] of [['tripHit',611,602,.66],['bump',938,427,.8],['floor',784,609,.63],['snatch',581,382,.52],['block',610,446,.88],['clang',617,484,.8],['pin',639,620,.7],['kick',969,453,1.3],['crash',738,435,.88],['drop',831,610,.56]])flash(at(id)-1/60,x,y,f)
}
}
