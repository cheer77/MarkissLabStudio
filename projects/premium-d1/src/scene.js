import * as T from './three.module.js'
import {layers} from './layers.js'
import {motion,geometry} from './motion.js'
import {acting} from './acting.js'
const image=(await new T.TextureLoader().loadAsync('/face.png')).image
const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true,antialias:true})
renderer.setSize(1920,1080)
const scene=new T.Scene(),camera=new T.OrthographicCamera(-572,2116,60,-1452,1,1000)
camera.position.z=500
const sample=motion(acting,13.5)
const uniforms={}
for(const k of ['look','blink','yaw','tilt','brow','smirk','nod','ear','squint','whisker']) uniforms[k]={value:0}
const vertexShader='varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
const face={fragmentShader:`
 uniform sampler2D art;
 uniform float look,blink,yaw,tilt,brow,smirk,nod,ear,squint,whisker;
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
  float raise=spot(p,vec2(548.,110.),vec2(59.,32.));
  p.y+=10.*brow*raise;
  p.y-=2.2*brow*spot(p,vec2(674.,145.),vec2(40.,18.));
  float cheek=spot(p,vec2(537.,203.),vec2(55.,39.));
  p+=vec2(4.,8.)*cheek*smirk;
  p.y-=3.*smirk*spot(p,vec2(612.,253.),vec2(57.,39.));
  p.y+=whisker*bell(p.y-227.,94.)*smoothstep(128.,214.,abs(p.x-576.));vec4 tex=eye(p,p.x>607.);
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
const feet={value:new T.Vector4()},contact={value:new T.Vector4()}
const bg=new T.ShaderMaterial({depthWrite:false,uniforms:{feet,contact},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,.99,1.);}',
 fragmentShader:`varying vec2 v;uniform vec4 feet,contact;
 float shade(vec2 d,vec2 size){return exp(-dot(d/size,d/size));}
 void main(){
  vec2 p=vec2(-572.,-60.)+vec2(v.x,1.-v.y)*vec2(2688.,1512.);
  vec3 bg=mix(vec3(.09,.115,.18),vec3(.39,.5,.56),shade(v-vec2(.48,.58),vec2(.53,.65)));
  bg+=vec3(.23,.115,.055)*shade(v-vec2(.09,.84),vec2(.37));
  bg+=vec3(.105,.11,.13)*smoothstep(1100.,1440.,p.y);
  bg*=1.-.44*shade(p-vec2((feet.x+feet.z)*.5-62.,1343.),vec2(430.,53.));
  bg*=1.-.72*shade(p-vec2(feet.x,1373.),vec2(106.,12.+feet.y*.14))*exp(-feet.y*.033);
  bg*=1.-.74*shade(p-vec2(feet.z,1338.),vec2(135.,13.+feet.w*.14))*exp(-feet.w*.033);
  bg*=1.-.52*shade(p-vec2(contact.x,1373.),vec2(56.,8.))*contact.y
          -.55*shade(p-vec2(contact.z,1338.),vec2(64.,9.))*contact.w;
  gl_FragColor=vec4(bg,1.);
 }`})
scene.add(new T.Mesh(new T.PlaneGeometry(2,2),bg))
window.device='Premium D.1'
window.draw=t=>{
 const p=sample(t),fn=geometry(p)
 for(const k in uniforms) uniforms[k].value=p[k]
 feet.value.set(144+p.feet[0].at,p.feet[0].lift,449+p.feet[1].at,p.feet[1].lift)
 const pressure=f=>Math.min(1,Math.abs(f.roll)*10)*Math.exp(-f.lift*.09)
 contact.value.set(...p.feet.flatMap(f=>[f.at-244+f.pivot.x,pressure(f)]))
 Object.keys(bounds).forEach((id,i)=>meshes[i](fn[id],p))
 renderer.render(scene,camera)
 return renderer.domElement.toDataURL('image/jpeg',.98).split(',')[1]
}
