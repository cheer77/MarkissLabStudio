import {pose} from './rig.js'
const use=(id,x=0,y=0,r=0,w=1,h=w)=>'<use href="#'+id+'" transform="translate('+x+' '+y+') rotate('+r+') scale('+w+' '+h+')"/>'
const degrees=a=>a*180/Math.PI
const at=(p,content)=>'<g transform="translate('+p.x+' '+p.y+') rotate('+degrees(p.a)+')">'+content+'</g>'
export function display(pack,p={}){
 const [dx,near,far,width]=pack.views[p.view||'front'],profile=!far
 const [mouth,brow,tilt]=pack.emotions[p.emotion||'neutral']
 const hands=p.hands||pack.poses[p.pose||'idle']
 const model={...pack.model,shoulder:pack.model.shoulder*width,hip:pack.model.hip*width}
 const r=pose(model,{x:0,y:p.drop||0,torso:p.lean||0,head:p.nod||0,
 arms:hands.map(([x,y,a],i)=>({target:[x,y],bend:i?-1:1,rotation:a*Math.PI/180})),
 legs:[-1,1].map(s=>({target:[s*(24+width*10),104],rotation:0,bend:-s}))})
 function limb(l,color,w){
 const d='M'+l.start.x+' '+l.start.y+'L'+l.mid.x+' '+l.mid.y+'L'+l.tip.x+' '+l.tip.y
 return '<path d="'+d+'" stroke-width="'+(w+10)+'"/><path d="'+d+'" stroke="'+color+'" stroke-width="'+w+'"/>'
 }
 const arms=r.arms.map((l,i)=>limb(l,'#29bcae',25)+at(l.tip,use(hands[i][3])+'<rect x="-15" y="-1" width="30" height="13" rx="5" fill="#ffce4d" stroke-width="4"/>'))
 const legs=r.legs.map((l,i)=>{
  if(!profile)l.mid.x=(l.start.x+l.tip.x)/2
  return limb(l,'#2d4265',25)+at(l.tip,use('boot',0,0,0,i||profile?1:-1,1))
 }).join('')
 const eyes=[near,far].map((w,i)=>{
 if(!w)return ''
 const j=i*2-1,x=profile?51:dx+j*(far===1?46:43)
 const lid=p.lids?.[i]??0
 const open=use('eye',0,0,0,1,1-lid)+use('pupil',p.gaze?.[0]||0,p.gaze?.[1]||0,0,p.size||1,(p.size||1)*(1-lid))
 return '<g transform="translate('+x+' -4) scale('+w+' 1)">'+(lid>.85?use(p.emotion==='joy'?'squint':'lid'):open)+use('brow',0,-43+brow+(p.brows?.[i]||0),degrees(j*tilt))+use('blush',j*22,37)+'</g>'
 }).join('')
 const frill=p.frill||0
 const face=(profile?'':use('frill',dx?84:96,0,frill,-1,1))+use(p.view||'front')+use('frill',profile?-64:-92,0,-frill)+eyes+use(p.mouth||mouth,dx,42)+use('pin',profile?-38:-80,-60,-14,.69)
 const head=at(r.neck,'<g transform="translate(0 -78)">'+face+'</g>')
 const body=at(r.body,'<g transform="scale('+(.62+.38*width)+' 1)">'+use('torso')+'</g>')
 const raised=hands[1][1]<-110
 return at(r.root,use('tail',0,0,p.tail||0))+legs+(profile?arms[1]:'')+body+arms[0]+
  (!profile&&!raised?arms[1]:'')+head+(!profile&&raised?arms[1]:'')
}
