import bpy as b,math,random,sys
from math import *
from mathutils import Vector as V
from pathlib import Path
D=Path(__file__).resolve().parents[1]
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
random.seed(17);R=random.uniform
s.render.engine='CYCLES'
pref=b.context.preferences.addons['cycles'].preferences
pref.compute_device_type='METAL'
for d in pref.get_devices_for_type('METAL'):d.use=d.type=='METAL'
s.cycles.device='GPU';s.cycles.use_denoising=True;s.cycles.max_bounces=4
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
s.world=b.data.worlds.new('Night');s.world.color=(.055,.084,.15)
def rgb(h):return tuple((int(h[i:i+2],16)/255)**2.2 for i in [0,2,4])+(1,)
def mat(name,h,power=0,metal=0):
 a=b.data.materials.new(name);a.use_nodes=True;a.diffuse_color=rgb(h)
 n=a.node_tree.nodes;L=a.node_tree.links.new
 bs=n.get('Principled BSDF');out=n.get('Material Output')
 if power:
  em=n.new('ShaderNodeEmission');em.inputs[0].default_value=rgb(h);em.inputs[1].default_value=power;L(em.outputs[0],out.inputs[0])
 else:
  bs.inputs['Metallic'].default_value=metal;bs.inputs['Roughness'].default_value=.44
  tex=n.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=8;tex.inputs['Detail'].default_value=5
  mapping=n.new('ShaderNodeVectorMath');mapping.operation='MULTIPLY';mapping.inputs[1].default_value=(1,3,13 if name=='Walnut' else 4)
  L(n.new('ShaderNodeTexCoord').outputs['Generated'],mapping.inputs[0]);L(mapping.outputs[0],tex.inputs[0])
  r=n.new('ShaderNodeValToRGB');L(tex.outputs[0],r.inputs[0]);r.color_ramp.interpolation='EASE'
  for el,k in zip(r.color_ramp.elements,[.41,.57]):
   el.position=k;el.color=tuple(x*(.54 if k<.5 else 1.16) for x in rgb(h)[:3])+(1,)
  mix=n.new('ShaderNodeMixRGB');mix.inputs[1].default_value=rgb('100f21')
  edge=n.new('ShaderNodeMapRange');edge.inputs[1].default_value=.94;edge.inputs[2].default_value=.75
  L(n.new('ShaderNodeLayerWeight').outputs['Facing'],edge.inputs[0])
  L(edge.outputs[0],mix.inputs[0]);L(r.outputs[0],mix.inputs[2]);L(mix.outputs[0],bs.inputs[0])
 return a
ink,blue,teal,light,wood,brass,ivory,rust,red,wall=[mat(n,c,0,m) for n,c,m in [
('Ink','232038',.23),('Enamel','264366',.32),('Jade','237781',.21),('Steel','82a5bc',.48),('Walnut','ab5840',0),('Brass','efab55',.61),('Porcelain','eed7ae',0),('Copper','aa472b',.48),('Switch','e31910',.18),('Plaster','33556c',0)]]
ice=mat('Arc','59edff',4);fire=mat('Tungsten','ffae47',5);ruby=mat('LED','ff3712',1.45);dim=mat('Trace','22bbef',1.45);sky=mat('Cobalt','274687',.68);screen=mat('CRT','082d44',.8)
def group(name):
 global col
 col=b.data.collections.new(name);s.collection.children.link(col)
group('01 | Observatory')
cache={}
def obj(key,m,p,d,rot=(0,0,0),bev=0,name=None):
 if key not in cache:
  if key=='B':b.ops.mesh.primitive_cube_add(size=1)
  elif key in ('S','dot'):b.ops.mesh.primitive_uv_sphere_add(segments=12 if key=='dot' else 48,ring_count=8 if key=='dot' else 32)
  else:b.ops.mesh.primitive_cylinder_add(vertices=64,depth=1)
  o=b.context.object;cache[key]=o.data;o.data.materials.append(m)
  if key!='B':
   for f in o.data.polygons:f.use_smooth=len(f.vertices)==4
  s.collection.objects.unlink(o)
 else:o=b.data.objects.new(key,cache[key])
 col.objects.link(o);o.location=p;o.rotation_euler=rot;o.scale=d;o.name=name or m.name
 o.material_slots[0].link='OBJECT';o.material_slots[0].material=m
 if bev:
  o.data=o.data.copy()
  from mathutils import Matrix
  o.data.transform(Matrix.Diagonal((*d,1)));o.scale=(1,1,1)
  mod=o.modifiers.new('Rolled rim','BEVEL');mod.width=bev;mod.segments=3;mod.harden_normals=True
 return o
