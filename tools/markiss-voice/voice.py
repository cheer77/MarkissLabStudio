"""Local US English speech. One JSON row per line of dialogue or storyboard scene."""
import argparse, json, os, resource, subprocess, time, sys
from pathlib import Path
began=time.perf_counter()
import numpy as np
import onnxruntime as ort
ort.disable_telemetry_events()
root=Path(__file__).resolve().parents[2]
models=root/'models/markiss-tts'
profile=json.loads((root/'assets/voices/markiss-lab-bot/voice.json').read_text())
mastering=profile['master']
# Pitch offset in semitones, relative speed, relative level in dB.
delivery={'plain':(0,1,0),'bright':(.5,1.01,0),'curious':(.25,.97,0),
          'excited':(.9,1.04,.4),'oops':(-.45,.89,-1.7),'comic':(-.1,1.01,-.6)}
profiles={'am_puck':(1.0,.45),'am_fenrir':(.99,.85),'am_michael':(1.02,1.15),
          'bryce':(1.01,.85),'joe':(1.02,1.15)}
p=argparse.ArgumentParser()
p.add_argument('voice',choices=profiles)
p.add_argument('input',type=Path)
p.add_argument('output',type=Path)
p.add_argument('--speed',type=float,default=1)
p.add_argument('--pitch',type=float,default=0)
p.add_argument('--markiss',default=profile['pronunciation'])
args=p.parse_args()
out=args.output
meta=out.with_suffix('.json')
if out.suffix!='.wav' or out.exists() or meta.exists():p.error('Choose an unused WAV and JSON name')
rows=json.loads(args.input.read_text())
assert rows and .7<=args.speed<=1.4 and abs(args.pitch)<=3
name=args.voice
if name==profile['voice']:
 profiles[name]=(profile['speed'],profile['pitch'])
 delivery=profile['delivery']
pace,shift=profiles[name]
is_k=name.startswith('am_')
if is_k:
 from kokoro_onnx import Kokoro
 opts=ort.SessionOptions()
 opts.intra_op_num_threads=6
 from timing import timed_model,synth
 session=ort.InferenceSession(timed_model(models/'kokoro-v1.0.onnx'),opts,providers=['CPUExecutionProvider'])
 # kokoro-onnx 0.4.9 validates the source path even for in-memory sessions.
 session._model_path=str(models/'kokoro-v1.0.onnx')
 engine=Kokoro.from_session(session,str(models/'voices-v1.0.bin'))
 def speak(text,speed):
  return synth(engine,name,text,speed)
else:
 from piper import PiperVoice,SynthesisConfig
 engine=PiperVoice.load(str(models/(name+'.onnx')))
 def speak(text,speed):
  parts=engine.synthesize(text,syn_config=SynthesisConfig(length_scale=1/speed,noise_scale=.6))
  return np.concatenate([c.audio_float_array for c in parts]),engine.config.sample_rate,[],None
def ff(buf,rate,filters):
 return subprocess.check_output(['ffmpeg','-v','error','-ar',str(rate),'-ac','1','-f','f32le','-i','-','-af',filters,'-ar','48000','-f','f32le','-'],input=buf)
def levels(buf):
 r=subprocess.run(['ffmpeg','-hide_banner','-ar','48000','-ac','1','-f','f32le','-i','-','-af','loudnorm=print_format=json','-f','null','-'],input=buf,capture_output=True,check=True)
 return json.loads(r.stderr[r.stderr.rindex(b'{'):r.stderr.rindex(b'}')+1])
ready=time.perf_counter()
samples=bytearray()
marks=[]
inference=0
for row in rows:
 text=row['text'].strip()
 pitch,speed,gain=delivery[row.get('delivery','plain')]
 ratio=2**((shift+args.pitch+pitch+row.get('pitch',0))/12)
 rate=pace*speed*args.speed*row.get('speed',1)/ratio
 pause=row.get('pause',profile['pause'])
 assert text and .55<=rate<=1.6 and .75<ratio<1.4 and 0<=pause<=5
 tic=time.perf_counter()
 x,sr,bounds,method=speak(text.replace('Markiss',args.markiss),rate)
 inference+=time.perf_counter()-tic
 active=np.flatnonzero(abs(x)>.003)
 if not len(active):raise ValueError('Silent line: '+text)
 cut=max(0,active[0]-int(sr*.045))
 x=x[cut:active[-1]+int(sr*.09)]
 rms=np.sqrt(np.mean(x*x))
 x=x*(mastering['rms']/rms)*10**(gain/20)
 part=ff(x.astype('<f4').tobytes(),round(sr*ratio),f"aresample=48000,highpass=f={mastering['highpass']},afade=in:d=0.005,areverse,afade=in:d=0.012,areverse")
 start=len(samples)/192000
 samples.extend(part)
 marks.append(dict(text=text,start=start,end=len(samples)/192000,frame=round(start*30)))
 if method:
  times=[start+max(0,float(v)-cut)/round(sr*ratio) for v in bounds]
  if len(times)!=len(text.split()) or any(a>=b for a,b in zip(times,times[1:]+[marks[-1]['end']])):
   raise ValueError('Spell out numbers and symbols for alignment: '+text)
  marks[-1].update(method=method,words=[dict(word=w,start=t) for w,t in zip(text.split(),times)])
 samples.extend(bytes(round(pause*48000)*4))
before=levels(samples)
target=mastering['lufs']
delta=target-float(before['input_i'])
for _ in range(5):
 master=ff(samples,48000,f"volume={delta}dB,alimiter=limit={mastering['limit']}:level=false:latency=true")
 after=levels(master)
 error=target-float(after['input_i'])
 if abs(error)<=.08:break
 delta+=error
if abs(float(after['input_i'])-target)>.3:raise ValueError(after)
out.parent.mkdir(parents=True,exist_ok=True)
subprocess.run(['ffmpeg','-v','error','-n','-ar','48000','-ac','1','-f','f32le','-i','-','-c:a','pcm_s24le',str(out)],input=master,check=True)
rss=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss
summary=dict(voice=name,duration=len(master)/192000,lufs=after['input_i'],peak=after['input_tp'],startup=ready-began,inference=inference,elapsed=time.perf_counter()-began,peakMiB=rss/(1048576 if sys.platform=='darwin' else 1024))
print(summary,flush=True)
meta.write_text(json.dumps({**summary,'lines':marks},ensure_ascii=False,indent=2))
