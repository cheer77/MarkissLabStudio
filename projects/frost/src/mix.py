import numpy as np,json,wave
from pathlib import Path
R=48000
base=Path('projects/frost/audio')
out=Path('temporary/frost')
starts=[0.5,4,7,10.3,12.6,16,19,22.5,26,28.5,32,36,38.2,40.5,44,47,50,54]
meta=json.loads((base/'voice.json').read_text())['lines']
import subprocess
v=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',base/'voice.wav','-f','f32le','-']),'<f4')
a=np.zeros((54*R,2))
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
for j in range(108):
 if 70<=j<79:continue
 chord=[[146.83,220,349.23,440],[116.54,174.61,293.66,349.23],[130.81,196,329.63,392],[110,164.81,277.18,330]][j//8%4 if j<84 else 2]
 if j%4==0:note(j/2,chord[0]/2,3,.064)
 if j%2==0 or 55<j<70:note(j/2,chord[[0,2,1,3][j//2%4]],1.7,.032,(-1)**(j//2)*.4)
for j in [4.1,4.4,4.7,35.8,36.1,36.4,36.7,16.9,33.6]:
 note(j,194,.24,.21,0,-175);note(j,0,.08,.05)
for j in range(8):note(32+j*.21,0,.15,.046)
for j in range(9):note(22.5+j/3,880,.17 if j//3!=1 else .32,.021)
note(34.4,0,.85,.11);note(40.5,660,3,.058);note(51.5,440,2,.04)
def stamp(t):
 m=round(t*1000);return '00:00:%02d,%03d'%(m//1000,m%1000)
with (out/'film.en.srt').open('x') as h:
 for j,l in enumerate(meta):
  b=round(l['start']*R);e=round(l['end']*R);i=round(starts[j]*R)
  a[i:i+e-b]+=v[b:e,None]*.85
  print(j+1,stamp(starts[j])+' --> '+stamp(starts[j]+(e-b)/R+.16),l['text'],'',sep='\n',file=h)
with wave.open(str(out/'mix.wav'),'wb') as h:
 h.setparams((2,2,R,0,'NONE','NONE'));h.writeframes((np.clip(a,-.88,.88)*32767).astype('<i2').tobytes())
