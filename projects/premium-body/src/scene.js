import * as T from './three.module.js'
import {deform,springs} from './motion.js'
const image=(await new T.TextureLoader().loadAsync('/face.png')).image
const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true,antialias:true})
renderer.setSize(1536,1800)
const scene=new T.Scene(),camera=new T.OrthographicCamera(0,1288,53,-1457,1,1000)
camera.position.z=500
const p={look:0,blink:0,yaw:0,tilt:0,brow:0,smirk:0,nod:0,ear:0,squint:0,
 weight:0,drop:0,lean:0,hips:0,shoulder:0,arm:0,flex:0,wrist:0,tail:0}
const timeline=gsap.timeline({paused:true,defaults:{ease:'sine.inOut'}})
const beat=(at,duration,values)=>timeline.to(p,{duration,...values},at)
for(const at of [.47,2.95,4.84,6.42]){
 beat(at,.1,{blink:1,ease:'power1.in'})
 beat(at+.14,.16,{blink:0,ease:'power2.out'})
}
beat(0,.54,{tilt:.012,nod:2,drop:3,tail:.047})
beat(.635,.17,{look:1})
beat(.815,.46,{yaw:1,tilt:-.095,nod:-6})
beat(.925,.18,{ear:.078})
beat(1.11,.29,{ear:-.014})
beat(.77,.85,{weight:37,hips:-.032,lean:.077,shoulder:6,tail:-.145})
beat(.85,.4,{drop:10})
beat(1.27,.44,{drop:-4,tilt:-.054})
beat(1.53,.39,{arm:.046,flex:-.12,wrist:.12,lean:.019,shoulder:11})
beat(1.88,.75,{arm:-.48,shoulder:-13,drop:-8,lean:.07})
beat(2.03,.81,{flex:-1.22,tail:.17})
beat(2.28,.6,{wrist:-.42,tilt:.036})
beat(2.85,.45,{flex:-1.09,wrist:-.08,shoulder:-7,arm:-.42})
beat(2.99,.18,{look:.03})
beat(3.1,.42,{brow:1,squint:.22,tilt:-.139,yaw:.26,nod:4,lean:.021})
beat(3.36,.3,{smirk:1,ear:-.055})
beat(3.26,.62,{weight:14,tail:-.045,hips:-.014})
beat(3.59,.34,{brow:.83,nod:1,tilt:-.119})
beat(3.73,.27,{arm:-.49,flex:-1.19,wrist:-.17})
beat(4.03,.86,{arm:0,lean:-.048,hips:.027,shoulder:6,tail:.088})
beat(4.15,.88,{flex:.028,wrist:.14})
beat(4.24,1.05,{weight:-32,drop:8})
beat(4.63,.37,{squint:.31,nod:3})
beat(4.9,.56,{yaw:-.19,brow:.27,nod:-3,ear:.024,squint:.04,tilt:.026})
beat(5.03,.56,{flex:0,wrist:0,shoulder:-2,drop:-2,tail:-.132})
beat(5.44,.68,{tilt:.011,nod:0,smirk:.52,lean:-.026,weight:-24})
beat(5.98,.93,{tail:.022,drop:1,ear:0})
const secondary=springs(t=>{timeline.seek(t);return p})
// The sleeve sits behind the coat. Extend the concealed inner seam using
// adjacent sleeve pixels, without cutting the visible lapel or pocket.
const edge=[[363,708],[390,717],[440,715],[484,724],[533,730],[585,738],[643,750],[705,761],[717,766],[730,782],[760,795],[818,802],[884,799],[916,815]]
function layer(arm){
 const canvas=document.createElement('canvas')
 canvas.width=1122;canvas.height=1402
 const c=canvas.getContext('2d')
 c.drawImage(image,0,0)
 const data=c.getImageData(0,0,1122,1402),px=data.data
 const raw=px.slice()
 for(let y=0;y<1402;y++){
  const j=edge.findIndex(pair=>pair[0]>y)
  const cut=j<1?1122:edge[j-1][1]+(edge[j][1]-edge[j-1][1])*(y-edge[j-1][0])/(edge[j][0]-edge[j-1][0])
  let right=900
  while(right>cut&&raw[4*(1122*y+right)+3]<150)right--
  for(let x=0;x<1122;x++){
   const k=4*(1122*y+x)
   if(arm){
    if(j<1){px[k+3]=0;continue}
    const under=Math.max(0,Math.min(33,(y-363)*.32,(715-y)*.51))
    const z=x-cut+under
    if(z<0){px[k+3]=0;continue}
    const span=Math.max(7,Math.min(right-cut-4,62))
    if(z<under+span && under>0&&right-cut>12){
     const u=z/(under+span)
     const source=cut+5+(span-5)*u
     const src=4*(1122*y+Math.floor(source))
     const frac=source%1
     const dark=Math.min(1,z/2.5)*(.76+.24*u)
     for(let q=0;q<3;q++){
      const ink=[50,34,36][q]
      const color=raw[src+q]*(1-frac)+raw[src+4+q]*frac
      px[k+q]=ink+(color-ink)*dark
     }
     px[k+3]=raw[src+3]*Math.min(1,z+0.3)
    }
   }else if(j>0){
    const dist=cut-x
    if(dist<0)px[k+3]=0
    else if(dist<2.2&&y>379&&y<718){
     for(let q=0;q<3;q++)px[k+q]=[49,31,34][q]
     px[k+3]=Math.min(255,dist*255)
    }
   }
  }
 }
 c.putImageData(data,0,0)
 const art=new T.CanvasTexture(canvas)
 art.generateMipmaps=false;art.minFilter=T.LinearFilter
 return art
}
const uniforms={}
for(const k in p) uniforms[k]={value:0}
const material=new T.ShaderMaterial({uniforms:{...uniforms,art:{value:layer(false)}},transparent:true,depthWrite:false,
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`
 uniform sampler2D art;
 uniform float look,blink,yaw,tilt,brow,smirk,nod,ear,squint;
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
  vec4 tex=eye(p,p.x>607.);
  gl_FragColor=tex;
 }`})
