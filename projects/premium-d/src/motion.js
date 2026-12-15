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
// Each foot advances once every other beat. During stance its world target stays fixed.
export function gait(t){
 const phase=clamp((t-1.92)/2.8)*4,step=200
 const travel=step*(phase-Math.sin(phase*pi/2)*.28)
 const wave=Math.sin(pi*phase),active=smooth(0,.52,phase)*smooth(4,3.54,phase)
 const feet=[0,1].map(i=>{
  let at=0,lift=0,roll=0
  for(const start of [i,i+2]){
   const u=clamp((phase-start-.03)/.91)
   const air=Math.sin(pi*u)**2
   at+=step*2*(u-Math.sin(2*pi*u)/(2*pi))
   lift+=air*(i?68:75)
   roll+=air*(.48-.94*u)
  }
  return {at,lift,roll}
 })
 return {travel,feet,active,swing:Math.cos(phase*pi)*active,
  shift:27*wave,bounce:active*(14*Math.sin(2*pi*phase+.61)-3),wave}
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
  const breath=Math.sin(2.51*t)
  p.weight+=g.shift;p.lean+=.021*g.swing;p.hips+=.031*g.wave
  p.shoulder-=10*g.swing;p.drop+=g.bounce+2.8*breath
  p.nod+=-3*breath+4*g.wave;p.tilt+=.012*g.wave
  p.arm+=.20*g.swing;p.flex-=g.active*.21+.094*g.wave
  p.wrist+=.14*g.wave
  const x=g.travel+p.weight,hip=x-120*p.lean
  const hem=follow('cloth',hip,1.58,.5)-hip
  const cuff=follow('sleeve',p.flex,2.4,.56)-p.flex
  const root=follow('root',p.tail-.001*hem+.13*g.swing+.055*Math.sin(t*2.7),1.6,.67)
  const tip=follow('tip',root,1.24,.57)
  const pocket=follow('pocket',p.insert,2.6,.5)
  const pants=follow('pants',p.drop,2.34,.5)-p.drop
  p.ear+=.004*pants+.025*Math.sin(3*t)
  p.whisker=.035*pants+.5*Math.sin(4*t)
  seq.push({...p,...g,breath,hem,cuff,root,tip,pocket,pants})
 }
 return t=>seq[Math.round(t*120)]
}
export function geometry(p){
 const torso=pose(model,{x:553+p.weight,y:747+p.drop,pelvis:p.hips,torso:p.lean}).body
 const ca=Math.cos(torso.a),sa=Math.sin(torso.a)
 function top(x,y){
  const rise=p.shoulder*smooth(250,420,y)*smooth(690,440,y)*(x-551)/185
  const u=x-553,v=y-747+rise-2*p.breath*bell(y-457,253)
  return [torso.x+ca*u-sa*v,torso.y+sa*u+ca*v]
 }
 const hem=Math.max(-48,Math.min(43,p.hem))
 const depth=p.pocket,open=p.reach
 function body(x,y){
  const [a,b]=top(x,y),k=smooth(556,855,y)
  const side=smooth(620,450,x)+smooth(614,817,x)
  const skirt=smooth(680,1078,y)*side
  const pull=bell(x-459,153)*bell(y-776,222)
  const sway=hem*.72+(x<600?1:-.7)*19*p.swing
  const rim=bell(x-418,98)*bell(y-711,123)
  const u=a*(1-k)+(x+p.weight)*k+skirt*sway-20*open*rim
  const v=b*(1-k)+(y+p.drop+p.hips*(x-553))*k
  return [u+pull*(-5*depth-3*open),v+skirt*(.23*hem+5*p.wave)+pull*(13*depth-3*open)]
 }
 function far(x,y){
  const [ex,ey]=orbit(x,y,rest.tip,p.wrist*smooth(716,821,y))
  const [fx,fy]=orbit(ex,ey,rest.mid,p.flex*smooth(527,684,y+.22*(x-776)))
  const [gx,gy]=orbit(fx,fy,shoulder,p.arm)
  const hold=smooth(357,462,y)
  return top(x+(gx-x)*hold+p.cuff*11*bell(y-598,61),y+(gy-y)*hold+p.shoulder*hold*smooth(456,760,y))
 }
 function leg(x,y,i){
  const {at,lift,roll}=p.feet[i],ankle={x:i?674:383,y:i?1250:1253}
  const [ax,ay]=orbit(x,y,ankle,roll*smooth(1140,1240,y))
  const bend=lift/75,phase=smooth(740,1260,y)
  const knee=bell(y-1087,169)
  const hip=p.weight+Math.min(1,Math.max(-1,(x-553)/200))*3*p.wave
  const dx=at-p.travel
  const fx=hip*(1-phase)+dx*phase+32*bend*knee
  const fy=(p.drop+p.hips*(x-553))*(1-phase)-lift*phase
  const fold=bell(y-1162,113)*(bend*4.3+p.pants*.26)
  return [ax+fx+fold*Math.sin(y*.053),ay+fy+fold*Math.cos(y*.055)]
 }
 function tail(x,y){
  const dist=smooth(305,135,x),end=smooth(982,790,y)
  const [tx,ty]=orbit(x,y,{x:300,y:965},dist*(p.root+end*(p.tip-p.root)*.88))
  return [tx+p.weight+hem*.39,ty+p.drop+9*p.wave]
 }
 const backSwing=-.20*p.swing-.035*p.wave
 const lift=open*(1-p.insert)
 const angle=backSwing+.35*lift+.113*p.insert+.021*Math.sin(p.breath)
 const pivot={x:381,y:410}
 const cuff={x:319,y:592}
 const [cx,cy]=orbit(cuff.x,cuff.y,pivot,angle)
 const [elX,elY]=top(cx,cy-29*lift)
 const wrist={x:311,y:749}
 const neutral=top(...orbit(wrist.x,wrist.y,pivot,angle-.07*p.wave))
 const goal=body(390+71*p.insert,519+157*p.insert)
 const wx=neutral[0]*(1-open)+goal[0]*open+55*Math.sin(pi*open),wy=neutral[1]*(1-open)+goal[1]*open+26*Math.sin(pi*open)
 function upper(x,y){
  const [u,v]=orbit(x,y,pivot,angle*smooth(329,486,y))
  return top(u,v-29*lift*smooth(376,564,y))
 }
 function fore(x,y){
  const t=(y-cuff.y)/(wrist.y-cuff.y)
  const q=(x-cuff.x+8*t)* (1-.08*open*smooth(690,770,y))
  const axis=Math.atan2(wy-elY,wx-elX)-pi/2
  const a=axis*(1-smooth(668,792,y))+(-.17*open-.30*lift+.37*p.insert+.5*backSwing)*smooth(668,792,y)
  const f=clamp(t)
  const beyond=(t-f)*157
  const u=elX+(wx-elX)*f+q*Math.cos(a)-beyond*Math.sin(a)
  const v=elY+(wy-elY)*f+q*Math.sin(a)+beyond*Math.cos(a)
  // The wrist follows the mouth of the pocket; the cloth masks the fingertips.
  return [u,v]
 }
 return {body,far,tail,upper,fore,leg:(x,y)=>leg(x,y,0),backLeg:(x,y)=>leg(x,y,1),
  pocket:(x,y)=>{
   const [u,v]=body(x,y),pressure=bell(y-767,95)*depth
   return [u+pressure*(x-463)*.116,v+pressure*5]
  },opening:body,seat:body,lining:body}
}
