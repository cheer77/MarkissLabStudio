const paint=require('./paint.cjs')
const {sin,cos,hypot,min,max,abs}=Math
const ink='#15141f',cream='#fff9ea',plum='#4c1736'
function draw(c,p,opt={}){
 const {group,line,path,oval,box,grad}=paint(c)
 const {hip,shoulder,head,feet,hands,angle,spin,face,air,low,stretch,curl,scale:S}=p
 const {skin='enemy',time=0,blink=0,alarm=0,look=face,wind=0}=opt
 const hero=skin!=='enemy',scarf=skin==='pip'||opt.scarf,color=hero?ink:opt.color||plum
 c.lineJoin=c.lineCap='round'
 function limb(a,b,side,leg){
 let dx=b[0]-a[0],dy=b[1]-a[1],len=hypot(dx,dy)/S
 let bow=S*(6+Math.sqrt(max(0,(leg?132:115)**2-len*len))*.43)
 let ox=(leg?face:side*.8)*bow*min(1,abs(dy)/S/48),oy=(leg?-1:1)*bow*min(1,abs(dx)/S/76)
 let mx=a[0]+dx/2+ox,my=a[1]+dy/2+oy
 line(`M${a} C${mx-dx*.09} ${my-dy*.09} ${mx+dx*.09} ${my+dy*.09} ${b}`,color,(leg?17:14)*S*(hero?1:1.13)*max(.78,min(1.05,1.22-len/480)))
 }
 for(let i=0;i<2;i++){
 limb(hip,feet[i],2*i-1,true)
 group(...feet[i],spin+air*(i-.5)*1.3+low*angle*.48,(face<0?-1:1)*S,S,()=>{
 oval(3,0,hero?28:23,12,color)
 if(hero)path('M-22 3 Q0 8 30 2 Q24 15 -16 11Z',cream,ink,1.7)
 })
 }
 line(`M${hip} Q${(hip[0]+shoulder[0])/2+curl*S} ${(hip[1]+shoulder[1])/2} ${shoulder} Q${shoulder[0]-curl*S*.46} ${shoulder[1]-8*S} ${head}`,color,S*(hero?23:33))
 if(scarf){
 const flap=sin(time*9)*9+sin(time*6)*6+42*air+wind
 group(...shoulder,angle-.17+air*.52+.08*sin(time*6),S*(face||.001),S,()=>{
 path(`M4 0 Q-50 ${-36-flap} -139 ${-21-flap} Q-117 ${-12-flap} -101 ${-3-flap} Q-130 ${-6-flap} -150 ${26-flap} C-67 ${-2-flap} -69 ${56-flap} 8 16Z`,grad(-28,64,'#ff5534','#ef1724'),ink,3.8)
 line(`M-8 12 Q-42 9 -67 ${-7-flap*.6}`,ink,2.4)})
 }
 for(let i=0;i<2;i++){
 let dx=(2*i-1)*(hero?34:9)
 limb([shoulder[0]+S*(dx*cos(angle)-12*sin(angle)),shoulder[1]+S*(dx*sin(angle)+12*cos(angle))],hands[i],2*i-1,false)
 }
 if(hero)group(...shoulder,angle,S/(stretch**.43),S*stretch,()=>{
 const colors=opt.shirt||(scarf?['#ffd708','#ffa800']:['#08e1d3','#00aea9'])
 path(`M-24 -6 L-59 12 -46 42 -32 35 Q${-35+curl} 60 -35 81 q35 9 70 0 Q${33+curl} 56 32 35 L46 42 59 12 23 -6Z`,grad(0,92,colors[0],colors[0],colors[1]),ink,3.4)
 line('M-32 35 L-30 27 M32 35 L30 27',ink,3)
 if(scarf)path('M-29 -6 Q-9 10 34 -3 Q39 21 21 20 Q-17 18 -29 -6Z','#ff3030',ink,3.6)
 })
 const front=()=>{
 let squash=1+.38*(stretch-1)
 group(...head,spin+(angle-spin)*.63+.05*sin(time*8),S/squash,S*squash,()=>{
 if(!hero){
 oval(0,0,48,48,grad(-48,96,'#3f152e',color))
 box(-31,0,62,11*(1-.82*low),1,opt.visor||'#a7f2ff')
 }else{
 oval(0,0,66,66,grad(-62,121,'#1c1b27','#101019'))
 for(let i of [-1,1])group(i*21+look*17,-3,0,1,max(.04,1-blink),()=>{
 oval(0,0,13,17+5*alarm,cream)
 oval(look*10,1,6.6,10,ink)
 if(alarm<.25&&!opt.calm)path(`M${-i*16} -5 L${i*16} -17 V-25 H${-i*16}Z`,ink)
 })
 group(look*15,29,0,1,1,()=>{
 if(alarm>.5)oval(0,0,9,7,cream)
 else if(scarf)path('M-13 0 Q1 5 14 -5 Q6 17 -13 0',cream)
 else line('M-9 1L10 -1',cream,3.4)})
 }
 })
 hands.forEach(h=>oval(...h,(hero?14:12)*S,(hero?14:12)*S,color))
 }
 if(opt.defer)return front
 front()
}
module.exports=draw
