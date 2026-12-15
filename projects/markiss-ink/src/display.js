import {pose} from './rig.js'
const use=(id,x=0,y=0,a=0,w=1,h=w)=>'<use href="#'+id+'" transform="translate('+x+' '+y+') rotate('+a+') scale('+w+' '+h+')"/>'
const degrees=a=>a*180/Math.PI
const at=(p,content)=>'<g transform="translate('+p.x+' '+p.y+') rotate('+degrees(p.a)+')">'+content+'</g>'
const paw=(l,h)=>{
 const a=l.start,b=l.mid,d=l.tip
 const pt=t=>[a.x*(1-t)**2+2*t*(1-t)*b.x+d.x*t*t,a.y*(1-t)**2+2*t*(1-t)*b.y+d.y*t*t]
 const line=(u,v)=>'M'+pt(u)+' Q'+[pt(u)[0]+(v-u)*((1-u)*(b.x-a.x)+u*(d.x-b.x)),pt(u)[1]+(v-u)*((1-u)*(b.y-a.y)+u*(d.y-b.y))]+' '+pt(v)
 const stroke=(u,v,w,color)=>'<path d="'+line(u,v)+'" stroke-width="'+w+'" stroke="'+color+'"/>'
 return stroke(0,1,34,'#26203f')+stroke(0,1,24,'#df9765')+
 stroke(.78,.79,24,'#674349')+stroke(0,.52,41,'#26203f')+stroke(0,.52,31,'#eef0ff')+
 stroke(.42,.56,43,'#26203f')+stroke(.42,.56,34,'#fffaf7')+at(d,use(h[3]))
}
function face(p,dx,near,far){
 const q=dx!==0,shock=p.shock||0,happy=p.happy||0,curious=p.emotion==='curious'
 const [gx,gy]=p.gaze||[0,0]
 const eyes=[near,far].map((scale,i)=>{
  const side=i*2-1,lid=p.lids?.[i]||0,px=dx+side*(q?39:42)
  const open=(1-lid)*(.74+.26*shock+.12*happy)
  const tilt=side*(8*shock+10*happy-11)+(curious&&i?16:0)
  const brow=-37-9*shock-(curious&&i?11:0)-4*happy
  const iris=(p.size||1)*15
  const slant=-side*(7-6*shock-8*happy)
  const lidY=-11-25*shock-25*happy-(curious&&i?11:0)
  const clip='view'+i
  const ball=`<defs><clipPath id="${clip}"><path d="M-36 ${lidY-slant} L36 ${lidY+slant}V36H-36Z"/></clipPath></defs>
  <g transform="scale(1 ${(1-lid)*(.82+.18*shock+.12*happy)})">
  <g clip-path="url(#${clip})"><ellipse rx="32" ry="33" fill="#fffcf0"/>
  <g transform="translate(${gx*.88} ${gy*.72})"><circle r="${iris}" fill="#9adf3d" stroke-width="3"/><circle r="${iris*.63}" fill="#241c34" stroke="none"/><circle cx="-4" cy="-6" r="4.3" fill="white" stroke="none"/></g></g>
  <path d="M-30 ${lidY-slant}L30 ${lidY+slant}" stroke-width="6" opacity="${1-Math.max(shock,happy)}"/></g>`
  return `<g transform="translate(${px} -10) scale(${scale} 1)">
  ${open<.16?'<path d="M-25 0Q0 '+(happy?-21:18)+' 25 0" stroke-width="7"/>':ball}
  <path d="M-24 0Q-8 -8 19 -1" transform="translate(0 ${brow}) rotate(${tilt})" stroke-width="8"/>
  </g>`
 }).join('')
 const whiskers=[-1,1].map(s=>`<g transform="scale(${s} 1)" stroke-width="2.7">
 <path d="M41 24Q74 13 ${q&&s===1?98:125} 16M43 32Q84 31 ${q&&s===1?90:112} 46" stroke="#ffe8be"/>
 <path d="M32 22h1M39 28h1M29 30h1" stroke="#895440" stroke-width="4"/></g>`).join('')
 const mouth=happy>.35?'<path d="M-21 34Q0 41 21 32Q17 61 0 59Q-16 58 -21 34Z" fill="#542139" stroke-width="4"/><path d="M-11 51Q0 43 12 50Q1 63 -11 51" fill="#ff8079" stroke="none"/>':
 shock>.23?'<ellipse cy="45" rx="11" ry="13" fill="#572037"/><path d="M-5 50Q0 46 5 50" stroke="#ff8781"/>':
 '<path d="M-17 37Q-4 32 0 26Q8 36 20 '+(curious?29:36)+'" stroke-width="4"/>'
 return use('ear',q?71:69,-53,18-(p.ears||0),-1,1)+use('ear',q?-67:-69,-53,-18+(p.ears||0))+
 use(p.view||'front')+use('stripes')+use('stripes',0,0,0,-1,1)+eyes+
 `<g transform="translate(${dx*1.14} 0)">
 <path d="M-54 24Q-43 5 0 10Q44 6 54 24Q59 44 0 41Q-53 45 -54 24Z" fill="#fff1d2" stroke="none"/>
 ${whiskers}${mouth}<path d="M0 19V28" stroke-width="4"/>${use('nose',0,12)}</g>`
}
export function display(pack,p={}){
 const [dx,near,far,width]=pack.views[p.view||'front'],hands=p.hands||pack.poses.idle
 const model={...pack.model,shoulder:pack.model.shoulder*width}
 const r=pose(model,{x:0,y:p.drop||0,torso:p.lean||0,head:p.nod||0,
 arms:hands.map(([x,y,a],i)=>({target:[x,y],bend:i?-1:1,rotation:a*Math.PI/180})),
 legs:[-1,1].map(s=>({target:[s*34,104],rotation:0,bend:-s}))})
 const legs=r.legs.map((l,i)=>{
  const d='M'+l.start.x+' '+l.start.y+' L'+l.tip.x+' '+l.tip.y
  return '<path d="'+d+'" stroke-width="43"/><path d="'+d+'" stroke="#384265" stroke-width="33"/>'+at(l.tip,use('boot',0,0,0,i?1:-1,1))
 }).join('')
 const head=at(r.neck,'<g transform="translate(0 -67) scale('+(1-.045*(p.shock||0))+' '+(1+.055*(p.shock||0))+')">'+face(p,dx,near,far)+'</g>')
 const arms=r.arms.map((l,i)=>paw(l,hands[i]))
 return at(r.root,use('tail',0,0,p.tail||0))+legs+at(r.body,use('torso',0,0,0,width,1))+arms[1]+arms[0]+head
}