def B(m,x,y,z,w,d,h,a=0,r=(0,0,0)):return obj('B',m,(x,y,z),(w,d,h),r,a)
def S(m,x,y,z,w,d=None,h=None):return obj('dot' if w<.04 else 'S',m,(x,y,z),(w,d or w,h or w))
def C(m,x,y,z,w,h,r=(0,0,0),a=0):return obj('C',m,(x,y,z),(w,w,h),r,a)
X=(pi/2,0,0)
def line(m,P,w,loop=False):
 cu=b.data.curves.new('Stroke','CURVE');cu.dimensions='3D';cu.bevel_depth=w;cu.bevel_resolution=2;cu.materials.append(m)
 sp=cu.splines.new('POLY');sp.points.add(len(P)-1)
 for v,p in zip(sp.points,P):v.co=(*p,1)
 sp.use_cyclic_u=loop;o=b.data.objects.new(m.name,cu);col.objects.link(o);return o
def ring(m,x,y,z,r,w,rot=(0,0,0)):
 o=line(m,[(r*cos(i*pi/64),r*sin(i*pi/64),0) for i in range(128)],w,True);o.rotation_euler=rot;o.location=x,y,z;return o
def label(t,x,y,z,h,m=ivory):
 cu=b.data.curves.new('Engraving','FONT');cu.body=t;cu.align_x='CENTER';cu.align_y='CENTER';cu.size=h;cu.space_character=1.13;cu.extrude=.002;cu.materials.append(m)
 o=b.data.objects.new(t,cu);col.objects.link(o);o.location=x,y,z;o.rotation_euler=X
def lamp(p,color,w,r,target=None):
 l=b.data.lights.new('Light','AREA' if target else 'POINT');l.energy=w;l.color=color
 o=b.data.objects.new('Light',l);col.objects.link(o);o.location=p
 if target:l.shape='DISK';l.size=r;o.rotation_euler=(V(target)-V(p)).to_track_quat('-Z','Y').to_euler()
 else:l.shadow_soft_size=r
warm=(1,.43,.144);cool=(.085,.69,1)
B(wall,0,4.35,2.55,13,.2,5.2);B(blue,0,-6,2.55,13,.2,5.2)
B(ink,0,0,5.16,13,12,.2)
for i in [-1,1]:
 B(wall,i*6,0,2.55,.18,12,5.2)
 for j in range(10):B(blue,i*5.87,j-5,2.36,.16,.12,4.74,.03)
 for z in [.18,4.62,4.91]:
  B(brass,i*5.78,0,z,.12,11,.08);B(brass,0,4.08,z,11.8,.12,.08)
for j in range(24):B(blue if j%3 else wall,0,4-j*.45,-.055,12,.445,.11,.015)
for x in [-5.7,-2.14,2.14,5.7]:
 B(ink,x,4,2.5,.29,.45,5,.05);B(brass,x,3.763,2.5,.05,.04,5)
for z in [4.42,4.64]:
 line(rust,[(-5.9,3.6,z),(5.9,3.6,z)],.072)
 for x in range(-5,6):C(brass,x,3.6,z,.087,.07,(0,pi/2,0))
for m,y,r in [(ink,4.1,2.07),(brass,4,1.98),(blue,3.93,1.94),(sky,3.86,1.81)]:C(m,0,y,2.46,r,.1,X)
for r in [1.77,1.92]:ring(brass,0,3.78,2.46,r,.027,X)
for j in range(48):
 t=j*pi/24;S(brass,1.85*cos(t),3.8,2.46+1.85*sin(t),.023)
for j in range(220):
 t=R(0,tau);r=1.75*sqrt(random.random());S(ice if j%6 else fire,r*cos(t),3.788,2.46+r*sin(t),R(.003,.012))
for j in range(34):
 x=R(-1.51,1.51);z=2.46-sqrt(1.75**2-x*x);h=R(.2,.82)
 B(blue,x,3.736,z+h/2,.16,.035,h)
 for k in range(3):B(fire,x+.03,3.71,z+h-.06-k*.057,.02,.02,.023)
for x in [-1.22,1.22]:B(ink,x,3.676,2.46,.06,.09,2.64)
for j in range(6):
 y=3.35-j*1.65;B(blue,0,y,4.93,12,.28,.3,.04)
 for x in [-3.8,3.8]:B(fire,x,y,4.755,2.6,.12,.035)

