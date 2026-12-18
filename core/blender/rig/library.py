"""Portable native planar rigs. Generate in an isolated Blender session only."""
import os,sys,json
from pathlib import Path
import tempfile, bpy
if not bpy.app.background: raise RuntimeError("Background Blender only")
bpy.ops.wm.read_factory_settings(use_empty=True)
(Path(__file__).resolve().parents[3]/'temporary'/'core-validation').mkdir(parents=True,exist_ok=True)
output=Path(tempfile.mkdtemp(dir=Path(__file__).resolve().parents[3]/'temporary'/'core-validation',prefix='rig-'))
D=os.path.dirname(os.path.abspath(__file__))
for name in ['stage','timing','poses','cast','markiss','action']:
 path=os.path.join(D,name+'.py')
 exec(compile(open(path).read(),path,'exec'))
# Output simple transforms for a separate, scene-independent motion bank.
s.render.engine='BLENDER_WORKBENCH'
s.display.shading.light='FLAT'
s.display.shading.color_type='MATERIAL'
s.display.shading.show_object_outline=False
s.view_settings.view_transform='Standard'
s.render.fps=60
s.render.resolution_percentage=50
state={}
def move(o,x,y,w=1,h=1,a=0):
 state[o]=(x,y,w,h,a)
def xy(o):return list(state[o][:2])
def pt(a):return list(a)
def record_person(p):
 hip,shoulder,head,mid=p.landmarks
 result={'Hip':pt(hip),'Chest':pt(shoulder),'Head':[*head,state[p.face][4]],'Bend':pt(mid*2-(hip+shoulder)*.5)}
 for j,l in enumerate(p.legs+p.arms):
  suffix='.Near' if j%2 else '.Far'
  result[('Knee' if j<2 else 'Elbow')+suffix]=pt(l.pole)
  result[('Foot' if j<2 else 'Hand')+suffix]=xy(l.parts[-1][2])+[state[l.tip][4] if j<2 else 0]
 result['Expression']=[state[p.eyes[0][0]][2]/7.8,state[p.eyes[0][2]][3]/3.8,state[p.mouth][2]/3.8]
 return result
def record_cat():
 h,mid,sh=M.anchors
 r={'Hips':pt(h),'Spine':pt(mid),'Chest':pt(sh),'Head':xy(M.head)+[state[M.head][4]],'Travel':xy(M.root)}
 for i,(joint,wrist,foot) in enumerate(M.joints):
  r['Joint.'+str(i)]=pt(joint);r['Wrist.'+str(i)]=pt(wrist);r['Paw.'+str(i)]=pt(foot)+[state[M.legs[i][1]][4]]
 for i,(outer,inner) in enumerate(M.tail):r['Tail.'+str(i)]=xy(outer[2])
 for j in range(2):r['Ear.'+str(j)]=[state[M.ears[j]][4]]
 r['Expression']=list(M.expression)+[state[M.bib][3],state[M.eyes[0][2]][1],state[M.eyes[1][2]][1],state[M.sh][2]]
 return r
bank={}
for F in range(1,901):
 t=source_time((F-1)/2);animate(t)
 for name,pose in [('Pip',record_person(P)),('Kit',record_person(K)),('Ember',record_person(E)),('Markiss',record_cat()),('Spear',{'Pole':xy(shaft)+[state[shaft][4]]})]:
  bank.setdefault(name,[]).append({k:[round(float(x),4) for x in v] for k,v in pose.items()})
with (output/'Motion.json').open('w') as fp:json.dump(bank,fp,separators=(',',':'))
# No shot-specific background, camera, sound or animation in asset collections.
for coll in list(bpy.data.collections):
 if coll not in [P.collection,K.collection,E.collection,M.collection,shaft.users_collection[0]]:
  bpy.data.collections.remove(coll)
t=3;F=1;animate(t)
for o,row in state.items():put(o,*row)
def drv(obj,channel,i,expr,refs):
 fc=obj.driver_add(channel,i);d=fc.driver;d.type='SCRIPTED'
 for n,(target,path) in refs.items():
  v=d.variables.new();v.name=n;v.type='SINGLE_PROP';v.targets[0].id=target;v.targets[0].data_path=path
 d.expression=expr
def prop(o,name,value,lo=0,hi=1):
 o[name]=value;o.id_properties_ui(name).update(min=lo,max=hi)
 return o,'["'+name+'"]'
def ctrl(name,pos,size=7,kind='CIRCLE',parent=None):
 o=empty(prefix+'.'+name);o.parent=parent or root
 o.empty_display_type=kind;o.empty_display_size=size;o.show_in_front=True
 o.location.xy=pos[:2];o.lock_location[2]=True
 o.lock_rotation=(True,True,False)
 o['channel']=name
 if len(pos)>2:o.rotation_euler.z=pos[2]
 return o
