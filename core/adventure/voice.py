"""Render timed captions against the actual dry Lore takes, with no time stretching."""
import sys,json,textwrap
from pathlib import Path
import numpy as np
root=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(root/'tools/lore/audio'))
from voice import generate,PROFILE,RATE
src,dest=map(Path,sys.argv[1:])
story=json.loads((src/'story.json').read_text())
pronunciation=json.loads(PROFILE.read_text())['pronunciation']
lines=story['lines']
script=[dict(id=v['id'],text=v['line'].replace('Markiss',pronunciation),scene=story['id']) for v in lines]
slots=[dict(inSample=round(v['at']*RATE),outSample=round(v['until']*RATE)) for v in lines]
direction=json.loads((src/'voice-cues.json').read_text())
def stamp(n):
 ms=round(n/48)
 return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
track=np.zeros(round(sum(s[1] for s in story['shots'])*RATE),'<f4')
takes=[];subs=[]
for i,(start,x,m) in enumerate(generate(script,slots,direction,dest.parent/'voice-cache')):
 end=start+len(x)
 assert end<=slots[i]['outSample']
 track[start:end]=x
 takes.append(m)
 subs.append(f'{i+1}\n{stamp(start)} --> {stamp(end)}\n'+textwrap.fill(lines[i]['line'],36)+'\n')
 print(m['text'],len(x)/RATE,flush=True)
(dest/'takes.json').write_text(json.dumps(takes,indent=2))
(dest/'voice.en.srt').write_text('\n'.join(subs))
track.tofile(dest/'voice.f32')
