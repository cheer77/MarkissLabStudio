from pathlib import Path
import sys,json,wave
import numpy as np
sys.path.insert(0,'tools/lore/audio')
from voice import engine,synth_line,PROFILE,RATE
p=Path(__file__).resolve().parents[1]
speak=engine()
t=np.arange(RATE*10)/RATE
vo=np.zeros_like(t)
lines=[(.4,2.4,'hook','Nothing blooms in orbit.'),(3.1,4.6,'suspense','One little touch.'),(7.3,9.7,'warmth','Okay. Almost nothing.')]
def stamp(t):
    return '00:00:%02d,%03d'%(int(t),int(t*1000)%1000)
subs=[]
takes=[]
for i,(a,b,profile,text) in enumerate(lines):
    y,data=synth_line(speak,text,dict(profile=profile),round((b-a)*RATE),json.loads(PROFILE.read_text()))
    pos=round(a*RATE)
    vo[pos:pos+len(y)]=y
    subs.append(f'{i+1}\n{stamp(a)} --> {stamp(a+len(y)/RATE)}\n{text}\n')
    takes.append(dict(id=i,start=pos,**data))
(p/'audio/en.srt').write_text('\n'.join(subs))
(p/'audio/takes.json').write_text(json.dumps(takes))
def note(start,f,amp,decay=1.5,attack=.03,bend=0):
    u=np.maximum(0,t-start)
    phase=2*np.pi*(f*u+bend*(1-np.exp(-6*u)))
    return amp*(1-np.exp(-u/attack))*np.exp(-u/decay)*(np.sin(phase)+.27*np.sin(phase*2.005))
bed=.005*np.sin(2*np.pi*55*t)*np.sin(2*t)
for start,key in [(0,146.83),(2.1,110),(4.1,130.81),(5.15,174.61),(7.3,146.83)]:
    for r in [1,1.5,2,3.75]:
        bed+=note(start,key*r,.014,1.4,.22)
for i,f in enumerate([587,880,1175,1319,1760,2349]):
    bed+=note(5.18+i*.105,f,.061/(1+i*.35),1.7,.009,1.2)
bed+=note(4.8,750,.095,.15,.002,-10)+note(5.16,96,.115,.5,.005,7)+note(6.75,1319,.034,1.7)
noise=np.random.default_rng(42).standard_normal(len(t))
bed+=np.convolve(noise,np.ones(30)/30,'same')*(.012+.18*np.exp(-((t-5.22)/.32)**2))
bed*=np.clip((10-t)*2,0,1)*np.clip(t*4,0,1)
for name,mono in [('dry',vo),('mix',vo+bed)]:
    with wave.open(str(p/f'audio/{name}.wav'),'wb') as out:
        out.setparams((1,2,RATE,0,'NONE',''))
        out.writeframes((np.tanh(mono)*29000).astype('<i2').tobytes())
