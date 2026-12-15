import numpy as np, subprocess as sp,json
from pathlib import Path
R=48000
N=45*R
def read(p):
 return np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i',str(p),'-ar',str(R),'-ac','1','-f','f32le','-']),'<f4')
v=read('audio/master-voice.wav')[:N]
assert len(v)==N
m=np.zeros((N,2))
def put(t,x,p=0):
 i=round(t*R); a=m[i:i+len(x)]
 a+=x[:len(a),None]*np.sqrt([1-p,1+p])
def note(t,n,g,d=.45,p=0,bend=0):
 x=np.arange(int(d*R))/R
 u=2*np.pi*440*2**((n-69)/12)*(x+bend*x*x)
 put(t,g*(np.sin(u)+.22*np.sin(2*u)+.09*np.sin(3*u))*np.exp(-5*x/d)*(1-np.exp(-300*x)),p)
# original 120 bpm pizzicato ostinato
for j in range(23):
 chord=[[50,57,64,66,69,73],[45,52,61,64,71,76],[47,54,62,66,69,74],[43,50,59,62,69,71]][j%4]
 if 14<=j<=15: continue
 for i,k in enumerate([0,2,4,1,0,3,5,2]):
  t=j*2+i*.25
  if 27.5<t<32 or t>=44.75:continue
  note(t,chord[k]+(12 if i in (2,6) else 0),.037 if k==0 else .015,.82 if k==0 else .39,.27*(-1)**i)
  if i%4==2:note(t,41,.022,.15,0,-1.7)
for t in [28,29.35,30.64]:
 note(t,76,.049,.4);note(t,64,.028,.29)
for t in [33.36,33.6,34,34.4,35.65]:
 note(t,56,.072,.28,0,-1.05)
for i,n in enumerate([74,78,81,86]):note(42.97+i*.17,n,.029,.94)
for t,n,g in [(1.74,74,.05),(4.29,81,.04),(7.36,67,.047),(11.6,70,.04),(14.3,70,.04),(20.36,78,.04),(24.4,76,.035),(31.91,61,.05),(36.7,72,.038),(40.48,78,.04)]:
 note(t,n,g,.23,0,1.3)
for t,key in [(1.74,'intro'),(4.31,'explainer'),(8.67,'explainer'),(14.25,'fact'),(20.3,'comparison'),(27.65,'explainer'),(33,'intro'),(35.68,'comparison'),(42.94,'ending')]:
 name,_,db=json.load(open('style.json'))['sound']['cues'][key]
 x=read(next(Path('../../library/sounds').rglob(name+'.mp3')))[:R]
 put(t,x/np.max(abs(x))*10**((db-4)/20)*np.minimum(1,np.arange(len(x))[::-1]/4000))
m[-24000:]*=np.linspace(1,0,24000)[:,None]
m+=v[:,None]*.707
print(abs(m).max())
sp.run(['ffmpeg','-y','-v','error','-f','f32le','-ar','48000','-ac','2','-i','-','-af','alimiter=limit=0.82:level=false:latency=true','-c:a','pcm_s24le','audio/mix.wav'],input=m.astype('<f4').tobytes(),check=True)
