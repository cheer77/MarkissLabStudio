import * as T from './three.module.js'
import {pose} from './rig.js'

const smooth=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u)}
const bell=(v,r)=>smooth(r,0,Math.abs(v))
function transform(from,to){
 const a=to.a-from.a,c=Math.cos(a),s=Math.sin(a)
 return (x,y)=>[to.x+c*(x-from.x)-s*(y-from.y),to.y+s*(x-from.x)+c*(y-from.y)]
}
function layer(image,mask,cut,step){
 const {width:w,height:h}=image
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 const ctx=canvas.getContext('2d')
 if(mask)ctx.clip(new Path2D(mask))
 ctx.drawImage(image,0,0)
 ctx.globalCompositeOperation='destination-out'
 for(const path of cut)ctx.fill(new Path2D(path))
 ctx.globalCompositeOperation='source-over'
 const texture=new T.CanvasTexture(canvas)
 texture.colorSpace=T.SRGBColorSpace
 const geo=new T.PlaneGeometry(w,h,w/step,h/step)
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,side:T.DoubleSide}))
 mesh.frustumCulled=false
 const pos=geo.attributes.position,rest=pos.array.slice()
 return {ctx,texture,mesh,update(fn){
  for(let i=0;i<pos.count;i++){
   const x=rest[i*3]+w/2,y=h/2-rest[i*3+1]
   const [u,v]=fn(x,y)
   pos.setXYZ(i,u,-v,0)
  }
  pos.needsUpdate=true
 }}
}
export function display(pack,image){
 const group=new T.Group(),[x,y]=pack.origin
 const bind={x,y,arms:pack.arms,legs:[{angle:1.62},{angle:1.52}]}
 const rest=pose(pack.model,bind)
 const arms=pack.arms.map(a=>layer(image,a.mask,[],8))
 const tail=layer(image,pack.tail.mask,[],8)
 const core=layer(image,null,[pack.tail.mask,...pack.arms.map(a=>a.mask)],4)
 ;[tail,core,...arms].forEach((l,i)=>{l.mesh.renderOrder=i;group.add(l.mesh)})
 function update(p={}){
  const pair=(key)=>bind[key].map((a,i)=>({...a,...p[key]?.[i]}))
  const state=pose(pack.model,{...bind,...p,arms:pair('arms'),legs:pair('legs')})
  const body=transform(rest.body,state.body),head=transform(rest.neck,state.neck)
  const legs=state.legs.map((l,i)=>['start','mid','tip'].map(key=>transform(rest.legs[i][key],l[key])))
  const {ctx,texture}=core
  ctx.clearRect(340,142,380,125)
  ctx.drawImage(image,340,142,380,125,340,142,380,125)
  pack.eyes.forEach(([cx,cy],i)=>{
   const blink=p.lids?.[i]??0
   if(!blink)return
   ctx.save();ctx.translate(cx,cy);ctx.scale(i?-1:1,1)
   ctx.beginPath();ctx.moveTo(-66,-27);ctx.quadraticCurveTo(-4,-28,57,-12)
   ctx.lineTo(50,-10+blink*26);ctx.quadraticCurveTo(-9,-26+blink*71,-66,-18)
   ctx.closePath();ctx.clip()
   const shade=ctx.createLinearGradient(0,-28,0,24)
   shade.addColorStop(0,'#a47963')
   shade.addColorStop(.52,'#d7ad90')
   shade.addColorStop(1,'#956f60')
   ctx.fillStyle=shade
   ctx.fillRect(-68,-29,133,66)
   ctx.globalAlpha=.16
   ctx.drawImage(image,491,324,76,45,-67,-28,130,62)
   ctx.restore()
   ctx.save();ctx.translate(cx,cy);ctx.scale(i?-1:1,1)
   ctx.strokeStyle='#251717';ctx.lineWidth=7;ctx.lineCap='round'
   ctx.beginPath();ctx.moveTo(-60,-17);ctx.quadraticCurveTo(-9,-26+blink*71,51,-10+blink*26);ctx.stroke();ctx.restore()
  })
  texture.needsUpdate=true
  core.update((u,v)=>{
   if(v<456){
    const i=u<x?0:1,[ex,ey]=pack.ears[i],[cx,cy]=pack.eyes[i],[bx,by]=pack.brows[i]
    const ear=(p.ears?.[i]??0)*smooth(153,64,v)*smooth(55,160,Math.abs(u-x))
    const [mx,my]=pack.mouth
    const eye=bell(u-cx,77)*bell(v-cy,40)
    const dx=(p.turn??0)*bell(u-x,265)*bell(v-244,218)+(p.gaze?.[i]??0)*eye-ear*(v-ey)
    const dy=(p.brows?.[i]??0)*bell(u-bx,82)*bell(v-by,52)
     -(p.smile??0)*bell(u-mx-32,32)*bell(v-my-12,32)+ear*(u-ex)
    const [a,b]=head(u+dx,v+dy),[c,d]=body(u,v),k=smooth(383,456,v)
    return [a+k*(c-a),b+k*(d-b)]
   }
   if(v<y)return body(u,v)
   const [upper,lower,foot]=legs[u<x?0:1]
   const [a,b]=upper(u,v),[c,d]=lower(u,v),[e,j]=foot(u,v)
   const k=smooth(y,1082,v),f=smooth(1070,1170,v),g=smooth(1250,1330,v)
   return [u+k*(a-u)+f*(c-a)+g*(e-c),v+k*(b-v)+f*(d-b)+g*(j-d)]
  })
  arms.forEach((layer,i)=>{
   const [upper,lower,hand]=['start','mid','tip'].map(key=>transform(rest.arms[i][key],state.arms[i][key]))
   layer.update((u,v)=>{
    const f=smooth(596,716,v),g=smooth(755,836,v),h=smooth(423,517,v)
    const [a,b]=upper(u,v),[c,d]=lower(u,v),[e,j]=hand(u,v),[m,n]=body(u,v)
    return [m+h*(a-m+f*(c-a)+g*(e-c)),n+h*(b-n+f*(d-b)+g*(j-d))]
   })
  })
  const [tx,ty]=pack.tail.pivot
  tail.update((u,v)=>{
   const a=(p.tail??0)*smooth(0,300,Math.hypot(u-tx,v-ty))
   return [tx+(u-tx)*Math.cos(a)-(v-ty)*Math.sin(a),ty+(u-tx)*Math.sin(a)+(v-ty)*Math.cos(a)]
  })
 }
 return {group,update}
}
