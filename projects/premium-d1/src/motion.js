import {limb,pose} from './rig.js'
const clamp=x=>Math.max(0,Math.min(1,x))
const smooth=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
const bell=(x,w)=>smooth(w,0,Math.abs(x))
const pi=Math.PI
const model={neck:454,chest:323,shoulder:160,hip:95,arm:[188,176],leg:[360,243]}
const shoulder={x:720,y:421,a:0}
const alpha=Math.atan2(187,58),beta=Math.atan2(168,64)
const rest=limb(shoulder,model.arm,{angle:alpha,flex:beta-alpha})
function orbit(x,y,c,a){
 const u=x-c.x,v=y-c.y
 return [c.x+Math.cos(a)*u-Math.sin(a)*v,c.y+Math.sin(a)*u+Math.cos(a)*v]
}
// Footfall times are shared by the hands, pelvis and garment drivers.
const contacts=[1.92,2.66,3.28,3.92,4.72]
const lerp=(a,b,t)=>a+(b-a)*t
export function gait(t){
 // Match velocity on both sides of each beat, even across unequal durations.
 const phase=contacts.slice(1).reduce((sum,end,i)=>{
  const dt=end-contacts[i], u=clamp((t-contacts[i])/dt)
  const a=i?2*dt/(end-contacts[i-1]):1
  const b=i<3?2*dt/(contacts[i+2]-contacts[i]):1
  return sum+u+u*(1-u)*((1-u)*(a-1)-u*(b-1))
 },0)
 const q=phase*pi,active=smooth(0,.63,phase)*smooth(4,3.32,phase)
 // Ease into the stride and brake on the last planted foot.
 const easeIn=u=>u*u*(2-u-.064*(1-u))
 const travel=200*(phase<1?.94*easeIn(phase):phase>3?4-.94*easeIn(4-phase):
  phase-.06*Math.cos((phase-1)*pi/2))
 const feet=[0,1].map(i=>{
  let at=0,lift=0,roll=0,drive=0,load=0
  for(const start of [i,i+2]){
   const u=phase-start
   // Leave the toe down through push-off. Land on the heel before taking weight.
   const swing=clamp((u-.14)/.73)
   // Offset the two tracks in perspective, closing back into the original stance.
   const stride=(i?[364,436]:[448,352])[start>>1]
   at+=stride*swing*swing*(3-2*swing)
   roll+=(i?.25:.31)*(smooth(0,.24,u)-smooth(.24,.62,u))
    -(i?.145:.11)*(smooth(.58,.82,u)-smooth(.87,1.04,u))
   lift+=(i?52:63)*(smooth(.14,.41,u)-smooth(.41,.87,u))
   drive+=smooth(.01,.39,u)-smooth(.39,.91,u)
   load+=smooth(.84,1.07,u)-smooth(1.07,1.43,u)
  }
  const floor=i?1337:1373
  const pivot={x:roll>0?(i?792:435):(i?599:327),y:floor}
  return {at,lift,roll,drive,load,pivot}
 })
 return {travel,feet,active,swing:Math.cos(q-.21)*active,wave:Math.sin(q)*active,
  shift:active*(13*Math.cos(q-.64)+6*Math.sin(q*2)),
  bounce:active*(13*Math.cos(2*q-.86)+2.4*Math.cos(4*q-1))}
}
// Pre-roll spring state at 120 Hz so random seeks and final frames agree.
export function motion(acting,duration){
 const seq=[],states={}
 function follow(id,target,hz,z){
  const s=states[id]??={x:target,v:0}
  const w=2*pi*hz
  s.v+=((target-s.x)*w*w-2*z*w*s.v)/120
  s.x+=s.v/120
  return s.x
 }
 for(let i=0;i<=duration*120;i++){
  const t=i/120,p=acting(t),g=gait(t)
  const breath=.82*Math.sin(2.26*t)+.18*Math.sin(4.52*t-.48)
  const twist=follow('torso',g.swing,2.05,.82)
  p.weight+=g.shift
  p.hips+=.044*g.wave
  p.lean+=.021*twist-.061*g.wave
  p.shoulder-=10*twist+4*g.wave
  p.drop+=g.bounce+3.1*breath
  p.nod+=-3*breath-.44*g.bounce+3*g.wave
  p.tilt+=.014*g.wave
  p.arm+=.215*twist
  p.flex-=g.active*.23+.103*g.wave
  p.wrist+=.11*g.wave
  const hip=g.travel+p.weight-120*p.lean
  const hem=follow('cloth',hip,1.62,.57)-hip
  // Each panel picks up the knee on its own side, then trails the waist.
  const panels=g.feet.map((foot,i)=>{
   const driver=hip-16*foot.drive+13*foot.load
   const lag=follow('panel'+i,driver,i?1.86:1.55,i?.54:.49)-hip
   const edge=follow('edge'+i,lag,2.15,.62)
   return {lag:54*Math.tanh(lag/54),edge:54*Math.tanh(edge/54),
    kick:follow('kick'+i,foot.drive,2.55,.65)}
  })
  const cuff=follow('sleeve',p.flex,2.4,.56)-p.flex
  const nearCuff=follow('cuff',p.reach-p.insert*.6-twist*.21,2.85,.57)-(p.reach-p.insert*.6-twist*.21)
  const root=follow('root',p.tail-.001*hem+.12*g.swing+.043*Math.sin(t*2.7),1.6,.67)
  const mid=follow('middle',root,1.52,.62)
  const tip=follow('tip',mid,1.34,.62)
  const curl=follow('curl',tip-root+.04*breath,1.55,.61)
  const pocket=follow('pocket',p.insert,2.52,.61)
  const lip=follow('lip',Math.sin(p.insert*pi),3.12,.64)
  const pants=follow('pants',p.drop,2.34,.5)-p.drop
  const head=follow('head',p.tilt,3.2,.64)
  p.ear+=.003*pants+.023*Math.sin(3*t)+.64*(head-p.tilt)
  p.whisker=.05*pants+.73*breath+9*(head-p.tilt)
  p.ear+=.018*Math.sin(5.1*t+.63)+.064*g.active*Math.sin(t*4.38)
  p.brow+=.058*breath
  p.nod+=1.2*Math.sin(3.1*t+.8)
  seq.push({...p,...g,curl,breath,hem,cuff,nearCuff,panels,root,mid,tip,pocket,lip,pants})
 }
 return t=>seq[Math.round(t*120)]
}
export function geometry(p){
 const torso=pose(model,{x:553+p.weight,y:747+p.drop,pelvis:p.hips,torso:p.lean}).body
 const ca=Math.cos(torso.a),sa=Math.sin(torso.a)
 function top(x,y){
  const rise=p.shoulder*smooth(250,420,y)*smooth(690,440,y)*(x-551)/185
  const u=(x-553)*(1+.009*p.breath*bell(y-450,230)),v=y-747+rise-4*p.breath*bell(y-457,253)
  return [torso.x+ca*u-sa*v,torso.y+sa*u+ca*v]
 }
 const hem=Math.max(-48,Math.min(43,p.hem))
 const depth=p.pocket,open=p.reach
 function body(x,y){
  const [a,b]=top(x,y),k=smooth(556,855,y)
  const side=smooth(620,450,x)+smooth(614,817,x)
  const skirt=smooth(680,1078,y)*side
  const pull=bell(x-459,153)*bell(y-776,222)
  const panel=p.panels[x<615?0:1]
  const wave=lerp(panel.lag,panel.edge,smooth(820,1080,y))
  const sway=wave*.75+panel.kick*23+(x<615?1:-1)*10*p.swing
  const rim=bell(x-418,98)*bell(y-711,123)
  const u=a*(1-k)+(x+p.weight)*k+skirt*sway-(14*open+6*p.lip)*rim
  const v=b*(1-k)+(y+p.drop+p.hips*(x-553))*k
  return [u+pull*(-5*depth-3*open),v+skirt*(.17*wave+4*p.wave-19*panel.kick)+pull*(13*depth-3*open+4*p.lip)]
 }
 function far(x,y){
  const [ex,ey]=orbit(x,y,rest.tip,p.wrist*smooth(716,821,y))
  const [fx,fy]=orbit(ex,ey,rest.mid,p.flex*smooth(527,684,y+.22*(x-776)))
  const [gx,gy]=orbit(fx,fy,shoulder,p.arm)
  const hold=smooth(357,462,y)
  return top(x+(gx-x)*hold+p.cuff*16*bell(y-598,61),y+(gy-y)*hold+p.shoulder*hold*smooth(456,760,y))
 }
 function leg(x,y,i){
  const {at,lift,roll,drive,load,pivot}=p.feet[i]
  const foot=smooth(1030,1244,y)
  const [ax,ay]=orbit(x,y,pivot,roll*foot)
  const phase=smooth(716,1250,y)
  const knee=bell(y-1068,198)
  const hip=p.weight+clamp((x-460)/210)*4*p.wave
  const dx=at-p.travel
  const advance=drive*(i?43:53)+load*15
  const fx=lerp(hip,dx,phase)+advance*knee
  const fy=lerp(p.drop+p.hips*(x-553),-lift,phase)-drive*11*knee
  // Compress the folds behind the knee and let the cuff settle above the shoe.
  const center=i?652:423
  const across=Math.tanh((x-center)/65)
  const fold=bell(y-1151,96)*(drive*3.8+load*3.2+p.pants*.16)
  const width=across*(8*drive+4*load)*bell(y-1100,132)
  const tuck=(1-across)*.5*drive*bell(y-1094,94)
  return [ax+fx+width-9*tuck+fold*Math.sin(y*.049),
    ay+fy+fold*Math.cos(y*.051)+3*tuck]
 }
 function tail(x,y){
  // Transport tangent changes down one continuous textured mesh.
  const u=smooth(304,142,x),v=smooth(996,785,y)
  const [a,b]=orbit(x,y,{x:153,y:932},(p.tip-p.mid)*v*.94)
  const [c,d]=orbit(a,b,{x:221,y:989},(p.mid-p.root)*u)
  const [tx,ty]=orbit(c,d,{x:296,y:972},p.root*.82)
  return [tx+p.weight+hem*.31,ty+p.drop+7*p.wave+v*34*p.curl]
 }
 const backSwing=-.20*p.swing-.035*p.wave
 const lift=open*(1-p.insert)
 const angle=backSwing+.35*lift+.113*p.insert+.021*Math.sin(p.breath)+.016*p.lip
 const pivot={x:381,y:410}
 const cuff={x:319,y:592}
 const [cx,cy]=orbit(cuff.x,cuff.y,pivot,angle)
 const [elX,elY]=top(cx+9*p.nearCuff,cy-29*lift+7*p.nearCuff)
 const wrist={x:311,y:749}
 const neutral=top(...orbit(wrist.x,wrist.y,pivot,angle-.07*p.wave))
 const goal=body(390+82*p.insert+6*p.lip,519+157*p.insert+6*p.lip)
 const wx=neutral[0]*(1-open)+goal[0]*open+55*Math.sin(pi*open),wy=neutral[1]*(1-open)+goal[1]*open+26*Math.sin(pi*open)
 function upper(x,y){
  const [u,v]=orbit(x,y,pivot,angle*smooth(329,486,y))
  return top(u,v-29*lift*smooth(376,564,y))
 }
 function fore(x,y){
  const t=(y-cuff.y)/(wrist.y-cuff.y)
  const q=(x-cuff.x+8*t)* (1-.018*open*smooth(690,770,y))
  const axis=Math.atan2(wy-elY,wx-elX)-pi/2
  const palm=-.17*open-.30*lift+.37*p.insert+.5*backSwing
  // Round the wrist over the last part of the forearm. Keep the palm rigid.
  const length=157, radius=46
  const d=y-wrist.y
  const blend=clamp((d+radius)/(2*radius))
  const inDist=d>radius?0:d-radius*blend*blend
  const outDist=d-inDist
  const dx=(wx-elX)/length,dy=(wy-elY)/length
  const a=axis+(palm-axis)*blend
  const u=wx+dx*inDist-Math.sin(palm)*outDist+q*Math.cos(a)
  const v=wy+dy*inDist+Math.cos(palm)*outDist+q*Math.sin(a)
  // The wrist follows the mouth of the pocket; the cloth masks the fingertips.
  return [u,v]
 }
 return {body,far,tail,upper,fore,leg:(x,y)=>leg(x,y,0),backLeg:(x,y)=>leg(x,y,1),
  pocket:(x,y)=>{
   const [u,v]=body(x,y),pressure=bell(y-767,95)*depth
   const contact=bell(x-468,69)*bell(y-694,84)
   return [u+pressure*(x-463)*.13,v+pressure*6+contact*(7*p.lip+4*depth)]
  },opening:body,seat:body,lining:body}
}
