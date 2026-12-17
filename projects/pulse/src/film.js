function paint(c,t){
 const {actor,ease:E,draw}=LoreActing,{path:P,line:L,oval:O,group:G}=draw(c)
 const ink='#161934',snow='#dcfaff',gold='#ffd589',red='#eb3946'
 const B=(color,...args)=>{c.fillStyle=color;c.fillRect(...args)}
 const run=t>=6&&t<9, brake=E(t,8.35,8.99),travel=440*(t-6)-340*Math.max(0,t-8.35)**2,beat=Math.exp(-95*Math.sin(Math.PI*(t+.35))**2)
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
 function box(open){
 B(ink,-18,0,36,195);B('#a31c49',-80,-80,160,131);O(red,0,-80,80,54);B(red,-80,-80,160,110)
 B(ink,-67,-76,134,91)
 B('#692143',-63,-72,126,83)
 let w=132-99*open
 B(red,-66-45*open,-75,w,89);B(ink,-66-45*open+w*.1,-62,.8*w,15)
 B(gold,-66-45*open,-28,14,12)
 P(snow,-85,-92,-64,-126,-7,-142,60,-129,84,-91,52,-103,44,-81,35,-103,-45,-106)
 for(let i of [-1,1])L(gold,3,i*95,-72,i*(103+beat*12),-79)
 }
 function cat(a){
 O(ink,0,19,31,34);P(ink,-29,0,-28,-36,-8,-21,12,-21,30,-35,28,2)
 O(ink,0,0,31,24);O('#fff0ce',0,11,14,10)
 for(let i of [-1,1]){
 O(gold,i*14,-2,8,1+8*a);O(ink,i*14,-2,4,8*a)
 O(snow,i*20,34,8,6);L(snow,1,i*21,9,i*40,6)
 }
 O('#ff8578',0,7,4,3)
 }
 if(t<2.6){
 let q=E(t,1.35,2.2)
 G(394,290,2.5+.45*E(t,0,.7)+q*.5,-.1+.14*q,()=>actor(c,{x:0,y:117,t,yaw:-.58+1.48*q,chest:.73*E(t,1.6,2.45),alarm:1-E(t,.2,1)+q,gaze:2*E(t,1.18,1.45)-1,blink:Math.exp(-900*(t-1.6)**2)}))
 }else if(t<6){
 G(555,348+110*E(t,4.18,4.68),1.32+.7*E(t,2.6,6)+2*E(t,4.18,4.68)+beat*.04,-.14,()=>{box(0)
 for(let i of [-1,1])O(gold,i*13,-55,4,4*E(t,4.55,4.72)*(1-E(t,5.25,5.38)))
 })
 }else if(run){
 G(198+travel*.18,316,1.16,0,()=>{
 O('#485583',0,109,102,9);actor(c,{x:0,y:0,t,distance:travel,speed:1-brake,lean:.34-.45*brake,dip:14*Math.sin(Math.PI*brake),yaw:.92,chest:.72,gaze:1})
 })
 B(ink,970-travel*1.6%1200,0,47,540)
 }else{
 let pull=E(t,10.43,11.06),jump=E(t,11.72,12.36),close=E(t,12.46,13.43)
 let reach=E(t,9.23,10.22),hold=1-E(t,11,11.58)
 let x=405+45*reach-31*pull,y=316
 let z=1.43+.19*reach+1.92*close
 G(488,280,z,-.05+.1*pull,()=>G(-504+90*close,-242+38*close,1,0,()=>{
 // left hinge reflected so the handle travels toward the hero
 G(581,282,1,0,()=>box(pull))
 let tx=522-45*pull
 actor(c,{x,y,t,lean:.27*reach-.41*pull+.14*jump,dip:12*reach-14*pull+8*Math.sin(jump*3.14),yaw:.79-.72*close,chest:.7-.68*close,smile:E(t,15.95,16.42),gaze:1-close,alarm:E(t,11.6,11.94)-E(t,13.4,14.16),blink:Math.exp(-600*(t-12.4)**2),target:[x-33+(tx-x+33)*reach*hold+40*jump,323-63*reach*hold-47*jump]})
 if(t>11.05)G(579-166*jump,276-24*E(t,11.05,11.5)-74*Math.sin(jump*3.14)+4*Math.sin(6*t),.77*E(t,11.05,11.29)+.17*jump,-.24*Math.sin(jump*3.14),()=>cat(1-E(t,12.3,12.85)+E(t,15.77,15.98)))
 if(jump>.5)G(372,282,E(jump,.5,1),-.4,()=>L('#594777',24,0,0,36,12))
 }))
 }
 for(let i=0;i<190;i++)O('#ffffffad',1100-((i*91+t*(49+i%91))%1150),(i*37+t*(22+i%58))%560,i%7*.54)
}
