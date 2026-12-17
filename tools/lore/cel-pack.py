"""Register whole generated images, without synthesis or local edits of anatomy."""
from pathlib import Path
import sys,json,hashlib,re
from PIL import Image,ImageChops
project=Path(sys.argv[1])
def token(s):
    if not re.fullmatch(r'[A-Za-z0-9_-]+',s):
        raise ValueError('Unsafe asset name')
    return s
cfg=json.loads((project/'src/pack.json').read_text())
dest=Path('temporary')/token(project.name)/token(sys.argv[2])
dest.mkdir(parents=True,exist_ok=False)
for sub in ['keyframe','fullframe','art']: (dest/sub).mkdir()
assets={}
masters={}
def src(name):
    return project/'images'/(token(name)+'.png')
def clean(im):
    im=im.convert('RGBA')
    # Gate near-transparent generator noise at quadrant seams.
    im.putalpha(im.getchannel('A').point(lambda a: 0 if a<24 else a))
    return im
def register(im,pivot,scale,origin=340):
    w,h=im.size
    if scale!=1:
        im=im.resize((round(w*scale),round(h*scale)),Image.Resampling.LANCZOS)
    x,y,r,b=im.getbbox()
    left=origin-round(pivot*scale)
    top=430-b
    if x+left<4 or r+left>516 or y+top<4: raise ValueError(('margin',name,x,y,r,b,left,top))
    out=Image.new('RGBA',(520,500))
    out.alpha_composite(im,(left,top))
    return out
for sheet,plan in cfg['sheets'].items():
    raw=Image.open(src(sheet))
    w,h=raw.size
    split=plan.get('split',h//2)
    for i,(name,pivot) in enumerate(plan['cells']):
        if not name: continue
        x=i%2*(w//2)
        box=(x,0 if i<2 else split,x+w//2,split if i<2 else h)
        im=clean(raw.crop(box))
        l,t,r,b=im.getbbox()
        if min(l,t,im.width-r,im.height-b)<2: print('inspect edge',name,l,t,r,b)
        assets[name]=(register(im,pivot,plan.get('density',cfg['density']),plan.get('origin',340)),sheet,box)
        if cfg.get('native'):
            masters[name]=(im,[plan.get('origin',340),430,pivot,im.getbbox()[3],plan.get('density',cfg['density'])])
base=clean(Image.open(src('base')))
base.save(dest/'source.png')
assets['p00']=(register(base,cfg['pivot'],1),'base',None)
if cfg['loop']: assets['p13']=assets['p00']
if cfg.get('baseMaster'):
    sheet,pivot,density=cfg['baseMaster']
    raw=clean(Image.open(src(sheet)))
    masters['p00']=(raw,[340,430,pivot,raw.getbbox()[3],density])
    if cfg['loop']: masters['p13']=masters['p00']
for prefix,sheet in cfg.get('expressions',{}).items():
  for i in range(6):
    x=i%3*512
    y=i//3*512
    box=(x+4,y+6,x+508,y+506)
    raw=Image.open(src(sheet))
    assert raw.size==(1536,1024),raw.size
    cell=raw.crop(box).convert('RGB')
    if 'matte' in cfg:
        diff=ImageChops.difference(cell,Image.new('RGB',cell.size,tuple(cfg['matte'])))
        r,g,b=diff.split()
        cell.putalpha(ImageChops.lighter(r,ImageChops.lighter(g,b)).point(lambda n:max(0,min(255,(n-9)*22))))
    assets[prefix+str(i)]=(cell,sheet,box)
order=sorted(assets)
atlas=Image.new('RGBA',(520*5,500*((len(order)+4)//5)))
meta={}
for i,name in enumerate(order):
    im,sheet,box=assets[name]
    path=dest/'art'/(token(name)+'.png')
    im.save(path)
    atlas.paste(im,(i%5*520,i//5*500))
    meta[name]=dict(source=sheet,box=box,bounds=im.getbbox(),sha256=hashlib.sha256(path.read_bytes()).hexdigest())
    if name in masters:
        original,registration=masters[name]
        native=dest/'art'/(name+'-native.png')
        original.save(native)
        meta[name].update(registration=registration,native=hashlib.sha256(native.read_bytes()).hexdigest())
    if name.startswith('p'):
        index=int(name[1:])
        for sub in ['fullframe']+(['keyframe'] if index in [2,5,8,11] else []):
            (dest/sub/('pose_'+name[1:]+'.png')).write_bytes(path.read_bytes())
atlas.save(dest/'spritesheet.png')
white=Image.new('RGB',atlas.size,'white')
white.paste(atlas,mask=atlas.getchannel('A'))
white.thumbnail((1540,1700))
white.save(dest/'contact-sheet.png')
manifest=dict(cfg,assets=meta,order=order,coordinateSpace='screen',keyframeIndices=[2,5,8,11],
    frameCount=sum(k.startswith('p') for k in order),previewBackground='#FFFFFF')
if cfg['loop']: manifest.update(anchorIndices=[0,2,5,8,11,13],segmentInsertions=[1,2,2,2,1])
(dest/'manifest.json').write_text(json.dumps(manifest,indent=2))
print(dest,order)
