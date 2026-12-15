from pathlib import Path
import sys,json,wave
import numpy as np
import onnxruntime as ort
from kokoro_onnx import Kokoro, trim_audio
project=Path(__file__).resolve().parents[1]
root=project.parents[1]
sys.path.insert(0,str(root/'tools/markiss-voice'))
from timing import timed_model
models=root/'models/markiss-tts'
model=models/'kokoro-v1.0.onnx'
options=ort.SessionOptions()
options.intra_op_num_threads=6
session=ort.InferenceSession(timed_model(model),options,providers=['CPUExecutionProvider'])
session._model_path=str(model)
engine=Kokoro.from_session(session,str(models/'voices-v1.0.bin'))
rate=24000
lines=[("Have you ever wondered what would happen if the Moon suddenly disappeared?",.82),
       ("Sounds crazy, right?",.72),("Well, let's find out!",.68)]
for name,speed in [('am_fenrir',.85),('am_puck',.87),('am_michael',.93)]:
    parts=[np.zeros(round(.55*rate))]
    cues=[]
    phrases=[]
    for text,pause in lines:
        tok=engine.tokenizer
        phones=''.join(c for c in tok.phonemize(text,'en-us') if c in tok.vocab)
        ids=tok.tokenize(phones)
        samples,d=session.run(None,dict(tokens=np.array([[0,*ids,0]],np.int64),
            style=engine.voices[name][len(ids)],speed=np.array([speed],np.float32)))
        assert d.size==len(phones)+2
        edges=np.r_[0,np.cumsum(d,dtype=float)]*len(samples)/d.sum()
        samples,(trim,_)=trim_audio(samples)
        start=sum(map(len,parts))
        times=(start+np.clip(edges-trim,0,len(samples)))/rate
        phrases.append(dict(text=text,start=start/rate,end=(start+len(samples))/rate))
        cues.extend([c,round(times[i+1],5),round(times[i+2],5)] for i,c in enumerate(phones))
        parts.extend([samples,np.zeros(round(pause*rate))])
    audio=np.concatenate(parts)
    frames=max(300,(len(audio)+799)//800)
    audio=np.pad(audio,(0,frames*800-len(audio)))
    audio*=.78/np.max(np.abs(audio))
    with wave.open(str(project/'audio'/f'{name}.wav'),'wb') as out:
        out.setparams((1,2,rate,0,'NONE','NONE'))
        out.writeframes(np.rint(audio*32767).astype('<i2').tobytes())
    (project/'audio'/f'{name}.json').write_text(json.dumps(dict(name=name,frames=frames,phrases=phrases,cues=cues),ensure_ascii=False))
    print(name,frames/30,phrases)