group('02 | Specimen cabinets')
def bottle(x,y,z,h,m):
 w=h*.214
 S(m,x,y,z+h*.32,w,w,h*.315);C(m,x,y,z+h*.68,w*.42,h*.46);C(brass,x,y,z+h*.94,w*.54,h*.116)
 ring(ivory,x,y,z+.31*h,w,.007);S(ice,x-w*.57,y-w*.78,z+h*.43,w*.076,w*.064,h*.055)
for i in [-1,1]:
 x=3.91*i
 B(wood,x,3.98,2.52,3.34,.4,3.88,.04);B(ink,x,3.74,2.49,3.16,.13,3.59)
 B(teal,x,3.36,.51,3.4,1.26,1.02,.08);B(wood,x,3.31,1.06,3.48,1.41,.119,.03)
 for j in range(5):
  for k in range(3):
   a=x+(j-2)*.652;z=.22+k*.314
   B(blue,a,2.71,z,.62,.087,.277,.023);B(brass,a,2.64,z,.223,.064,.043,.012)
 for k in range(4):
  z=1.98+k*.778;B(wood,x,3.39,z,3.36,.76,.096,.018);B(brass,x,2.993,z,3.37,.03,.021);B(fire,x,3.18,z-.062,2.97,.024,.021)
  lamp((x,3.19,z-.103),warm,29,.68,(x,3.55,z-.6))
  if k==3:continue
  for j in range(10):
   a=x+(j-4.5)*.298
   if (j<4)==bool(k%2):
    for l in [-1,1]:
     h=R(.38,.62);u=a+l*.071;B(random.choice([teal,blue,rust,wood]),u,3.41,z+.05+h/2,.132,.36,h,.012)
     for bnd in [.1,h-.04,h-.08]:B(brass,u,3.221,z+.05+bnd,.116,.014,.013)
   else:bottle(a,3.36,z+.05,R(.32,.61),random.choice([teal,ivory,rust,light]))
 for j in range(6):bottle(x+1.23-j*.24,3.04,1.12,R(.26,.5),teal if j%2 else rust)
for i in [-1,1]:
 B(teal,i*5.26,-.32,.56,1.2,5.98,1.12,.07);B(wood,i*5.19,-.32,1.15,1.4,6,.1,.036)
 for j in range(4):
  y=-3+j*1.41;B(ink,i*5.8,y,2.92,.17,1.31,2.39,.08);B(sky,i*5.69,y,2.92,.04,1.17,2.2)
  for z in [2,3.62]:B(brass,i*5.63,y,z,.06,1.2,.048)
  for k in range(3):bottle(i*5,y+k*.31,1.2,R(.35,.76),ivory if k==1 else teal)
group('03 | Experimental bench')
B(ink,0,0,.49,5.9,1.68,.98,.17)
B(teal,0,-.8,.52,5.6,.18,.72,.07)
for j in range(-10,11):B(blue,j*.249,-.908,.5,.068,.046,.64,.018)
B(brass,0,-.94,.527,2.76,.11,.52,.056);B(ink,0,-1.01,.527,2.69,.06,.465,.05)
label('MARKISS LAB',0,-1.05,.53,.26,fire)
B(wood,0,0,1.048,6.32,2.02,.192,.082);B(brass,0,0,1.036,6.335,2.031,.034,.016)
B(blue,0,0,1.15,6.15,1.91,.039,.018)
for x in [-2.94,2.94]:B(brass,x,0,1.174,.015,1.68,.008)
for y in [-.842,.842]:B(brass,0,y,1.174,5.89,.015,.008)
def scope(x,y,z):
 B(teal,x,y,z+.38,1.26,.66,.76,.083);B(ink,x,y-.33,z+.38,1.18,.068,.674,.06)
 B(light,x-.142,y-.375,z+.38,.817,.043,.558,.047);B(screen,x-.142,y-.401,z+.38,.764,.036,.51,.041)
 for j in range(-4,5):B(teal,x-.142+.082*j,y-.424,z+.38,.004,.004,.47)
 for j in range(-3,4):B(teal,x-.142,y-.424,z+.38+.07*j,.706,.004,.004)
 line(ice,[(x-.49+j*.007,y-.437,z+.38+.156*sin(j*.32)*sin(j*.033)) for j in range(100)],.008)
 for j in range(3):
  C(brass,x+.41,y-.407,z+.18+j*.195,.079,.12,X);C(ink,x+.41,y-.476,z+.18+j*.195,.061,.022,X)
  S(fire,x+.433,y-.49,z+.206+j*.195,.009)
