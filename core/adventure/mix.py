"""Small sample-clocked score. All picture-specific cues come from the project."""
import json,sys,subprocess as sp,shutil
import numpy as np
from pathlib import Path
src,job,picture,out=map(Path,sys.argv[1:])
cfg=json.loads((src/'score.json').read_text())
rate=48000
voice=np.fromfile(job/'voice.f32',dtype='<f4')
bed=np.zeros((len(voice),2),dtype='<f4')
rng=np.random.default_rng(108)
def note(at,duration,hz,end,amp,pan=0,noise=0):
 i=round(rate*at)
 n=min(len(voice)-i,round(rate*duration))
 if n<=0:return
 t=np.arange(n)/rate
 phase=2*np.pi*t*(hz+.5*(end-hz)*t/duration)
 f=np.sin(phase)+.23*np.sin(2.01*phase)+noise*rng.normal(size=n)
 env=np.minimum(1,t/.004)*np.exp(-3.9*t/duration)*np.minimum(1,(duration-t)/.02)
 bed[i:i+n]+=((amp*f*env)[:,None]*np.sqrt([1-pan,1+pan]))
for start,stop,step,bass in cfg['phrases']:
 for j,at in enumerate(np.arange(start,stop,step)):
  pitch=bass*2**([0,7,12,15,14,7,10,3][j%8]/12)
  note(at,.32,pitch,pitch*.995,.036 if j%2==0 else .024,.3*(-1)**j)
  if j%4==0:note(at,.19,144,59,.05)
  if j%2:note(at+.03,.07,1900,900,.006,-.24,1.3)
if 'hits' in cfg:
 music=bed.copy()
 bed.fill(0)
 frames=json.loads((src/'cues.json').read_text())
 markers={}
 for key,layers in cfg['hits'].items():
  at=frames[key]/cfg['clock']
  markers[key]=round(at*rate)
  for layer in layers:note(at,*layer)
 (job/'markers.json').write_text(json.dumps(markers,indent=2))
# Filtered air, motor sweeps and cloth. Each layer has its own fades and pan.
for at,dur,cut,gain,pan,attack,release,f0,f1 in cfg.get('textures',[]):
 i=round(rate*at)
 n=min(len(voice)-i,round(rate*dur))
 t=np.arange(n)/rate
 env=np.minimum(1,t/attack)*np.minimum(1,(dur-t)/release)
 if f0:
  phase=2*np.pi*t*(f0+.5*(f1-f0)*t/dur)
  layer=np.sin(phase)+.23*np.sin(phase*2)
 else:
  # Smooth the random signal with a moving average of unit energy.
  k=max(1,round(.44*rate/cut))
  x=np.cumsum(rng.normal(size=n+k))
  layer=(x[k:]-x[:-k])/np.sqrt(k)
 bed[i:i+n]+=(gain*env*layer)[:,None]*np.sqrt([1-pan,1+pan])
for event in cfg['effects']:note(*event)
for start,end,step in cfg.get('steps',[]):
 for j,at in enumerate(np.arange(start,end,step)):note(at,.096,200+(j%2)*41,65,.045,.23*(-1)**j,.21)
if 'hits' in cfg:
 music.tofile(job/'music.f32')
 bed.tofile(job/'effects.f32')
 bed+=music
 bed.tofile(job/'me.f32')
mix=bed+voice[:,None]*10**(cfg.get('voiceDb',0)/20)
ceiling=float(cfg.get('peakDb',-2.5))
mix.astype('<f4').tofile(job/'mix.f32')
args=['ffmpeg','-nostdin','-v','error','-n','-i',picture,'-f','f32le','-ar','48000','-ac','2','-i',job/'mix.f32','-map','0:v','-map','1:a','-c:v','copy','-af',f'loudnorm=I=-17:TP={ceiling}:LRA=9,aresample=48000,apad,atrim=end_sample='+str(len(voice)),'-c:a','aac','-b:a','224k','-metadata:s:a:0','language=eng','-movflags','+faststart',out]
sp.run(args,check=True)
with out.with_suffix('.en.srt').open('xb') as f:f.write((job/'voice.en.srt').read_bytes())
