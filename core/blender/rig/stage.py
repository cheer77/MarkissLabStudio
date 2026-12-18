import os, bpy, math, sys, random
from math import sin,cos,pi,radians as rad, atan2,hypot,sqrt
from mathutils import Vector
s=bpy.context.scene
mats={}
def rgb(c):return [int(c[i:i+2],16) for i in [0,2,4]]
def color(c):
 if c not in mats:
  m=mats[c]=bpy.data.materials.new(c)
  m.diffuse_color=[((i/255+.055)/1.055)**2.4 if i>10 else i/3294 for i in rgb(c)]+[1]
 return mats[c]
def layer(n):
 global col
 col=bpy.data.collections.new(n);s.collection.children.link(col)
def poly(n,c,vs,z,p=None):
 me=bpy.data.meshes.new(n)
 me.from_pydata([(x,y,0) for x,y in vs],[],[list(range(len(vs)))])
 me.materials.append(color(c))
 ob=bpy.data.objects.new(n,me);col.objects.link(ob);ob.location.z=z
 if p:ob.parent=p
 return ob
def empty(n):
 a=bpy.data.objects.new(n,None);col.objects.link(a);a.empty_display_size=10;return a
def put(a,x,y,w=1,h=1,r=0):
 a.location.x=x;a.location.y=y;a.scale=(w,h,1);a.rotation_euler.z=r;return a
sq=[(-1,-1),(1,-1),(1,1),(-1,1)]
disk=[(cos(i*pi/32),sin(i*pi/32)) for i in range(64)]
def rect(c,x,y,w,h,z,p=None,r=0):return put(poly('Slab',c,sq,z,p),x,y,w/2,h/2,r)
def ell(c,x,y,w,h,z,p=None,r=0):return put(poly('Oval',c,disk,z,p),x,y,w,h,r)
def mix(a,b,u):return a+(b-a)*u
def lerpc(a,b,u):return ''.join('%02x'%round(mix(x,y,u)) for x,y in zip(rgb(a),rgb(b)))
def clamp(u):return min(1,max(0,u))
def smooth(u):u=clamp(u);return u*u*(3-2*u)
V=lambda x,y:Vector((x,y))
def rot(v,a):return V(v.x*cos(a)-v.y*sin(a),v.x*sin(a)+v.y*cos(a))
def sundown():
 global sky,bkg,near
 random.seed(207)
 R=random.uniform
 layer('01    /    Sundown')
 sky=empty('Sky • parallax');bkg=empty('Valley • parallax');near=empty('Ridge • parallax')
 rect('252557',0,370,4000,1600,-390,sky)
 for j in range(98):
  rect(lerpc('fcb9ac','353674',smooth(j/95)),0,-55+7*j,4000,8,-370+j*.05,sky)
 for j in range(75):
  ell('ffe2ce',R(-750,750),R(175,600),R(.6,1.9),1.2,-349,sky)
 for r,c in [(160,'9977ab'),(151,'c797bc'),(142,'efbbca'),(137,'fff6df')]:
  ell(c,0,254,r,r,-340-r*.02,sky)
 for j in range(32):
  x=R(-980,980);y=R(124,480);w=R(35,190)
  if abs(x)<170:continue
  poly('Silk cloud','c393be',[(x-w,y),(x+w,y),(x+w*.43,y+4),(x+w*.15,y+4),(x,y+R(6,14)),(x-w*.46,y+3)],-335+j*.01,sky)
 for j,(c,y0,amp,p) in enumerate([('ebabb0',147,96,bkg),('c98bae',116,78,bkg),('966698',68,82,near),('614e86',10,82,near)]):
  xs=list(range(-1800,1810,14))
  def height(x):return y0+amp*(.34*sin(x/88+j*7)+.42*cos(x/195+j*2)+.16*sin(x/35+3*j)+min(1,abs(x/490))*.75)+R(-5,5)
  vs=[(x,height(x)) for x in xs]
  poly('Haze',c,vs+[(1800,-580),(-1800,-580)],-300+j*24,p)
  if j>=2:
   trees=[];faces=[]
   for k,((x,y),(xx,yy)) in enumerate(zip(vs,vs[1:])):
    for u in (0,.34,.7):
     h=R(5,32) if j==2 else R(12,65)
     a=mix(x,xx,u);b=mix(y,yy,u)-5
     i=len(trees);trees.extend([(a-h*.19,b,0),(a+h*.19,b,0),(a,b+h,0)]);faces.append([i,i+1,i+2])
   me=bpy.data.meshes.new('Pines');me.from_pydata(trees,[],faces);me.materials.append(color(c));ob=bpy.data.objects.new('Pines',me);col.objects.link(ob);ob.parent=p;ob.location.z=-299+j*24
 def pagoda(x,y,h):
  c='966698'
  for i in range(5):
   k=h*(1-.09*i);v=y+h*37*i
   rect(c,x,v,64*k,70*k,-264+i,bkg)
   for off in (-21,-9,9,21):rect('ffd697',x+off*k,v+5*k,4*k,10*k,-263.8+i,bkg)
   poly('Eaves',c,[(x+dx*k,v+dy*k) for dx,dy in [(-81,23),(-54,20),(-27,27),(0,48),(27,27),(54,20),(81,23),(59,12),(37,10),(-37,10),(-59,12)]],-263.6+i,bkg)
  rect(c,x,y+189*h,3*h,49*h,-258,bkg)
  for i in range(4):ell(c,x,y+(182+6*i)*h,(7-i)*h,1.7*h,-257+i,bkg)
 pagoda(452,110,.97);pagoda(-498,91,.76)
 layer('02    /    Training platform')
 rect('23203b',0,-200,4600,369,-121)
 rect('4c344e',0,-24,4600,12,-119)
 rect('fab267',0,-18,4600,3,-116)
 rect('b796ba',0,-11,4600,10,-115)
 rect('ffe8c0',0,0,4600,19,-110)
 for k in range(-19,20):
  x=k*100
  rect('332840',x,-53,93,35,-109)
  rect('724154',x,-39,93,3,-108)
  rect('624054',x,-54,12,12,-107,r=pi/4)
  rect('eb905b',x,-54,5,5,-106,r=pi/4)
  rect('d87c53',x-50,-12,2,9,-105,r=.37)
 for x in [-672,684]:
  for i in (-1,1):
   rect('53314b',x+i*95,143,16,344,-144,near,r=-.04*i)
   rect('33243b',x+i*95,37,23,80,-142,near)
  rect('503047',x,254,279,13,-140,near)
  poly('Arch','352842',[(x-166,330),(x-87,315),(x+87,315),(x+166,330),(x+141,302),(x,294),(x-141,302)],-138,near)
 for x in [-672,684]:
  for dx in [-55,55]:
   xx=x+dx
   rect('352842',xx,231,2,43,-135,near)
   ell('ff6149',xx,199,17,22,-133,near)
   ell('ffbd59',xx,199,11,22,-132,near)
   for dy in (-20,20):rect('512849',xx,199+dy,17,5,-131,near)
   rect('ff6740',xx,166,4,20,-131,near)
 return sky,bkg,near
