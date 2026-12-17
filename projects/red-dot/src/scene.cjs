const {scene}=require('../../../core/adventure/stage.cjs')
exports.create=scene(direct)
exports.direct=direct
function direct(t,a,shot){
 const {cam,room,cat,actor,vac,shadow,spark,oval,line,box,move,back,fade,glow,red,blue,snow,k,gold,E,bell,PI,sin,cos,mix}=a
 const S=(a,b)=>E(t,a,b),B=(a,w)=>bell(t,a,w),J=(a,b)=>sin(PI*S(a,b))
 const run=S(13.45,15)*(1-S(19.5,20.7)),stop=S(28.55,30.1)
 const pounce=J(5.2,6.6)+J(7.5,8.85),last=J(37.25,38.52)
 const v=360-221*S(13.5,15)+94*S(15.3,20.7)+127*S(29,31.43)
 const y=142,z=.57,home=[v-158*z,y-176*z],led=[v,y-292*z]
 const zoom=shot.portrait[2]
 // Cut on the point, the catch and the reflection. Keep the beam source in frame.
 const [x,yCam]=shot.portrait
 const close= t<1.38?[561,-108,2.62]:t>3.1&&t<5?[355,-127,2.48]:
   t>=10&&t<12.5?[365,5,1.81]:t>=20&&t<22.96?[427,-143,1.9]:
   t>=24.87&&t<27.6?[212,-87,2.04]:t>=34.9&&t<37.4?[359,-120,2.36]:null
 const [cxCam,cyCam,scale]=close||[x,yCam,zoom]
 cam(cxCam,cyCam-55*pounce,scale*(1+.035*S(shot.start/30,shot.end/30)),5*B(38.56,.092))
 room(340*Math.max(0,Math.min(t,20.7)-13.5))
 const cx=349+54*J(5.25,7.46)-61*J(7.5,9.91),cy=-141*pounce-188*last-26*S(37.8,38.55)
 const px=542-31*S(19.65,20.84)+27*S(23,24.3)
 const lift=J(19.85,22.94),py=-63*lift
 
 const grip=S(19.9,20.65)*(1-S(22.26,23.05))
 const target=[84,-94-44*lift]
 const fear=S(11.3,12.2)*(1-S(27,28.6))
 const tilt=S(24.45,26.8)
 const mirror=[235,-84-35*tilt], kitX=160
 for(const x of [kitX,cx,px])shadow(x,0,56)
 const kit=actor('kit',kitX,0,t,{move:run,clock:t+.19,lean:.18*run+.12*tilt,look:1,shock:fear,mad:.55*tilt*(1-stop),smile:stop,blink:B(3,.09)+B(16,.08)+B(30.3,.07),forward:true,hands:[[(mirror[0]-kitX)/.92,mirror[1]/.92]],weights:[S(22.58,24.52)],elbows:[1,-1]})
 if(t>22.55){
   const [x,y]=kit.arms[0].end
   move(kitX+x*.92,y*.92,-.6+.96*tilt,S(22.55,23.1))
   box(-6,-38,12,35,5,gold,k,3);oval(0,-51,28,38,gold,k,4);oval(0,-51,22,32,blue,k,2);line([[-12,-45],[11,-68]],snow,6);back()
 }
 
 cat(cx,cy,t,1,{run,clock:t,grin:1-S(4,5)+stop*(1-S(35.3,36)),fear:fear*.89+.86*S(35.4,36.4),open:pounce+last,jump:pounce+last,load:.6*(B(5.17,.23)+B(6.63,.18)+B(7.43,.2)+B(8.9,.13)+B(37.15,.22)+B(38.56,.19)),lean:.11*grip-.13*B(20.8,.29),look:1-2*J(6.9,9.6)-J(34,37),tilt:.16*J(3,5)-.12*lift,targets:[null,target],weights:[0,grip]})
 const aim=[cx+target[0]-px,cy+target[1]-py]
 actor('pip',px,py,t,{move:run,clock:t+.04,air:lift,lean:.13*run-.09*lift,bend:.43*B(23,.16),look:-1,shock:fear,smile:1-fear,blink:B(4.66,.08)+B(19.5,.11)+B(32,.1),forward:true,hands:[[67,-79-32*J(.13,2.7)],aim],weights:[1,grip],elbows:[1,-1]})
 const source=[px+67,py-79-32*J(.13,2.7)],mirrorHit=[mirror[0]+51*sin(.36),mirror[1]-51*cos(.36)]
 const sx=source[0],sy=source[1]
 const dot=[365+87*sin(t*3)*(1-S(8,10)), -51-215*J(4.6,6.63)-206*J(7,8.9)]
 const follow=S(9.68,11.44)
 dot[0]=mix(dot[0],v+70,follow);dot[1]=mix(dot[1],42,follow)
 const reflect=S(22.5,25.79)
 for(const i of [0,1])dot[i]=mix(dot[i],mirrorHit[i],reflect)
 const angle=Math.atan2(dot[1]-sy,dot[0]-sx)
 move(sx,sy,angle);box(-13,-7,44,14,5,'#485480',k,3);box(23,-7,11,14,3,red,k,2);back()
 vac(v,y,z,{off:t<11.38||t>31.5,home:t>28.55,crash:t>38.53,tilt:.033*B(11.5,.18)})
 if(t>1.3&&t<30.6){
   move(0,0);fade(.33);line([[sx+29*cos(angle),sy+29*sin(angle)],dot],red,3);back()
   let end=dot
   if(t>25.79){
     const u=S(25.79,28.54)
     end=[mix(620,home[0],u),mix(186,home[1],u)]
     line([dot,end],'#ff737f',3)
   }
   glow(...end,53,'#ff0c29e9');oval(...end,10,10,'#fb183e',snow,2)
 }
 if(t>=35&&t<38.55){
   glow(...led,48,'#ff0c29e9');oval(...led,10,10,red,snow,2)
 }
 if(t>37.8){
   // Land on the lid, in front of the running lights.
   const h=S(37.8,38.52)
   if(h===1){move(360,-22);fade(.95);oval(0,0,13,9,red,k,3);back()}
 }
 for(const [at,x,y] of [[11.4,430,45],[20.7,430,-130],[28.56,home[0],home[1]],[38.54,360,-20]])spark(x,y,(t-at)*1.7,gold,9)
 back()
}
