import * as T from './three.module.js'
import {layers} from './layers.js'
import {motion,geometry} from './motion.js'
import {acting} from './acting.js'
const image=(await new T.TextureLoader().loadAsync('/face.png')).image
const renderer=new T.WebGLRenderer({alpha:true,preserveDrawingBuffer:true,antialias:true})
renderer.setSize(1920,1080)
const scene=new T.Scene(),camera=new T.OrthographicCamera(-572,2116,60,-1452,1,1000)
camera.position.z=500
const sample=motion(acting,13.5)
const uniforms={}
for(const k of ['look','blink','yaw','tilt','brow','smirk','nod','ear','squint','whisker','shock','jaw','span']) uniforms[k]={value:0}
const vertexShader='varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
const face={fragmentShader:`
 uniform sampler2D art;
 uniform float look,blink,yaw,tilt,brow,smirk,nod,ear,squint,whisker,shock,jaw,span;
 varying vec2 v;
 float bell(float a,float r){return 1.-smoothstep(0.,r,abs(a));}
 float spot(vec2 p,vec2 c,vec2 r){return bell(length((p-c)/r),1.);}
 vec2 rotateAt(vec2 p,vec2 c,float a){
  float s=sin(a),k=cos(a);
  return c+mat2(k,-s,s,k)*(p-c);
 }
 vec4 sampleAt(vec2 p){return texture2D(art,vec2(p.x/1122.,1.-p.y/1402.));}
 // Each lid follows its own perspective. Map the narrowing aperture back
 // to the original iris, preserving the texture above the upper lash.
 vec2 bounds(float t,bool farEye){
  float arc=4.*t*(1.-t);
  if(farEye)return vec2(168.-2.*t-7.5*arc,168.-2.*t+11.7*arc);
  return vec2(128.7+24.*t-5.8*arc,129.+29.*t+(9.+5.*(1.-t))*arc);
 }
 vec4 eye(vec2 p,bool farEye){
  float x0=farEye?642.:517.,w=farEye?44.:61.;
  float t=(p.x-x0)/w;
  vec4 original=sampleAt(p);
  if(t<=0.||t>=1.)return original;
  float arc=4.*t*(1.-t);
  vec2 b=bounds(t,farEye);
  float h=b.y-b.x;
  float k=blink+(1.-blink)*squint*(farEye?1.:.28);
  float bottom=b.y-1.3*k*arc;
  float edge=mix(b.x,bottom,k);
  float inside=smoothstep(.0,.32,arc);
  if(p.y<b.x-7.||p.y>b.y+3.)return original;
  float gaze=look*(farEye?.216:.165);
  float u=t-gaze*arc;
  vec2 src=bounds(u,farEye);
  float v=(p.y-b.x)/max(.1,h);
  vec4 iris=sampleAt(vec2(x0+w*u,mix(src.x,src.y,v)));
  float mask=smoothstep(0.,2.8,p.y-b.x)*(1.-smoothstep(b.y-4.,b.y-1.,p.y));
  vec4 result=mix(original,iris,mask*inside);
  // Fur from the same cheek, shaded down to the moving lash.
  vec3 fur=sampleAt(vec2(557.+t*55.,248.+(p.y-b.x)*.68)).rgb;
  vec3 tint=mix(vec3(.94,.77,.61),vec3(.59,.37,.24),clamp(v,0.,1.));
  vec3 skin=mix(tint,fur,.32);
  float above=smoothstep(b.x-6.,b.x-1.6,p.y);
  float below=1.-smoothstep(edge-.7,edge+.8,p.y);
  float shut=smoothstep(.80,.98,k);
  below=max(below,shut*(1.-smoothstep(b.y+.4,b.y+2.6,p.y)));
  float move=smoothstep(0.,.19,k);
  float cover=above*below*move*inside;
  result.rgb=mix(result.rgb,skin,cover);
  float lash=1.-smoothstep(1.05,2.4,abs(p.y-edge));
  result.rgb=mix(result.rgb,vec3(.075,.034,.023),lash*inside*move);
  float startled=smoothstep(.31,.91,shock)*(1.-k);
  vec2 rel=vec2((t-.53-.135*look)*w,p.y-(b.x+b.y)*.5);
  float irisDist=length(rel*vec2(.79,1.08));
  vec3 wide=mix(vec3(.99,.93,.8),vec3(.11,.087,.043),1.-smoothstep(8.,9.,irisDist));
  wide=mix(wide,vec3(.51,.68,.24)+rel.y*.024,1.-smoothstep(6.6,7.7,irisDist));
  wide=mix(wide,vec3(.045,.037,.021),1.-smoothstep(3.,4.,length(rel*vec2(1.,.51))));
  wide+=vec3(1.-smoothstep(.69,1.45,length(rel-vec2(-2.,-2.))));
  result.rgb=mix(result.rgb,wide,startled*inside*mask);
  return result;
 }
 void main(){
  vec2 p=vec2(v.x,1.-v.y)*vec2(1122.,1402.); if(p.y>401.){gl_FragColor=sampleAt(p);return;}
  float head=1.-smoothstep(235.+.23*(p.x-435.),320.+.19*(p.x-435.),p.y);
  p=rotateAt(p,vec2(561.,260.),tilt*head);
  p.y-=head*nod;
  p.x-=head*yaw*(6.+16.*spot(p,vec2(601.,175.),vec2(203.,180.)));
  p=rotateAt(p,vec2(484.,98.),ear*bell(p.y,108.)*bell(p.x-464.,78.));
  p=rotateAt(p,vec2(694.,121.),-ear*.72*bell(p.y-40.,91.)*bell(p.x-720.,78.));
  for(int i=0;i<2;i++){
   vec2 center=i==0?vec2(547.,143.):vec2(664.,168.);
   vec2 d=p-center;
   float w=spot(p,center,vec2(68.,62.));
   p.y-=shock*.46*w*(d.y-(i==0?.39:-.03)*d.x);
  }
  float raise=spot(p,vec2(548.,110.),vec2(59.,32.));
  p.y+=7.8*brow*raise;
  p.y-=2.2*brow*spot(p,vec2(674.,145.),vec2(40.,18.));
  float cheek=spot(p,vec2(537.,203.),vec2(55.,39.));
  p+=vec2(4.,8.)*cheek*smirk;
  p.y-=3.*smirk*spot(p,vec2(612.,253.),vec2(57.,39.));
  p.y+=whisker*bell(p.y-227.,94.)*smoothstep(128.,214.,abs(p.x-576.));float x=p.x-617.;
  float line=228.+(x<0.?min(3.,-.097*x)-.005*max(0.,-x-34.)*max(0.,-x-34.):min(18.5,.78*x));
  float u=x/(38.*span);
  float roundLine=230.+.227*x+9.*u*u;
  float corner=smoothstep(.03,.39,jaw)*(1.-smoothstep(.75,1.,abs(u)));
  float h=max(0.,jaw*30.*pow(max(0.,1.-u*u),.86)+corner*(roundLine-line));
  float dy=p.y-line;float sourceY=p.y;
  float lip=smoothstep(-1.6,.1,dy)*(1.-smoothstep(h-.7,h+.25,dy))*smoothstep(.0,.11,jaw);
  p.y-=min(h,max(0.,dy))*(1.-smoothstep(254.,304.,p.y));
  vec4 tex=eye(p,p.x>607.);
  vec3 oral=mix(vec3(.125,.044,.061),vec3(.69,.255,.24),smoothstep(-2.,1.,sourceY-roundLine-jaw*19.-u*u*10.));
  oral=mix(oral,vec3(.98,.88,.765),(1.-shock)*smoothstep(.18,.42,jaw)*(1.-smoothstep(2.,3.8,dy))*smoothstep(0.,.9,dy)*(1.-smoothstep(.56,.84,abs(u))));
  tex.rgb=mix(tex.rgb,oral,lip);
  gl_FragColor=tex;
 }`}
