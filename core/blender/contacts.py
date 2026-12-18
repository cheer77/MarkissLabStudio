"""Measure rig contacts independently of camera position, in V3 scene units."""
import json
from math import hypot


def verify(scene, casts, checks, path):
    report = []
    for test in checks:
        start, end = test["frames"]
        if not scene.frame_start <= start <= end <= scene.frame_end:
            raise ValueError(test)
        actor = casts[test["actor"]]
        point = actor[test["channel"]]
        errors = []
        for f in range(start, end+1):
            scene.frame_set(f)
            p = point.matrix_world.translation
            if "spear" in test:
                # The butt and blade bound the allowed gripping segment.
                pole = casts[test["spear"]]["Pole"].matrix_world
                local = pole.inverted() @ p
                local.x = min(45, max(-418, local.x))
                local.y = 0
                anchor = pole @ local
            elif f == start:
                anchor = p.copy()
            errors.append(hypot(p.x-anchor.x, p.y-anchor.y))
        report.append({**test, "max_error":max(errors), "worst_frame":start+errors.index(max(errors))})
    scene.frame_set(scene.frame_start)
    path.write_text(json.dumps(report, indent=2))
    failures = [r for r in report if r["max_error"] > r.get("tolerance", .1)]
    if failures:
        raise ValueError(f"Contact drift: {failures}")


def verify_bake(scene, casts, spec, tracks, props, path):
    """Compare evaluated driver/FCurve outputs with solved stage coordinates at every frame."""
    worst = {}
    markers = {m.name:m.frame for m in scene.timeline_markers}
    if any(markers.get(name)!=f for f,name in spec['markers']):
        raise ValueError('Timeline marker mismatch')
    def measure(name,ob,point,frame):
        p=ob.matrix_world.translation
        error=hypot(p.x-point[0],p.y-point[1])
        if name not in worst or error>worst[name]['distance']:
            worst[name]=dict(distance=error,frame=frame,control=ob.name)
    for f in range(1,scene.frame_end+1):
        scene.frame_set(f)
        for actor,controls in zip(spec['actors'],casts,strict=True):
            name=actor['id']
            row=tracks[name][f-1]
            for k,q in row.items():
                if k=='Expression' or len(q)<2:
                    continue
                x,y=q[:2]
                if actor['model']=='Markiss' and k!='Travel':
                    x+=row['Travel'][0]
                    y+=row['Travel'][1]
                measure(name,controls[k],(-x if actor.get('mirror') else x,y),f)
        for item,ob in zip(spec['props'],props,strict=True):
            measure(item['model'],ob,item['keys'][f-1],f)
    scene.frame_set(1)
    path.write_text(json.dumps(dict(frames=scene.frame_end,markers=len(markers),worst=worst),indent=2))
    if any(m['distance']>.02 for m in worst.values()):
        raise ValueError(f'Native rig departed from animation plan: {worst}')
