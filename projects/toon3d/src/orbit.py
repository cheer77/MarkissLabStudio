import bpy as b
from math import *
from mathutils import Vector
from pathlib import Path
s=b.context.scene
s.render.fps=30
s.render.resolution_x=s.render.resolution_y=1080
for j in range(180):
 t=.45+2*pi*j/180
 c=s.camera;c.location=(10*sin(t)-.13,-10*cos(t),3.88)
 c.rotation_euler=(Vector((-.13,0,2.73))-c.location).to_track_quat('-Z','Y').to_euler()
 s.render.filepath=str(Path(b.data.filepath).parent/'work'/('%03d.png'%j))
 b.ops.render.render(write_still=True)
