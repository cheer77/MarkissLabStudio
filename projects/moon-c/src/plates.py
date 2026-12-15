import bpy as b
from pathlib import Path
s=b.context.scene
d=Path(__file__).resolve().parents[1]/'images'
p=b.context.preferences.addons['cycles'].preferences
p.compute_device_type='METAL'
for dev in p.get_devices_for_type('METAL'):dev.use=dev.type=='METAL'
def plate(camera,name):
 s.camera=b.data.objects[camera];s.render.filepath=str(d/(name+'.png'));b.ops.render.render(write_still=True)
cap=[o for o in b.data.collections['04 | Switch'].objects if o.type=='CURVE' and o.name.startswith('Tungsten') or o.name.startswith(('Switch','Push cap'))]
for o in cap:o.location.z-=.09
plate('04-switch','press')
for o in cap:o.location.z+=.09
for o in b.data.collections['06 | Selene'].objects:
 if o.type!='LIGHT' or o.location.x==1.282 or abs(o.location.x-1.282)<.001:o.hide_render=True
for o in b.data.collections['05 | Projection engine'].objects:
 if o.type=='CURVE' or o.name.startswith('Arc') and o.location.z>1.55:o.hide_render=True
 elif o.active_material and o.active_material.name in ['Trace','Arc']:o.material_slots[0].material=b.data.materials['Enamel']
for a in ['03-luna','01-wide','02-console']:plate(a,a[:2]+'off')
