import numpy as np,json,wave
from pathlib import Path
R=48000
base=Path('projects/cocoa/audio')
out=Path('temporary/cocoa')
starts=[.13,2.38,5.47,7.36,11.02,14.67]
meta=json.loads((base/'en.json').read_text())['lines']
import subprocess
v=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',base/'en.wav','-f','f32le','-']),'<f4')
a=np.zeros((18*R,2))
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
for j in range(72):
 t=j/4
 if 32<=j<51:continue
 r=[164.81,130.81,146.83,123.47,110,110,196,164.81,130.81][j//8]
 if j%4==0:note(t,r/2,1.3,.076)
 if j%4!=3:note(t,r*[2,3,2.38,4,3,2,1.5,3][j%8],.68,.04,.33*(-1)**j)
 if j%4==2:note(t,0,.08,.026)
for t in [.71,4.59,4.69,6.52,10.43,10.74,10.92]:
 note(t,1380,.35,.052,.25);note(t,2080,.19,.036)
note(6.52,320,.24,.14,0,-410)
for j in range(14):
 t=7.1+j*.071
 note(t,105+j*3,.115,.098,.25);note(t,0,.08,.047)
for t in [8.42,8.68]:
 note(t,210,.32,.13,.22,-258);note(t,0,.23,.055)
note(9.92,860,.52,.056,.1,-610)
note(12.66,0,.95,.059,-.5)
for t in [13.52,16.98,17.19]:
 note(t,640,.27,.078,0,470);note(t,0,.1,.041)
def stamp(t):
 m=round(t*1000);return '00:00:%02d,%03d'%(m//1000,m%1000)
with (out/'film.en.srt').open('x') as h:
 for j,l in enumerate(meta):
  b=round(l['start']*R);e=round(l['end']*R);i=round(starts[j]*R)
  a[i:i+e-b]+=v[b:e,None]*.85
  print(j+1,stamp(starts[j])+' --> '+stamp(starts[j]+(e-b)/R+.16),l['text'],'',sep='\n',file=h)
with wave.open(str(out/'mix.wav'),'wb') as h:
 h.setparams((2,2,R,0,'NONE','NONE'));h.writeframes((np.clip(a,-.88,.88)*32767).astype('<i2').tobytes())