const armMaterial=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{art:{value:null}},vertexShader:material.vertexShader,fragmentShader:"varying vec2 v;uniform sampler2D art;void main(){gl_FragColor=texture2D(art,v);}"})
armMaterial.uniforms.art.value=layer(true)
const meshes=[armMaterial,material].map((mat,i)=>{
 const mesh=new T.Mesh(new T.PlaneGeometry(1122,1402,280,350),mat)
 mesh.frustumCulled=false;mesh.renderOrder=i;scene.add(mesh);return mesh
})
const backdrop=new T.ShaderMaterial({depthWrite:false,
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,.99,1.);}',
 fragmentShader:`varying vec2 v;
 float shade(vec2 d,vec2 size){return exp(-dot(d/size,d/size));}
 void main(){
  vec2 p=vec2(0.,-53.)+vec2(v.x,1.-v.y)*vec2(1288.,1510.);
  vec3 bg=mix(vec3(.09,.115,.18),vec3(.39,.5,.56),shade(v-vec2(.48,.58),vec2(.48,.65)));
  bg+=vec3(.23,.115,.055)*shade(v-vec2(.09,.84),vec2(.37));
  bg+=vec3(.105,.11,.13)*smoothstep(1100.,1440.,p.y);
  bg*=1.-.4*shade(p-vec2(482.,1334.),vec2(370.,48.));
  bg*=1.-.72*shade(p-vec2(388.,1373.),vec2(106.,10.))-.71*shade(p-vec2(693.,1337.),vec2(118.,13.));
  gl_FragColor=vec4(bg,1.);
 }`})
scene.add(new T.Mesh(new T.PlaneGeometry(2,2),backdrop))
window.device='Three.js / Premium body'
window.draw=t=>{
 timeline.seek(t)
 for(const k in uniforms)uniforms[k].value=p[k]
 meshes.forEach((m,i)=>deform(m,!i,p,secondary(t)))
 renderer.render(scene,camera)
 return renderer.domElement.toDataURL('image/jpeg',.98).split(',')[1]
}
