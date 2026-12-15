"""Original stereo score, projector, switch, collapse and dialogue at 48 kHz."""
from pathlib import Path
import numpy as np
import wave, json,subprocess
root=Path(__file__).resolve().parents[1]
sr=48000
n=json.loads((root/'audio/am_fenrir.json').read_text())['frames']*1600
rng=np.random.default_rng(42)
music=np.zeros((n,2))
effects=music.copy()
mix=music.copy()
def add(track,t,y,pan=0):
    i=round((t+(0 if track is mix else (1.3 if t<5 else 2.4)))*sr)
    y=y[:n-i]
    track[i:i+len(y)]+=y[:,None]*np.sqrt([1-pan,1+pan])
def time(d):return np.arange(int(sr*d))/sr
def env(t,a,r):return np.minimum(1,t/a)*np.minimum(1,(t[-1]-t)/r)
def sin(x):return np.sin(2*np.pi*x)
def bell(start,key,vol,pan,d=1.6):
    t=time(d)
    f=440*2**((key-69)/12)
    y=(sin(f*t+.11*sin(2.01*f*t))+.22*sin(f*3.012*t)*np.exp(-8*t)+.06*sin(f*5*t))*env(t,.004,.12)*np.exp(-4.6*t/d)
    add(music,start,y*vol,pan)
    if start+.21<9.3:add(music,start+.21,y*vol*.16,-pan)
for start,key in [(-1.28,62),(-.91,69),(-.56,76),(-.29,81),(4.94,58)]:bell(start,key,.037,.24,1.9)
for t,k in [(0,50),(.37,57),(.75,65),(1.13,64),(1.5,69),(2.21,76),(2.56,77),(3.36,46),(4.26,73),(4.6,72),(5.21,57),(6.51,64),(7.02,53),(7.58,57),(8.44,50),(8.53,57),(8.63,65),(8.75,71)]:
    bell(t,k,.058 if t<5 or t>8.4 else .024,.38*sin(.6*t),.78 if t>8.4 else 1.48)
for start,dur,keys,vol in [(0,3.04,[38,57,60,64],.025),(4.1,1.76,[41,56,60],.013),(6.83,2.52,[38,53,57,64],.01)]:
    t=time(dur)
    for i,k in enumerate(keys):
        f=440*2**((k-69)/12)
        add(music,start,vol*env(t,.31,.16)*(sin(f*t+.043*sin(.36*t))+.39*sin(f*1.004*t)),(-1)**i*.4)
t=time(3.01)
add(effects,0,.022*(sin(147*t)+.34*sin(588*t))*(.8+.2*sin(3*t))*env(t,.05,.06),.5)
def sweep(start,d,f,g,v,pan):
    t=time(d)
    add(effects,start,v*env(t,.012,.06)*sin(f*t+(g-f)*t*t/(2*d)),pan)
click=next((root.parents[1]/'library/sounds').rglob('UI_click3.mp3'))
raw=subprocess.check_output(['ffmpeg','-v','error','-i',str(click),'-ar',str(sr),'-ac','1','-f','f32le','-'])
y=np.frombuffer(raw,'<f4')
y=y[np.argmax(abs(y)>.04*max(abs(y))):][:int(.26*sr)]
add(effects,2.025,.18*y/max(abs(y))*env(np.arange(len(y))/sr,.001,.025),.24)
sweep(2.03,.095,210,61,.19,.23)
sweep(2.18,.13,880,1175,.055,.32)
sweep(2.51,.49,234,1890,.038,.52)
sweep(2.89,.23,970,46,.086,.48)
t=time(.55)
add(effects,2.98,.32*sin(52*t+2.9*(1-np.exp(-43*t)))*env(t,.004,.08)*np.exp(-8*t),.12)
for start,dur,level in [(1.05,.34,.031),(2.83,.26,.061),(3.04,.28,.05),(5.04,.25,.026)]:
    t=time(dur)
    y=np.convolve(rng.normal(size=len(t)),np.ones(39)/39,'same')
    add(effects,start,y*level*5*np.sin(np.pi*t/dur)**2,.2)
sweep(3.28,.19,405,238,.048,-.21)
sweep(4.44,.115,1400,1580,.024,.52)
sweep(8.92,.14,688,896,.047,.69)
sweep(9.03,.095,896,448,.033,.69)
for offset in [.079,.127,.211]:
    i=round(sr*offset)
    mix[i:]+=.074*(music+effects)[:-i,::-1]
air=time(n/sr)
fan=np.convolve(rng.normal(size=len(air)),np.ones(89)/89,'same')
room=.007*sin(97*air+.06*sin(.51*air))+.003*sin(196*air)+.045*fan
mix+=music+effects+(room*env(air,.18,.21))[:,None]
with wave.open(str(root/'audio/am_fenrir.wav')) as w:
    voice=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(float)/32768
add(mix,0,np.interp(np.arange(n)*.5,np.arange(len(voice)),voice))
mix*=.83/np.max(abs(mix))
mix[-7200:]*=np.linspace(1,0,7200)[:,None]
with wave.open(str(root/'work/mix.wav'),'wb') as w:
    w.setparams((2,2,sr,0,'NONE','NONE'))
    w.writeframes((mix*32767).astype('<i2').tobytes())
