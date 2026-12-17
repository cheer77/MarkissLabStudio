function paint(c,f){
 const t=f/30
 const {actor,ease:E,draw}=LoreActing,{path:P,line:L,oval:O,group:G}=draw(c)
 const ink='#161934',snow='#dcfaff',gold='#ffd589',red='#eb3946'
 const B=(color,...args)=>{c.fillStyle=color;c.fillRect(...args)}
 const run=false,travel=0
 let sky=c.createLinearGradient(0,0,0,540)
 ;['#625ba7','#ff9981','#ffebad'].forEach((v,i)=>sky.addColorStop(i/2,v))
 B(sky,0,0,960,540);O('#fff5c3',680,169,102)
 for(let j=1;j<=3;j++){
 let shift=(run?travel:18*Math.min(t,9))*[0,.09,.26,.56][j]
 for(let i=0;i<38;i++){
 let x=i*93-shift-300,y=254+j*38-(1+Math.sin(i*17+j))*104
 let col=['','#bc789a','#735c96','#364577'][j]
 B(col,x,y,87,440-y);P(col,x,y,x+61,y-22,x+87,y)
 B(col,x+15,y-35,12,35);B(snow,x-3,y-3,93,6)
 for(let k=0;k<4;k++)for(let m=0;m<6;m++)B((m+i*k)%5?'#ffffff26':gold,x+6+k*20,y+10+m*29,10,16)
 }
 }
 B('#91b5e3',0,392,960,148)
 for(let i=0;i<36;i++){let x=i*87%1111-100,y=396+i*53%144;P(i%2?snow:'#6f88c0',x,y,x+140,y-5,x+90,y+3)}
 for(let i=0;i<3;i++)L(ink,3,-10,i*8,280,119+i*8,572,144+i*8,990,43+i*8)

 const box=(col,x,y,w,h,r=8)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 const pulse=(at,w=.1)=>Math.exp(-(((t-at)/w)**2))
 const coin=(x,y)=>G(x,y,1,.25,()=>{
 O('#ba573f',0,2,14);O(gold,0,0,14);O('#eb912f',0,0,10)
 L('#fff2a1',3,-3,-3,0,-6,0,6);L('#fff2a1',2,-4,6,4,6)
 })
 const cube=(x,y,a)=>G(x,y,1,a,()=>{
 box('#3781be',-15,-15,30,30,5);box('#80eeff',-14,-15,27,25,4)
 P('#d9ffff',-13,8,-13,-13,9,-13)
 L('white',2,-8,-4,-3,-9)
 })
 const press=E(t,6.18,6.52)-E(t,6.64,6.98)
 const shake=(E(t,7,7.15)-E(t,7.93,8.1))*Math.sin(63*t)*4+8*pulse(8.42)-7*pulse(8.68)
 function machine(){
 G(shake,0,1,0,()=>{
 O('#53639e',686,453,183,17)
 box(ink,552,39,300,416,17);box('#8d2552',579,46,267,394,13)
 box('#e9444b',559,45,251,395,14);box('#ff785b',567,49,6,378)
 box(ink,582,69,203,119);box(t>=6.52&&t<9.9?'#ffbf57':'#ffc889',588,75,191,107)
 for(let i=0;i<11;i++)P('#fff0bc',683,138,594+i*16,75,601+i*16,75)
 O('#c45543',685,164,58,8);O('#fff6de',719,133,23);O('#bc5935',719,133,14)
 box('#fff6de',643,115,74,49,17);O('#773750',680,116,37,8)
 for(let i=-1;i<=1;i++)L('white',4,680+i*15,104,676+i*15,96,682+i*15,87)
 box('#972548',582,199,66,34);box(ink,589,209,52,10)
 box('#b42648',660,201,122,91)
 for(let i=0;i<9;i++)box(i===4&&t>6.5?gold:'#f0655c',670+i%3*36,209+Math.floor(i/3)*26,29,19,4)
 O(ink,613,272,32);O('#116375',613,272,26);O(press>.8?gold:'#62ffcb',613+4*press,268+5*press,23)
 P(ink,607,258,622,268,607,278)
 box('#8e2447',580,315,208,109);box(ink,587,320,194,88)
 box('#353363',594,327,180,69)
 B('#161934',642,322,80,26)
 box('#ff8c65',581,402,206,11)
 P(snow,544,65,557,30,609,21,713,33,788,20,845,34,862,60,815,59,809,89,799,57,623,55,611,74,597,55)
 for(let i=0;i<4;i++)L(ink,4,818,335+i*10,836,335+i*10)
 })
 }
 function bird(x,y,a){
 G(x,y,1,a,()=>{
 O('#535283',0,49,65,7)
 for(let i of [-1,1])O('#ff9544',i*19,46,19,7)
 O(ink,0,0,42,51);O('#fff4dd',2,14,34,33)
 for(let i of [-1,1]){
 O(ink,i*40,6,10,28,i*(-.55-.42*Math.sin(t*21)))
 O('white',i*15,-11,15,17);O(ink,i*15+4,-10,8,11);O('white',i*15+6,-14,3)
 }
 P('#ff882c',-12,-1,22,-1,6,14);P(gold,-12,-1,5,-8,22,-1)
 box('#fc4958',-42,-50,83,15);O('#fc4958',0,-49,33,19);O(snow,-9,-68,11)
 })
 }
 const hand=(x,y,item)=>G(x,y,1,0,()=>{
 L(ink,38,-160,69,-34,13);L('#209fab',31,-160,69,-34,13);L('#93eadb',6,-49,1,-37,28)
 O(ink,-20,11,26,17);L('#544475',11,-28,6,-3,0)
 if(item)coin(0,-5)
 O(ink,-11,10,11,8)
 })
 const hero=(view,x,y,extra)=>actor(c,{x,y,t,view,chest:view/3,gaze:.8,blink:pulse(1.69)+pulse(8.67)+pulse(12.32)+pulse(16.55),...extra})
 function shot(x,y,z,a,fn){G(480,270,z,a,()=>G(-x,-y,1,0,fn))}
 if(t<2.22){
 shot(416,245,2.25+.36*E(t,0,1.3),-.04,()=>{
 let lift=E(t,.16,.71)
 hero(1,370,350,{dip:1.6*Math.sin(24*t),nod:4,alarm:.22,target:[431,300-43*lift]})
 coin(438,285-43*lift)
 })
 }else if(t<4.1){
 shot(515,250,1+.18*E(t,2.2,4.1),0,()=>{
 machine();hero(3,407,340,{lean:.12,smile:E(t,2.4,3),target:[474,268]});coin(481,253)
 })
 }else if(t<5.25){
 shot(594,215,3.8,-.13,()=>{
 machine();let u=E(t,4.14,4.61)
 hand(529+85*u-64*E(t,4.72,5.25),220,t<4.61)
 })
 }else if(t<7){
 shot(521,250,1.93+.26*press,.035,()=>{
 machine();hero(2,523+22*press,346,{lean:.02+.06*press,dip:5*press,smile:.8,target:[542+74*press,307-34*press]})
 })
 }else if(t<8.22){
 shot(574,246,1.12,-.045,()=>{
 machine();hero(3,413,340,{lean:.28-.31*E(t,7.23,7.6),alarm:E(t,7.2,7.6),target:[475,248]})
 })
 }else if(t<9.77){
 shot(406,211,3.3+.38*E(t,8.4,9),0,()=>{
 hero(0,406,340,{alarm:1-E(t,8.98,9.54),dip:-9*(pulse(8.42)+pulse(8.68)),gaze:1-E(t,9.1,9.4),nod:7*E(t,9,9.55)})
 })
 }else if(t<12.54){
 let u=E(t,10.43,11.38)
 shot(687-180*u,387+44*u,2.68,-.032,()=>{
 machine()
 if(t>9.92)cube(681-177*u,343+44*Math.min(1,((t-9.92)/.51)**2)+46*u-22*pulse(10.64)-8*pulse(10.89),.45*Math.sin(u*6.28))
 })
 }else if(t<14.22){
 let u=E(t,12.55,13.52),hop=pulse(13.69,.13)
 shot(474,401,2.1,0,()=>{
 machine();if(t<13.52)cube(504,433,0)
 bird(203+289*u,398-23*hop+6*pulse(13.5),.38*u-.39*E(t,13.5,13.8))
 if(t>=13.52)cube(501,409-23*hop,0)
 })
 }else if(t>=15.65&&t<16.87){
 shot(346,220,3.05+.18*E(t,15.65,16.87),0,()=>{
 hero(0,346,345,{gaze:.9,blink:.58*(1-E(t,15.65,16.15))+pulse(16.45),nod:4,smile:E(t,16.55,16.87),target:[390,259]})
 })
 }else{
 let hop=16*(pulse(16.98)+pulse(17.19))
 shot(467,285,1.24-.21*E(t,14.22,15.2),0,()=>{
 machine();hero(1,337,339,{nod:8,lean:.1,blink:pulse(16.45)+.58*(1-E(t,15.5,16.3)),smile:E(t,16.55,17.26),target:[385,304-47*E(t,15.4,16)]})
 bird(492,398-hop,.07*Math.sin(t*9));cube(501,409-hop,0)
 })
 }
 for(let i=0;i<112;i++)O('#ffffffad',1080-(i*87+t*(38+i%62))%1110,(i*53+t*(26+i%47))%550,1+i%4*.53)
}
