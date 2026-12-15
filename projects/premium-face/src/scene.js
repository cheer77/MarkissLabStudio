import * as T from './three.module.js'
const image=await new T.TextureLoader().loadAsync('/face.png')
image.generateMipmaps=false
image.minFilter=T.LinearFilter
const renderer=new T.WebGLRenderer({preserveDrawingBuffer:true})
renderer.setSize(1920,1080)
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,10)
camera.position.z=2
const p={look:0,blink:0,yaw:0,tilt:0,brow:0,smirk:0,nod:0,ear:0,squint:0}
const timeline=gsap.timeline({paused:true,defaults:{ease:'sine.inOut'}})
const beat=(at,duration,values)=>timeline.to(p,{duration,...values},at)
beat(0,.49,{tilt:.012,nod:2})
beat(.47,.1,{blink:1,ease:'power1.in'})
beat(.61,.16,{blink:0,ease:'power2.out'})
beat(.635,.17,{look:1})
beat(.815,.46,{yaw:1,tilt:-.095,nod:-6})
beat(.925,.18,{ear:.078})
beat(1.09,.29,{ear:-.014})
beat(1.23,.27,{tilt:-.076,nod:-3})
beat(1.43,.17,{look:.17})
beat(1.62,.36,{brow:1,squint:.22,tilt:-.139,yaw:.26,nod:4})
beat(1.9,.26,{smirk:1,ear:-.055})
beat(2.04,.34,{brow:.83,nod:1,tilt:-.119})
beat(2.48,.21,{squint:.35,nod:3})
beat(2.7,.1,{blink:1})
beat(2.84,.17,{blink:0,ease:'power2.out'})
beat(2.72,.42,{yaw:-.19,brow:.27,nod:-3,ear:.024,squint:.04,tilt:.026})
beat(3.21,.43,{tilt:.011,nod:0,smirk:.52,ear:0})
const uniforms={art:{value:image}}
for(const k in p) uniforms[k]={value:0}
const material=new T.ShaderMaterial({uniforms,
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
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
  vec2 p=vec2(563.,193.)+(vec2(v.x,1.-v.y)-.5)*vec2(777.6,437.4);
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
  vec2 st=v-vec2(.48,.54);
  vec3 bg=mix(vec3(.089,.12,.19),vec3(.39,.5,.56),exp(-6.*dot(st,st)));
  bg+=vec3(.21,.105,.04)*exp(-9.*dot(v-vec2(.12,.72),v-vec2(.12,.72)));
  bg+=.008*(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.54)-.5);
  gl_FragColor=vec4(mix(bg,tex.rgb,tex.a),1.);
 }`})
scene.add(new T.Mesh(new T.PlaneGeometry(2,2),material))
window.device='Three.js / Premium face'
window.draw=t=>{
 timeline.seek(t)
 for(const k in uniforms)if(k!=='art')uniforms[k].value=p[k]
 renderer.render(scene,camera)
 return renderer.domElement.toDataURL('image/jpeg',.987).split(',')[1]
}
