import numpy as np,json,wave
from pathlib import Path
R=48000
base=Path('projects/pulse/audio')
out=Path('temporary/pulse')
starts=[.18,3.55,6.1,9.25,13.55]
meta=json.loads((base/'en.json').read_text())['lines']
import subprocess
v=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',base/'en.wav','-f','f32le','-']),'<f4')
a=np.zeros((17*R,2))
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
for j in range(68):
 t=j/4
 if 42<=j<48:continue
 root=[146.83,116.54,174.61,130.81,146.83,110,174.61,196,174.61][j//8]
 if j%4==0:note(t,root/2,1.8,.076)
 if j%2==0 or 24<=j<36:note(t,root*[2,3,2.38,4,3,2,1.5,3][j%8],1,.043,.31*(-1)**(j//2))
 if 23<j<39:
  note(t,120,.2,.13,0,-200);note(t,0,.12,.059)
for t in [2.65,2.87,3.65,3.87,4.65,4.87,5.65,5.87]:note(t,83,.36,.19,0,-54)
note(.08,0,.65,.088);note(10.47,510,.65,.056,.25,-290);note(11.04,0,.18,.12)
note(11.8,410,.57,.07,.2,435);note(12.32,152,.42,.18,0,-145)
for i in range(3):note(15.85+i*.13,523*[1,1.25,1.5][i],.8,.065)
def stamp(t):
 m=round(t*1000);return '00:00:%02d,%03d'%(m//1000,m%1000)
with (out/'film.en.srt').open('x') as h:
 for j,l in enumerate(meta):
  b=round(l['start']*R);e=round(l['end']*R);i=round(starts[j]*R)
  a[i:i+e-b]+=v[b:e,None]*.85
  print(j+1,stamp(starts[j])+' --> '+stamp(starts[j]+(e-b)/R+.16),l['text'],'',sep='\n',file=h)
with wave.open(str(out/'mix.wav'),'wb') as h:
 h.setparams((2,2,R,0,'NONE','NONE'));h.writeframes((np.clip(a,-.88,.88)*32767).astype('<i2').tobytes())
