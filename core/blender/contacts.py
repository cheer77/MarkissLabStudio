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
    controls_by_id = {a["id"]: c for a,c in zip(spec["actors"], casts, strict=True)}
    from mathutils import Vector
    items={item["model"]:ob for item,ob in zip(spec["props"],props,strict=True)}
    impacts=[]
    locks = {}
    intervals = []
    for actor,channel,start,stop in spec.get("support_checks",[]):
        row = dict(actor=actor,channel=channel,start=start,end=stop,max_drift=0.0)
        intervals.append(row)
        for frame in range(start,stop+1):
            locks.setdefault(frame,[]).append((controls_by_id[actor][channel],row))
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
        for hit in spec.get("combat_contacts",[]):
            if f not in (hit["frame"]-1,hit["frame"]):
                continue
            src=hit["source"]
            obj=items[src] if src in items else controls_by_id[src][hit["channel"]]
            p=obj.matrix_world @ Vector((hit["offset"],0,0))
            q=controls_by_id[hit["target"]][hit["part"]].matrix_world.translation
            gap=hypot(p.x-q.x,p.y-q.y)
            impacts.append(dict(frame=f,event=hit["event"],distance=gap,radius=hit["radius"]))
            if (gap<=hit["radius"])!=(f==hit["frame"]):
                raise ValueError(("Native contact mismatch",impacts[-1]))
        for control, span in locks.get(f, []):
            pos = control.matrix_world.translation
            if f == span["start"]:
                span["anchor"] = [pos.x,pos.y]
            x,y = span["anchor"]
            drift = hypot(pos.x-x,pos.y-y)
            if drift > span["max_drift"]:
                span.update(max_drift=drift, worst_frame=f)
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
    path.write_text(json.dumps(dict(frames=scene.frame_end,markers=len(markers),worst=worst,supports=intervals,impacts=impacts),indent=2))
    if any(span["max_drift"] > spec.get("support_tolerance",.18)+.001 for span in intervals):
        raise ValueError("Evaluated rig lost a planted contact")
    if any(m['distance']>.02 for m in worst.values()):
        raise ValueError(f'Native rig departed from animation plan: {worst}')
