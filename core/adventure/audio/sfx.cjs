// Original deterministic modal synthesis, mono source with equal-power panorama.
const {sin,PI,exp,min,max,sqrt}=Math
const banks={
 swish:[.27,412,.3,.06],whip:[.19,935,.28,.16],arrow:[.8,1540,.11,.14],spin:[.64,681,.23,.04],
 draw:[.56,135,.06,.17],light:[.23,136,.39,.45],heavy:[.63,57,.22,.85],kick:[.41,80,.41,.72],
 land:[.34,93,.33,.68],fall:[.55,68,.44,.49],steel:[1.1,1062,.18,.38],glass:[.94,2160,.18,.32],
 break:[.66,329,.51,.21],pop:[.22,398,.03,.43],boing:[.68,292,.04,.32],
 gasp:[.32,426,.17,.08],grunt:[.25,143,.2,.29],wood:[.32,253,.12,.43],snow:[.46,181,.23,.04]}
function sound(events,seconds,rate=48000){
 const out=new Float32Array(Math.round(rate*seconds)*2)
 for(let {sound:id,time,pan=0,pitch=1,gain=.36,timbre=1,force=1,seed=13} of events){
 if(!id)continue
 if(!banks[id])throw Error(id)
 const [length,hz,n,v]=banks[id],wind=['swish','whip','arrow','spin','draw'].includes(id)
 let ph=0,lp=0,j=0
 for(let i=0;i<length*rate;i++){
 let k=2*(Math.round(time*rate)+i)
 if(k>=out.length)break
 const t=i/rate,u=t/length
 seed=(1664525*seed+1013904223)>>>0
 const noise=seed/2147483648-1
 lp+=min(1,.17*timbre)*(noise-lp)
 let f=wind?1.32-.8*u:1+1.5*exp(-68*t)
 let env=wind?sin(PI*u)**1.6:exp(-6*u)*min(1,2700*t)
 if(id==='spin'){env*=.48+.45*sin(44*t);f+=.18*sin(44*t)}
 if(id==='draw'){f=.58+u;env*=.55+.45*sin(t*121)}
 if(id==='boing')f=1+.44*sin(57*t)*exp(-4*t)
 if(id==='gasp'||id==='grunt'){env=sin(PI*u);f=.86+.36*sin(u*PI)+.028*noise}
 if(id==='glass'||id==='steel')f=1
 ph+=2*PI*hz*pitch*f/rate
 let x=n*(wind?lp*2:noise*exp(-14*u)+lp)+v*(sin(ph)+.39*sin(ph*1.98*timbre))
 if(id==='steel'||id==='glass')x+=.19*sin(ph*2.52)+.13*sin(ph*3.86)+.14*sin(ph*1.019)
 if(id==='glass'||id==='break')x+=noise*(.3+.29*sin(t*153))*sin(37*t)**6
 if(id==='grunt')x+=.13*sin(ph*4)+.09*sin(ph*7)
 if(k>=0){x*=env*gain*force;out[k]+=x*sqrt(1-pan);out[k+1]+=x*sqrt(1+pan)}
 }
 }
 return out
}
module.exports={sound,banks}
