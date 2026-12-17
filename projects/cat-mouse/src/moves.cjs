const {abs,sin,cos,PI,min,max,exp,round}=Math
const cues=require('./beats.json')
const hits=Object.entries(cues).filter(([id])=>!['rush','high','swoop','dash','lift','blink','tap'].includes(id)).map(([,f])=>f/60)
const clamp=x=>min(1,max(0,x)),mix=(a,b,f)=>a+(b-a)*f,blend=(a,b,f)=>a.map((v,i)=>mix(v,b[i],f))
function evaluate(real){
 let t=real
 for(const h of hits)if(real>=h&&real<h+.144)t=h+max(0,(real-h-.045)*.144/.099)
 const u=(a,b)=>clamp((t-a)/(b-a)),E=(a,b)=>{let v=u(a,b);return v*v*(3-2*v)},P=(a,b,c,d)=>E(a,b)-E(c,d),B=(a,w)=>exp(-(((t-a)/w)**2))
 function key(rows){
 const j=rows.findIndex(r=>r[0]>=t)
 if(j<=0)return rows[j===0?0:rows.length-1].slice(1)
 let a=rows[j-1],b=rows[j];return blend(a.slice(1),b.slice(1),E(a[0],b[0]))
 }
 function side(d){
 const pip=d>0,F=(a,b)=>pip?a:b
 // local coordinates measured outward from the centre of the arena.
 const H=key([
 [18,F(137,114),95,0],[19.1,130,94,.08],[19.47,157,63,.44],[19.8,142,100,.18],
 [19.97,161,75,.39],[20.26,140,F(104,40),F(-1.48,.93)],[20.44,144,F(88,40),F(-1.59,1.02)],[20.78,156,76,.13],[20.97,148,47,.66],[21.15,177,F(104,28),F(.47,-1.06)],
 [21.5,318,F(134,22),F(.23,-1.26)],[21.94,476,F(119,23),F(-.3,-1.22)],[22.3,552,F(92,56),-.53],[22.43,564,46,-.72],[22.75,522,101,-.29],[23,489,F(81,112),-.32],[23.25,469,69,.19],
 [23.49,445,68,.22],[23.7,F(396,382),F(111,83),F(.53,-.42)],[23.9,357,95,F(.94,-.35)],[24.21,338,62,-.51],[24.55,305,87,-.37],[24.93,328,94,-.07],
 [25.22,352,78,-.32],[25.4,351,79,F(.31,-.34)],[25.6,369,75,F(-.16,.41)],[25.87,353,64,.28],[26.1,330,92,F(-.43,-.17)],[26.4,346,64,F(.17,-.55)],[26.75,349,88,-.09],
 [26.94,336,64,-.42],[27.1,345,F(101,58),F(.9,-.64)],[27.32,344,F(74,38),F(-.2,.65)],[27.5,340,F(79,24),F(-.33,1.19)],[27.83,375,67,F(.22,.85)],[28.1,367,90,-.23],[28.47,334,69,-.61],[28.78,361,98,-.19],[29.08,390,67,.29],[29.36,372,89,-.21],[29.6,353,80,-.31],[29.9,349,84,F(-.48,.23)],[30.2,361,63,-.52],[30.5,358,88,.03],[30.7,379,84,.27],
 [31.4,550,89,-.1],[31.58,560,42,-.49],[31.9,525,93,-.33],[32.18,488,58,-.73],[32.8,342,80,-.54],[33,346,72,-.18],[33.29,385,95,.29],[33.55,393,43,-.6],[33.73,372,87,-.31],[34.2,300,F(116,29),F(1.02,1.15)],[34.36,299,F(107,26),F(.83,1.2)],[34.75,391,79,-.56],[35,416,46,-.7],[35.32,408,104,-.26],[35.67,378,72,-.52],[36.2,369,98,-.22],[36.9,355,90,-.33],[37.65,355,101,-.07],[40,355,95,.03]])
 const A=key([
 [18,833,97,-.45],[18.75,779,102,-.41],[F(19.45,19.2),521,92,-.41],[F(19.56,19.32),508,48,-.77],[19.85,504,97,-.13],[20.02,522,72,.19],[20.3,409,72,-.55],[20.5,404,76,-.44],[20.86,480,88,-.1],[21.11,467,74,.15],[21.5,346,F(45,99),F(-.97,-.23)],[21.88,310,71,-.34],[22.1,257,73,-.51],[22.33,235,65,.4],[22.62,204,88,.21],[23.04,206,96,.31],[23.41,179,73,.21],[23.7,167,84,.17],[23.9,166,92,F(.21,-.51)],[24.19,115,91,-.36],[24.5,71,81,-.19],[24.7,98,94,.43],[24.98,115,59,-.34],
 [25.19,113,88,-.06],[25.4,144,72,.44],[25.6,162,82,.31],[25.86,137,78,-.13],[26.1,153,95,.35],[26.4,134,74,F(-.63,.32)],[26.64,125,83,-.17],[26.92,155,73,.49],[27.1,161,84,.24],[27.32,143,76,F(-.63,.27)],[27.5,146,75,F(-.32,.42)],[27.82,119,97,F(-1.07,-.82)],[28.1,111,14,-1.36],[28.24,121,33,-1.17],[28.44,126,22,-1.3],[28.8,139,65,.23],[29.07,149,91,.56],[29.32,121,59,-.36],[29.6,163,87,.43],[29.91,149,76,F(-.45,.46)],[30.18,134,66,.31],[30.5,164,92,-.76],[30.7,188,98,-.69],[31.15,238,49,.62],[31.46,246,97,.12],[31.93,222,72,-.27],[32.28,199,98,.34],[32.8,144,74,.24],[33,135,81,-.09],[33.27,169,86,.49],[33.56,183,71,.34],[33.92,155,96,.31],[34.2,136,82,.2],[34.38,128,95,-.22],[34.9,56,85,-.06],[35.1,76,108,.74],[35.6,151,15,1.31],[35.78,176,54,1.34],[36,191,15,1.31],[36.3,191,17,1.3],[36.83,191,25,1.04],[37.29,191,14,1.31],[40,191,14,1.31]])
 function body([x,h,lean],hero){
 const scale=hero?F(1,.92):.94
 let air=0,spin=0,roll=0,slide=0,stretch=1,face=hero?1-2*E(21.54,22.26):-1+2*E(22.14,22.71)
 const fly=(start,end,height,turn=0)=>{
 const v=u(start,end),lift=4*v*(1-v)
 air+=lift;h+=height*lift;spin+=turn*2*PI*(v-.085*sin(2*PI*v))
 stretch+=.14*B(start+.042,.064)-.12*B(end+.1,.071)+.052*B(end+.24,.088)
 }
 if(hero){
 if(pip){fly(21.15,22.3,275,1);fly(23.51,24.21,68);fly(33.64,34.96,99)}
 else slide=P(20.96,21.21,22.08,22.42)+P(27.29,27.5,27.64,27.93)+P(33.95,34.17,34.4,34.76)
 const start=F(30.51,30.71),end=F(31.37,31.54)
 roll=P(start,start+.18,end-.14,end);fly(start,end,53,1)
 h+=16*roll
 }else{
 fly(18.75,F(19.45,19.2),175)
 fly(24.03,24.5,34)
 fly(27.51,28.1,49)
 fly(F(28.55,28.64),F(29.24,29.33),F(96,70),1)
 fly(F(30.24,30.42),F(31.03,31.17),F(53,38))
 fly(34.36,34.9,47)
 fly(34.94,35.6,F(87,38))
 }
 let down=hero?0:P(27.67,28.08,28.49,28.75)+E(35.14,35.55)
 const angle=lean+spin
 let y=625-h+1.4*sin(7*t+d)
 stretch-=.2*roll+.13*down
 const tr=(i,j,ang=angle)=>[x+scale*(i*cos(ang)-j*sin(ang)),y+scale*(i*sin(ang)+j*cos(ang))]
 const hip=[x,y],shoulder=tr(0,-81*stretch),head=tr(-6*sin(lean),-(hero?146:135)*stretch)
 head[1]=min(head[1],625-(hero?66:48)*scale)
 let feet=[],hands=[]
 for(let i of [-1,1]){
 // alternate fixed ground anchors; only the moving foot changes abscissa
 const period=112,phase=(x+period*.25*i)/period,base=Math.floor(phase),v=clamp((phase-base-.28)/.44)
 let foot=[period*(base+v*v*(3-2*v))+i*27,614-22*sin(PI*v)*P(18.9,19.1,36.65,37.19)]
 if(hero&&t>23)foot[1]+=22*sin(PI*v)*P(23.37,23.5,23.51,23.73)
 if(hero&&t<21.12&&i===-1)foot[1]=614
 if(hero&&t>35.55)foot[1]=mix(foot[1],614,E(35.55,35.85))
 if(down>.99)foot[1]=614
 if(hero&&pip)foot[1]-=93*B(21.26,.105)
 let folded=tr(i*(53-14*roll),55-57*air+i*19,spin)
 foot=blend(foot,folded,min(1,air*2.7))
 if(slide)foot=blend(foot,[x-Math.sign(lean)*(i===1?138:64),609-(i<0?14:0)],slide)
 if(down)foot=blend(foot,[x-Math.sign(lean)*(97+i*32),y-13+i*11-29*B(35.64,.13)],down)
 feet.push(foot)
 let hand=tr(i*63+face*24,-84-i*face*22+14*sin(t*8+i+d))
 if(hero)hand=blend(hand,tr(i*64,-67+i*30),air*.48)
 if(hero)hand=blend(tr(i*64,17),hand,P(19.02,19.52,36.29,37.58))
 if(slide)hand=blend(hand,[x+i*72,min(607,y+17*i)],slide)
 if(down)hand=blend(hand,[x+Math.sign(lean)*(43+i*67),min(610,y-8-i*21)],down)
 hands.push(hand)
 }
 return {id:hero?F('pip','kit'):F('right','left'),hero,pip:pip&&hero,scale,hip,head,shoulder,hands,feet,air,angle,lean,face,down,slide,stretch,roll,spin,dir:d}
 }
 A[0]+=54*P(21.88,22.09,22.13,22.33)
 A[0]+=108*P(18.86,19.18,19.96,20.23)+110*P(20.37,20.58,21.13,21.37)
 H[0]-=44*P(22.84,23.05,23.42,23.65)
 H[0]+=14*B(22.09,.12)
 H[0]+=33*P(23.86,24.09,24.35,24.5)
 // Increase separation as they tumble, retaining the centre line for the double hit.
 A[0]+=54*P(21.88,22.09,22.13,22.33)
 A[0]+=108*P(27.5,27.87,28.46,29.28)
 H[0]+=96*P(27.55,27.96,28.7,29.46)+62*B(31.06,.22)
 H[1]-=49*P(25.18,25.39,25.46,25.66)*(pip?0:1)
 if(!pip) {
 A[2]+=.07*P(35.85,36.16,36.37,36.67)
 H[1]-=27*B(29.17,.19)
 H[2]+=.31*B(29.23,.16)
 }
 const h=body(H,true),a=body(A,false),marks=[]
 const limit=h.hero?66*h.scale+48:97
 const gap=h.head[1]-a.head[1],sep=h.head[0]-a.head[0]
 if(t>22.4&&abs(gap)<limit){
 const shift=max(0,Math.sqrt(limit*limit-gap*gap)-sep)
 for(const point of [h.head,h.shoulder,h.hip,...h.hands])point[0]+=shift*.75
 for(const point of [a.head,a.shoulder,a.hip,...a.hands])point[0]-=shift*.25
 }
 function aim(obj,index,point,f){obj[index<2?'hands':'feet'][index%2]=blend(obj[index<2?'hands':'feet'][index%2],point,f)}
 // Back arch and flying kicks.
 if(pip)for(let i=0;i<2;i++)aim(h,i,[H[0]+i*131-110,592],P(20,20.23,20.47,20.77))
 function strike(time,who,what,where,guard=false,size=1){
 const from=who?h:a,to=who?a:h,sg=who?1:-1
 const target=where==='head'?to.head:where==='shin'?[to.hip[0]+sg*43,596]:to.shoulder
 let point=[target[0]+sg*(where==='head'?(to.hero?69:56):where==='shin'?8:28),target[1]]
 const amount=P(time-.19,time,time+.037,time+.27)
 if(guard){point=[(from.hip[0]+to.hip[0])/2,438];aim(to,who?1:0,[point[0]-sg*10,point[1]],P(time-.28,time-.044,time+.08,time+.29))}
 let arm=what==='foot'?(who?2:3):(who?0:1)
 aim(from,arm,[from.hip[0]+sg*26,from.hip[1]-45],P(time-.38,time-.2,time-.195,time-.055))
 aim(from,arm,[point[0]+sg*(what==='foot'?13:5),point[1]],amount)
 if(abs(t-time)<.31)marks.push({time,point,size,sg})
 }
 
 if(!pip)aim(a,1,[239,458],P(23.4,23.7,23.82,24.09))
 if(pip)strike(23.9,1,'foot','chest')
 strike(F(25.4,25.6),0,'hand','head',true,.65)
 strike(F(26.1,26.4),1,'hand','head',false,.72)
 strike(F(27.1,27.5),1,'foot',F('chest','shin'))
 strike(29.6,0,'hand','head',true,.7)
 strike(29.9,pip,'hand','chest',false,.68)
 strike(F(30.5,30.7),0,'foot','chest')
 strike(F(32.8,33),1,'hand','head',true,.74)
 strike(F(34.2,34.3),1,'foot',F('chest','shin'),false,1.17)
 if(!pip){
 aim(h,2,[A[0]+34,600],P(21.32,21.5,21.54,21.76))
 aim(a,3,[A[0]+34,600],P(21.27,21.5,21.55,21.77))
}
 let weapon
 if(t<25.5){
 let [x,y,r]=key([[18,635,450,-.32],[F(19.45,19.2),408,485,-.22],[19.98,424,477,-.21],[20.17,374,389,-.04],[20.31,251,385,0],[20.45,251,385,0],[20.68,398,433,-.11],[20.89,395,476,-.12],[21.15,367,501,-.1],[21.5,211,F(555,425),F(.07,0)],[21.88,193,451,-.13],[22.1,150,431,0]])
 y-=175*4*u(18.75,F(19.45,19.2))*(1-u(18.75,F(19.45,19.2)))
 if(!pip)y-=58*P(20.035,20.12,20.66,20.78)
 if(t<=22.1){
 x=min(x+74*P(18.8,19.15,20,20.17)+78*P(20.47,20.65,21.1,21.35),a.hip[0]-91,a.shoulder[0]-78,a.head[0]-101)
 if(t<21.27)x=max(x,(t<20.2?P(19.06,19.2,20.12,20.23):P(20.44,20.56,21.14,21.27))*(h.head[0]+229))
 if(t<19.46)x=min(a.head[0]-102,max(x,a.shoulder[0]-113))
 if(!pip&&t>20.07&&t<20.72)x=min(x,a.head[0]-102)
 }else{
 let v=u(22.1,23)
 if(pip){x=150-175*v-34*B(22.17,.07)*E(22.1,22.15);y=431-973*v;r=8*v}
 else {
 x=150+155*v-52*B(22.17,.08)*E(22.1,22.15);y=431-223*4*v*(1-v)-12*v;r=-1.571*v
 if(t>=23)[x,y,r]=key([[23,305,419,-1.571],[23.19,309,473,-1.62],[23.46,304,465,-1.58],[23.7,251,458,-1.53],[23.91,224,445,-1.54],[24.17,238,364,-1.58],[25.5,143,-655,-3.9]])
 }}
 const at=q=>[x-q*cos(r),y+q*sin(r)]
 for(let i=0;i<2;i++){
 aim(a,i,at(i? -34:36),1-E(22.1,22.22))
 if(!pip)aim(h,i,at(i?-38:43),P(22.78,23,24.14,24.26))
 }
 weapon={x,y,r,at}
 if(pip&&t>23)weapon=null
 }
 return {h,a,weapon,marks,d}
 }
 return {t,key,u,E,B,P,sides:[side(-1),side(1)]}
}
module.exports=evaluate
