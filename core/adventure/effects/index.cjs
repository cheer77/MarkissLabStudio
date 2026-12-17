const {sin,cos,PI,exp,min,max}=Math
const paint=require('../characters/paint.cjs'),{surfaces}=require('../physics/surfaces.cjs')
function effect(c,e,t){
 let u=t-e.time;if(u<0)return
 const {group,oval,line,path,box}=paint(c),{force:f=1,direction:d=1,kind='damage',material='metal'}=e
 const [color]=surfaces[material]
 group(...e.point,0,d,1,()=>{
 if(kind==='damage'&&['wood','ice','glass','stone','ui'].includes(material)){
 for(let i=0;i<6;i++)group(0,0,i*2.39,f,f,()=>line('M0 0L11 -6L16 -4L26 -11 M11 -6L12 -13','#344064b8',1.7))
 }
 if(kind==='brake'){line('M0 0l'+(-100*f)+' 3','#304d743f',5)}
 if(u>.67)return
 c.globalAlpha*=max(0,1-u/.67)
 if(kind==='impact'&&u<.059)group(0,0,u*6,f,f,()=>path('M-61 -40L-9 -16 -3 -59 13 -15 53 -41 22 -6 74 9 10 14 17 56 -6 16 -45 39 -18 3 -74 0 -23 -6Z','#fff8c4'))
 for(let i=0;i<Math.ceil(f*11);i++){
 let a=i*2.399,v=(114+i*16)*f
 let x=u*v*(cos(a)+.21),y=u*v*sin(a)+381*u*u
 if(kind==='dust'||kind==='brake')oval(x,-Math.abs(sin(PI*u/.67))*(6+i*2),4+u*24,3+u*16,'#ffffffba')
 else if(kind==='impact'||material==='metal')group(x,y-u*u*381,a,1,1,()=>path('M-3 -2 L'+(34*f*exp(-7*u))+' 0 -3 2Z',i%2?'#ffbf35':'#fff'))
 else group(x,y,u*i*4,1,1,()=>box(-4,-2,e.broken?15:7,5,1,color,'#253660',.8))
 }
 })
}
function speed(c,[x,y],angle,length=150,color='#ffffffcf'){
 const {group,path}=paint(c)
 group(x,y,angle,length/150,1,()=>{for(let i=-1;i<=1;i++)path('M0 '+i*12+'q-90 -8 -150 5q83 -6 150 -5',color)})
}
function trail(c,sample,t,draw,count=2,interval=.024){
 for(let j=count;j>0;j--){c.save();c.globalAlpha*=.25*(1-j/(count+1));draw(sample(t-j*interval));c.restore()}
}
function smear(c,a,b,width,color){
 const {path}=paint(c)
 const angle=Math.atan2(b[1]-a[1],b[0]-a[0]),x=width*sin(angle),y=-width*cos(angle)
 path(`M${a} Q${b[0]+x} ${b[1]+y} ${b} Q${b[0]-x} ${b[1]-y} ${a}`,color)
}
module.exports={effect,speed,trail,smear}
