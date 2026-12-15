import bpy as b, math, sys
from math import *
from mathutils import Vector as V
from pathlib import Path
D=Path(__file__).resolve().parents[1]
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
ink='26191b'; fur='b7825b'; cream='f4dec6'; coat='fff2df'; pant='644338'; dark='352833'; gold='e1ad54'
def mesh(n,v,f,c):
 m=b.data.meshes.new(n);m.from_pydata(v,[],f);m.update()
 o=b.data.objects.new(n,m);s.collection.objects.link(o)
 a=b.data.materials.get(c) or b.data.materials.new(c)
 a.diffuse_color=[(int(c[i:i+2],16)/255)**2.2 for i in (0,2,4)]+[1];m.materials.append(a)
 for p in m.polygons:p.use_smooth=True
 return o
def ball(c,x,y,z,w,d,h,r=0,n='Detail'):
 b.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=20,location=(x,y,z))
 o=b.context.object;o.name=n;o.scale=w,d,h;o.rotation_euler.y=r
 a=b.data.materials.get(c)
 if not a:
  a=b.data.materials.new(c);a.diffuse_color=[(int(c[i:i+2],16)/255)**2.2 for i in (0,2,4)]+[1]
 o.data.materials.append(a)
 for p in o.data.polygons:p.use_smooth=True
 return o
def rings(n,c,rows,open=False):
 k=len(rows[0]);f=[]
 for j in range(len(rows)-1):
  for i in range(k-int(open)):
   a=j*k+i;l=j*k+(i+1)%k;f.append((a,l,l+k,a+k))
 if not open:f.extend([list(reversed(range(k))),list(range(k*(len(rows)-1),k*len(rows)))])
 o=mesh(n,sum(rows,[]),f,c)
 if open:o.modifiers.new('Thickness','SOLIDIFY').thickness=.021
 return o
def loft(n,c,L):
 rows=[]
 for z,x,y,w,d,*gap in L:
  g=gap[0] if gap else 0
  rows.append([(x+w*sin(a),y-d*cos(a),z) for a in [g+(2*pi-2*g)*i/(47 if gap else 48) for i in range(48)]])
 return rings(n,c,rows,bool(gap))
def tube(c,P,r,n='Line'):
 rows=[]
 for i,p in enumerate(P):
  t=(V(P[min(i+1,len(P)-1)])-V(P[max(i-1,0)])).normalized()
  u=t.cross(V((0,1,0)) if abs(t.y)<.95 else V((1,0,0))).normalized();v=t.cross(u)
  R=r[i] if isinstance(r,list) else r
  rows.append([V(p)+R*(cos(a)*u+sin(a)*v) for a in [j*pi/10 for j in range(20)]])
 return rings(n,c,rows)
def patch(c,P):
 o=mesh('Panel',P,[list(range(len(P)))],c);o.modifiers.new('Seam','SOLIDIFY').thickness=.019
 m=o.modifiers.new('Edge','BEVEL');m.width=.009;m.segments=2
loft('Shirt',dark,[(2.54,0,0,.54,.39),(2.86,0,0,.53,.4),(3.49,0,0,.62,.44),(3.99,0,0,.69,.38),(4.18,0,0,.32,.28)])
ball(fur,0,0,4.23,.37,.31,.39)
ball(pant,0,0,2.52,.57,.4,.43)
loft('Lab coat',coat,[(1.25,0,.035,1.02,.68,.59),(1.34,0,.03,1,.67,.58),(2.18,0,0,.78,.55,.44),(2.74,0,0,.64,.48,.39),(3.27,0,0,.68,.49,.32),(3.82,0,0,.76,.46,.54),(4,0,0,.74,.39,.62),(4.19,0,0,.38,.32,.75)])
for angle in [-.82,.82]:
 tube(gold,[(.22*cos(a)*cos(angle)-.075*sin(a)*sin(angle),-.447,3.55+.22*cos(a)*sin(angle)+.075*sin(a)*cos(angle)) for a in [j*pi/24 for j in range(49)]],.008)
