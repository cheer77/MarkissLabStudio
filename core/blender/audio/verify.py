"""Offline Whisper verification only. No prompts, no replacement of authored captions."""
from pathlib import Path
import difflib,sys,subprocess,json
import numpy as np
import hashlib, re
ROOT=Path(__file__).resolve().parent
RATE=48000
def sha(f):
    with open(f,'rb') as stream:return hashlib.file_digest(stream,'sha256').hexdigest()
def clean(s):return re.sub(r"[^\w]+","",s.casefold())
MODEL=ROOT/'models/ggml-base-q5_1.bin'
def decode(file,locale):
    sys.path.insert(0,str(ROOT/'.whisper'))
    import _pywhispercpp as w
    if not MODEL.is_file():raise FileNotFoundError('Whisper weights absent')
    if sha(MODEL)!='422f1ae452ade6f30a004d7e5c6a43195e4433bc370bf23fac9cc591f01a8898':
        raise ValueError('Whisper weights checksum')
    config=w.whisper_context_default_params()
    config.use_gpu=False
    ctx=w.whisper_init_from_file_with_params(str(MODEL),config)
    opts=w.whisper_full_default_params(w.whisper_sampling_strategy.WHISPER_SAMPLING_GREEDY)
    opts.language=locale.split('-')[0]
    opts.print_progress=opts.print_realtime=opts.print_timestamps=False
    opts.token_timestamps=True
    opts.split_on_word=True
    opts.max_len=1
    opts.temperature_inc=0
    opts.n_threads=4
    try:
        # 780 s of 16 kHz mono float fits in 50 MB. whisper.cpp segments internally.
        pcm=subprocess.check_output(['ffmpeg','-v','error','-i',file,'-ac','1','-ar','16000','-f','f32le','-'])
        x=np.frombuffer(pcm,'<f4')
        if w.whisper_full(ctx,opts,x,x.size)!=0:raise ValueError('Whisper decode failed')
        words=[]
        for i in range(w.whisper_full_n_segments(ctx)):
            text=w.whisper_full_get_segment_text(ctx,i).decode().strip()
            if clean(text):words.append(dict(text=text,start=w.whisper_full_get_segment_t0(ctx,i)/100,end=w.whisper_full_get_segment_t1(ctx,i)/100))
        return words
    finally:w.whisper_free(ctx)
def compare(takes,words):
    expected=[(word,(t['start']+offset)/RATE,t['id']) for t in takes for word,offset in t['words'] if clean(word)]
    matcher=difflib.SequenceMatcher(None,[clean(x[0]) for x in expected],[clean(w['text']) for w in words],autojunk=False)
    matches=[];differences=[]
    for op,a,b,c,d in matcher.get_opcodes():
        if op!='equal':
            differences.append(dict(kind=op,expected=expected[a:b],heard=words[c:d]))
        else:
            for (token,start,line),heard in zip(expected[a:b],words[c:d]):
                matches.append(dict(line=line,word=token,deltaMs=round((heard['start']-start)*1000)))
    errors=[abs(m['deltaMs']) for m in matches]
    late=[m for m in matches if abs(m['deltaMs'])>300]
    return dict(status='pass' if expected and not differences and not late else 'review',recognized=words,
                matched=len(matches),expected=len(expected),alignment=matches,differences=differences,
                medianMs=float(np.median(errors)) if errors else None,maxMs=max(errors,default=None),outliers=late)
if __name__=='__main__':
    source,dest,locale=sys.argv[1:]
    Path(dest).write_text(json.dumps(decode(source,locale),ensure_ascii=False))

def phrase_check(vo,cues):
    """Blind gap detection. Never cut the audio using the reference intervals."""
    power=[]
    for i in range(0,len(vo),RATE*10):
        part=vo[i:i+RATE*10].reshape(-1)
        if len(part)%480:part=np.pad(part,(0,480-len(part)%480))
        power.append(np.mean(part.reshape(-1,480)**2,axis=1))
    active=np.flatnonzero(np.concatenate(power)>10**(-48/10))
    groups=[g for g in np.split(active,np.flatnonzero(np.diff(active)>22)+1) if len(g)>=4]
    spans=[(int(g[0])*480,(int(g[-1])+1)*480) for g in groups]
    pairs=[]
    for (a,b),c in zip(spans,cues):
        pairs.append(dict(line=c['line'],startSample=a,endSample=b,
            leadMs=round((a-c['inSample'])/48),holdMs=round((c['outSample']-b)/48)))
    passed=len(cues)==len(groups)>0 and all(-80<=p['leadMs']<=150 and -60<=p['holdMs']<=500 for p in pairs)
    return dict(status='pass' if passed else 'review',detected=len(groups),cues=len(cues),pairs=pairs)
