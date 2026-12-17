const {sin,cos,PI}=Math
const M=require('../../../core/adventure/motion.cjs')
const C=require('./cues.json')
const ink='#19344a',aqua='#18a99f',ice='#ddf9ee',amber='#ffb322',orange='#ef553b'
module.exports=function laboratory(c,p){
 const {box,oval,line,grad,d,move,back,fade}=p
 const bar=(x,y,X,Y,col,w)=>line([[x,y],[X,Y]],col,w)
 function bolt(x,y){oval(x,y,5,5,ink);bar(x-2,y+2,x+2,y-2,'#90aeb7',2)}
 function backdrop(dx){
   box(-400,-820,2400,1050,0,grad(-610,650,'#a8d7dc','#eff5e2','#b1d6d3'))
   move(dx,0)
   for(let j=-1;j<5;j++){
     let x=325*j
     box(x,-594,302,355,20,'#ffffed','#90bfc3',8)
     box(x+11,-581,280,328,14,grad(-574,350,'#54bace','#93dee3','#ffe8b1'))
     for(let q=0;q<7;q++){
       let h=24+55*(1+sin(q*14+j))
       box(x+13+q*39,-253-h,39,h,2,'#80bec6')
       for(let r=1;r<h/15;r++)bar(x+20+q*39,-254-r*15,x+36+q*39,-254-r*15,'#afdbcb',5)
     }
     for(const i of [63,112,216]){
       oval(x+i,-454+13*j,45,11,'#ffffff90');oval(x+i-6,-462+13*j,23,17,'#ffffff90')
     }
     d('M'+(x+43)+' -256l144 -322h40L83 -256Z','#ffffff41')
     box(x+141,-584,12,339,0,'#eaf6e7');box(x+8,-418,284,10,0,'#eaf6e7')
   }
   back()
   box(-400,-248,2400,20,3,'#87b6bd');box(-400,-249,2300,7,0,'#f9ffec')
   box(-400,-224,2300,165,0,grad(-224,173,'#b3d4d0','#ecf4da'))
   for(let x=-280;x<1570;x+=218){
     bar(x,-214,x,-100,'#adceca',2);box(x+10,-211,62,7,3,'#c7e1d4')
   }
   for(let x of [51,650,1220]){
     box(x-109,-543,218,23,11,'#468495');box(x-98,-526,196,10,5,'#ffffed')
   }
   box(-400,-91,2400,41,5,'#669ba3');box(-400,-91,2400,9,3,'#d7f0dc')
   box(-400,-63,2400,580,0,grad(-60,290,'#c9e6d9','#93c5c6','#457689'))
   for(let i=-6;i<8;i++){let x=i*150+620;bar(x,-62,x+i*310,390,'#72a5b280',2)}
   for(let y of [-30,13,91,224]){
     bar(-400,y,1800,y,'#729ca7',2);bar(-400,y+2,1800,y+2,'#e6f4de',2)
   }
   box(-400,58,2100,21,0,'#396477')
   for(let j=-9;j<39;j++)d('M'+(j*45)+' 59h23l-13 18h-23Z','#ffc346')
   box(-400,80,2100,12,0,'#e9fff0')
   for(let x of [0,1140]){
     move(x,0)
     for(let u of [0,38]){bar(u,-520,u,-94,'#518293',27);bar(u-4,-520,u-4,-94,'#aacbc7',12);for(let y of [-470,-265,-125])box(u-17,y,34,13,3,'#45697e')}
     back()
   }
 }
 function rail(){
   box(236,-10,70,14,4,ink);box(246,-15,49,11,3,'#498497',ink,3)
   line([[271,-13],[271,-91],[170,-91],[170,-8]],ink,24)
   line([[271,-13],[271,-91],[170,-91],[170,-8]],amber,16)
   line([[267,-19],[267,-95],[167,-95],[167,-16]],'#ffe48c',4)
   for(let i=0;i<5;i++)bar(184+16*i,-98,179+16*i,-84,ink,6)
   box(148,-9,45,13,4,ink)
 }
 function paper(x,y,r,z=1){
   move(x,y,r,z);d('M-29 -33 Q-6 -45 31 -34 L26 32 Q2 26 -31 36Z','#fffcef','#466477',3)
   box(-21,-25,19,6,1,aqua)
   for(let j=0;j<4;j++)bar(-21,-9+8*j,15-6*(j%2),-9+8*j,'#98b7ba',3)
   d('M12 30L26 32L27 17Z','#bbded7');back()
 }
 function gear(m){
   const {f,t,wind,latch,pin,knob}=m
   const S=(a,b)=>M.ease(f,a,b),shut=S(509,C.slam)
   box(811,-275,305,276,24,'#34647a',ink,6)
   box(787,-48,353,53,12,'#38667a',ink,6)
   box(797,-42,333,22,6,'#82adb9')
   for(let i=0;i<8;i++)box(874+i*21,-38,12,18,3,ink)
   box(804,-185,37,164,9,'#73a7b3',ink,5)
   move(963,-193)
   for(let [r,col] of [[169,ink],[162,'#91bac6'],[153,'#f5fff3'],[144,'#4e8899'],[136,ink],[129,'#1b475d']])oval(0,0,r,r,col)
   const phase=2*PI*(.12*t+1.4*Math.max(0,Math.min(t,17.5)-1.4))
   for(let i=0;i<8;i++){
     move(0,0,phase+i*PI/4)
     d('M-14 -14 Q-59 -52 -35 -112 Q-12 -126 24 -118 Q57 -103 25 -78 Q1 -49 10 -24 Z','#5490a3',ink,3)
     d('M-32 -110 Q-20 -123 16 -116 Q-28 -99 -33 -52Z','#84c7c7');back()
   }
   for(let j=1;j<=6;j++)oval(0,0,j*20,j*20,null,'#142d41',4)
   for(let i=0;i<12;i++){
     move(0,0,i*PI/6);bar(0,-20,0,-133,ink,5);bolt(0,-148);back()
   }
   oval(0,0,34,34,'#1a394f',ink,4);oval(0,0,20,20,wind>.1?orange:aqua,ink,3)
   bar(-9,0,10,0,'#fffae0',4);back()
   // Hinge on the right, retaining linkage behind the red release.
   line([[819,-88],[844,-61],[1113,-61],[1113,-168]],ink,11)
   line([[819,-88],[844,-61],[1113,-61],[1113,-168]],'#acc6c4',5)
   box(808,-118,52,61,9,ink);box(814,-111,40,47,5,'#ffbb34')
   bar(832,-102,...pin,ink,15);oval(...pin,13,13,orange,ink,4);oval(pin[0]-3,pin[1]-4,5,4,'#ffae84')
   // A reflection carries the eye from the sheet to the safety pin.
   if(f>=392&&f<413){
     const u=sin(PI*(f-392)/21)
     move(pin[0]+7,pin[1]-10,.3*u,.05+u)
     d('M0 -21 Q1 -2 17 0 Q1 1 0 21 Q-1 1 -17 0 Q-1 -2 0 -21','#fffadb')
     back()
   }
   move(1122,-193);const q=1.69-1.69*shut
   c.scale(cos(q),1)
   oval(-158,0,159,165,'#e7a42a',ink,9)
   oval(-158,0,144,148,amber,ink,5)
   oval(-158,0,118,123,'#ffcd54','#ffe397',8)
   d('M-220 57 L-158 -62 L-96 57Z',ink)
   box(-166,-15,16,40,6,amber);oval(-158,40,8,8,amber);back()
   box(1108,-254,25,118,9,'#74a7b0',ink,5)
   for(const a of [-239,-161])box(1101,a,40,16,5,amber,ink,3)
   const sheet=S(44,C.paper),drop=M.clip((f-C.slam)/25)
   const paperX=630+316*sheet-71*drop
   paper(paperX,-36-162*sheet-133*sin(PI*sheet)+175*drop*drop,.16+sheet*PI*2-.19*sheet+drop*1.6)
   // Low console keeps the reach readable.
   box(699,-66,18,65,6,'#639ca2',ink,4)
   bar(693,-60,723,-60,ink,20);bar(693,-60,723,-60,amber,12)
   if(f<95){
   move(20+580*S(64,95),0,0,Math.max(.001,1-S(64,95)))
   box(556,-70,48,69,6,'#3f7791',ink,4)
   box(545,-12,71,15,4,ink)
   oval(565,-60,29,26,'#d7ece3',ink,5);oval(565,-60,19,18,'#438399',ink,3)
   line([[565,-60],[knob[0]-20,knob[1]]],ink,12);line([[565,-60],[knob[0]-20,knob[1]]],'#9fbac0',5)
   oval(knob[0]-20,knob[1],15,15,orange,ink,4);oval(knob[0]-24,knob[1]-5,5,4,'#ffcb94')
   for(let j=0;j<3;j++)box(562+j*11,-25,8,8,2,m.lever*3>j?'#ff643a':'#122f45')
   back()}
   if(wind){
     move(0,0);fade(wind*.72)
     for(let i=0;i<15;i++){
       let u=((f+i*23)%32)/32,x=116+710*u,y=-50-(i*71)%238
       move(x,y+(y+196)*(-u*.52));fade(sin(u*PI))
       d('M0 0 q30 -5 76 0 q-40 4 -76 0','#fff');back()
     }
     back()
   }
   if(f<73)paper(324+630*S(49,72),-11-195*S(49,72)-34*M.leap((f-49)/23,1),1.5+f*.08,.42)
 }
 return {backdrop,rail,gear}
}
