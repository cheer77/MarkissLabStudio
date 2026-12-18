"""Run from Blender in background mode. Usage: studio.py NAME --build"""
import bpy,json,sys,math
from pathlib import Path
base=Path(__file__).resolve().parent
def read(name):return json.loads(Path(name).read_text(encoding="utf-8"))
sys.dont_write_bytecode=True
sys.path.insert(0,str(base))
args=sys.argv[sys.argv.index('--')+1:]
source,target=map(lambda p:Path(p).resolve(),args)
if not target.parent.is_relative_to(base.parents[1]/'temporary'):raise ValueError(target)
if target.exists() or target.with_suffix('.wav').exists():raise FileExistsError(target)
spec=read(source)
tracks=read(base/'Motion.json')
clips=read(base/'Clips.json')
if not bpy.app.background:raise RuntimeError('Run in background in a fresh Blender process.')
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.name=spec['name'];s.render.engine='BLENDER_WORKBENCH'
s.display.shading.light='FLAT';s.display.shading.color_type='MATERIAL';s.display.shading.show_object_outline=False
s.view_settings.view_transform='Standard';s.render.fps=60;s.render.resolution_percentage=50
s.render.resolution_x=1920;s.render.resolution_y=1080;s.frame_start=1;s.frame_end=spec['frames']
s.render.filepath='//frames/f'
s.display.render_aa='FXAA'
from rig import stage
from effects import animate_camera, burst, wind, trail
s.render.image_settings.file_format='PNG';s.render.use_overwrite=False
cam=bpy.data.cameras.new('Camera');cam.type='ORTHO';cam.ortho_scale=spec['camera'][2];cam.clip_end=4000
camera=bpy.data.objects.new('Camera',cam);s.collection.objects.link(camera);s.camera=camera;camera.location=(*spec['camera'][:2],1250)
def panel(y,z,c):
 m=bpy.data.meshes.new('Paper');m.from_pydata([(-5000,y,0),(5000,y,0),(5000,y-4000,0),(-5000,y-4000,0)],[],[(0,1,2,3)])
 mat=bpy.data.materials.new(c);mat.diffuse_color=[((v/255+.055)/1.055)**2.4 for v in bytes.fromhex(c)]+[1];m.materials.append(mat)
 obj=bpy.data.objects.new('Backdrop',m);s.collection.objects.link(obj);obj.location.z=z
layers=[]
if spec.get("stage")=="sundown":
 layers=stage.sundown()
else:
 panel(2800,-510,spec.get('sky','ffe4bb'));panel(0,-500,spec.get('floor','e9a47e'))
def add(actor):
 name=actor['model']
 with bpy.data.libraries.load(str(base/'Markiss-Cast.blend'),link=False) as (available,new):
  assert 'ML_'+name in available.collections
  new.collections=['ML_'+name]
 group=new.collections[0];s.collection.children.link(group)
 controls={o['channel']:o for o in group.objects if 'channel' in o}
 root=controls['ROOT'];root.location=actor.get('at',[0,0,0]);scale=actor.get('scale',1)
 root.scale=(scale*(-1 if actor.get('mirror') else 1),scale,1)
 for frame,z in actor.get('depth',[]):
  root.location.z=z;root.keyframe_insert(data_path='location',index=2,frame=frame)
 for ev in actor.get('actions',[]):
  src,start,stop=clips[ev['clip']] if 'clip' in ev else (name,*ev['range'])
  if not 1<=start<=stop<=len(tracks[src]):raise ValueError(ev)
  assert (src==name) or (src in ('Kit','Pip','Ember') and name in ('Kit','Pip','Ember'))
  # Retarget left/right by mirroring the complete root, not by swapping elbows.
  data=tracks[src][start-1:stop]
  if ev.get('reverse'):data=data[::-1]
  path=ev.get('origin','local')
  baseX=data[0].get('Hip',data[0].get('Travel',data[0].get('Pole')))[0] if path=='local' else 0
  dx=ev.get('offset',0)-baseX
  speed=ev.get('speed',1);assert speed>0
  for i,sample in enumerate(data):
   frame=ev['at']+i/speed
   for k,v in sample.items():
    if k=='Expression':
     o=controls['Head']
     props=['Eyes','Look','Turn','Meow','Ruff','Brow.0','Brow.1','Shadow'] if src=='Markiss' else ['Eyes','Focus','Gasp']
     for prop,num in zip(props,v):
      o[prop]=num;o.keyframe_insert(data_path='["'+prop+'"]',frame=frame)
     continue
    o=controls[k]
    if len(v)>1:
     shift=dx if src!='Markiss' or k=='Travel' else 0
     o.location.xy=v[0]+shift,0 if k=='Travel' and ev.get('ground') else v[1]
     for idx in (0,1):o.keyframe_insert(data_path='location',index=idx,frame=frame)
    if len(v) in (1,3):
     o.rotation_euler.z=v[-1];o.keyframe_insert(data_path='rotation_euler',index=2,frame=frame)
 return controls
casts=[add(actor) for actor in spec['actors']]
animate_camera(camera,layers,spec.get('cameraKeys',[[1,*spec['camera']]]),s.frame_end,
               casts[0]['Travel'] if spec.get('followCat') else None)
if spec.get('contacts'):
 from contacts import verify
 verify(s,casts,spec['contacts'],target.parent/'contacts.json')
stage.layer("Effects")
wind(s.frame_end,spec.get("wind",0))
for actor,channel,start,end in spec.get("trails",[]):
 trail(casts[actor][channel],start,end)
for event in spec.get('effects',[]):burst(*event)
for frame,title in spec.get("markers",[]):s.timeline_markers.new(title,frame=frame)
tracks_audio=[]
if spec.get('foley'):
 import foley
 wav=target.with_suffix('.wav')
 foley.render(spec['foley'],s.frame_end,wav)
 tracks_audio.append((wav,1))
for audio in spec.get('audio',[]):
 wav=(source.parent/audio['file']).resolve(strict=True)
 tracks_audio.append((wav,audio.get('at',1)))
if tracks_audio:
 ed=s.sequence_editor_create()
 for i,(wav,start) in enumerate(tracks_audio,1):
  strip=ed.strips.new_sound(wav.name,str(wav),i,start)
  strip.sound.pack()
 s.sync_mode='AUDIO_SYNC'
 s.audio_distance_model='NONE'
for screen in bpy.data.screens:
 for area in screen.areas:
  if area.type=='VIEW_3D':
   v=area.spaces.active;v.region_3d.view_perspective='CAMERA';v.region_3d.view_camera_zoom=10;v.clip_end=4000;v.overlay.show_overlays=False;v.shading.color_type='MATERIAL';v.shading.light='FLAT';v.shading.show_object_outline=False
for f in [1,s.frame_end//2,s.frame_end]:
 s.frame_set(f)
 for o in s.objects:
  if o.animation_data:
   assert all(fc.driver.is_valid for fc in o.animation_data.drivers),o.name
  assert all(math.isfinite(v) for row in o.matrix_world for v in row)
s.frame_set(1)

if target.exists():raise FileExistsError(target)
bpy.ops.wm.save_as_mainfile(filepath=str(target),compress=True)