// Source-space bounds reduce work on transparent pixels. All layers share a single bind pose.
const bounds={tail:[65,705,345,1085],lining:[230,680,850,1130],seat:[370,650,740,1060],backLeg:[495,675,860,1390],leg:[210,675,700,1402],far:[651,339,939,940],body:[206,0,877,1118],opening:[390,640,576,751],upper:[208,280,490,688],fore:[211,547,420,940],pocket:[373,668,576,895]}
// Tonal corrections follow the fabric UVs; the original grain remains visible.
const fabric=`
 varying vec2 v;
 uniform sampler2D art;
 uniform float bend,load,depth,lip,side,insert;
 float ridge(float x,float w){return 1.-smoothstep(0.,w,abs(x));}
 void main(){
  vec2 q=vec2(1122.,1402.)*vec2(v.x,1.-v.y);
  vec4 c=texture2D(art,v);
  float lighting=1.;
  #ifdef KNEE
   float u=q.x-mix(425.,651.,side);
   float h=q.y-1110.+bend*18.;
   float tension=bend+.59*load;
   float crease=h+.38*u-.0017*u*u;
   float falloff=ridge(u+15.,119.);
   lighting+=falloff*tension*(.18*ridge(crease+12.,19.)-.34*ridge(crease,11.)
    +.14*ridge(h-.24*u-32.,10.)-.26*ridge(h-.24*u-41.,9.));
   lighting-=.17*tension*ridge(h-75.+.18*u,16.);
   lighting+=.13*load*ridge(h-4.,69.);
  #endif
  #ifdef OPENING
   c.a*=smoothstep(0.,.21,insert);
  #endif
  #ifdef POUCH
   vec2 local=q-vec2(463.,771.);
   float bulge=ridge(local.x+local.y*.17,71.)*ridge(local.y,110.);
   lighting+=depth*(.105*bulge-.10*(1.-bulge));
   float seam=q.y-689.-.075*(q.x-420.);
   lighting-=(depth*.19+lip*.22)*ridge(seam-4.,11.);
   lighting+=lip*.13*ridge(seam-13.,10.);
   lighting-=depth*.14*ridge(local.y+.52*local.x-66.,9.);
  #endif
  gl_FragColor=vec4(c.rgb*lighting,c.a);
 }`

