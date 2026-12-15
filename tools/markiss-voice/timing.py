"""Read Kokoro v1 encoder durations without changing the model file."""
import difflib, re, sys
from pathlib import Path
import numpy as np
from kokoro_onnx import trim_audio

def timed_model(path):
    sys.path.insert(0,str(Path(path).parents[2]/'.cache/markiss-onnx'))
    import onnx
    model=onnx.load(path)
    model.graph.output.append(onnx.helper.make_tensor_value_info(
        '/encoder/Clip_output_0',onnx.TensorProto.FLOAT,None))
    return model.SerializeToString()

def synth(engine,name,text,speed):
    tok=engine.tokenizer
    phones=tok.phonemize(text,'en-us')
    tokens=tok.tokenize(phones)
    ids=np.array([[0,*tokens,0]],dtype=np.int64)
    audio,duration=engine.sess.run(None,{'tokens':ids,'style':engine.voices[name][len(tokens)],
                                        'speed':np.array([speed],dtype=np.float32)})
    duration=duration.ravel()
    assert len(duration)==len(tokens)+2 and np.all(duration>0)
    # The model emits one block of waveform samples per encoder step.
    edges=np.r_[0,np.cumsum(duration)]*len(audio)/duration.sum()
    audio,(trim,_)=trim_audio(audio)
    words=text.split()
    offsets=[m.start() for m in re.finditer(r'\S+',phones)]
    method='encoder'
    if len(offsets)!=len(words):
        # eSpeak can join adjacent words ("shouldn't have"). Map boundaries
        # of isolated pronunciations onto the original, continuous utterance.
        isolated=[tok.phonemize(w,'en-us') for w in words]
        joined=''.join(isolated)
        points=[(0,0)]
        for a,b,n in difflib.SequenceMatcher(None,joined,phones,autojunk=False).get_matching_blocks():
            if n:points.extend([(a,b),(a+n,b+n)])
        points.append((len(joined),len(phones)))
        offsets=np.rint(np.interp(np.cumsum([0]+list(map(len,isolated[:-1]))),*zip(*points))).astype(int)
        method='encoder+phoneme-match'
    boundaries=[edges[1+len(tok.tokenize(phones[:k]))]-trim for k in offsets]
    return audio,24000,boundaries,method
