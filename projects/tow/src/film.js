function paint(c,f){
 const t=f/30,{draw,ease:E}=LoreActing,{arc,effort,shot}=LoreDirection
 const {oval:O,line:L,path:P,group:G}=draw(c)
 const ink='#151932',foam='#cefff7',red='#ff543f',orange='#ffa743',gold='#ffdf77',cream='#fff0cc',blue='#247496'
 const B=(col,...p)=>{c.fillStyle=col;c.fillRect(...p)}
 const beat=(n,w=4)=>Math.exp(-(((f-n)/w)**2))
 const sea=350+5*Math.sin(t*3),sun=E(t,25,40)
 const sky=c.createLinearGradient(0,0,0,390)
 ;['#493e83','#ff7969','#ffda86'].forEach((col,i)=>sky.addColorStop(i/2,col))
 B(sky,0,0,960,540);O('#ffeaa0',710,166,96)
 for(let i=0;i<12;i++)O('#ffd0a155',(i*367+t*4)%1250-120,33+i*16,121,3+i%4)
 function block(x,y,w,col,i){
 B(col,x,y,w,520);B('#21163840',x,y,w*.23,520)
 B(col,x+8,y-22,13,22);L(col,2,x+18,y,x+18,y-53)
 B('#ffbd86',x-3,y,w+4,3)
 for(let k=0;k<4;k++)for(let m=0;m<8;m++)B((m*3+i*k)%7?'#ffffff21':gold,x+6+k*w/4,y+12+m*29,w*.135,17)
 }
 for(let j=0;j<2;j++)for(let i=0;i<17;i++){
 let x=i*84-201-(t*(j+1)*3)%84
 block(x,132+j*76+Math.sin(i*37+j)*80,81,j?'#514876':'#ad6684',i)
 }
 for(let i=0;i<2;i++)L('#31274c',3,-20,72+i*11,254,134+i*11,598,147+i*11,1000,25+i*11)
 function water(y){
 B('#28678b',-900,y,2800,800)
 for(let i=0;i<105;i++){
 let x=(i*173+t*(18+i%22))%1650-356,Y=y+((i*71)%333)+4*Math.sin(i+t*4)
 P(x>580&&x<800?'#ffa877':i%4?'#4297ac':'#79c9c4',x,Y,x+93,Y-4,x+125,Y,x+42,Y+3)
 }
 }
 water(sea)
 function rope(x,y,X,Y,sag=0){
 for(let [color,w] of [[ink,9],[gold,5]]){
 c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+X)/2,(y+Y)/2+sag,X,Y);c.strokeStyle=color;c.lineWidth=w;c.stroke()
 }}
 function pup(x,y,s,a=0,happy=0){
 G(x,y,s,a,()=>{
 L(orange,18,29,25,54+9*Math.sin(t*15),7)
 O(ink,0,23,41,38);O(orange,0,23,38,35)
 L(red,19,-29,24,28,24);L(gold,5,-29,21,28,21)
 for(let i of [-1,1]){
 O(cream,i*24,51,13,8)
 P(ink,i*48,-10,i*43,-73,i*9,-37)
 P(orange,i*45,-13,i*41,-66,i*12,-36)
 P('#b34849',i*40,-27,i*38,-54,i*23,-34)
 }
 O(ink,0,-12,49,41);O(orange,0,-12,46,38)
 P(cream,-16,0,0,-45,15,0)
 for(let i of [-1,1]){
 O(cream,i*13,8,21,16)
 O(ink,i*22,-12,6,9-7*happy);O(cream,i*22-1,-15,2*(1-happy))
 L(ink,3,i*16,-24,i*25,-27)
 }
 if(happy>.4)O('#fc6c70',0,19,7,10)
 O(ink,0,0,11,7);L(ink,2,-9,10,0,7,9,10)
 }) }
 function raft(x,y,s,fn){
 G(x,y,s,.035*Math.sin(t*3),()=>{
 O(ink,0,-4,150,29);O('#415375',0,-9,137,19);fn()
 L(ink,52,-135,1,122,1,151,-17);L(orange,43,-135,0,122,0,151,-18)
 L(gold,6,-139,-13,110,-13)
 for(let i of [-99,74])B('#993951',i,-20,15,41)
 L(foam,6,-177,22,-129,17,-96,25,56,22,157,12)
 }) }
 function tug(x,y,s){
 G(x,y,s,0,()=>{
 B(ink,-69,-109,124,94);B(cream,-64,-103,114,65);B(blue,-53,-96,91,39)
 L(ink,7,-4,-99,-4,-52);L(red,12,-82,-110,58,-110)
 L(ink,5,-19,-117,-19,-162);P(red,-18,-162,-65,-150,-19,-139)
 O(gold,-19,-163,6+beat(350)*6+beat(1024)*6)
 P(ink,-132,-62,142,-62,89,6,-100,6);P(red,-124,-56,128,-56,102,-25,-111,-25)
 for(let i of [-78,0,78]){O(ink,i,-32,20);O(blue,i,-32,10)}
 for(let j=0;j<7;j++)O(foam,-121-j*24,3+6*Math.sin(j+t*9),26,5+j%3)
 }) }
 function stairs(){
 for(let i=0;i<3;i++){B('#383357',-150,287+i*42,519+i*52,260);B('#ce7080',-150,287+i*42,519+i*52,11);B(gold,270+i*52,287+i*42,98,4)}
 }
 function lead(actor,x,y,extra={}){
 actor({x,y,t,chest:.52,gaze:.8,blink:beat(63)+beat(331)+beat(441)+beat(693)+beat(964)+beat(1163)+beat(1261),...extra})
 }
 const cut=(...args)=>shot(c,...args)
 const bob=5*Math.sin(4*t),rise=E(f,185,253)
 if(f<45){
 cut(0,570+f*3,290,1.56,-.055,()=>tug(470+f*6,sea+bob,1.18))
 }else if(f<96){
 cut(2,340,185,2.13+.45*E(f,45,95),0,A=>lead(A,329,309,{alarm:E(f,45,55),target:[390,222]}))
 }else if(f<182){
 cut(3,492,217,.93,0,A=>{
 stairs();lead(A,286,178,{lean:.17});tug(640+2*(f-96),sea,.53)
 L(ink,8,548,370,548,168);B('#342e50',521,141,54,132)
 for(let i=0;i<3;i++)O([red,'#865753','#2d6264'][i],548,166+i*40,15)
 water(397+4*Math.sin(t*4))
 })
 }else if(f<262){
 cut(3,340,304-rise*45,1.84,.045,A=>{
 stairs();lead(A,285,178,{dip:12*rise,shift:-15*rise});water(391-95*rise+bob)
 })
 }else if(f<350){
 let u=effort(f,262,282,308)
 cut(2,354,192,1.56+.64*E(f,306,347),-.025,A=>{
 lead(A,345,300,{shift:12*u,alarm:1,lean:.1*u,target:[312+23*Math.sin(t*15)*u,264-108*u],grip:[383,241-66*u]})
 })
 }else if(f<451){
 cut(-1,470,205,3.04,0,A=>lead(A,474,335,{chest:-.3,alarm:.1+.79*beat(363,12),gaze:1-2*E(f,350,358),nod:5*E(f,383,423)}))
 }else if(f<550){
 cut(0,604,256,1+.84*E(f,454,540),0,()=>{
 block(473,310,410,ink,6);pup(622,253,1.08,-.13+.22*E(f,494,519));rope(621,262,905,367,84)
 })
 }else if(f<630){
 const u=Math.max(0,Math.min(1,(f-cues.drop)/20))
 cut(0,624,262+71*u,1.84,0,()=>{
 block(505,311,360,ink,4);pup(622,254,1,0,E(f,580,598))
 rope(621-152*u,264+104*u*u,902,362,59);water(369+bob)
 })
 }else if(f<722){
 cut(0,372,205,2.64,0,A=>lead(A,372,330,{gaze:0,chest:0,nod:9*E(f,637,690),alarm:.17*(1-E(f,636,653)),target:[322,255-44*E(f,651,672)]}))
 }else if(f<829){
 let u=E(f,722,827)
 cut(0,594-32*u,330,1.43-.29*u,0,()=>{
 block(753,305,245,ink,8);pup(798,250,1,-.28+.17*Math.sin(t*7))
 rope(799,258,245+369*u,373+bob,60*(1-u))
 raft(115+369*u,378+bob,.97,()=>{})
 })
 }else if(f<888){
 let u=effort(f,830,cues.grab,871),pull=E(f,855,887)
 cut(2,366,158,1.48,.04,A=>{
 stairs()
 let X=363+16*u-46*pull,Y=169-15*u+13*pull
 rope(X,Y,720,285,73*(1-u))
 lead(A,299,178,{shift:24*u-43*pull,dip:20*u,lean:.34*u-.55*pull,alarm:.58,target:[X-47*(1-Math.min(1,u)),Y],grip:[X+12,Y+3]})
 })
 }else if(f<955){
 let u=Math.min(1,(f-888)/(cues.land-888)),[x,y]=arc([309,179],[516,282],u,88)
 cut(3,469,170,.94,-.04,A=>{
 stairs();water(328+bob)
 raft(563,385+bob+14*beat(918),1,()=>{
 lead(A,x-563,y-385-bob,{lean:.32-.42*u,alarm:1-u,dip:23*beat(918),target:[x-513,y-439-bob]})
 })
 })
 }else if(f<1000){
 const u=Math.min(1,Math.max(0,(f-962)/26)),[X,Y]=arc([790,249],[623,327],u,105)
 cut(2,625,243,1.24,0,A=>{
 block(741,305,330,ink,8)
 water(350+bob)
 raft(563,385+bob+9*beat(988),1,()=>lead(A,-47,-103,{alarm:beat(981,10),target:[10,-161]}))
 pup(X,Y+bob*u+9*beat(988),1,-.28*Math.sin(u*Math.PI),1)
 })
 }else if(f<1030){
 cut(1,438,225,2.38,0,A=>lead(A,432,354+bob,{smile:1-E(f,984,1010),gaze:.2+.8*E(f,987,1001),alarm:E(f,1002,1028)}))
 }else if(f<1165){
 let u=E(f,1030,1100),d=(f-1030)*1.12
 cut(2,751-235*u+d,296,1.78-.9*u,0,A=>{
 tug(762+d,351+bob,.97);rope(657+d,326,434+d,342,17)
 raft(341+d,350-bob,.66,()=>{lead(A,-48,-104,{smile:.68});pup(63,-53,.86,.06,1)})
 rope(236+d,340,143+d,360,17)
 raft(52+d,365+bob,.61,()=>{pup(-40,-53,.89,-.1,1);pup(49,-53,.9,.13,1)})
 })
 }else{
 let u=effort(f,1185,cues.offer,1248)
 cut(2,462,217,1.43+.08*E(f,1218,1284),0,A=>{
 raft(461,383+bob,1.17,()=>{
 const X=-62+75*u,Y=-139+78*u
 lead(A,-83,-98,{lean:.23*u,shift:14*u,smile:E(f,1184,1215),target:[X,Y]})
 pup(65,-58,1.18,-.21*E(f,1190,1230),1-E(f,1222,1232))
 if(f<1245)G(X+22,Y-12,1,.08,()=>{
 L(orange,13,-24,8,25,8);L('#70be60',8,-27,1,26,1);L(red,5,-22,-4,23,-4);L(cream,13,-23,-10,22,-10)
 })
 else for(let j=0;j<7;j++)O(gold,31+Math.sin(j*4)*(f-1245),-84+(f-1245)**2*.15-j*3,2)
 })
 })
 }
 for(let q of cues.splash){
 let u=(f-q)/19
 if(u>=0&&u<1)for(let i=0;i<17;i++)O(foam,440+Math.sin(7*i)*180*u,412-(70+i*5)*4*u*(1-u),4*(1-u))
 }
 for(let i=0;i<85*(1-sun);i++){
 let x=(i*131+t*121)%1010-30,y=(i*73+t*427)%560
 L('#c1f5ff66',1.4,x,y,x+4,y+14)
 }
}