scope(-2.31,.385,1.174)
for x in [-2.73,-2.46,-2.18]:bottle(x,-.488,1.177,.39 if x<-2.6 else .27,teal)
for j in range(3):
 B(wood,-1.44,-.45,1.202+j*.064,.68,.51,.066,.013,(0,0,.08*j))
 B(ivory,-1.44,-.46,1.209+j*.064,.66,.49,.048,.01,(0,0,.08*j))
for x in [-2.49,3.54]:
 line(ink,[(x,0,5),(x,0,3.69)],.019);C(brass,x,0,3.62,.109,.21)
 S(teal,x,0,3.436,.398,.398,.258);C(brass,x,0,3.368,.406,.084);C(fire,x,0,3.319,.365,.039)
 lamp((x,0,3.23),warm,180,.59,(x,0,1))
group('04 | Switch')
x=.073;y=-.435
for z,r,h,m in [(1.224,.348,.096,ink),(1.286,.321,.058,brass),(1.325,.28,.039,ink),(1.349,.24,.02,ruby),(1.411,.221,.131,red)]:
 C(m,x,y,z,r,h,a=.014)
S(red,x,y,1.471,.22,.22,.039).name='Push cap'
for j in range(8):C(light,x+.295*sin(j*pi/4),y+.295*cos(j*pi/4),1.316,.012,.007)
lamp((x,-.73,1.58),(1,.028,.007),2,.15)
line(fire,[(x+.101*sin(t),y+.101*cos(t),1.507) for t in [.55+j*.0648 for j in range(81)]],.009)
line(fire,[(x,y+.024,1.514),(x,y+.124,1.504)],.01)
for j in range(40):
 a=tau*j/40
 B(brass,x+.395*sin(a),y+.395*cos(a),1.176,.009,.054 if j%5==0 else .024,.006,0,(0,0,-a))
for j in range(4):
 line(brass,[(x+.349,y+.036*j,1.178),(x+.54,y+.036*j,1.178),(x+.73,y+.19+.036*j,1.178)],.005)
for i in range(3):
 C(ink,-.478,-.55+i*.153,1.188,.05,.024)
 S(ice if i==2 else fire,-.478,-.55+i*.153,1.2,.032,.032,.014)
group('05 | Projection engine')
x=1.282;y=.077
for z,r,h,m in [(1.213,.79,.079,ink),(1.279,.754,.06,light),(1.364,.707,.14,blue),(1.416,.73,.027,ice),(1.458,.749,.062,brass),(1.51,.698,.05,ink),(1.54,.48,.034,dim)]:
 C(m,x,y,z,r,h,a=.013)
for j in range(36):
 a=tau*j/36;B(ink,x+.71*sin(a),y+.71*cos(a),1.357,.066,.027,.077,.006,(0,0,-a))
 B(ice if j%3==0 else brass,x+.561*sin(a),y+.561*cos(a),1.54,.018,.079,.01,0,(0,0,-a))
for j in range(5):ring(ice,x,y,1.56+j*.061,.423-j*.063,.007)
for j in range(90):
 a=R(0,tau);r=R(.06,.778);S(ice,x+r*cos(a),y+r*sin(a),R(1.59,2.587),R(.001,.008))

group('06 | Selene')
moon=mat('Moon | basalt','aaffff',1.39)
n=moon.node_tree.nodes;L=moon.node_tree.links.new
tc=n.new('ShaderNodeTexCoord')
no=n.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=4.4;no.inputs['Detail'].default_value=7
L(tc.outputs[0],no.inputs[0])
vor=n.new('ShaderNodeTexVoronoi');vor.inputs['Scale'].default_value=6
L(tc.outputs[0],vor.inputs[0])
def ramp(v,pairs):
 r=n.new('ShaderNodeValToRGB');L(v,r.inputs[0]);el=r.color_ramp.elements;el.remove(el[1])
 for j,(t,h) in enumerate(pairs):
  a=el.new(t) if j else el[0];a.position=t;a.color=rgb(h)
 return r.outputs[0]
def combine(a,b,mode):
 m=n.new('ShaderNodeMixRGB');m.blend_type=mode;m.inputs[0].default_value=1;L(a,m.inputs[1]);L(b,m.inputs[2]);return m.outputs[0]
