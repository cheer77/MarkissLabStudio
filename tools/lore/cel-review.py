"""Decode every frame and rank transitions for visual review. Requires numpy and FFmpeg."""
from pathlib import Path
import numpy as np
import sys,subprocess,json
video,folder,stem=sys.argv[1:4]
dest=Path(folder)
fps=30
if len(sys.argv)>4:
    p=json.loads(Path(sys.argv[4]).read_text())
    fps=p['fps']
    track=[]
    for i,shot in enumerate(p['shots']):
        exposures=[[name for name,n in t['exposures'] for _ in range(n)] for t in shot['tracks']]
        for j in range(shot['frames']):
            track.append((i,[e[j] for e in exposures]))
else: track=None
size=320*180
proc=subprocess.Popen(['ffmpeg','-v','error','-xerror','-i',video,'-an','-vf','scale=320:180','-pix_fmt','gray','-f','rawvideo','-'],stdout=subprocess.PIPE)
rows=[]
prev=None
while True:
    data=proc.stdout.read(size)
    if not data:break
    image=np.frombuffer(data,dtype=np.uint8).astype(float)
    n=len(rows)
    shot,layers=track[n] if track else (0,[])
    cut=not n or shot!=rows[-1]['shot']
    change=cut or layers!=rows[-1]['layers']
    delta=0 if not n else float(np.mean(abs(image-prev)))
    rows.append(dict(frame=n,shot=shot,layers=layers,cut=cut,change=change,mean=round(float(image.mean()),3),difference=round(delta,3)))
    prev=image
assert proc.wait()==0
if track:assert len(rows)==len(track)
(dest/(stem+'.json')).write_text(json.dumps(rows,indent=1))
print(stem,len(rows),'frames',sum(r['change'] for r in rows),'exposure boundaries')
print('highest changes excluding edits',sorted([(r['difference'],r['frame']) for r in rows if not r['cut']],reverse=True)[:8])
print('isolated luminance spikes',[(i,round(r['mean'],1)) for i,r in enumerate(rows[1:-1],1) if not r['cut'] and not rows[i+1]['cut'] and abs(r['mean']-.5*(rows[i-1]['mean']+rows[i+1]['mean']))>10][:20])
if track:
    terms=[f'eq(n,{r["frame"]})' for r in rows if r['change']]
    selected='+'.join('('+'+'.join(terms[i:i+12])+')' for i in range(0,len(terms),12))
    height=(sum(r['change'] for r in rows)+5)//6
    subprocess.run(['ffmpeg','-v','error','-n','-i',video,'-vf',f"select='{selected}',scale=252:142,tile=6x{height}",'-frames:v','1','-q:v','2',str(dest/(stem+'.jpg'))],check=True)
