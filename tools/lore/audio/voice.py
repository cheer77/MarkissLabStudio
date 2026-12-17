"""One resident Kokoro session. Dry, independently cached utterances on a 48 kHz grid."""
import hashlib, json, re, sys, os, tempfile, subprocess
from pathlib import Path
import numpy as np
ROOT=Path(__file__).resolve().parents[3]
TTS=ROOT/'tools/markiss-voice'
MODELS=ROOT/'models/markiss-tts'
PROFILE=ROOT/'assets/voices/markiss-lab-bot/voice.json'
RATE=48000
# delivery, tempo, initial and final semitones, gain dB
PROFILES={'hook':('curious',1.03,.22,.48,.5),
          'narration':('plain',.99,.05,-.28,0),
          'suspense':('plain',.94,-.65,-1.05,-1.1),
          'warmth':('bright',.97,-.46,-.9,-.35),
          'resolution':('bright',.95,.08,-1.22,.35)}
def sha(f):
    with open(f,'rb') as stream:return hashlib.file_digest(stream,'sha256').hexdigest()
def clean(s):return re.sub(r"[^\w]+","",s.casefold())
def valid(condition,message):
    if not condition:raise ValueError(message)
def engine():
    import onnxruntime as ort
    ort.disable_telemetry_events()
    from kokoro_onnx import Kokoro
    sys.path.insert(0,str(TTS))
    from timing import timed_model,synth
    opt=ort.SessionOptions()
    opt.intra_op_num_threads=6
    model=MODELS/'kokoro-v1.0.onnx'
    session=ort.InferenceSession(timed_model(model),opt,providers=['CPUExecutionProvider'])
    session._model_path=str(model)
    k=Kokoro.from_session(session,str(MODELS/'voices-v1.0.bin'))
    return lambda text,speed:synth(k,'am_fenrir',text,speed)
def envelope(x,marks,words,d,profile):
    # Smooth gain at word boundaries. Pitch follows a shallow continuous arc.
    _,_,start,end,gain=PROFILES[d['profile']]
    u=np.arange(len(x))/len(x)
    cents=start+(end-start)*(3*u*u-2*u*u*u)
    focus=d.get('emphasis')
    strength=0
    if focus:
        idx=[clean(w) for w in words].index(clean(focus))
        a,b=marks[idx],(marks+[len(x)])[idx+1]
        strength=np.exp(-.5*((u*len(x)-(a+b)*.5)/max(500,(b-a)*.44))**2)
        cents+=.42*strength
    delta=np.cumsum(2**(-cents/12))
    delta*=len(x)/delta[-1]
    audio=np.interp(np.arange(len(x)),delta,x*10**((gain+1.6*strength)/20))
    return audio,[int(round(delta[min(len(x)-1,max(0,int(i)))])) for i in marks]
def synth_line(speak,text,d,budget,profile):
    delivery,tempo,*_=PROFILES[d['profile']]
    pitch,mult,level=profile['delivery'][delivery]
    ratio=2**((profile['pitch']+pitch)/12)
    speed=profile['speed']*mult*tempo*d.get('pace',1)/ratio
    words=text.split()
    valid(0<budget<=RATE*30,'Use short positive VO slots up to 30 seconds')
    for attempt in range(4):
        valid(.65<=speed<=1.26,'VO exceeds natural pace. Edit the line: '+text)
        raw,sr,marks,method=speak(text,speed)
        active=np.flatnonzero(abs(raw)>.003)
        valid(len(active)>0 and len(marks)==len(words),'Silent or unaligned line')
        cut=max(0,active[0]-int(sr*.03))
        raw=raw[cut:active[-1]+int(sr*.064)]
        rate=round(sr*ratio)
        filters=f"aresample=48000,highpass=f={profile['master']['highpass']},equalizer=f=290:t=q:w=1:g=-1.1,equalizer=f=3100:t=q:w=1.2:g=0.85"
        buf=subprocess.check_output(['ffmpeg','-v','error','-ar',str(rate),'-ac','1','-f','f32le','-i','-','-af',filters,'-f','f32le','-'],input=raw.astype('<f4').tobytes())
        x=np.frombuffer(buf,dtype='<f4').astype(float)
        if len(x)<=budget:break
        speed*=max(1.035,1.015*len(x)/budget)
    valid(len(x)<=budget,'VO overflow: '+text)
    x*=profile['master']['rms']*10**(level/20)/np.sqrt(np.mean(x*x))
    x,marks=envelope(x,[(m-cut)*RATE/rate for m in marks],words,d,profile)
    x[:240]*=np.linspace(0,1,240)
    x[-720:]*=np.linspace(1,0,720)
    valid(all(a<b for a,b in zip(marks,marks[1:]+[len(x)])),'Invalid word timings')
    return x.astype('<f4'),dict(samples=len(x),method=method,words=list(zip(words,marks)),speed=speed)
def cache_key(signature,text,d,budget):
    return hashlib.sha256(json.dumps([signature,text,d,budget],sort_keys=True).encode()).hexdigest()
def generate(script,slots,direction,cache,force=False):
    from importlib.metadata import version
    profile=json.loads(PROFILE.read_text())
    valid(profile['voice']=='am_fenrir','Unexpected voice')
    signature=[sha(f) for f in [PROFILE,Path(__file__),TTS/'timing.py',MODELS/'kokoro-v1.0.onnx',MODELS/'voices-v1.0.bin']]
    signature.extend([version('kokoro-onnx'),version('onnxruntime'),np.__version__,subprocess.check_output(['ffmpeg','-version']).splitlines()[0].decode()])
    speak=None
    cache.mkdir(exist_ok=True,parents=True)
    valid(set(direction)<=set(l['id'] for l in script),'Unknown direction ID')
    for line,slot in zip(script,slots,strict=True):
        d={'profile':'narration',**direction.get(line['id'],{})}
        valid(set(d)<={'profile','pace','emphasis','lead'} and d['profile'] in PROFILES and .8<=d.get('pace',1)<=1.2 and d.get('lead',0)>=0,'Invalid direction')
        start=slot['inSample']+round(RATE*d.get('lead',0))
        budget=slot['outSample']-start
        text=line['text']
        key=cache_key(signature,text,d,budget)
        target=cache/key
        hit=False
        if not force and (target/'take.json').is_file():
            meta=json.loads((target/'take.json').read_text())
            hit=(target/'dry.f32').is_file() and sha(target/'dry.f32')==meta['hash']
        if hit:
            x=np.fromfile(target/'dry.f32',dtype='<f4')
        else:
            if speak is None:speak=engine()
            x,meta=synth_line(speak,text,d,budget,profile)
            tmp=Path(tempfile.mkdtemp(dir=cache))
            x.tofile(tmp/'dry.f32')
            meta['hash']=sha(tmp/'dry.f32')
            (tmp/'take.json').write_text(json.dumps(meta))
            if target.exists():target.rename(cache/(tmp.name+'.previous'))
            tmp.rename(target)
        yield start,x,dict(**meta,id=line['id'],scene=line['scene'],text=text,direction=d,start=start,end=start+len(x),key=key,hit=hit)
