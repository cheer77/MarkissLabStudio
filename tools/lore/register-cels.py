"""Pack whole drawings onto a common field, including optional locked scenery plates."""
import hashlib, json, re, sys
from pathlib import Path
from PIL import Image

def token(s):
    if not re.fullmatch(r'[A-Za-z0-9_-]+',s):
        raise ValueError(s)
    return s

def register(project, name):
    cfg=json.loads((project/'src/registration.json').read_text())
    out=Path('temporary')/token(project.name)/token(name)
    (out/'art').mkdir(parents=True,exist_ok=False)
    images,assets={},{}
    for sheet,d in cfg['sheets'].items():
        im=Image.open(project/'images'/(token(sheet)+'.png')).convert('RGBA')
        cols,rows=d.get('grid',[4,3])
        w,h=im.width/cols,im.height/rows
        scale=d['density']
        for i in range(cols*rows):
            key=token(d['prefix']+str(i))
            assert key not in assets and scale>0
            x,y=i%cols,i//cols
            box=tuple(round(n) for n in (x*w,y*h,(x+1)*w,(y+1)*h))
            cel=im.crop(box)
            a=cel.getchannel('A')
            # Discard residual matte haze, retain edge coverage.
            low=d.get('matte',32)
            cel.putalpha(a.point(lambda v: max(0,round(255*(v-low)/(255-low)))))
            px,py=d.get('pivots',{}).get(str(i),d['pivot'])
            ox,oy=d['origin']
            xy=(round(ox-px*scale),round(oy-py*scale))
            field=Image.new('RGBA',(520,500))
            field.alpha_composite(cel.resize((round(cel.width*scale),round(cel.height*scale)),Image.Resampling.LANCZOS),xy)
            images[key]=field
            assets[key]=dict(source=sheet,box=box,origin=xy,density=scale)
    # No transforms or moving masks. The plate source is always the unmodified field.
    for key,field in images.items():
        frame=field.copy()
        for plate in cfg.get('plates',[]):
            if assets[key]['source'] not in plate['sheets']: continue
            for box in plate['rects']:
                l,t,r,b=box
                assert 0<=l<r<=520 and 0<=t<b<=500
                frame.paste(images[plate['from']].crop(box),box)
            assets[key].setdefault('plates',[]).append(plate['from'])
        # A detached prop may be exposed at a fixed offset for an entire
        # setup. Disjoint mattes separate the prop from actors. Never warp a cel.
        for prop in cfg.get('props',[]):
            if assets[key]['source'] not in prop['sheets']: continue
            for rect in prop['clear']:
                frame.paste((0,0,0,0),tuple(rect))
            dx,dy=prop['offset']
            for rect in prop['sourceRects']:
                x,y,r,b=rect
                assert 0<=x<r<=520 and 0<=y<b<=500
                frame.alpha_composite(images[prop['from']].crop(rect),(x+dx,y+dy))
            assets[key].setdefault('props',[]).append(prop['from'])
        path=out/'art'/(key+'.png')
        frame.save(path)
        assets[key].update(bounds=frame.getbbox(),sha256=hashlib.sha256(path.read_bytes()).hexdigest())
    (out/'manifest.json').write_text(json.dumps(dict(assets=assets,registration=cfg),indent=2))
    print(out,len(images),'registered')

if __name__=='__main__':
    register(Path(sys.argv[1]),sys.argv[2])
