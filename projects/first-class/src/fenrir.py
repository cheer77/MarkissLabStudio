"""Run from studio root with the local Lore interpreter."""
import sys,json,subprocess
from pathlib import Path
import numpy as np
sys.path.insert(0,'tools/lore/audio')
from voice import generate,RATE
src=Path(__file__).parent
out=Path('temporary/first-class')
lines=json.loads((src/'story.json').read_text())['lines']
script=[dict(id=l['id'],text=l['line'],scene='pilot') for l in lines]
slots=[dict(inSample=round(l['at']*RATE),outSample=round(l['until']*RATE)) for l in lines]
direct={l['id']:dict(profile='narration',pace=p,emphasis=e) for l,p,e in zip(lines,
    [.895,.93,.91,.94,.87,.96,.89,.97],['six','last','skipped','Kit','bag','still','morning','first'])}
dest=out/'takes'
dest.mkdir(exist_ok=True,parents=True)
for start,x,meta in generate(script,slots,direct,out/'voice-cache'):
    if meta['id']=='04':
        lead=6720
        x=np.pad(x,(lead,0))
        meta.update(words=[[w,j+lead] for w,j in meta['words']],samples=len(x),end=start+len(x))
    if meta['id']=='08':
        silence=8160
        i=int(np.argmin(np.convolve(abs(x[39200:41100]),np.ones(100),mode='valid'))+39250)
        x=np.insert(x,i,np.zeros(silence,dtype=x.dtype))
        meta.update(words=[[w,j+silence if j>=i else j] for w,j in meta['words']],samples=len(x),end=start+len(x))
    assert start+len(x)<=slots[int(meta['id'])-1]['outSample']
    x=x/max(1.,np.max(abs(x))/.94)
    name=dest/meta['id']
    print(name,len(x)/RATE,meta['words'],flush=True)
    if name.with_suffix('.wav').exists():continue
    subprocess.run(['ffmpeg','-n','-loglevel','error','-ar',str(RATE),'-ac','1','-f','f32le','-i','-','-c:a','pcm_s24le',str(name.with_suffix('.wav'))],input=x.tobytes(),check=True)
    name.with_suffix('.json').write_text(json.dumps(meta,indent=2))
