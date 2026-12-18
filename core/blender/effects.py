"""Planar V3 particles and camera tracks, evaluated on the same 60 Hz clock as the rigs."""
import math
import random

from rig import stage


def animate_camera(camera, layers, keys, frames, follow=None):
    if any(b[0] <= a[0] for a, b in zip(keys, keys[1:])):
        raise ValueError("Camera keyframes must increase")
    scene = stage.s
    for frame in range(1, frames + 1):
        x, y, width = stage.sample(keys, frame)
        if follow:
            scene.frame_set(frame)
            x = follow.matrix_world.translation.x + 13
        camera.location = (x, y, 1250)
        camera.data.ortho_scale = width
        camera.keyframe_insert(data_path="location", frame=frame)
        camera.data.keyframe_insert(data_path="ortho_scale", frame=frame)
        for obj, dx, dy in zip(layers, (.92, .72, .44), (.72, .18, .09)):
            obj.location.xy = x * dx, (y - 145) * dy
            obj.keyframe_insert(data_path="location", frame=frame)


def burst(kind, frame, x, y, power=1):
    if kind not in ("dust", "impact"):
        raise ValueError(kind)
    rng = random.Random(frame)
    dust = kind == "dust"
    duration = 22 if dust else 10
    for i in range(13 if dust else 16):
        angle = rng.uniform(-.13, .13) + i * math.pi / 8
        length = rng.uniform(34, 96) * power
        size = rng.uniform(5, 17) * power
        color = ("fff2bf" if dust else "fffdeb") if i % 3 else "ffd17b"
        obj = stage.poly(kind, color, [(-1, 0), (-.3, 1), (1, 0), (-.4, -1)], 85+i*.1)
        for n in range(-1, duration + 1):
            t = max(0, n/duration)
            radius = length * (1-(1-t)**2)
            if dust:
                w = size * math.sin(math.pi*t)**.6
                stage.put(obj, x+radius*math.cos(angle), y+size*10*t*(1-t), w, .29*w, t*angle)
            else:
                w = .32*length*(1-t)**1.4 if n >= 0 else 0
                stage.put(obj, x+radius*math.cos(angle), max(1,y+radius*math.sin(angle)), w, .11*w, angle)
            for path in ("location", "scale", "rotation_euler"):
                obj.keyframe_insert(data_path=path, frame=frame+n)


def wind(frames, count):
    """Moonstep drifting maple leaves on a layer behind the actors."""
    rng = random.Random(207)
    for i in range(count):
        obj = stage.poly("Maple", "fff9c9" if i%3 else "ffcc70",
                         [(-1,0),(-.4,.46),(.4,.42),(1,.05),(.3,-.48)], -65+i*.05)
        x, y = rng.uniform(-1150,1150), rng.uniform(45,530)
        size, pace = rng.uniform(2.5,7), rng.uniform(.8,2)
        for f in range(1,frames+1):
            t = (f-1)/2
            stage.put(obj, x+t*pace*1.35, y-t*pace*.45+math.sin(t*.08+i)*9,
                      size, size*math.cos(.14*t+i), .075*t+i)
            for path in ("location","rotation_euler","scale"):
                obj.keyframe_insert(data_path=path,frame=f)


def trail(control, start, end):
    """Taper a brush stroke along the actual animated hand or foot path."""
    parts = [stage.poly("Brush","fff6c1",stage.sq,-8+j*.04) for j in range(9)]
    history = []
    for frame in range(max(1,start-9),end+2):
        stage.s.frame_set(frame)
        history.insert(0,control.matrix_world.translation.xy.copy())
        if len(history)==1:
            history *= 10
        del history[10:]
        if frame < start:
            continue
        strength = stage.smooth((frame-start)/4)*stage.smooth((end-frame)/4)
        for j,part in enumerate(parts):
            a,b = history[j],history[j+1] if j+1<len(history) else history[j]
            delta = a-b
            k = strength if delta.length>2 else 0
            stage.put(part,*(a+b)*.5,k*delta.length*.55,k*(1-j/10)*2.1,math.atan2(delta.y,delta.x))
            for path in ("location","rotation_euler","scale"):
                part.keyframe_insert(data_path=path,frame=frame)
    stage.s.frame_set(1)
