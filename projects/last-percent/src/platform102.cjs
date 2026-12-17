// World coordinates for the station. Anchors are specified once, before the camera.
// t in seconds. No state accumulated between samples.
const {articulatedRig:rig,footprints}=require('../../../core/adventure/motion.cjs')
const {sin,exp,min,max,PI}=Math
const mix=(x,y,k)=>x+(y-x)*k
function E(t,a,b){const x=min(1,max(0,(t-a)/(b-a)));return x*x*(3-2*x)}
const L=(a,b,f)=>a.map((x,i)=>mix(x,b[i],f))
const pulse=(t,c,w)=>exp(-(((t-c)/w)**2))
const s=1.1,floor=354
const step=(t,from,to,start,duration)=>{
 // Ease over the first and last 16% only. The gait is clocked by distance.
 const f=min(1,max(0,(t-start)/duration)),m=.16
 const u=(f<m?.5*f*f/m:f>1-m?1-m-.5*(1-f)**2/m:f-.5*m)/(1-m)
 return {x:mix(from,to,u),travel:to-from,move:E(f,0,m)*(1-E(f,1-m,1)),v:(to-from)/(duration*(1-m)),dist:(to-from)*u}
}
function actor(st,t,lean,shift,bend,targets,weights){
 const {x,move,v,dist}=st
 const pt=([a,b])=>[x+a*s,floor+b*s]
 const opt={steps:footprints(dist/s,st.travel/s,10),clock:dist/v,move,speed:v/s,period:st.travel/5/v,walk:true,span:21,hip:9,stance:23,lean,shift,bend,
   idle:(1-move)*0,elbows:[-1,1],armLength:45,legLength:37,rolls:[.77,.57],
   hands:targets.map(a=>a&&[(a[0]-x)/s,(a[1]-floor)/s]),weights}
 const p=rig(opt)
 const world=c=>({...c,root:pt(c.root),joint:pt(c.joint),end:pt(c.end)})
 return {x,move,lean,arms:p.arms.map(world),legs:p.legs.map(world),waist:pt(p.waist),neck:pt(p.neck),targets}
}
function stage(t){
 const late=step(t,91,505,0,2.78),port=step(t,-162,292,9.72,4.02)
 const R=late.x,B=port.x
 const press=pulse(t,17.21,.17), startled=pulse(t,4.98,.24),submit=pulse(t,4,.46)+pulse(t,30.94,.39)
 const second=E(t,38.32,39.02)*(1-E(t,41.08,42.23)),take=E(t,24.5,26.05)*(1-E(t,28.28,29.03))
 const reach=E(t,22.26,24.34)*(1-E(t,26.36,27.22))
 const score=E(t,41.96,42.48), joy=E(t,31.1,31.63)*(1-E(t,34.83,35.81))
 const usb=[B+70,254],aux=[B+94,271],handle=[B-73,229],button=[B+44,254]
 const bob=sin(10*PI*late.dist/late.travel)*late.move
 const breath=pulse(t,21.8,.34)-pulse(t,37.4,.33)
 const scan=sin(33*t)*pulse(t,7.92,.34)+pulse(t,5.73,.19)+.65*pulse(t,6.14,.19)
 const glance=pulse(t,8.35,.31)+.75*pulse(t,9.56,.43)
 const phone=[R+91+4*bob+5*scan+11*submit-15*startled-9*second,189+6*bob+16*startled-7*submit+11*reach+7*second-8*joy-8*scan+10*glance+1.6*breath]
 const jack=[phone[0],phone[1]+42]
 // The traveler carries the lead in the off hand from the first running step.
 const parked=[R-62-4*bob,267+7*bob-11*glance+1.5*breath]
 let plug=L(parked,[R-79,213],E(t,22.5,23.18))
 plug=L(plug,[399,213],E(t,23.25,24.4))
 const seat=E(t,26.54,27.9)
 plug=L(plug,[usb[0],224],seat);plug[1]-=19*sin(PI*seat)
 plug=L(plug,[usb[0],usb[1]-12],E(t,27.93,28.46))
 const free=E(t,26.16,26.83)
 let offer=[plug[0]+12,plug[1]+1]
 offer=L(offer,[R-66,258-8*joy+2*breath],free)
 let blue=L([B+68,219+1.5*breath],[B+83,195],E(t,15.2,15.77))
 blue=L(blue,[button[0]+9,button[1]-14],E(t,16.05,17.18));blue[1]+=press*8
 blue=L(blue,[B+67,225+3*breath],E(t,17.3,18.33))
 // Pat the pocket while the other hand stays on the trolley.
 const search=E(t,18.75,19.22)*(1-E(t,20.18,20.62))
 blue=L(blue,[B+42,265+6*sin(14*t)],search)
 const grasp=E(t,24.91,26.01),off=E(t,28.48,29.27)
 blue=L(blue,[plug[0]-11,plug[1]-2],grasp)
 blue=L(blue,[B+53,230+3*breath],off)
 blue=L(blue,[B+64,242],E(t,33.15,33.74))
 const reveal=E(t,33.78,34.59)
 const phone2=[B+83+15*E(t,38.2,39.55),241-66*reveal-6*score+6*pulse(t,40.86,.18)]
 blue=L(blue,[phone2[0]-20,phone2[1]+12],E(t,33.65,33.78))
 const socket=[phone2[0],phone2[1]+42]
 const dock=[B+109,251]
 let secondPlug=L(dock,[B+125,242],E(t,39.02,39.65))
 secondPlug=L(secondPlug,[socket[0],socket[1]+18],E(t,39.69,40.71))
 secondPlug=L(secondPlug,[socket[0],socket[1]+11],E(t,40.71,41.02))
 offer=L(offer,[secondPlug[0]+10,secondPlug[1]+5],E(t,38.44,39.02))
 offer=L(offer,[R-59,274],E(t,41.04,41.83))
 let cheer=[R-75,190-12*pulse(t,42.46,.17)]
 offer=L(offer,cheer,score)
 const rest=L(handle,[B-73,185],score)
 const teal=actor(port,t,.08*port.move+.14*take+.05*press+.04*(1-reveal)-.06*score,5*take+3*press,.13*take+.12*press+.13*pulse(t,34.98,.23),[blue,rest],[1,1])
 const red=actor(late,t,.1*late.move+.11*submit-.17*reach-.24*second-.12*startled+.05*score+.12*pulse(t,35.88,.27)+.052*scan-.065*glance,
   4*submit-6*reach-8*second, .26*startled+.21*reach+.28*second+.18*pulse(t,42.01,.19)+.13*pulse(t,36.02,.37),[[phone[0]-20,phone[1]+11],offer],[1,1])
 return {teal,red,B,R,phone,jack,phone2,socket,usb,aux,handle,button,parked,plug,secondPlug,dock,press,score,reach,take,second,joy,reveal}
}
module.exports={stage,E,pulse,L,mix}

