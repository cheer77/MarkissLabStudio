const {space,keys,chain}=require('../../../core/adventure/contact.cjs')
const M=require('../../../core/adventure/motion.cjs')
const C=require('./cues.json'),cast=require('./cast.json')
const {sin,cos,PI,max,min}=Math
const mix=(a,b,u)=>a.map((x,i)=>x+(b[i]-x)*u)
const rail=[271,-91]
function pivot(x,y,r,z,h){
 const a=space(x,y-h*z,r,z)
 return space(...a.world([0,h]),r,z)
}
function state(f){
 const t=f/30,K=(...p)=>keys(f,...p),S=(a,b)=>M.ease(f,a,b),B=(a,w)=>Math.exp(-(((f-a)/w)**2))
 const arc=(a,b)=>M.leap((f-a)/(b-a),1)
 const wind=S(C.click,78)*(1-S(519,C.slam))
 const toe=K(0,0,275,0,305,1,315,1,323,0)
 const pull=K(0,0,192,0,211,1,223,.54,246,.62,302,.48,317,1,334,.68,510,.7,525,1,535,0)
 const press=K(0,0,98,0,112,7,136,0,167,6,181,3,200,7,214,-1,228,11,245,8,305,6,320,0,338,5,522,6,534,0,553,5,575,8,650,8,663,14,681,0,698,2,715,0,759,0,790,11,804,9,816,0)
 const stumble=K(0,0,531,0,555,1,562,.89,571,1,640,1,662,.74,679,0)
 const catX=K(0,363,99,363,111,369,137,350,193,350,215,358,229,349,306,351,319,356,338,351,524,351,555,370,580,365,661,365,685,365)
 const catY=-29*arc(532,555)-8*arc(555,567)
 const cg=pivot(catX,catY,-1.43*stumble,1,52)
 const lean=K(0,.04,86,.04,116,-.27,137,-.13,158,-.08,179,.095,202,.02,213,.089,229,-.075,306,-.04,318,.076,334,-.04,515,-.04,525,.01,534,-.21,556,0,642,0,668,.24,687,-.03,706,0,775,0,794,.14,812,.2,824,0)
 const b0=space(0,-52+press,lean),body=space(...b0.world([0,52]),lean)
 const feet=[-1,1].map((s,i)=>{
   const u=i?S(120,142):S(106,125),step=sin(PI*u)
   const x=363+22*s+u*(-13+5*s)+15*S(532,557)
   const root=[s*16,-51+press],end=[x-catX,-13-15*step-12*arc(532,555)]
   let angle=-.23*step
   if(!i&&f>=532&&f<679){
     angle=-cg.r*S(621,650)
     const a=cg.r+angle
     const foot=cg.world(end),y=24*sin(a)-13*cos(a)
     const plant=S(621,650)
     const landing=mix([foot[0],min(foot[1],y)],[338,-13],plant)
     landing[1]-=12*arc(621,650)
     const floor=cg.local(landing)
     return {...chain(root,floor,[27,27],-1),angle}
   }
   if(i&&f>=625&&f<=679){
     const tuck=arc(625,679)
     end[0]-=13*tuck
     end[1]-=13*tuck
     angle=-.41*tuck
   }
   return {...chain(root,end,[27,27],-1),angle}
 })
 const cat={stumble,g:cg,body,legs:feet,look:K(0,1,90,1,98,-1,125,-1,136,1,470,1,490,.6,535,1,565,-1,620,-1,670,1,725,1,740,-1,760,-1,771,1),tilt:-.45*lean-.1*B(737,6),shock:S(252,281)*(1-S(610,666)),smug:1-S(224,267)+S(671,699)*(1-S(756,774))}
 const fall=K(0,0,532,0,562,1,569,.88,579,1,605,1,625,.75,650,0)
 const air=K(0,0,94,0,126,.36,179,.25,210,1,231,.76,276,.76,306,.16,315,.16,326,.94,345,.72,517,.76,530,.59,547,0)
 const px=K(0,508,63,508,96,541,120,539,147,524,179,518,201,520,213,543,232,530,301,523,317,537,332,528,515,529,529,532,562,555,586,550,652,550)
 const py=-32*air-39*arc(534,562)+15*fall-9*arc(562,574)
 const pg=pivot(px+29*S(537,562)-12*pull-2.8*B(220,7)-4*B(533,5),py,-.295*air-1.54*fall,1,74)
 const bend=.3*B(31,8)+.31*B(107,10)+.55*fall+.44*B(642,10)+.62*B(822,12)
 const po={lean:K(0,.05,30,.19,45,.28,60,.03,91,.12,118,-.19,169,-.035,211,.075,238,.03,311,-.05,326,.16,342,.05,524,.04,549,0,613,0,636,.24,652,0,805,0,824,-.16,839,0),bend,
  angle:.17*B(45,12)-.15*B(112,6)+.13*B(763,7),look:K(0,1,92,1,111,-1,283,-1,295,.6,318,-1,390,-1,414,1,536,1,553,-1,726,-1,743,0,761,0,770,-1),
  shock:S(72,90)*(1-S(601,649))+.67*B(754,13),mad:1-S(54,73),smile:S(825,839),dy:6*toe-6*B(750,12),blink:B(48,2)+B(214,3)+B(562,4)+B(730,2),bare:true,cuff:1,wind,forward:true,idle:0,stance:23}
 const lever=S(26,43),knob=[571+27*lever,-107+21*lever]
 const leftFoot=pg.local([508+46*S(315,324),-11])
 po.feet=[mix([23,-11],[51,-38],air),mix([-23,-11],[-40,-16],air)]
 po.feet[1]=mix(po.feet[1],leftFoot,toe)
 po.feet[1]=mix(po.feet[1],[-40,-11],fall)
 po.feet[0]=mix(po.feet[0],[26,-26],fall)
 // Roll over the outside edge of the boot, then flatten the sole to stand.
 const flatten=S(605,643)
 if(f>=545&&f<650){
   const boot=pg.world(po.feet[1]),a=pg.r*(1-flatten)
   boot[1]=Math.min(boot[1],14*sin(a)-11*cos(a))
   po.feet[1]=pg.local(boot)
 }
 const grip=[434+10*pull,-92-10*pull+6*toe]
 const glove=pg.local(grip).map((x,i)=>x+[-10,1][i])
 const pw=S(125,181)*(1-S(531,546))
 const offer=S(106,146)*(1-S(531,548))
 po.hands=[f<720?pg.local(knob):[55,-172+6*B(750,3)+4*B(759,3)],mix([-85,-104],glove,pw)]
 po.weights=[S(4,23)*(1-S(46,64))+S(730,748)*(1-S(760,778)),offer]
 po.elbows=[-1,1]
 po.rolls=[.5,.51]
 const pip={id:'pip',g:pg,o:po,pose:M.articulatedRig(po)}
 if(f>=730&&f<=778){
   const a=pip.pose.arms[0]
   pip.pose.arms[0]=M.armAt(a.root,po.hands[0],[42,42],-1,-.4,1.13,po.weights[0],.5*S(730,748)*(1-S(760,778)))
 }
 pip.pose.legs[1].angle=-pg.r*(toe+flatten)
 const latch=S(493,C.pin),pin=[820+17*latch,-91+14*latch]
 const walk=S(407,479),u=M.clip((f-595)/89)
 // Short acceleration and braking around a constant speed traverse.
 const cross=(u<.16?u*u/.32:u>.84?.84-(1-u)**2/.32:u-.08)/.84
 const kx=688+64*walk-512*cross
 const ky=-91*S(603,622)-25*arc(601,622)
 const kg=space(kx,ky,0,cast.kit.size)
 const crouch=S(88,127)*(1-S(511,548))
 const ko={stance:64/.92/4,bend:1.55*crouch-.42*B(378,11)+.19*B(601,4)+.26*B(580,9)+.51*B(622,6),lean:.2*crouch+.13*B(492,13)-.13*B(576,8),idle:0,
 look:K(0,-1,44,-1,53,1,101,1,113,-1,356,-1,371,1,580,1,603,-1,690,-1,703,1),
 angle:-.25*B(378,13)+.18*B(401,9)-.1*B(739,8),dy:-10*B(379,12)+9*B(402,10),
 blink:B(81,2)+B(385,2)+B(525,3)+B(751,2),smile:S(392,411),shock:.5*B(112,11),forward:true,wind:.25*wind,elbows:[-1,1]}
 if(f>=407&&f<595)ko.steps=M.footprints(64*walk/.92,64/.92,2,11)
 if(f>=595){
   ko.steps=M.footprints(512*cross/.92,512/.92,16,11).reverse().map(o=>({...o,point:[-o.point[0],o.point[1]-14*arc(601,622)]}))
 }
 const pipHead=pg.world([pip.pose.neck[0]+5,pip.pose.neck[1]-50])
 const catHead=cg.world(body.world([1,-159]))
 const catHat=[catHead[0],catHead[1]-16]
 let hat=pipHead,angle=pg.r+po.angle,owner='pip'
 const carry=[kx+121,ky-104-9*B(575,7)-13*S(585,610)-23*arc(622,698)-23*S(626,670)]
 if(f>=C.hatOff&&f<575){
   const u=S(452,509),v=M.clip((f-525)/50)
   hat=mix(pipHead,[862,-301],u);hat[1]-=66*sin(PI*u)
   hat=mix(hat,carry,v*v)
   angle=angle*(1-u)+.36*u-.36*v+2*PI*S(458,504)
   owner='air'
 }else if(f>=575&&f<733){
   hat=mix(carry,catHat,S(705,733));hat[1]-=10*arc(705,733)
   angle=.12*B(580,5)*S(575,579)-.08*arc(622,698)
   owner='kit'
 }else if(f>=733&&f<793){hat=catHat;angle=0;owner='cat'}
 else if(f>=793&&f<824){
   hat=mix(catHat,[386,-164],S(793,810));angle=-.11*S(793,810)
   if(f>=810){const u=(f-810)/14;hat=mix([386,-164],pipHead,u);hat[1]-=48*4*u*(1-u);angle=mix([-.11],[po.angle],u)[0]+.22*sin(PI*u)}
   owner=f<810?'paw':'air'
 }
 const hg=space(...hat,angle),kh=hg.world([-58,-10]),ch=hg.world([53,-7])
 const hatWeight=S(551,575)*(1-S(733,750))
 const kt=kg.local(kh)
 // Follow a stationary waiting point before the falling brim reaches the palm.
 const wait=[68,-135]
 ko.hands=[f<535?kg.local(pin):mix(wait,kt,S(572,575)*(1-S(733,745))),kg.local([708,-60])]
 ko.weights=[S(468,491)*(1-S(507,521))+hatWeight,S(455,480)*(1-S(510,531))]
 const kit={id:'kit',g:kg,o:ko,pose:M.articulatedRig(ko)}
 const railW=S(110,C.rail)*(1-S(531,538)),catchW=S(146,181)*(1-S(531,542))
 const adjust=S(675,688)*(1-S(692,703)),lift=S(773,793)*(1-S(810,823))
 const plant=S(538,551)*(1-S(652,669))
 cat.arms=[-1,1].map((side,i)=>{
   const root=body.world([side*25+(i?4*B(216,8)+3*B(323,6):0),-106-(i?23*S(771,791)*(1-S(810,824)):0)])
   const w=i?catchW+lift+adjust:railW+plant
   const goal=i?(f<620?(f>531?[82,-96]:cg.local(grip)):f<730?[19,-69]:f>810?[73,-171]:cg.local(ch)):f<538?cg.local(rail):cg.local([303,-12])
   const spread=K(0,0,105,0,132,.48,158,.76,181,0,531,0,545,1,568,.29,627,.32,652,0,767,0,783,.7,793,0,810,0,816,1,831,0)
   const action=(i?.74*B(643,19):0)+K(0,0,89,0,113,-.21,158,.2,533,.21,544,.88,565,.14,624,.16,670,0,784,0,813,.69,833,0)
   const flex=.89+.12*spread
   const solve=target=>M.armAt(root,target,[37,35],-side,side*(.74+action+.22*spread-flex),flex,w,1.35-.88*w)
   let a=solve(goal)
   if(!i&&f>=538&&f<=680){
     const palm=cg.world(a.end)
     if(palm[1]>-12)a=chain(root,cg.local([palm[0],-12]),[37,35],-side,1.35-.88*w)
   }
   return {...a,mirror:side,spread,grip:i?catchW+lift:railW,palm:i?0:plant,surface:i?(f<620?1.26:0):-.9}
 })
 return {cat,kit,pip,t,f,cg,pg,kg,rail,knob,pin,grip,wind,lever,latch,hat:hg,owner,kh,ch,catHead,pipHead}
}
exports.state=state
