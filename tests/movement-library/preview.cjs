const A=require('../../core/adventure/index.cjs')
const labels=Object.keys(A.styles)
const shots=Array.from({length:20},(_,i)=>['grid'+i,i===15||i===16?4:2,i<15?'Movement samples':i<17?'Fighting styles':i<18?'Weapons':'Materials'])
exports.shots=shots
exports.create=()=> (c,{t})=>{
 const page=t<30?Math.floor(t/2):t<38?15+Math.floor((t-30)/4):Math.floor((t-4)/2),q=t<30?t/2-page:t<38?(t-30)/4-(page-15):(t-4)/2-page,u=A.smooth((q-.04)/.92),skin=['pip','kit','enemy','enemy']
 const {box,line,oval,group,path}=A.paint(c)
 const text=(x,y,s,size=21,col='#f4fbff')=>{c.font='bold '+size+'px Helvetica';c.fillStyle=col;c.fillText(s,x,y)}
 box(0,0,1280,720,0,'#101d33')
 text(35,46,'MARKISS LAB     /     MOVEMENT LIBRARY',25);text(1010,44,(page<15?'MOTION':page<17?'STYLES':page<18?'WEAPONS':'SURFACES')+'     '+String(page+1).padStart(2,'0')+' / 20',18,'#70e1e3')
 box(30,65,1220,3,1,'#33526a');box(30,65,1220*t/44,3,1,'#ffb34e')
 for(let j=0;j<4;j++)group(30+j%2*616,83+Math.floor(j/2)*310,0,1,1,()=>{
 box(0,0,602,296,14,j%2?'#bee2f2':'#daedf3')
 line('M24 265H578','#7aa9c3',2)
 let index=page*4+j,name=A.names[index],style=labels[j],o={style,enemy:j>=2,duration:1,scale:.47,origin:[301,264]}
 if(page<15){
 const travel=A.pose(name,1,o).hip[0]-301
 o.origin[0]-=travel/2
 if(['frontFlip','backFlip','sideFlip','aerialTwist','wallJump','wallRun','handspring'].includes(name))o.scale=.387
 if(name==='wallRun')line('M350 59V263','#5c8da7',5)
 const sample=f=>A.pose(name,f,o)
 if(name==='sprint'||name==='dash'||name==='flyingKick')A.trail(c,sample,u,p=>A.draw(c,p,{skin:skin[j],time:t}))
 const paired=['grab','lift','throw','counterThrow'].includes(name)
 const pair=paired&&A.grapple(name,u,{...o,origin:[name==='counterThrow'?341:228,264],scale:.406})
 const p=pair?pair.actor:sample(u)
 if(pair){
 A.draw(c,pair.victim,{color:'#455579',time:t,visor:'#ffd863'})
 if(pair.landed)A.effect(c,{time:.81,kind:'dust',point:[pair.victim.hip[0],264],force:.56},u)
 }
 if(name==='catchWeapon'||name==='disarm'){
 const goal=sample(.5).hands[name==='disarm'?0:1],v=name==='disarm'?A.smooth((u-.52)/.48):1-A.smooth(u/.5)
 const w=A.weapon('staff',{origin:[goal[0]+v*142,goal[1]-v*32-Math.sin(v*Math.PI)*45],angle:-.61+v*5,scale:.54})
 if(name==='catchWeapon')A.hold(p,w,[0,1],A.smooth((u-.36)/.14))
 else A.hold(p,w,[0],1-A.smooth((u-.5)/.08))
 A.drawWeapon(c,w)
 }
 A.draw(c,p,{skin:skin[j],time:t})
 if(!paired&&A.attacks[name]&&u>=.5&&u<.72){
 let n=A.attacks[name][0],m=sample(.5)
 A.effect(c,{time:.5,point:(n<2?m.hands:m.feet)[n%2],force:.41,kind:'impact'},u)}
 }else if(page<17){
 style=labels[index-60]
 const spec=A.styles[style],idx=Math.min(2,Math.floor(q*3)),n=spec.combo[idx]
 name=style+'   /   '+n
 const params={...o,origin:[204,264],scale:.397,style,enemy:index>=62}
 const p=A.sequence(spec.combo.map((m,i)=>[m,{at:i,duration:1,fade:.16}]),params)(3*q)
 const weapon={Ninja:'nunchaku',Archer:'bow',Spearman:'spear'}[style]
 const w=weapon&&A.weapon(weapon,{origin:[p.shoulder[0]+37,p.shoulder[1]+4],angle:weapon==='nunchaku'?u*23:weapon==='bow'?0:-.34,scale:.39,omega:weapon==='nunchaku'?9:0,draw:Math.sin(q*Math.PI)})
 if(w)A.hold(p,w,weapon==='nunchaku'?[1]:[0,1])
 A.draw(c,p,{skin:index===60?'pip':index===61?'kit':'enemy',time:t,visor:index===67?'#ffd880':undefined})
 if(w)A.drawWeapon(c,w)
 text(379,128,'RECOVERY',13,'#487295');text(379,151,spec.recovery,17,'#162843')
 text(379,187,'REACTION',13,'#487295');text(379,210,spec.reaction,17,'#162843')
 }else if(page===17){
 const type=['spear','staff','nunchaku','shield'][j];name=type
 const p=A.pose(['jab','parry','spinningKick','block'][j],u,{...o,origin:[224,264],scale:.56})
 const w=A.weapon(type,{origin:[p.shoulder[0]+63,p.shoulder[1]+13],angle:j===2?-.7:-.8+.9*Math.sin(u*Math.PI),scale:.67,omega:j===2?13:0,time:u})
 A.hold(p,w,j===2?[1]:[0,1])
 const front=A.draw(c,p,{skin:skin[j],time:t,defer:true});A.drawWeapon(c,w);front()
 }else{
 const m=Object.keys(A.surfaces)[index-72];name=m+'   /   bow + arrow'
 const shot=A.arrow([133,170],[580,170],[410,78,115,180],554,m,1.3),v=(q-.18)*2
 const e=shot.event,state=A.damage([e],v)
 if(!state.broken)box(410,78,115*(1-state.compression),180,7,A.surfaces[m][0],'#426589',3)
 A.drawWeapon(c,A.weapon('bow',{origin:[111,170],scale:.67,draw:1-A.smooth(q/.19)}))
 if(v>=0&&!state.broken)A.drawWeapon(c,shot.sample(v))
 if(state.broken)A.effect(c,{...e,kind:"shards"},v);else A.effect(c,e,v)
 }
 text(22,33,name,21,'#172841');text(533,32,String(index+1).padStart(2,'0'),16,'#487295')
 })
}
