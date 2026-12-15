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
 // Keep a narrow underlap in the coat fabric and at the tail root.
 if(cut.length){
  ctx.save()
  ctx.clip(new Path2D('M360 430Q383 480 377 531L376 645H689L685 531Q674 480 702 430Z M318 1077H343V1195H324L330 1151Z'))
  ctx.globalCompositeOperation='source-over'
  ctx.drawImage(image,0,0);ctx.restore()
 }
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
export function display(pack,image,paintMouth){
 const group=new T.Group(),[x,y]=pack.origin
 const bind={x,y,arms:pack.arms,legs:[{angle:1.62},{angle:1.52}]}
 const rest=pose(pack.model,bind)
 const arms=pack.arms.map(a=>layer(image,a.mask,[],4))
 const tail=layer(image,pack.tail.mask,[],8)
 const core=layer(image,null,[pack.tail.mask,...pack.arms.map(a=>a.mask)],4)
 ;[tail,core,...arms].forEach((l,i)=>{l.mesh.renderOrder=i;group.add(l.mesh)})
 // Texture sampled from the same head, softened only at the feathered perimeter.
 const lid=document.createElement('canvas');lid.width=152;lid.height=82
 const skin=lid.getContext('2d')
 skin.drawImage(image,463,328,134,59,0,0,152,82)
 const shadow=skin.createLinearGradient(0,0,0,82)
 shadow.addColorStop(0,'#56312159');shadow.addColorStop(.4,'#96583142')
 shadow.addColorStop(.76,'#65371e81');shadow.addColorStop(1,'#56312145')
 skin.fillStyle=shadow;skin.fillRect(0,0,152,82)
 skin.fillStyle='#fff';skin.globalCompositeOperation='destination-in';skin.filter='blur(5px)'
 skin.fill(new Path2D('M1 8 Q68 2 142 16 L140 55 Q117 77 68 73 Q15 70 1 8Z'))
 function update(p={}){
  const pair=(key)=>bind[key].map((a,i)=>({...a,...p[key]?.[i]}))
  const state=pose(pack.model,{...bind,...p,arms:pair('arms'),legs:pair('legs')})
  const body=transform(rest.body,state.body),head=transform(rest.neck,state.neck)
  const legs=state.legs.map((l,i)=>['start','mid','tip'].map(key=>transform(rest.legs[i][key],l[key])))
  const {ctx,texture}=core
  ctx.clearRect(0,0,1024,411)
  if(!p.swap){
  ctx.drawImage(image,0,0,1024,411,0,0,1024,411)
  paintMouth(ctx,p.lips)
  pack.eyes.forEach(([cx,cy],i)=>{
   const blink=p.lids?.[i]??0
   if(!blink)return
   ctx.save();ctx.translate(cx,cy-i);ctx.scale(i?-1:1,1)
   // Upper and lower lids converge on the same curved lash line.
   const shut=smooth(.68,.97,blink)
   const arc=(a,b)=>a+(b-a)*blink
   const lash=new Path2D()
   lash.moveTo(-64,arc(-17,-12))
   lash.bezierCurveTo(-43,arc(-20,17),16,arc(-15,23),53,arc(-10,1))
   ctx.save()
   const opening=new Path2D(lash)
   opening.lineTo(80,-45);opening.lineTo(-80,-45);opening.closePath()
   ctx.clip(opening)
   ctx.drawImage(lid,-76,-40)
   ctx.restore()
   if(shut){
    ctx.globalAlpha=shut
    ctx.drawImage(lid,-76,-40)
    ctx.globalAlpha=1
   }
   const edge=new Path2D()
   edge.moveTo(-67,arc(-18,-16))
   edge.bezierCurveTo(-43,arc(-24,11),16,arc(-20,17),55,arc(-11,0))
   edge.bezierCurveTo(16,arc(-11,28),-43,arc(-15,23),-67,arc(-18,-16))
   ctx.fillStyle='#241512'
   ctx.shadowBlur=3;ctx.shadowColor='#492817b0'
   ctx.fill(edge)
   ctx.restore()
  })
  }else ctx.clearRect(0,403,1024,8)
  texture.needsUpdate=true
  core.update((u,v)=>{
   if(v<456){
    const i=u<x?0:1,[ex,ey]=pack.ears[i],[cx,cy]=pack.eyes[i],[bx,by]=pack.brows[i]
    const ear=(p.ears?.[i]??0)*smooth(153,64,v)*smooth(55,160,Math.abs(u-x))
    const [mx,my]=pack.mouth
    const eye=smooth(58,23,Math.abs(u-cx))*bell(v-cy,33)*(1-(p.lids?.[i]??0))
    const dx=(p.turn??0)*bell(u-x,300)*bell(v-244,250)+(p.gaze?.[i]??0)*eye-ear*(v-ey)
    const dy=10*p.lips.open*bell(u-533,166)*bell(v-365,72)+(p.brows?.[i]??0)*bell(u-bx,82)*bell(v-by,52)
     -(p.smile??0)*(bell(u-mx-31,46)*bell(v-my-12,43)+.31*bell(u-mx-73,75)*bell(v-my+24,45))+ear*(u-ex)
    const [a,b]=head(u+dx,v+dy),[c,d]=body(u,v),k=smooth(383,456,v)
    return [a+k*(c-a),b+k*(d-b)]
   }
   if(v<y)return body(u,v)
   const [upper,lower,foot]=legs[u<x?0:1]
   const [a,b]=upper(u,v),[c,d]=lower(u,v),[e,j]=foot(u,v)
   const k=smooth(y,1082,v),f=smooth(1070,1170,v),g=smooth(1250,1330,v)
   const [ox,oy]=body(u,v)
   return [ox+k*(a-ox)+f*(c-a)+g*(e-c),oy+k*(b-oy)+f*(d-b)+g*(j-d)]
  })
  arms.forEach((layer,i)=>{
   const [upper,lower,hand]=['start','mid','tip'].map(key=>transform(rest.arms[i][key],state.arms[i][key]))
   layer.update((u,v)=>{
    const f=smooth(582,734,v),g=smooth(749,850,v)
    const h=smooth(435,541,v)
    const [a,b]=upper(u,v),[c,d]=lower(u,v),[e,j]=hand(u,v),[m,n]=body(u,v)
    return [m+h*(a-m+f*(c-a)+g*(e-c)),n+h*(b-n+f*(d-b)+g*(j-d))]
   })
  })
  const [tx,ty]=pack.tail.pivot
  tail.update((u,v)=>{
   const along=smooth(302,94,u)
   const tip=along*smooth(1170,960,v)
   const a=(p.tail??0)*along+(p.tip??0)*tip
   return [tx+(u-tx)*Math.cos(a)-(v-ty)*Math.sin(a)-tip*12,ty+(u-tx)*Math.sin(a)+(v-ty)*Math.cos(a)]
  })
  return state
 }
 return {group,update}
}
