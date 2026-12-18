"""Blender V3 controller Actions, shape-preserving cubic curves and plant targets."""
import bpy
from rig import stage


def dress(group, actor, controls):
    name = actor['id']
    group.name = 'V3 • ' + name
    for channel, obj in controls.items():
        obj.name = name + '.' + channel
    root = controls['ROOT']
    for k in ('style','target','state','phase'):
        if k in actor:
            root[k] = actor[k]
    if 'palette' in actor:
        for obj in group.objects:
            for slot in obj.material_slots:
                if slot.material:
                    new = actor['palette'].get(slot.material.name.split('.')[0])
                    if new:
                        slot.link='OBJECT'
                        slot.material=stage.color(new)


def cubic(values, required, tolerance):
    """Subdivide only spans missing their source poses at 60 Hz. Keep authored beats."""
    n=len(values)
    def slope(i):
        if i==0 or i==n-1:
            return 0
        a,b=values[i]-values[i-1],values[i+1]-values[i]
        return 2*a*b/(a+b) if a*b>0 else 0
    chosen=sorted({0,n-1,*[f-1 for f in required if 1<=f<=n]})
    pending=list(zip(chosen,chosen[1:]))
    while pending:
        a,b=pending.pop()
        if b<=a+1:
            continue
        dt=b-a
        m,w=slope(a)*dt,slope(b)*dt
        worst=tolerance
        split=None
        for i in range(a+1,b):
            t=(i-a)/dt
            est=values[a]+(values[b]-values[a])*t*t*(3-2*t)+t*(1-t)*((1-t)*m-t*w)
            if abs(values[i]-est)>worst:
                split=i
                worst=abs(values[i]-est)
        if split is not None:
            chosen.append(split)
            pending.extend(((a,split),(split,b)))
    chosen.sort()
    for j,i in enumerate(chosen):
        l=(i-chosen[j-1])/3 if j else 1
        r=(chosen[j+1]-i)/3 if j+1<len(chosen) else 1
        yield i+1, values[i], l,r,slope(i)


def action(obj, name, columns, required):
    act=bpy.data.actions.new(name)
    slot=act.slots.new(id_type='OBJECT',name=obj.name)
    bag=act.layers.new('Moonstep • poses').strips.new(type='KEYFRAME').channelbags.new(slot)
    obj.animation_data_create()
    obj.animation_data.action=act
    obj.animation_data.action_slot=slot
    for path,index,values in columns:
        fc=bag.fcurves.new(path,index=index)
        keys=list(cubic(values,required,.003 if path=='location' else .0003))
        fc.keyframe_points.add(len(keys))
        for kp,(f,y,l,r,m) in zip(fc.keyframe_points,keys):
            kp.interpolation='BEZIER'
            kp.co=(f,y)
            kp.handle_left_type=kp.handle_right_type='FREE'
            kp.handle_left=(f-l,y-l*m)
            kp.handle_right=(f+r,y+r*m)
            kp.type='KEYFRAME' if f in required else 'BREAKDOWN'
        fc.update()
    return act


def drive(actor,ctrl,rows,spec):
    name=actor['id']
    required=set(spec['pose_keys'].get(name,[]))
    spans={}
    for who,k,a,b in spec['support_checks']:
        if who==name:
            spans.setdefault(k,[]).append((a,b))
    for k,v in rows[0].items():
        if k=='Expression':
            continue
        obj=ctrl[k]
        columns=[]
        if len(v)>1:
            columns.extend(('location',j,[r[k][j] for r in rows]) for j in (0,1))
        if len(v) in (1,3):
            columns.append(('rotation_euler',2,[r[k][-1] for r in rows]))
        if k=='Head':
            if actor.get("turns"):
                facing=[1.0]*len(rows)
                for f,sign in actor["turns"]:
                    for i in range(f-1,len(rows)):
                        facing[i]=sign
                columns.append(('scale',0,facing))
            props=['Eyes','Look','Turn','Meow','Ruff','Brow.0','Brow.1','Shadow'] if actor['model']=='Markiss' else ['Eyes','Focus','Gasp']
            for j,prop in enumerate(props):
                columns.append(('["'+prop+'"]',0,[r['Expression'][j] for r in rows]))
        keys=required|{f for span in spans.get(k,[]) for f in span}
        action(obj,'V3 / '+name+' / '+k,columns,keys)
    if not spans:
        return
    stage.layer(name+' • IK plants')
    for k,intervals in spans.items():
        pin=stage.empty(name+'.Lock.'+k)
        pin.empty_display_type='CIRCLE'
        pin.empty_display_size=7
        pin.show_in_front=True
        c=ctrl[k].constraints.new('COPY_LOCATION')
        c.name='V3 • Plant XY'
        c.target=pin
        c.use_z=False
        c.owner_space=c.target_space='WORLD'
        weights={1:0,len(rows):0}
        for a,b in intervals:
            row=rows[a-1]
            x,y=row[k][:2]
            if actor['model']=='Markiss':
                x+=row['Travel'][0]
                y+=row['Travel'][1]
            pin.location.xy=(-x if actor.get('mirror') else x,y)
            for f in (a,b):
                pin.keyframe_insert(data_path='location',frame=f)
            weights.update({a-1:0,a:1,b:1,b+1:0})
        for f,value in sorted(weights.items()):
            if 1<=f<=len(rows):
                c.influence=value
                c.keyframe_insert(data_path='influence',frame=f)
