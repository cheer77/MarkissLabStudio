// Markiss • tabby scientist. Rig origin at the sole line, +x to screen right.
// Receives the drawing helpers from the host, so the model has no world/camera assumptions.
const {sin,cos,PI,abs,max,min,hypot}=Math;
module.exports=function makeMarkiss(api){
const {move,back,save,line,d,oval,fade,grad,finShape,E,bell,ramp,mix,loc,elbow}=api;
const k='#211d35',fur='#bc8b6a',light='#eab789',bars='#593b3a',soft='#fff0d9',white='#fffcf4',coat='#ede7ec',shade='#b3afc9',pants='#383151',yolk='#ffbf27',green='#affe3a',red='#f05b42';
function eyes(t,side,shock,look,smug,blink){
 move(21*side,-6);
 const tilt=.105*smug+.03-.1*shock;
 const up=mix(3,-10,shock)+3*blink,bot=mix(10,14,shock)-6*blink;
 const v=min(.99,blink);
 move(0,0,-side*tilt);
 if(blink<.89){
 const path='M-17 '+(up-2)+' Q0 '+(up-6-5*shock)+' 17 '+(up-2)+' C17 '+(bot+5)+' -16 '+(bot+5)+' -17 '+(up-2)+'Z';
 d(path,soft);
 save();api.clip(path);
 const cx=look*6,cy=2+2.6*smug-shock*3;
 oval(cx,cy,10.6,11.1,'#93bf35',bars,1.3);
 oval(cx,cy+3,8.5,6.8,green);
 oval(cx,cy,4.5-2*shock,7.4,k);
 oval(cx-2.8,cy-3,2.1,2.1,white);back();d(path,null,k,2.4);
 d('M-18 '+(up-2)+' Q0 '+(up-6-5*shock)+' 18 '+(up-2),null,k,3.8);
 }else d('M-15 3 Q0 8 15 3',null,k,3.5);
 let browY=-6-11*shock-4*smug*(side>0?1:0);
 move(0,browY,side*(shock*.31-.12));d('M-15 -1 Q-7 -5 5 -4 L14 -3 Q18 -1 14 1 Q4 1 -11 2Z',bars);back();
 back();back()
}
function head(t,shock,smug,look,hustle,fin=false){
 const blink=bell((t+1.25)%3.73,2.1,.07);
 if(fin){move(0,-38,-.04,.61);finShape();back()}
 
 for(let side of [-1,1]){
 move(36*side,-23,side*(.14+.52*shock+.12*sin(14*t)*hustle));
 api.flip(side);
 d('M-28 0 Q-10 -25 6 -40 Q14 -48 17 -38 Q24 -14 14 11 Z',fur,k,4);
 d('M-11 -8 Q0 -26 11 -33 Q15 -20 11 2 Z','#f28475',bars,1.9);
 d('M-2 -10 L6 -15 5 -8 12 -11 7 -1Z',soft);back()
 }
 d('M-53 -13 C-44 -48 -17 -45 0 -45 Q42 -46 53 -12 L62 -4 L56 -3 Q64 5 64 12 L59 10 Q63 19 67 21 Q48 46 2 47 Q-42 47 -65 21 L-58 18 L-63 7 L-57 8 L-63 -4 L-56 -3Z',grad(-45,92,light,fur,'#947064'),k,4.1);
 d('M-46 17 Q-39 9 -20 9 Q-5 3 0 7 Q19 2 32 12 Q50 11 54 23 Q34 43 2 44 Q-37 43 -53 23Z','#e7c4a4');
 // forehead M and cheek stripes
 d('M-29 -31 Q-18 -26 -12 -15 Q-10 -23 -9 -28 Q-3 -18 0 -16 Q5 -19 9 -29 Q13 -21 12 -15 Q20 -26 28 -31 L17 -34 13 -30 10 -36 2 -35 0 -30 -4 -36 -13 -34 -14 -29 -19 -34Z',bars);
 for(let side of [-1,1]){
 move(0,0);api.flip(side);
 d('M52 -10 L41 -4 57 -4 55 -1 43 4 59 7 61 12 39 11 58 22 49 26 36 17 42 30 33 23 36 31 29 24 31 15 42 8 39 -5Z',bars);
 d('M-1 -41 Q28 -43 45 -33 L48 -24 Q24 -29 -1 -30Z',red,k,2.4);
 d('M0 -39 Q20 -38 35 -34 L0 -36Z','#ffb478');back()
 }
 line([[0,-40],[0,-31]],red,4);
 move(look*2,0);
 eyes(t,-1,shock,look,smug,blink);eyes(t,1,shock,look,smug,blink);
 oval(-10,17,17,10,soft);oval(10,17,17,10,soft);
 d('M-8 9 Q-6 4 0 5 Q6 4 8 9 Q9 12 0 16 Q-9 12 -8 9Z','#ff7e70',k,2.3);
 line([[-4,8],[0,7]],'#ffd4ad',1.5);
 for(let side of [-1,1]){
 for(let j=0;j<3;j++){
 let a=side*(21+j*2);line([[a,15+j*3],[side*(47+2*j),14+j*6],[side*(76-j*4),8+j*11]],k,2.15);
 oval(side*(13+5*(j%2)),14+3*j,1.2,1.2,bars)}
 }
 line([[0,16],[0,20]],k,2);
 if(shock>.28){
 oval(1,26,4.3+3*shock,2+6*shock,k);oval(1,30,3.6,1.6,'#ed7971')
 }else{
 d('M-12 22 Q-5 25 0 20 Q 8 '+(26+smug*3)+' 21 '+(22-smug*6),null,k,2.5);
 if(smug>.3){save();fade(smug);d('M10 24 L16 22 14 28Z',white,k,1.2);back()}
 }
 back()
}
function tail(t,shock,sprint){
 let pts=[[-24,-54]],angle=PI-.16;
 for(let j=1;j<=23;j++){
 let u=j/23;
 angle=PI-.19+1.93*u*u+.26*sin(5*t-4*u)*u+.52*shock*u-.30*sprint*u+.18*sin(11*t-4*u)*sprint;
 let p=pts.at(-1);pts.push([p[0]+6.2*cos(angle),p[1]+7.5*sin(angle)])
 }
 line(pts,k,29);line(pts,fur,22);
 for(let i=3;i<22;i+=5)line(pts.slice(i,i+2),bars,22);
 line(pts.slice(21),soft,20)
}
function paw(arm,open){
 const {end,side,w,wrist}=arm
 move(...end,Math.sin(wrist)*.86+arm.twist)
 api.flip(side)
 oval(0,0,13,14,light,k,3)
 for(let j=-1;j<=1;j++){
   move(7*j,5,j*open*.36)
   oval(0,3+open*(j?4:7),5.2,6+open*2,soft,bars,1.8);back()
 }
 oval(-10,1-7*w,6,8,light,k,2.2)
 if(open>.38)oval(0,0,6,4.6,'#eb867e')
 back()
}
function sleeve({root:a,joint:e,end:b}){
 let q=[e[0]*.35+a[0]*.65,e[1]*.35+a[1]*.65];
 let wrist=[.32*b[0]+.68*e[0],.32*b[1]+.68*e[1]];
 line([a,e,b],k,22);line([e,b],fur,16);line([wrist,[(e[0]+b[0])/2,(e[1]+b[1])/2]],bars,16);
 line([a,e],k,27);line([a,e],coat,20);line([q,e],white,12);
 oval(e[0],e[1],11,10,shade,k,2.4);
}
function shoe(x,y,side){
 move(x,y);api.flip(side);
 d('M-12 -24 L11 -24 L13 -14 Q25 -11 24 -1 Q22 3 -12 2Z',shade,k,3.3);
 d('M-12 -20 L9 -20 L15 -10 L-12 -6Z',pants);line([[-10,-2],[21,-2]],white,3);line([[-1,-16],[7,-16]],yolk,3.3);line([[1,-12],[10,-12]],white,2);back()
}
function coatBody(t){
 d('M-30 -113 Q-10 -124 30 -113 L37 -35 Q0 -28 -38 -34Z',pants,k,3.5);
 for(let a=0;a<3;a++)oval(0,-92,12,4.2,null,yolk,1.65,a*PI/3);oval(0,-92,2.5,2.5,yolk);
 for(let j of [-1,1]){
 move(0,0);api.flip(j);
 d('M13 -121 L32 -113 Q28 -72 40 -35 L11 -31 L14 -77 8 -103Z',coat,k,3);
 d('M30 -104 L33 -68 37 -38 31 -38Z',shade);
 d('M12 -123 L30 -115 20 -107 26 -101 14 -76 9 -105Z',white,k,2.4);
 if(j<0){
 for(let q=0;q<3;q++){line([[20+q*4,-58],[19+q*4,-71+q*2]],[red,'#3698a2',yolk][q],3)}
 }
 d('M16 -61 L32 -62 L33 -49 Q29 -45 17 -48Z',white,'#615773',1.7);
 back()
 }
}
function cat(x,y,t,z=1,o={}){
 const {run=0,fear=0,grin=0,look=1,tilt=0,face=1,jump=0,clock=t,fall=0,open=0}=o
 const pose=require('./pose.cjs')({...o,clock})
 const {arms,rot,press}=pose,phase=clock*2*PI/.45
 move(x,y,0,z);api.flip(face)
 move(0,-52+press,rot);move(0,52);tail(t,fear,run);back();back()
 for(let j of [-1,1]){
    let stride=cos(phase)*j, fly=run*Math.max(0,stride)
    const a=[j*15,-49+press],b=[j*21+sin(phase)*run*j*22+jump*j*15,-12-22*fly-15*jump*(1+j*.53)]
    const q=elbow(a,b,24,24,-1)
    line([a,q,b],k,22);line([a,q,b],pants,15)
    move(b[0],b[1]+10,fly*.63-j*.2*jump);shoe(0,0,run>.4?1:j);back()
 }
 sleeve(arms[0])
 move(0,-52+press,rot);move(0,52)
 coatBody(t)
 move(1,-159,tilt-.5*rot);head(t,fear,grin,look,run);back()
 back();back()
 sleeve(arms[1])
 for(const arm of arms)paw(arm,Math.min(1,open+fear*.48+fall*.4)*(1-arm.w))
 back()
 return pose
}
Object.assign(cat,{head,tail,coatBody,shoe})
return cat
}
