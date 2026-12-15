import bpy as b, random,sys
from math import *
from mathutils import Vector as V
from pathlib import Path
D=Path(__file__).resolve().parents[1]
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
random.seed(8)
R=random.uniform
def rgb(h):return V(tuple((int(h[i:i+2],16)/255)**2.2 for i in [0,2,4]))
ink=rgb('241516');brown=rgb('523328');tan=rgb('cf9c72');milk=rgb('ffe9d7');white=rgb('fffbe4')
def sat(x):return min(1,max(0,x))
def G(x,w):return exp(-(x/w)**2)
def mix(a,c,t):return a.lerp(c,sat(t))
mat=b.data.materials.new('Honey • stepped diffuse')
mat.use_nodes=True
N=mat.node_tree.nodes
L=mat.node_tree.links.new
geo=N.new('ShaderNodeNewGeometry'); dot=N.new('ShaderNodeVectorMath');dot.operation='DOT_PRODUCT'
dot.inputs[1].default_value=(-.44,-.61,.66);L(geo.outputs['Normal'],dot.inputs[0])
r=N.new('ShaderNodeValToRGB');L(dot.outputs[1],r.inputs[0])
r.color_ramp.elements[0].color=(.42,.335,.37,1)
for x,col in [(.09,(.50,.4,.42,1)),(.15,(.77,.68,.64,1)),(.51,(.84,.77,.71,1)),(.6,(1,.97,.94,1))]:r.color_ramp.elements.new(x).color=col
at=N.new('ShaderNodeVertexColor');at.layer_name='Pigment'
m=N.new('ShaderNodeMixRGB');m.blend_type='MULTIPLY';m.inputs[0].default_value=1
L(at.outputs[0],m.inputs[1]);L(r.outputs[0],m.inputs[2])
e=N.new('ShaderNodeEmission');L(m.outputs[0],e.inputs[0]);L(e.outputs[0],N.get('Material Output').inputs[0])
def mesh(name,v,f,C):
 me=b.data.meshes.new(name);me.from_pydata(v,[],f);me.update()
 o=b.data.objects.new(name,me);s.collection.objects.link(o);me.materials.append(mat)
 ca=me.color_attributes.new(name='Pigment',type='FLOAT_COLOR',domain='POINT')
 ca.data.foreach_set('color',[q for c in C for q in (*c,1)])
 for p in me.polygons:p.use_smooth=True
 return o
def grid(name,n,k,fn,wrap=False,reverse=False):
 v=[];f=[];C=[]
 for j in range(k):
  for i in range(n):
   p,c=fn(i/(n if wrap else n-1),j/(k-1));v.append(p);C.append(c)
   if j and (i<n-1 or wrap):
    a=j*n+i;d=j*n+(i+1)%n;f.append((a-n,d-n,d,a)[::(-1 if reverse else 1)])
 return mesh(name,v,f,C)
vs=[];fs=[];cs=[]
def stroke(P,w,c,k=6):
 for i,p in enumerate(P):
  t=(V(P[min(i+1,len(P)-1)])-V(P[max(i-1,0)])).normalized()
  u=t.cross(V((0,1,0)) if abs(t.y)<.91 else V((0,0,1))).normalized();v=t.cross(u);a=len(vs)
  for j in range(k):
   h=j*2*pi/k;vs.append(V(p)+w[i]*(cos(h)*u+sin(h)*v));cs.append(c)
   if i:
    l=a+j;d=a+(j+1)%k;fs.append((l-k,d-k,d,l))
def profile(z):
 h=sqrt(max(.000001,1-((z+.025)/.985)**2))
 return h*(1.106+.274*G(z+.174,.416)-.085*G(z-.45,.22)),.988*h,.075-.34*G(z+.94,.27)
def face(x,z):
 w,d,y=profile(z);u=abs(x);a=sqrt(max(0,1-(u/w)**2))
 return y-d*a-a**.65*(.156*G(u-.69,.37)*G(z+.18,.29)+.163*G(u,.195)*G(z-.04,.4)+.334*G(u-.248,.289)*G(z+.299,.24)+.31*G(u,.41)*G(z+.678,.222)+.225*G(u,.199)*G(z+.123,.183)+.05*G(z+.48,.08)*G(u,.38)+.082*G(u-.504,.423)*G(z-.39,.12)-.077*G(u-.51,.32)*G(z-.179,.14))