base=ramp(no.outputs[0],[(.31,'154e85'),(.456,'277fb1'),(.485,'69cde8'),(.69,'bfefff')])
cr=ramp(vor.outputs[0],[(0,'71abc7'),(.185,'447190'),(.225,'ffffff'),(.26,'bcdfea'),(.3,'ffffff')])
dot=n.new('ShaderNodeVectorMath');dot.operation='DOT_PRODUCT';dot.inputs[1].default_value=(-.68,-.46,.57)
L(n.new('ShaderNodeNewGeometry').outputs['Normal'],dot.inputs[0])
lightmap=ramp(dot.outputs[1],[(0,'295387'),(.42,'befaff'),(.85,'ffffff')])
rim=ramp(n.new('ShaderNodeLayerWeight').outputs['Facing'],[(.4,'000000'),(.84,'3aabd1'),(.95,'efffff')])
L(combine(combine(combine(base,cr,'MULTIPLY'),lightmap,'MULTIPLY'),rim,'ADD'),n.get('Emission').inputs[0])
S(moon,x,y,2.553,.71).name='Lunar hologram'
for a,r in [(.29,.953),(.307,.985),(-.49,.846)]:
 ring(dim,x,y,2.553,r,.0047,(0,a,.13))
S(ice,x+.91,y,2.273,.034)
lamp((x,0,2.48),cool,134,.68)
lamp((x,0,1.688),cool,68,.348)
lamp((-1,2.8,3.8),(.21,.49,1),480,2,(0,0,1))
lamp((-4,-2,3.85),warm,540,3,(0,0,1.6))
lamp((2,-4,4),(.45,.64,1),425,4,(0,1,1))
group('07 | Air')
fog=mat('Haze','ffffff');n=fog.node_tree.nodes;v=n.new('ShaderNodeVolumeScatter');v.inputs['Density'].default_value=.004;v.inputs['Anisotropy'].default_value=.28
o=n.get('Material Output');fog.node_tree.links.remove(o.inputs[0].links[0]);fog.node_tree.links.new(v.outputs[0],o.inputs['Volume'])
B(fog,0,-.8,2.54,11.86,10.03,5.04)
for j in range(275):S(fire if j%4 else ice,R(-4,4),R(-2,3),R(.8,4.2),R(.001,.005))
group('08 | Cameras')
cams=[]
for title,pos,target,lens,ap in [('01-wide',(-2.87,-5.57,2.62),(.1,.45,1.87),26,4),('02-console',(-2.87,-2.15,1.61),(.27,.2,2.118),29,1.22),('03-luna',(3.89,-2.65,2.99),(1,.19,2.212),32,1.7),('04-switch',(.45,-1.85,2.22),(.25,-.32,1.325),36,1.8)]:
 data=b.data.cameras.new(title);cam=b.data.objects.new(title,data);col.objects.link(cam);cam.location=pos;cam.rotation_euler=(V(target)-V(pos)).to_track_quat('-Z','Y').to_euler()
 data.lens=lens;data.dof.use_dof=True;data.dof.aperture_fstop=ap;data.dof.focus_distance=(V(target)-V(pos)).length
 cams.append(cam)
s.use_nodes=True
tree=b.data.node_groups.new('Optics','CompositorNodeTree');s.compositing_node_group=tree
tree.interface.new_socket(name='Image',in_out='OUTPUT',socket_type='NodeSocketColor')
a=tree.nodes.new('CompositorNodeRLayers');g=tree.nodes.new('CompositorNodeGlare');g.inputs['Type'].default_value='Fog Glow';g.inputs['Strength'].default_value=.48
tree.links.new(a.outputs['Image'],g.inputs[0]);tree.links.new(g.outputs[0],tree.nodes.new('NodeGroupOutput').inputs[0])
s.render.resolution_x=1920;s.render.resolution_y=1080
draft='draft' in sys.argv
s.render.resolution_percentage=33 if draft else 100;s.cycles.samples=4 if draft else 20
s.render.use_freestyle=True
ls=s.view_layers[0].freestyle_settings.linesets[0]
ls.linestyle=b.data.linestyles.new('Sepia');ls.linestyle.color=(.027,.012,.021);ls.linestyle.thickness=.62 if draft else 1.82
ls.linestyle.alpha=.78
ls.select_crease=False
ls.select_by_collection=True
ls.collection=b.data.collections['03 | Experimental bench'];ls.collection_negation='INCLUSIVE'
s.camera=cams[0]
if not draft:b.ops.wm.save_as_mainfile(filepath=str(D/'Markiss-Lab.blend'))
for cam in cams:
 s.camera=cam;s.render.filepath=str(D/('work' if draft else 'images')/(cam.name+'.png'));b.ops.render.render(write_still=True)