def start(name,group,offset):
 global col,prefix,root
 col=group;prefix=name;col.name='ML_'+name;col.asset_mark()
 col.asset_data.description='Markiss Lab • XY controls • +Z camera • '+name
 root=empty(name+'.ROOT');root.empty_display_type='CUBE';root.empty_display_size=17
 root.location.x=offset;root['channel']='ROOT'
 for o in col.objects:
  if o!=root:
   if not o.parent:o.parent=root
   o.hide_select=True
def local(o,parent,x=0,y=0,rot=0):
 o.parent=parent;o.location.xy=(x,y);o.rotation_euler.z=rot
def pos(o,a,b=None,r=.5):
 for i in [0,1]:
  refs={'a':(a,'location[%s]'%i)}
  if b:refs['b']=(b,'location[%s]'%i)
  drv(o,'location',i,'a' if not b else 'a+(b-a)*%.8f'%r,refs)
def vector(a,b):
 return {n:(ob,'location[%d]'%axis) for n,ob,axis in [('x',a,0),('y',a,1),('u',b,0),('v',b,1)]}
def segment(o,a,b,ratio=.5,ext=.35):
 pos(o,a,b)
 refs=vector(a,b)
 drv(o,'rotation_euler',2,'atan2(v-y,u-x)',refs)
 drv(o,'scale',0,'sqrt((u-x)**2+(v-y)**2)*%f+%f'%(ratio,ext),refs)
def piece(objs,a,b):
 segment(objs[0],a,b);pos(objs[1],a);pos(objs[2],b)
def node():
 o=empty(prefix+'.sample');o.parent=root;o.empty_display_size=.01;o.hide_select=True
 return o
def bez(a,p,b,u):
 o=node()
 for i in range(2):
  drv(o,'location',i,'a*%.7f+p*%.7f+b*%.7f'%((1-u)**2,2*u*(1-u),u*u),{n:(t,'location[%d]'%i) for n,t in zip('apb',(a,p,b))})
 return o
def chain(parts,a,p,b):
 points=[a]+[bez(a,p,b,i/len(parts)) for i in range(1,len(parts))]+[b]
 for j,item in enumerate(parts):piece(item,points[j],points[j+1])
 return points
def restof(o):
 return o.location.x,o.location.y
def figure(model,name,x):
 start(name,model.collection,x)
 face=1 if model.hero else -1
 hip=ctrl('Hip',(0,104),10);ch=ctrl('Chest',(3*face,170),10)
 bend=ctrl('Bend',(1*face,137))
 head=ctrl('Head',(6*face,230),39)
 blink=prop(head,'Eyes',1.);focus=prop(head,'Focus',.35);surprise=prop(head,'Gasp',0.)
 chain(model.spine,hip,bend,ch)
 piece(model.neck,ch,head)
 if model.hem:
  for j,o in enumerate(model.hem):local(o,hip,[0,-12.3,12.3][j],-5)
 for j,l in enumerate(model.legs+model.arms):
  n=1 if j%2 else -1;leg=j<2
  suffix='.Near' if n==1 else '.Far'
  start_ctrl=hip if leg else ch
  joint=ctrl(('Knee' if leg else 'Elbow')+suffix,((n*19+face*13,54) if leg else (n*54-face*9,133)),6)
  end=ctrl(('Foot' if leg else 'Hand')+suffix,((n*36,9) if leg else (n*56+face*15,92)),12)
  points=chain(l.parts,start_ctrl,joint,end)
  local(l.tip,end,5.7*face if leg else 0,0)
  pos(l.accent,points[-3])
  drv(l.accent,'rotation_euler',2,'atan2(v-y,u-x)',vector(points[-4],end))
  if not leg and model.hero:piece(model.sleeves[j-2],ch,points[2])
 local(model.face,head);local(model.light,head,face*1.6,2)
 model.face.scale.xy=(34,35);model.light.scale.xy=(34.6,35.5)
 for i,(eye,iris,brow) in enumerate(model.eyes):
  u=(-4+22*i)*face
  local(eye,head,u,3);local(iris,head,u+3.6*face,3)
  local(brow,head,u,13,face*(.36 if i else -.36))
  local(model.lids[i],head,u,3)
  for ob,w,h in [(eye,7.8,10.4),(iris,3.7,5.2)]:
   ob.scale.x=w;drv(ob,'scale',1,'%f*e'%h,{'e':blink})
  drv(model.lids[i],'scale',0,'7*(1-e)',{'e':blink})
  drv(brow,'scale',1,'3.8*f*e',{'e':blink,'f':focus})
  drv(brow,'location',1,'14-4*f',{'f':focus})
 if not model.hero:
  local(model.mask,head)
  # Align the belt with the torso even in horizontal poses.
  belt=node();pos(belt,hip,ch,.18)
  drv(belt,'rotation_euler',2,'atan2(v-y,u-x)-pi/2',vector(hip,ch))
  for j,o in enumerate(model.sash):local(o,belt,[0,-9,9][j],0)
  local(model.buckle,belt,-4,0,pi/4)
  for ob in model.cross:ob.hide_render=True;ob.hide_viewport=True
 local(model.mouth,head,8*face,-15)
 for i in (0,1):drv(model.mouth,'scale',i,'4*g',{'g':surprise})
 local(model.shadow,root,0,3);local(model.center,root,0,2)
 pos(model.shadow,hip);pos(model.center,hip)
 for ob,y in [(model.shadow,3),(model.center,2)]:
  ob.driver_remove('location',1);ob.location.y=y