ball(gold,0,-.453,3.55,.032,.02,.032)
for i in [-1,1]:
 def pt(x,y,z):return (x*i,y,z)
 loft('Trouser',pant,[(z,x*i,0,w,d) for z,x,w,d in [(.42,.52,.19,.19),(.53,.52,.23,.22),(.6,.525,.27,.25),(.67,.51,.23,.23),(.76,.49,.275,.26),(.86,.47,.25,.24),(1.08,.46,.26,.27),(1.21,.45,.28,.29),(1.32,.44,.28,.28),(1.65,.4,.32,.31),(2.26,.32,.34,.36),(2.57,.29,.29,.32)]])
 for z in [.66,.81,1.18]:tube('412a25',[pt(.27,-.11,z-.04),pt(.48,-.25,z),pt(.65,-.19,z+.09)],[.001,.022,.001])
 for z,h in [(1.74,.26),(1.97,.07)]:ball('53372d',*pt(.66,0,z),.07,.21,h)
 for c,z,h,w in [(cream,.106,.091,.268),(ink,.167,.019,.269),(dark,.283,.177,.252)]:
  ball(c,*pt(.55,-.15,z),w,.47,h,n='Sneaker')
 ball(dark,*pt(.52,0,.39),.225,.25,.21)
 ball(cream,*pt(.565,-.465,.234),.216,.165,.105)
 for j in range(4):tube(cream,[pt(.405,-.42+j*.048,.394+j*.025),pt(.54,-.45+j*.048,.408+j*.025),pt(.68,-.42+j*.048,.394+j*.025)],.015)
 patch(coat,[pt(x,y,z) for x,y,z in [(.24,-.26,4.22),(.59,-.34,4.01),(.45,-.427,3.92),(.57,-.39,3.83),(.2,-.49,3.26),(.35,-.429,3.86)]])
 patch('f3dfcb',[pt(.38,-.50,2.69),pt(.67,-.29,2.66),pt(.77,-.32,2.03),pt(.43,-.54,2.06)])
 tube(coat,[pt(.38,-.51,2.69),pt(.67,-.30,2.66)],.025)
 if i<0:
  for j,c in enumerate([ink,'ae3626',gold]):tube(c,[pt(.44+j*.05,-.44+j*.037,2.67),pt(.46+j*.05,-.44+j*.037,2.93-j*.04)],.021)
 loft('Sleeve',coat,[(z,i*x,0,w,w) for z,x,w in [(2.96,1.01,.213),(3.06,.98,.245),(3.14,.955,.207),(3.21,.94,.25),(3.31,.91,.21),(3.44,.86,.265),(3.56,.83,.249),(3.83,.72,.26),(3.99,.66,.189),(4.05,.63,.091)]])
 arm=tube(fur,[pt(1+.14*t,-.11*t,3.06-.7*t) for t in [j/40 for j in range(41)]],[.183-.071*j/40 for j in range(41)],'Forearm')
 arm.data.materials.append(b.data.materials[ink])
 for f in arm.data.polygons:f.material_index=int(6<=f.index//20<37 and f.index//20%8<3)
 ball(fur,*pt(1.15,-.117,2.24),.146,.146,.204)
 for j in range(4):ball(fur,*pt(1.15,-.237+.077*j,2.108),.09,.049,.156-.014*j,i*.18)
 ball(fur,*pt(1.058,-.223,2.26),.072,.081,.144,-i*.45)
for z in [2.83,3.11,3.35]:ball('ceae95',-.279,-.453,z,.044,.024,.044)
P=[(-.03-1.75*sin(t*pi*.65),.37+.36*sin(t*pi*.73),1.87-.68*sin(t*pi*1.12)+.32*t) for t in [j/80 for j in range(81)]]
tail=tube(fur,P,[.115+.086*sin(j*pi/141) for j in range(81)],'Tail')
tail.data.materials.append(b.data.materials[ink])
for p in tail.data.polygons:p.material_index=int((p.index//20)%12<5 or p.index>=1490)
ball(ink,*P[-1],.2,.2,.2)
ball(fur,0,0,4.76,.659,.539,.529,n='Skull')
ball(cream,0,-.249,4.49,.468,.321,.248)
for i in [-1,1]:
 ball(fur,*pt(.36,-.104,4.627),.354,.404,.281,i*.09)
 tube(fur,[pt(.383,0,4.98),pt(.467,.015,5.19),pt(.606,.063,5.464)],[.241,.175,.014],'Ear')
 patch('cd8878',[pt(.335,-.24,5.088),pt(.558,-.18,5.14),pt(.6,-.05,5.406)])
 for j in range(3):
  z=4.57+j*.096
  tube('492821',[pt(.355,-.52,z-.035),pt(.522,-.47,z),pt(.663,-.302,z+.05),pt(.69,-.049,z+.08)],[.003,.033,.036,.002])
 for j in range(2):
  x=.068+j*.141
  tube('472921',[pt(x,-.517+j*.042,4.96+j*.061),pt(x+.047,-.444+j*.046,5.076+j*.04),pt(x+.066,-.281,5.193),pt(x+.009,0,5.28-j*.033),pt(x,.348,5.14-j*.032),pt(x,.54,4.83)],[.003,.03,.044,.048,.045,.002])
 ball(ink,*pt(.248,-.485,4.828),.213,.059,.089,-i*.214)
 ball('eee4bc',*pt(.248,-.498,4.826),.184,.058,.065,-i*.214)
 ball('86b448',*pt(.223,-.537,4.827),.079,.036,.068)
 ball('1d1415',*pt(.217,-.565,4.826),.032,.016,.06)
 ball('ffffff',*pt(.201,-.582,4.849),.014,.007,.013)
 tube(ink,[pt(.07,-.55,4.921),pt(.2,-.53,4.965),pt(.33,-.486,5.016),pt(.47,-.39,4.99)],[.018,.046,.039,.004])
 ball(cream,*pt(.148,-.504,4.563),.216,.164,.13,-i*.09)
 tube(ink,[pt(0,-.679,4.566),pt(.072,-.673,4.523),pt(.184,-.667,4.525),pt(.287,-.63,4.581+i*.019)],[.009,.013,.012,.002])
 for j in range(3):
  ball('704133',*pt(.19+j*.037,-.665+j*.011,4.59+.017*(j%2)),.012,.01,.009)
  tube(cream,[pt(.29,-.59,4.575+j*.036),pt(.602,-.538,4.51+j*.079),pt(.91,-.415,4.369+j*.123)],[.008,.007,.002])
ball(fur,0,-.493,4.723,.141,.161,.178)
loft('Nose','713e31',[(4.566,0,-.671,.025,.032),(4.674,0,-.659,.145,.071),(4.705,0,-.653,.108,.053)])
for angle in [-.84,.84,0]:
 tube(ink,[(-.529+.115*cos(a)*cos(angle)-.041*sin(a)*sin(angle),-.377,3.546+.115*cos(a)*sin(angle)+.041*sin(a)*cos(angle)) for a in [j*pi/24 for j in range(49)]],.009)
ball(ink,-.529,-.38,3.546,.024,.021,.024)
s.render.engine='BLENDER_WORKBENCH'
a=s.display.shading;a.light='STUDIO';a.color_type='MATERIAL';a.show_shadows=True;a.shadow_intensity=.36;a.show_cavity=True;a.cavity_type='WORLD';a.show_object_outline=True;a.object_outline_color=(.029,.013,.013);a.show_specular_highlight=False
s.view_settings.view_transform='Standard'
s.view_settings.use_curve_mapping=True
mapping=s.view_settings.curve_mapping
mapping.initialize()
for x,y in [(.05,.074),(.17,.254),(.23,.29),(.32,.54),(.53,.69),(.64,.86),(.88,.96)]:mapping.curves[3].points.new(x,y)
mapping.update()
s.world=b.data.worlds.new('Studio');s.world.color=(.145,.211,.255)
s.render.resolution_x=s.render.resolution_y=1000;s.render.resolution_percentage=100
b.ops.object.camera_add();cam=b.context.object;s.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=6.37
def view(t):
 cam.location=(10*sin(t)-.13,-10*cos(t),3.88);cam.rotation_euler=(V((-.13,0,2.73))-cam.location).to_track_quat('-Z','Y').to_euler()
view(.45)
b.ops.wm.save_as_mainfile(filepath=str(D/'markiss.blend'))
for name,t in zip(['hero','front','side','back'],[.45,0,pi/2,pi]):
 view(t);s.render.filepath=str(D/'images'/(name+'.png'));b.ops.render.render(write_still=True)