def paint(x,z,t):
 u=abs(x);c=mix(tan,brown,.25+.28*cos(9*z+u*5)**2)
 c=mix(c,milk,.76*G(z-.24,.26)*G(u-.53,.413)+.45*G(z+.32,.42))
 c=mix(c,milk,(-.05-z-.38*u)*8)
 c=mix(c,brown,.88*G(z-.155,.144)*G(u-.502,.35))
 c=mix(c,rgb("a56742"),.87*G(u,.18)*G(z,.25))
 for j in range(3):
  v=u-(.052+j*.236+.19*(z-.42)+.04*sin(12*z+j)+.024*sin(24*z+2*j))
  c=mix(c,ink,G(v,.025+j*.012+.022*G(z-.64,.115))*sat((z-.335-.058*(2-j))*10))
 for j in range(3):
  v=z-(.219-.21*j-.28*(u-.77)+.069*sin(8*u+j))
  c=mix(c,ink,G(v,.043+.034*G(u-1.11,.16))*sat((u-.74+j*.04)*6))
 return c
def skull(a,h):
 z=-1.01+1.97*h;w,d,y=profile(z);t=2*pi*a;x=w*sin(t)
 if cos(t)>0:y=face(x,z)
 else:y-=d*cos(t)
 c=mix(paint(x,z,t),mix(tan,brown,.31+.64*G(sin(t*10+z*2),.45)),sat(-cos(t)*1.56))
 return (x,y,z),c*R(.93,1.05)
grid('Sculpt | zygoma, orbital recess, pads and jaw',480,260,skull,True)
for i in [-1,1]:
 def F(x,z,o=.009):return (i*x,face(x,z)-o,z)
 # Short directional guard hairs
 for j in range(27000):
  z=R(-.99,.949);t=R(.88,3.141)
  p,c=skull(t/(2*pi),(z+1.01)/1.97)
  p=V((i*p[0],p[1],z))
  v=V((i*R(.018,.083)*sin(t),-cos(t)*.05,R(-.039,.028)+z*.059))
  stroke([p,p+.43*v,p+v],[.002,.005,.0001],mix(c,milk,sat((-z-.79)*6))*R(.69,1.15),3)
 for j in range(17000):
  z=R(-.975,.955);w,d,y=profile(z);x=R(.001,w)
  if G(x-.51,.31)*G(z-.166,.116)>.36 or (x<.49 and -.48<z<.02):continue
  t=asin(x/w);l=R(.018,.075);dx=l*(.25+sin(t));dz=l*(.86*z-.27+.29*sin(9*z)+R(-.18,.18))
  if z>.35:dx*=-.36
  p=V(F(x,z,.003));q=V(F(x+.002*dx/l,z+.002*dz/l,.003));v=(q-p).normalized()*l
  stroke([p,p+.52*v+V((0,-.006,0)),p+v],[.001,.0045,.0001],paint(x,z,t)*R(.72,1.16),3)

 def ear(a,h):
  t=2*pi*a;w=.454*(1-h)**.64+.008;x=.761+.42*h+w*sin(t)
  z=.377+.929*h-.11*sin(t)*(1-h)-.22*(1-h)**5
  y=.012+.1*h-w*.61*cos(t)
  c=mix(tan,brown,.5)
  if cos(t)>0:
   p=abs(sin(t)+.05);q=sat((.78-p)*9)*sat((h-.119)*12)*sat((.93-h)*17)
   y+=.117*q*(1-h)**.87-.065*(1-h)*G(p-.81,.09)
   c=mix(mix(ink,tan,G(p-.81,.18)),mix(rgb('894e45'),rgb('ec9f85'),h),q)
  return (i*x,y,z),c*R(.84,1.08)
 grid('Ear | rolled helix',132,94,ear,True,i<0)
 for j in range(210):
  h=R(.13,.72);x=.761+.42*h+.28*(1-h)**.74;z=.377+.929*h-.082*(1-h)
  p=V((i*x,-.23+.28*h,z));v=V((-i*R(.08,.38)*(1-h),-.025,R(-.06,.165)))
  stroke([p,p+.5*v,p+v],[.003,.009,.0003],mix(tan,milk,R(.28,1)),4)
 def eye(t,h):
  x=.212+.616*t;z=.105+.139*t+sin(pi*t)**.86*(-.106+.194*h)
  y=-.964+.318*x*x-.059*sin(pi*t)*sin(pi*h)
  r=hypot((x-.476)/.169,(z-.172)/.147)
  c=mix(rgb('f7eac3'),rgb('31231d'),.52*h**4)
  if r<1:c=mix(rgb('c3eb69'),rgb('375616'),h+.14*sin(atan2(z-.172,x-.476)*42)**2)
  if .885<r<1 or hypot((x-.47)/.049,(z-.181)/.129)<1:c=ink*.32
  if hypot(x-.435,z-.202)<.022 or hypot(x-.532,z-.14)<.009:c=white*1.6
  return (i*x,y,z),c
 grid('Eye | iris',168,66,eye,False,i<0)
 for h in [0,1]:
  P=[eye(t/50,h)[0] for t in range(51)]
  stroke(P,[.007+(.026 if h else .01)*sin(pi*t/50)**.55 for t in range(51)],ink)
  def lid(t,a):
   x,y,z=eye(t,h)[0];z+=(1 if h else -1)*a*.11*sin(t*pi)**.48
   return (x,y*(1-a)+a*face(x,z)-.014*sin(a*pi),z),mix(brown,tan,a)
  grid('Lid fold',80,12,lid,False,(i<0)==bool(h))
 P=[];W=[]
 for j in range(48):
  t=j/47;x=.157+t*.682;z=.298+.166*sin(t*2.37)-.061*sin(t*6.28)+.019*t*i
  P.append(F(x,z,.023));W.append(.002+.052*sin(t*pi)**.64)
 stroke(P,W,ink)
 P=[]
 for j in range(51):
  t=j/50;x=.593*t;z=-.438-.075*sin(pi*t)+.126*t**3+.024*t*i
  P.append(F(x,z,.014))
 stroke(P,[.018*(1-(j/51)**6) for j in range(51)],ink)
 for j in range(3):
  for k in range(5):
   x=.192+.065*k+.03*j;z=-.324+.063*j+.017*k
   p=V(F(x,z));stroke([p,p+V((.02*i,-.002,.002))],[.013,.009],brown)
 for j in range(6):
  p=V(F(.425,-.3+j*.024));P=[]
  for k in range(26):
   t=k/25;P.append(p+V((i*(1.01+.059*sin(j))*t,-.36*t,.08*t-.34*t*t+j*.061*t)))
  stroke(P,[.008*(1-k/26) for k in range(26)],milk if j%2 else brown)
