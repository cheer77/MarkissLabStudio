"""Run from studio root using the existing markiss-tts Python."""
import json,subprocess,hashlib
from pathlib import Path
import numpy as np
root=Path('tests/fixtures/lore-rome')
p=json.loads((root/'src/project.json').read_text())
movie=Path('results/lore-rome-preview.mp4')
def ff(*args):
 return subprocess.check_output(['ffmpeg','-nostdin','-v','error','-xerror','-n','-i',movie,*args])
def stamp(sample):
 ms=round(sample/48)
 return f'00:00:{ms//1000:02},{ms%1000:03}'
cues=p['tracks'][0]['subtitles']
with movie.with_suffix('.srt').open('x') as out:
 for i,c in enumerate(cues):
  words=c['text'].replace('before the rest','\nbefore the rest').replace('loaf, fresh','loaf,\nfresh').replace('born in ancient','born\nin ancient').replace('runs a tiny','runs\na tiny')
  end=min(cues[i+1]['inSample']-1600 if i+1<len(cues) else 825600,c['outSample']+14400)
  print(i+1,stamp(c['inSample'])+' --> '+stamp(end),words.strip(),'',sep='\n',file=out)
raw=ff('-vf','scale=240:135,format=gray','-an','-f','rawvideo','-')
frames=np.frombuffer(raw,dtype='uint8').reshape(-1,135,240).astype('float32')
assert len(frames)==516
std=frames.std(axis=(1,2))
d=np.abs(np.diff(frames,axis=0)).mean(axis=(1,2))
cuts=np.cumsum([0]+[s['frames'] for s in p['chapters'][0]['scenes']])
cover=[int(i) for a,b in zip(cuts,cuts[1:]) for i in [a,(a+b)//2,b-1]]
for name,indices,w in [('contact',cover,480),('story',[44,118,194,312,395,499],640)]:
 filt='select='+ '+'.join(f'eq(n\\,{n})' for n in indices)+f',scale={w}:-1,tile=3x{len(indices)//3}:padding=4:color=0x1d1528'
 ff('-vf',filt,'-frames:v','1','-q:v','2','results/lore-rome-'+name+'.jpg')
d[cuts[1:-1]-1]=0
brightness=frames.mean(axis=(1,2))
jumps=np.abs(np.diff(brightness));jumps[cuts[1:-1]-1]=0
report=dict(frames=len(frames),minContrast=float(std.min()),blank=int((std<3).sum()),
 largestSteps=[(int(n+1),round(float(d[n]),3)) for n in np.argsort(d)[-12:][::-1]],
 maxBrightnessDelta=float(jumps.max()),peakFrame=int(jumps.argmax()+1),sha256=hashlib.sha256(movie.read_bytes()).hexdigest(),
 audio='Kokoro am_fenrir',whisper='skipped',release='preview only')
with Path('results/lore-rome-qc.json').open('x') as f:json.dump(report,f,indent=2)
print(report)