keys={}
def move(o,x,y,w=1,h=1,a=0):
 keys.setdefault(o,[]).append((F,x,y,w,h,a))
def sample(table,t):
 if t<=table[0][0]:return table[0][1:]
 if t>=table[-1][0]:return table[-1][1:]
 i=next(i for i in range(len(table)-1) if table[i+1][0]>=t)
 a,b=table[i:i+2];p=table[max(i-1,0)];q=table[min(i+2,len(table)-1)]
 h=b[0]-a[0];u=(t-a[0])/h
 def slope(l,r):return 2*l*r/(l+r) if l*r>0 else 0
 out=[]
 for j in range(1,len(a)):
  v=(b[j]-a[j])/h
  m=slope((a[j]-p[j])/(a[0]-p[0]),v) if i else v
  n=slope(v,(q[j]-b[j])/(q[0]-b[0])) if i+2<len(table) else v
  out.append(mix(a[j],b[j],smooth(u))+h*u*(1-u)*((1-u)*m-u*n))
 return out
def shape(n,c,z,form=disk):return poly(n,c,form,z)
def link(o,a,b,w,w2=None):
 d=b-a;m=(a+b)*.5
 move(o,m.x,m.y,d.length*.5+.35,w,atan2(d.y,d.x))
def line(c,n,z):
 return [shape(n,c,z,sq),shape(n,c,z+.02),shape(n,c,z+.03)]
def drawline(o,a,b,r):
 link(o[0],a,b,r);move(o[1],*a,r,r);move(o[2],*b,r,r)
class Limb:
 def __init__(self,n,c,z,leg,accent):
  self.parts=[line(c,n+' • '+str(k),z+k*.052) for k in range(12)]
  self.leg=leg;self.tip=shape(n+' • '+('Sole' if leg else 'Fist'),c,z+.8)
  self.accent=shape(n+' • flash',accent,z+.9,sq)
 def draw(self,a,b,d,face,lean):
  v=b-a; L=v.length; k=v.normalized()
  w=8.85 if self.leg else 7.65
  # Soft reach, continuous tangent at elbow and knee
  r=56 if self.leg else 48
  delta=r*r-L*L*.25
  h=sqrt(8+.5*(delta+hypot(delta,205)))
  h*=.93 if self.leg else 1.02
  # Fold without swapping sides when endpoints approach one another
  h*=smooth(L/26)
  if self.leg and t<38 and face==1:
   h*=1-(1-ramp(t,29,38))*(.44-.19*smooth((b.y-9)/17))
  joint=(a+b)*.5+V(-k.y,k.x)*d*h
  joint.y=max(9,joint.y)
  self.pole=joint
  p=joint.lerp(a,.94);q=joint.lerp(b,.94)
  pts=[a]+[p*(1-u)**2+2*u*(1-u)*joint+q*u*u for u in (j/10 for j in range(11))]+[b]
  for i in range(12):drawline(self.parts[i],pts[i],pts[i+1],w-i*.065)
  self.axis=(pts[3]-a).normalized()
  ang=atan2((b-pts[-4]).y,(b-pts[-4]).x)
  if self.leg:
   # Align airborne soles with the shin
   foot=ang+pi/2
   foot=atan2(sin(foot),cos(foot))
   # Fade into the floor plane at contact
   foot*=smooth((b.y-9)/42)
   f=V(cos(foot),sin(foot))*face
   move(self.tip,*(b+f*5.7),15,9,foot)
  else:move(self.tip,*b,10.9,10.9,ang)
  g=b+(pts[-4]-b).normalized()*min(16,L*.45)
  move(self.accent,*g,2.1,w-.5,ang)