const textures=layers(image)
const meshes=Object.entries(bounds).map(([id,[x,y,u,v]],index)=>{
 const tex=new T.CanvasTexture(textures[id])
 tex.generateMipmaps=false;tex.minFilter=T.LinearFilter
 const leg=id==='leg'||id==='backLeg'
 const defines=leg?{KNEE:1}:id==='pocket'?{POUCH:1}:id==='opening'?{OPENING:1}:{}
 const local={insert:{value:0},bend:{value:0},load:{value:0},depth:{value:0},lip:{value:0},side:{value:id==='backLeg'?1:0}}
 const fragmentShader=id==='body'?face.fragmentShader:fabric
 const material=new T.ShaderMaterial({defines,vertexShader,fragmentShader,uniforms:{...uniforms,...local,art:{value:tex}},transparent:true,side:T.DoubleSide,depthWrite:false})
 material.forceSinglePass=true
 const geo=new T.PlaneGeometry(1,1,Math.ceil((u-x)/5),Math.ceil((v-y)/5))
 const {uv,position}=geo.attributes
 for(let i=0;i<uv.count;i++)uv.setXY(i,(x+(u-x)*uv.getX(i))/1122,1-(y+(v-y)*(1-uv.getY(i)))/1402)
 const mesh=new T.Mesh(geo,material)
 mesh.frustumCulled=false;mesh.renderOrder=index
 scene.add(mesh)
 return (fn,p)=>{
  const foot=p.feet[local.side.value]
  local.insert.value=p.insert
  local.bend.value=foot.drive
  local.load.value=foot.load
  local.depth.value=p.pocket
  local.lip.value=p.lip
  mesh.visible=id!=='opening'||p.insert>.01
  if(id==='opening')mesh.position.y=-17*(1-p.insert)+5*p.lip
  if(id==='pocket')mesh.renderOrder=p.reach>.97?12:6.5
  
  mesh.position.x=p.travel-244
  if(!mesh.visible)return
  for(let i=0;i<uv.count;i++){
   const [a,b]=fn(uv.getX(i)*1122,(1-uv.getY(i))*1402)
   position.setXYZ(i,a,-b,0)
  }
  position.needsUpdate=true
 }
})
import {bench} from './set.js'
import {speechAt} from './lips.js'
const speech=speechAt((await (await fetch('/speech.json')).json()).cues)
const lab=(await new T.TextureLoader().loadAsync('/lab.png')).image
const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
canvas.width=1920;canvas.height=1080
c.filter='blur(8px)';c.drawImage(lab,-64,-1230,2048,3640);c.filter='none'
c.fillStyle='#08163994';c.fillRect(0,0,1920,1080)
const bg=await createImageBitmap(canvas)
const ease=(t,a,b)=>{let x=Math.min(1,Math.max(0,(t-a)/(b-a)));return x*x*(3-2*x)}
function glow(x,y,r,col){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
window.device='Lunar slip'
window.draw=t=>{
 const p=sample(t),fn=geometry(p),mouth=speech(t)
 p.jaw=Math.max(.56*p.shock,mouth.open);p.span=p.shock>.32?.58:mouth.width
 for(const k in uniforms) uniforms[k].value=p[k]
 Object.keys(bounds).forEach((id,i)=>meshes[i](fn[id],p))
 const snap=ease(t,4.27,4.46),relax=ease(t,4.46,4.93)
 let z=1+.088*ease(t,0,2.4),x=960,y=540
 if(t>=2.52&&t<3.8){z=2.24+.09*ease(t,2.52,3.8);x=1080;y=777}
 else if(t>=3.8&&t<4.46){z=1.09+.08*snap;x=1025;y=523}
 else if(t>=4.46&&t<5.43){z=1.91-.24*relax;x=455;y=275}
 else if(t>=5.43&&t<6.74){z=1.05;x=980;y=530}
 else if(t>=6.74&&t<9.19){z=1.84+.16*ease(t,6.74,9.19);x=514;y=295}
 else if(t>=9.19){z=1.58+.06*ease(t,9.19,11.8);x=679;y=374}
 const left=x-960/z,top=y-540/z
 camera.left=(left+200)/1.21-244;camera.right=camera.left+1920/z/1.21
 camera.top=-(top-50)/1.21;camera.bottom=camera.top-1080/z/1.21
 camera.updateProjectionMatrix();renderer.render(scene,camera)
 c.save();c.translate(960,540);c.scale(1+(z-1)*.39,1+(z-1)*.39);c.drawImage(bg,-960-(x-960)*.24,-540-(y-540)*.18);c.restore()
 c.save();c.scale(z,z);c.translate(-left,-top)
 glow(130,100,765,'#ff934761')
 for(let j=0;j<57;j++)glow((j*718.15+t*7)%2080-50,1100-(j*53+t*(11+j%9))%1200,2+j%5,'#fffada77')
 c.restore()
 const grade=c.createLinearGradient(0,0,1800,1020)
 grade.addColorStop(0,'#1b0e2e21');grade.addColorStop(.55,'#0c173e40');grade.addColorStop(1,'#0413368a')
 c.fillStyle=grade;c.fillRect(0,0,1920,1080)
 const hero=()=>c.drawImage(renderer.domElement,0,0)
 hero()
 c.save();c.scale(z,z);c.translate(-left,-top)
 const tip=fn.far(838,899)[1]*1.21+50
 const press=t>3.1&&t<3.63?Math.max(791,Math.min(834,tip-19)):791
 bench(c,t-1.3,1101,press)
 c.restore()
 if(t>=2.52&&t<4.48){
  c.save();c.beginPath();c.rect((756-left)*z,(737-top)*z,580*z,230*z);c.clip();hero();c.restore()
 }
 c.save();c.scale(z,z);c.translate(-left,-top)
 c.globalCompositeOperation='screen';c.globalAlpha=1-ease(t,4.18,4.42);glow(1270,323,986,'#42dfff62')
 c.globalAlpha=1;glow(1095,847,178,'#ff482634');c.restore()
 if(t>11.32){
  c.save();c.globalCompositeOperation='screen';c.globalAlpha=Math.exp(-9*(t-11.32));glow(1900,760,1290,'#2bfaffac');c.restore()
 }
 if(t>4.24&&t<4.58){c.fillStyle='rgba(173,249,255,'+.71*Math.sin(Math.PI*(t-4.24)/.34)+')';c.fillRect(0,0,1920,1080)}
 const v=c.createRadialGradient(960,502,456,960,502,1190);v.addColorStop(0,'#10082100');v.addColorStop(1,'#08071a96')
 c.fillStyle=v;c.fillRect(0,0,1920,1080)
 return canvas.toDataURL('image/jpeg',.98).split(',')[1]
}
