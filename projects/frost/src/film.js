function paint(c,t,starts){
const {at,box,dot,line,poly,actor,lamp,snow,ease,ink,red,gold,white}=stageKit(c)
const i=Math.max(0,starts.findLastIndex(x=>x<=t)),s=t-starts[i],u=ease(s/(starts[i+1]-starts[i])),{sin,cos,PI}=Math
function label(text,x,y,size){c.font='900 '+size+'px Arial';c.fillStyle=white;c.fillText(text,x,y)}
function clock(x,y,r){at(x,y,r/100,-.2,()=>{
dot(0,0,110,ink);dot(0,0,97,white);for(let j=0;j<12;j++)at(0,0,1,j*PI/6,()=>box(-3,-93,6,13,ink))
line(ink,8,-42,-23,0,0,9,-65);dot(0,0,9,red)})}
function train(x,y){at(x,y,1,0,()=>{
box(-80,0,1240,188,'#ae2536',40);box(-80,10,1240,145,red,34)
box(-80,120,1240,9,gold)
for(let j=0;j<11;j++){box(j*107-48,28,92,76,ink,12);box(j*107-43,33,82,66,'#ffb457',9);dot(107*j,72,17,ink);dot(107*j,96,27,ink,9)}
dot(1136,120,12,white)})}
let warm=i>=14,day=[2,3,4,5,9,10].includes(i),g=c.createLinearGradient(0,0,0,480)
g.addColorStop(0,warm?'#762b49':day?'#217998':'#0e1936');g.addColorStop(1,warm?'#ffcd70':day?'#fbdaba':'#64c3c6')
box(0,0,960,540,g)
let pan=u*(i===10?320:65)
dot(735-pan*.2,147,84,day?'#fff5ce':'#9edfde')
for(let l=0;l<3;l++)for(let j=0;j<23;j++){
let x=j*78-90-pan*(l+1)*.39,y=253+60*l+sin(j*38+l*12)*85,f=['#659eb0','#356281','#193652'][l]
box(x,y,76,400,f);box(x,y-5,76,7,'#cceaea');line(f,4,x+21,y,x+21,y-30)
for(let k=0;k<4;k++)for(let m=0;m<4;m++)box(x+8+k*17,y+14+m*25,8,14,(j+k+m)%7?'#11213e44':'#a0eeee55')}
poly('#95ccdc',0,358,960,328,960,540,0,540)
for(let j=0;j<19;j++)line('#effffc88',3,j*79-pan,370+j*37%155,j*79-pan+77,366+j*37%155)
let turn=2*ease(s*.85)-1
at(480,270,1.04+u*.08,.028*sin(PI*u)*(i%2?1:-1),()=>{
c.translate(-480,-270)
if(i===0){at(414,527,2.25,0,()=>actor(t,{yaw:turn,carry:s<2,shock:ease(s-1)}))}
if(i===1||i===11||i===12||i===13){
box(-100,-100,1300,800,'#47829e')
for(let j=0;j<8;j++)line('#82c8d7',14,j*200-250,600,j*200+90,-30)
for(let j=0;j<3;j++){let v=(s+3-j*.29)%3;if(v<1){c.globalAlpha=1-v;c.strokeStyle=white;c.lineWidth=5;c.beginPath();c.arc(532,270,180*v,0,7);c.stroke();c.globalAlpha=1}}
if(i>=12){dot(530,250,300*(i===13?1:u),'#fab454',170*(i===13?1:u));if(i===13)train(270+u*100,170)
for(let j=0;j<4;j++)line(ink,17,j*240-50,600,j*240+110,-50)
at(240,430,2,0,()=>actor(t,{bend:1,yaw:1,reach:sin(s*6)*.5+.5}))}
else at(120,380,4,0,()=>actor(t,{shock:1}))}
if(i===2||i===3){
let x=380+u*330
at(x,354,1,0,()=>{poly(ink,-134,-29,139,-29,108,14,-99,14);box(-80,-78,158,50,white);box(-33,-108,35,30,red);for(let j=0;j<6;j++)dot(-62+j*24,-52,8,ink)})
if(i===2)poly('#dcf8ff',-60,350,1120*u,320,910*u,383,1200*u,405,1050*u,560,-60,560)
else at(205,470,1.9,0,()=>actor(t,{yaw:1,wave:1}))}
if(i>=4&&i<=8){
box(0,420,980,150,ink);clock(200,191,202)
if(i===5){box(-80,-80,1200,750,ink);at(338,277,2.1,-.28+u*.48,()=>{box(-58,-80,116,160,'#92d3cc',12);box(-58,-58,116,115,white);dot(0,0,35,'#ff7850');line('#328273',9,0,-28,13,-39)})}
if(i===7){box(-60,-60,1150,680,ink);for(let j=0;j<9;j++){let x=160+73*j;box(x,260,j>=3&&j<6?59:21,23,s*3>j?gold:'#33506a',12)}}
else {at(i===5?670:555,437,i===5?1.98:1.75,0,()=>actor(t,{yaw:i===5?-1:turn,smile:i===5?1:0,carry:i>=6?s<2&&i!==8:null,reach:i>=6?1:0,shock:i===8?1:0}))
if(i===4)for(let j=0;j<12;j++){let x=723+j%4*42,y=376-45*Math.floor(j/4);box(x,y,38,43,white,4);box(x,y+7,38,23,red)}}}
if(i===9||i===10){
lamp(710,352,true)
let v=ease(s/2.5)
at(i===9?225:120+v*500,414,1.43,0,()=>actor(t,{yaw:1,gait:i===10?1:0,run:true,fall:ease(s-1.6)*(i===10),carry:i===9||s<1.6?true:null}))
if(i===10){line(ink,5,600,370,545,400,650,434,630,550);if(s>1.6)at(560+170*ease(s-1.6),340+94*ease(s-1.6),1,s*5,()=>lamp(0,0,s<2.43))}}
if(warm){box(-90,-90,1200,700,'#273451')
for(let j=0;j<6;j++){let x=j*220-100;box(x,0,205,350,'#ffb663',98);line(ink,12,x+100,0,x+100,350)}
train(-90+(i===16?960*u:0),222);box(-60,413,1100,180,ink)
if(i===14)for(let j=0;j<22;j++)at(j*49,410+j%3*24,.6+j%3*.15,0,()=>actor(t+j,{wave:1,coat:['#109693','#874678',red][j%3]}))
else if(i===15){at(336,510,2.23,0,()=>actor(t,{yaw:1,reach:1,coat:'#199e95',smile:1}));at(694,516,2.28,0,()=>actor(t,{yaw:-1,shock:1-u,smile:u}))}
else clock(185,123,83)}
})
if(!warm&&i!==5&&i!==7)snow(t)
if([0,2,9].includes(i))label('DAY '+[30,0,1,0,0,0,0,0,0,29][i],48,67,27)
if(i===1||i===13){c.globalAlpha=ease((s-(starts[i+1]-starts[i])+.32)/.32);box(0,0,960,540,i===1?white:gold);c.globalAlpha=1}
if(i===16){c.globalAlpha=ease(s-2.6);box(0,0,960,540,ink);c.globalAlpha=1}
}