figure(P,'Pip',-360);figure(K,'Kit',-164);figure(E,'Ember',242)
start('Markiss',M.collection,24)
# The route is a local offset. All independent paw and spine targets follow it.
local(M.root,root);M.root.hide_select=False;M.root['channel']='Travel';M.root.name='Markiss.Travel'
def catpoint(name,p,size=5):return ctrl(name,p,size,parent=M.root)
pose=record_cat()
hip,mid,ch=[catpoint(key,pose[key]) for key in ('Hips','Spine','Chest')]
for (outer,fill),a,b in zip(M.back,(hip,mid),(mid,ch)):piece(outer,a,b);piece(fill,a,b)
pos(M.pelt,mid)
drv(M.pelt,'scale',0,'sqrt((u-x)**2+(v-y)**2)/48',vector(hip,ch))
drv(M.pelt,'rotation_euler',2,'atan2(v-y,u-x)',vector(hip,ch))
local(M.thigh,hip,0,-5);local(M.bib,ch,4,-6);local(M.chest,ch,6,1)
M.head.hide_select=False;M.head.name='Markiss.Head';M.head['channel']='Head';M.head.empty_display_size=30
M.head.empty_display_type='CIRCLE';M.head.show_in_front=True
for j,e in enumerate(M.ears):
 e.name='Markiss.Ear.'+str(j);e.hide_select=False;e['channel']='Ear.'+str(j)
 e.empty_display_size=9;e.show_in_front=True
blink=prop(M.head,'Eyes',1.);look=prop(M.head,'Look',1.,-1,1);turn=prop(M.head,'Turn',1.,-1,1);mew=prop(M.head,'Meow',0.)
bib=prop(M.head,'Ruff',11.,9,21)
drv(M.bib,'scale',1,'r',{'r':bib})
drv(M.bib,'location',0,'4*t',{'t':turn})
drv(M.chest,'location',0,'6*t',{'t':turn})
drv(M.sh,'scale',0,'s',{'s':prop(M.head,'Shadow',60.,0,80)})
for i,(eye,iris,brow) in enumerate(M.eyes):
 drv(eye,'scale',1,'max(.001,e)',{'e':blink})
 drv(iris,'location',0,'3.3*k',{'k':look})
 drv(M.glints[i],'location',0,'3.3*k-1.22',{'k':look})
 drv(M.lids[i],'scale',1,'max(0,1-e/.45)',{'e':blink})
 drv(brow,'location',1,'b',{'b':prop(M.head,'Brow.'+str(i),7.,4,12)})
drv(M.gaze,'location',0,'5.25*k',{'k':turn})
for ob,dim in [(M.jaw,(4.6,4.3)),(M.tongue,(2.85,1.17))]:
 for j in [0,1]:drv(ob,'scale',j,'%f*g'%dim[j],{'g':mew})
 drv(ob,'location',1,'-14.4-1.8*g' if ob==M.jaw else '-15.4-3.65*g',{'g':mew})
for i,(pieces,paw) in enumerate(M.legs):
 a=ch if i%2 else hip
 for (outer,inner),key in zip(pieces,['Joint.','Wrist.','Paw.']):
  k=key+str(i); b=catpoint(k,pose[k],3)
  piece(outer,a,b);piece(inner,a,b);a=b
 local(paw,b)
a=hip
for j,(out,fill) in enumerate(M.tail):
 k='Tail.'+str(j); b=catpoint(k,pose[k],2.2);piece(out,a,b);piece(fill,a,b);a=b
start('Spear',shaft.users_collection[0],414);local(shaft,root,0,48,-1.03)
shaft.name='Spear.Pole';shaft.hide_select=False;shaft['channel']='Pole'
# Stage belongs only to the asset browser file, not to the appendable collections.
layer('Showroom')
rect('f7dfb0',0,165,2250,1800,-301)
rect('dbab90',0,-301,2250,600,-299)
cam=bpy.data.cameras.new('Library Camera');cam.type='ORTHO';cam.ortho_scale=1050;cam.clip_end=3000
obj=bpy.data.objects.new('Library Camera',cam);col.objects.link(obj);obj.location=(0,182,780);s.camera=obj
s.name='Markiss Lab | Cast';s.frame_start=1;s.frame_end=120
for screen in bpy.data.screens:
 for area in screen.areas:
  if area.type=='VIEW_3D':
   v=area.spaces.active;v.region_3d.view_perspective='CAMERA';v.region_3d.view_camera_zoom=15;v.clip_end=4200;v.overlay.show_overlays=False;v.shading.color_type='MATERIAL';v.shading.light='FLAT';v.shading.show_object_outline=False
s.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=str(output/'Markiss-Cast.blend'),compress=True)