def nose(t,a):
 z=-.34+.216*a;w=.013+.193*sin(a*2.11)**1.39
 return (w*sin(2*pi*t),-1.295-.155*cos(2*pi*t)*sin(pi*a)**.62+.098*a**4,z+.036*cos(2*pi*t)*a),mix(rgb('80382d'),rgb('e39169'),a)
grid('Nose leather',90,35,nose,True)
for i in [-1,1]:stroke([(i*.081,-1.41,-.267),(i*.111,-1.443,-.21),(i*.161,-1.389,-.208)],[.005,.023,.007],ink)
stroke([(0,-1.29,-.313),(0,-1.245,-.395), (0,face(0,-.438)-.018,-.438)],[.015,.014,.013],ink)
mesh('Pelt and calligraphic accents',vs,fs,cs)
s.render.engine='CYCLES';s.cycles.samples=10;s.cycles.use_denoising=False
s.view_settings.view_transform='Standard'
s.world=b.data.worlds.new('Slate');s.world.use_nodes=True;s.world.node_tree.nodes.get('Background').inputs[0].default_value=(.084,.119,.149,1)
b.ops.object.camera_add();cam=b.context.object;s.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=4.05
s.render.resolution_x=1440;s.render.resolution_y=1180;s.render.resolution_percentage=42 if 'draft' in sys.argv else 100
for n,t in [('hero',.454),('front',0),('profile',pi/2)]:
 cam.location=(-10*sin(t),-10*cos(t),.05);cam.rotation_euler=(V((0,-.25,.128))-cam.location).to_track_quat('-Z','Y').to_euler()
 if n=='hero':cam.rotation_euler.rotate_axis('Z',.125)
 if n=='hero' and 'draft' not in sys.argv:b.ops.wm.save_as_mainfile(filepath=str(D/'markiss-head.blend'),compress=True)
 s.render.filepath=str(D/('work' if 'draft' in sys.argv else 'images')/(n+'.png'));b.ops.render.render(write_still=True)
