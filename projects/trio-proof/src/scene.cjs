const {scene}=require('../../../core/adventure/stage.cjs')
exports.create=scene(direct)
exports.direct=direct
function direct(t,a,shot){
 const {cam,room,cat,actor,mouse,cookie,shadow,spark,oval,line,box,move,back,fade,red,blue,snow,k,gold,E,bell,PI,sin,cos,mix}=a
 const S=(a,b)=>E(t,a,b),B=(a,w)=>bell(t,a,w),J=(a,b)=>sin(PI*S(a,b))
 const launch=S(5,6.6), chase=S(5.4,6.8)*(1-S(11.25,12.6))
 const ramp=(t,d)=>t<=0?0:t<d?t*t/(2*d):t-d/2
 const distance=325*(ramp(t-5.4,1.4)-ramp(t-11.25,1.35))
 const hop=J(9.7,11.02), stumble=J(11.8,12.85), brake=S(11.3,12.25)
 const grasp=S(12.1,12.88)*(1-S(17.6,18.02)), anchor=S(11.4,12.18)*(1-S(18.78,19.55))
 const strain=S(13,14.4)*(1-S(17.3,18.3)),tug=B(14.55,.29)+B(16.33,.26)
 const kick=S(17.48,18.25),bounce=J(17.51,18.74)
 const wind=S(2.2,3.18)*(1-S(4.65,5.04)),turn=PI*(S(3.21,3.75)+S(3.96,4.52))
 const hit=B(18.76,.14),hat=B(22,.13),panic=S(5,5.35)*(1-S(18.7,19.6))
 const cx=520,cy=-122*hop
 const slip=S(12.15,13.4)*(1-kick)
 const mx=650+103*launch-51*brake+710*kick+109*slip
 const px=mx+47-61*launch-24*brake-710*kick-109*slip+10*strain
 const py=-72-34*stumble+19*brake+53*S(17.75,18.76)+26*slip-13*slip*tug-26*bounce
 const key=[mx-39.34+5.9*cos(turn),-101.66+1.45*cos(turn)],left=[-81,-88+7*tug],right=[85,-131+36*brake+11*strain+19*slip-13*tug-35*bounce+26*kick]
 // While Pip is on the mouse his wrist is above the shoulder of his rescuer.
 right[1]-=36*brake*(1-kick)
 const kitX=356,kitY=-65*J(10.47,11.42)
 const drawRing=(x,y)=>{oval(x,y,31,31,'#eb9e39',k,5);oval(x-3,y-3,24,24,'#ffd57d');oval(x,y,12,12,'#8e4e41',k,3)}
 const [x,y,z]=shot.wide
 cam(x,y,z*(1+.035*S(shot.start/30,shot.end/30)),4*hit+3*hat)
 room(distance)
 const ring=1170-870*S(8.9,11.6)
 drawRing(ring,-31)
 drawRing(1349-462*S(10.7,13.4)+130*kick,-31-64*bounce)
 shadow(kitX,0,49);shadow(cx,0,64)
 if(t>17.9)shadow(px,0,52)
 mouse(mx,0,.8,{turn,speed:chase*13+kick*22,sad:strain,tether:t>=12.1&&t<18.25})
 // The catch links the three silhouettes through two separately solved grips.
 const kitTarget=[(cx+left[0]-kitX)/.92,(left[1]-kitY)/.92]
 const drawKit=()=>actor('kit',kitX,kitY,t,{move:chase,clock:distance/360,air:kitY/-65,lean:.18*chase-.13*strain+.07*tug,bend:.4*strain+.26*hit,look:1,shock:1-S(13,14),mad:strain,smile:S(19,20),blink:B(3.4,.08)+B(19.2,.09),forward:true,hands:[kitTarget,[-67,-138]],weights:[anchor,J(.32,3.21)],elbows:[1,-1]})
 const load=.36*B(2.75,.28)+.58*B(9.63,.19)+.53*strain+.27*tug+.66*hit+.42*hat
 cat(cx,cy,t,1,{clock:distance/325,run:chase,jump:hop,load,twist:.61*sin(turn)*wind,lean:.18*wind+.06*sin(turn)-.09*B(4.8,.14)+.13*B(12.65,.45),brace:strain,fall:.62*stumble,open:J(11.85,13),grin:1-S(4.6,5.21)+S(22.7,23.5)*(1-S(25.5,26.1)),fear:panic*.83+S(25.5,26.1),look:1-2*J(14.4,16),tilt:-.14*B(2.01,.26)-.22*J(19,22)+.19*hat,
 targets:[left, t<6?[key[0]-cx,key[1]]:right],weights:[anchor,wind+grasp]})
 drawKit()
 const pipTarget=[cx+right[0]-px,right[1]-py]
 const hand=[76,-92-29*J(1,3)]
 const release=S(17.56,18.22)
 const pip=actor('pip',px,py,t,{lean:.14-.22*strain-.31*stumble+.17*hit,bend:.33*(1-kick)+.61*hit,air:bounce+slip*(.48+.22*tug),look:-1+2*J(4,11),dy:-5*S(18,19),angle:-.22*stumble+.13*hit,smile:1-panic,shock:panic,forward:true,hands:[hand,pipTarget],weights:[1-release,grasp],elbows:[1,-1],blink:B(18.75,.07)})
 if(t>=12.1&&t<18.25){
   // A snared boot stretches the toy's tail until the wheel slips free.
   const boot=pip.legs[0].end
   const x0=px+boot[0],y0=py+boot[1]
   const f=S(17.58,18.25)
   const pts=Array.from({length:25},(_,i)=>[mix(mix(x0,mx-65,f),mx-60,i/24),mix(y0,-31,i/24)+sin(i*PI/2)*4])
   move(0,0);fade(S(12.1,12.46)*(1-f))
   line(pts,k,9);line(pts,'#ff8480',5);oval(x0,y0,14,9,null,'#ff8480',4);back()
 }
 // Cookie takes the tangent from the glove, clears the hats and drops edge-on.
 const flight=Math.min(1,(t-17.56)/4.44),lift=4*flight*(1-flight)
 if(t<17.56)cookie(px+hand[0]+34,py+hand[1]-12,42,t*.2)
 else {
  const x=mix(784,520,flight),y=mix(-134,-228,flight)-171*lift+7*hat
  move(x,y,2*PI*flight);a.c.scale(1.33,1-.64*S(20.85,22));cookie(0,0,44);back()
  if(t>26.04){
   const h=S(26.04,26.24)
   for(const side of [-1,1])cookie(x+side*42,y-23*h,26*h,side*h)
  }
 }
 if(t>24.5){
   const u=S(24.55,26.05),v=S(26.14,27.8)
   mouse(1030-512*u+550*v,-226*J(25.3,26.82),.47,{face:-1,speed:18})
   if(t>26.04){
    // Bitten edge and a trail of crumbs.
    for(let i=0;i<8;i++){const f=S(26.04,26.68+i*.1);oval(560+f*(31+13*i),-225+218*f*f-43*sin(f*PI),4+i%4,5,gold,k,1)}
   }
 }
 for(const [at,x,y] of [[5,618,-122],[13.4,879,-39],[17.74,880,-54],[18.75,675,-11],[22,520,-237],[26.04,560,-228]])spark(x,y,(t-at)*2.5,gold,7)
 back()
}
