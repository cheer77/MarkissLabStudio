import numpy as np,json,wave
from pathlib import Path
R=48000
base=Path('projects/tow/audio')
out=Path('temporary/tow')
cue=json.loads(Path('projects/tow/src/cues.json').read_text())
starts=np.array(cue['voice'])/30
meta=json.loads((base/'en.json').read_text())['lines']
import subprocess
v=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',base/'en.wav','-f','f32le','-']),'<f4')
a=np.zeros((cue['frames']*1600,2))
rng=np.random.default_rng(42)
def note(at,f,d,g,p=0,slide=0):
 t=np.arange(int(d*R))/R
 y=(np.sin(6.283185*(f*t+slide*t*t))+.24*np.sin(12.58*f*t)) if f else rng.normal(size=len(t))
 y*=g*np.exp(-4*t/d)*np.minimum(1,t*120)
 j=int(at*R)
 a[j:j+len(y)]+=y[:len(a)-j,None]*[1-p,1+p]
for k in range(2):
 t=np.arange(len(a))
 a[:,k]=.014*np.interp(t,t[::90],rng.normal(size=len(t[::90])))*(.7+.4*np.sin(t/R*1.6))
for j in range(172):
 t=j/4
 if 10.75<=t<12.5 or 20<t<23 or 32<t<34.5 or 38<t<39.5:continue
 r=[146.83,116.54,174.61,130.81,146.83,110,116.54,130.81,174.61,130.81,196,174.61][j//16]
 if j%8==0:
  for k in [1,1.5,2,2.38 if r in [146.83,110] else 2.52]:note(t,r*k,3.8,.024,k/3-.5)
 if j%4==0:note(t,r/2,1.45,.082)
 if j%2==0 or 24<t<31:note(t,r*[2,3,2.38,4,3,2,1.5,3][j%8],.86,.037,.31*(-1)**(j//2))
 if 6<t<11 or 24<t<32 or 35<t<38:
  if j%2==0:note(t,128,.25,.13,0,-184)
  else:note(t,0,.09,.028)
for i in cue['whistle']:note(i/30,1050,.57,.084,.26,410)
for i in cue['splash']:
 note(i/30,0,.78,.073,-.23)
 for j in range(9):note(i/30+j*.045,300+j*69,.11,.015,.25,440)
for i in [cue['grab'],cue['land'],cue['offer']]:
 note(i/30,158,.43,.16,0,-132);note(i/30,0,.16,.08)
for t in [15.3,15.56,37.42]:
 note(t,290,.21,.115,.25,-375);note(t,0,.12,.044)
for j in range(4):note(41.45+j*.16,[523,659,784,1046][j],.92,.057)
a[-24000:]*=np.linspace(1,0,24000)[:,None]
def stamp(t):
 m=round(t*1000);return '00:00:%02d,%03d'%(m//1000,m%1000)
with (out/'film.en.srt').open('x') as h:
 for j,l in enumerate(meta):
  b=round(l['start']*R);e=round(l['end']*R);i=round(starts[j]*R)
  a[i:i+e-b]+=v[b:e,None]*.85
  print(j+1,stamp(starts[j])+' --> '+stamp(starts[j]+(e-b)/R+.16),l['text'],'',sep='\n',file=h)
with wave.open(str(out/'mix.wav'),'wb') as h:
 h.setparams((2,2,R,0,'NONE','NONE'));h.writeframes((np.clip(a,-.88,.88)*32767).astype('<i2').tobytes())
