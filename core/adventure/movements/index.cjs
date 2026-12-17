const {sin,cos,PI,max,min,abs,sign}=Math
const {smooth:S,clip:C,pulse,mix,bell,lerp:L}=require('../animation/curve.cjs')
const styles=require('../presets/styles.cjs')
const gait={walk:[192,21,5,.05],run:[315,45,11,.27],sprint:[450,65,17,.51]}
const flight={
 jump:[64,136,0,0],longJump:[300,115,0,.35],wallJump:[-207,218,-.36,-.38],
 frontFlip:[178,235,1,.04],backFlip:[-143,226,-1,-.12],sideFlip:[220,197,1,.24],
 cartwheel:[274,76,1,0],handspring:[237,138,1,.22],aerialTwist:[189,240,1,.1],
 vault:[255,143,0,.91],rebound:[-120,106,0,-.55],roll:[244,39,1,.12],dive:[265,68,.22,.21]
}
// end effector, reach, height above hips, impulse tilt, arc, turn
const attacks={
 jab:[1,157,120,.27,8],cross:[0,178,101,.52,17],hook:[1,137,123,.36,73],
 uppercut:[0,93,176,.25,-81],elbowStrike:[0,112,97,.58,45],kneeStrike:[3,88,65,.18,63],
 frontKick:[3,155,40,-.38,18],sideKick:[3,176,69,-.88,27],spinningKick:[2,169,89,-.75,60,1],
 flyingKick:[3,183,12,-.97,22],sweep:[2,151,-27,-.88,7],legTrip:[3,132,-80,-.25,-21],
 grab:[1,124,94,.35,22],lift:[1,75,189,-.29,-60],throw:[0,153,18,.98,113],
 counterThrow:[1,-118,73,-.91,120],catchWeapon:[1,100,154,.06,35],
 disarm:[0,138,143,.23,-39],counterAttack:[1,163,96,.37,33]
}
const others='dash slide suddenStop landing hardLanding recovery stumble wallRun block parry dodge duck backbend lightHit heavyHit knockback lossOfBalance trip fallForward fallBackward groundBounce slideOnGround wallImpact stunned getUp'.split(' ')
const names=[...Object.keys(gait),...others,...Object.keys(flight),...Object.keys(attacks)]
function pose(name,time,opt={}){
 const {style='Kit',scale=1,direction:D=1,force=1,amplitude:A=1,variant:V=0,origin:[ox,baseline]=[0,0],speed=1,target}=opt
 let ground=baseline
 const profile=styles[style]
 if(!profile||!['idle',...names].includes(name)||!(scale>0&&speed>0&&abs(D)===1))throw Error('Unknown action, style or invalid transform: '+name)
 const duration=opt.duration??1/profile.tempo
 if(!(duration>0))throw Error('duration')
 const u=C(time*speed/duration),E=(a,b)=>S((u-a)/(b-a)),P=(...p)=>pulse(u,...p),B=(c,w)=>bell(u,c,w)
 const load=P(.01,.21,.23,.44),drive=P(.23,.48,.53,.9),settle=P(.59,.77,.78,1),v=C((u-.2)/.6),arc=4*v*(1-v)
 let x=0,h=96,tilt=profile.lean,spin=0,stretch=1,turn=1,curl=0,air=0,stride=0,slide=0,low=0
 const arms=[null,null],legs=[null,null],lock=[true,true]
 const dist=n=>opt.distance??n*A,alt=V%2?1:-1
 const set=(i,X,Y,w=1)=>{(i<2?arms:legs)[i%2]=[X,Y,w]}
 if(gait[name]){
 const [len,lift,bob,r]=gait[name]
 x=dist(len)*u;tilt+=r;stride=sin(4*PI*u)
 h+=bob*cos(8*PI*u);curl=8*stride
 for(let i=0;i<2;i++){
 let phase=u*2+i*.5,step=Math.floor(phase),f=C((phase-step)/.5)
 let anchor=dist(len)*.5*(step+S(f)-i*.5-.25)
 set(i+2,anchor-x,h-11-lift*sin(PI*f));lock[i]=f===0||f===1
 set(i,(i?1:-1)*(26+73*stride),-21-66*abs(stride))
 }
 }else if(flight[name]){
 const [len,high,rev,angle]=flight[name],rot=v-.09*sin(v*2*PI)
 x=dist(len)*v;air=arc;spin=rev*2*PI*rot
 h+=(opt.height??high*A)*arc-43*load-36*settle
 tilt+=.48*load+angle*arc+.43*settle
 stretch+=.19*B(.26,.066)-.16*arc-.18*settle
 curl=24*sin(v*PI*2)
 if(name==='wallJump')x+=80*sin(PI*v)
 if(name==='aerialTwist')turn=cos(4*PI*v)
 if(name==='sideFlip')turn=cos(2*PI*v)
 if(name==='roll'){h+=18*arc;stretch-=.19*arc}
 if(name==='dive'){h-=66*E(.67,.91);tilt-=1.4*E(.81,1);slide=E(.75,1)}
 if(name==='rebound')h+=34*sin(PI*C((u-.8)*5))
 for(let i=0;i<2;i++){
 const j=2*i-1,open=['cartwheel','sideFlip'].includes(name)
 const reach=open?93:54
 const a=spin+j*arc*(open?1.12:.45)
 set(i+2,-reach*sin(a)+j*28*cos(a),reach*cos(a)+j*21*sin(a)-22*arc,min(1,arc*2))
 let w=arc,ax=j*(72+31*arc),ay=-124+67*sin(PI*2*v+j)
 if(['handspring','cartwheel','vault'].includes(name)){
 const q=P(.31,.44,.55,.69);w=max(q,w);ax=L(ax,dist(len)*.5-x+j*34,q);ay=L(ay,h-(name==='vault'?108:12),q)
 }
 set(i,ax,ay,w)
 }
 }else if(attacks[name]){
 const [i,reach,up,lean,bow,rev]=attacks[name],q=P(.24,.5,.56,.91)
 tilt+=A*(-.39*load+lean*drive+.12*force*settle);curl=alt*19*drive
 h+=-25*load+6*drive-12*settle;stretch+=.13*drive-.12*load
 x=dist(20)*force*drive-12*load;spin=(rev||0)*2*PI*E(.13,.64)
 if(name==='flyingKick'){air=arc;x=dist(189)*v;h+=(opt.height??116)*arc}
 if(name==='sweep')h-=52*drive
 if(name==='counterAttack'){tilt-=.57*load;set(0,43,-125,load)}
 if(name==='lift')h-=28*load
 let rx=reach*A,ry=-up*A+V*13
 if(target){rx=(target[0]-ox)/(D*scale)-x;ry=(target[1]-ground)/scale+h}
 const sweep=sin(PI*C((u-.24)/.26))
 set(i,L(i<2?-32:24,rx,q),L(i<2?-75:16,ry,q)-(bow+V*36)*sweep,P(.015,.23,.62,.955))
 if(['grab','lift','throw','counterThrow','catchWeapon'].includes(name))set(1-i,rx-26,ry+26,q)
 if(name==='spinningKick')turn=cos(spin)
 }else switch(name){
 case 'idle':h+=sin(2*PI*time*speed)*2;break
 case 'dash':x=dist(244)*E(.16,.67);tilt+=.63*drive-.27*settle;h-=29*(load+drive);break
 case 'slide':x=dist(263)*(1-(1-u)**2);slide=P(0,.27,.68,1);h-=66*slide;tilt-=1.29*slide;break
 case 'suddenStop':x=dist(129)*(1-(1-u)**4);tilt+=.55-.99*E(0,.29)+.5*E(.32,.68);h-=43*B(.33,.17);break
 case 'landing':case 'hardLanding':{
 const w=name==='landing'?1:1.55
 h+= (opt.height??92)*A*(1-E(0,.3))-35*w*B(.41,.1)+14*w*B(.62,.094)
 air=1-E(0,.3);tilt+=w*.59*B(.45,.16);stretch-=.17*w*B(.4,.1)
 if(w>1)set(1,102,h-12,P(.21,.41,.53,.82))
 break}
 case 'recovery':h-=57*(1-E(.12,.77));tilt+=.8*(1-E(.14,.66))-.27*settle;break
 case 'stumble':x=dist(166)*(.62*E(.1,.42)+.38*E(.44,.8));tilt+=1.02*drive;h-=23*abs(sin(2*PI*u));set(0,-95,-117,drive);break
 case 'wallRun':x=dist(100)*E(0,.25);h+=(opt.height??230)*A*E(.19,1);tilt-=.51*drive
 for(let i=0;i<2;i++)set(i+2,85+14*cos(6*PI*u+i*PI),sin(6*PI*u+i*PI)*64,E(0,.24));break
 case 'block':h-=22*drive;tilt-=.23*drive;set(0,71,-136,drive);set(1,82,-93,drive);break
 case 'parry':tilt+=.26*drive;set(1,117,-82-76*E(.25,.56),P(0,.3,.57,.88));break
 case 'dodge':tilt-=(.69+.28*V)*drive;x-=dist(56)*drive;h-=24*drive;break
 case 'duck':h-=61*drive;tilt+=(.78-.41*V)*drive;stretch-=.2*drive;break
 case 'backbend':tilt-=1.65*drive;curl=-32*drive;set(0,-137,73,drive);break
 case 'lightHit':tilt-=.41*B(.28,.11);curl=-14*drive;break
 case 'heavyHit':tilt-=1.1*P(0,.24,.31,.77)*force;h-=40*settle;set(1,24,-179,drive);break
 case 'knockback':x=-dist(237)*force*E(.05,.81);air=arc;h+=(opt.height??92)*arc-36*settle;tilt-=.8*drive;break
 case 'lossOfBalance':tilt+=.74*sin(2*PI*u)*sin(PI*u);set(2,-103,3,drive);break
 case 'trip':tilt+=1.15*drive;x=dist(126)*E(.15,.83);set(2,-91,-26,drive);h-=62*settle;break
 case 'fallForward':case 'fallBackward':case 'getUp':{
 const f=name==='getUp'?1-E(.13,.8):E(.1,.68),dir=name==='fallBackward'?-1:1
 low=f;tilt=L(tilt,dir*1.35,f);h-=80*f;h+=(V?40:19)*B(.79,.065)*force
 x=dir*dist(75)*f;set(1,dir*133,0,f);break}
 case 'groundBounce':low=1;h=15+(opt.height??79)*force*abs(sin(PI*u*3))*(1-u)**2;tilt=1.31+.46*B(.18,.1);break
 case 'slideOnGround':low=1;tilt=-1.38;h=19;x=dist(280)*(1-(1-u)**3);break
 case 'wallImpact':x=dist(120)*(E(0,.32)-.36*E(.35,.68));tilt-=.77*B(.43,.11);stretch-=.31*B(.35,.07);h-=58*E(.51,.91);break
 case 'stunned':tilt+=.32*sin(u*PI*5);curl=23*sin(u*PI*4);h-=17*drive;break
 default:throw Error(name)
 }
 if(!attacks[name]&&!flight[name]){tilt=profile.lean+(tilt-profile.lean)*A;curl+=8*(force-1)*drive}
 // Landing targets are world foot positions, strike targets are effector positions.
 if(!attacks[name]){
 const travel=gait[name]?u:flight[name]?v:E(.04,.93)
 if(target){
   const last=pose(name,duration/speed,{...opt,target:null})
   x+=(target[0]-last.hip[0])/(D*scale)*travel
   const dy=(ground-target[1])*travel
   ground-=dy
  }
 if(opt.height!=null&&!flight[name]&&!['wallRun','knockback','landing','hardLanding','groundBounce'].includes(name))h+=opt.height*drive
 }else if(name!=='flyingKick')h+=(opt.height??0)*drive
 stretch+=.085*(force-1)*drive;curl+=12*(A-1)*load
 const angle=tilt+spin,hip=[ox+D*scale*x,ground-scale*h]
 const world=([a,b])=>[hip[0]+a*D*scale,hip[1]+b*scale]
 const tr=(a,b)=>world([a*cos(angle)-b*sin(angle),b*cos(angle)+a*sin(angle)])
 const shoulder=tr(0,-80*stretch),head=tr(curl*.27,-(opt.enemy?135:146)*stretch)
 head[1]=min(head[1],ground-scale*(opt.enemy?48:66))
 const hands=[],feet=[]
 for(let i=0;i<2;i++){
 const j=i*2-1,foot=legs[i],hand=arms[i]
 let f=[j*profile.stance,h-11]
 if(low)f=mix(f,[-sign(tilt)*(101+j*27),-3+j*8],low)
 if(slide)f=mix(f,[104+j*34,h-16-(i?0:12)],slide)
 if(air&&!foot)f=mix(f,[j*49,34+j*15],air)
 if(foot)f=mix(f,foot,foot[2])
 let g=tr(j*66+27,-profile.guard-j*23+sin(time*speed*8+j)*6)
 if(hand)g=mix(g,world(hand),hand[2])
 feet.push(world(f));hands.push(g)
 if(air||slide||low||foot?.[2]>0&&!gait[name])lock[i]=false
 }
 if(target&&attacks[name]){
 const id=attacks[name][0],list=id<2?hands:feet
 list[id%2]=mix(list[id%2],target,P(.39,.5,.56,.69))
 }
 return {name,hip,shoulder,head,hands,feet,lock,scale,ground,angle:D*angle,spin:D*spin,face:D*turn,air,low,slide,curl:D*curl,stretch,phase:u}
}
module.exports={pose,names,attacks}
