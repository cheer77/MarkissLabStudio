"""Offline Lore audio build, 48 kHz, stereo. Run via npm run lore -- audio."""
import json,sys,subprocess,re,os,math
from pathlib import Path
import numpy as np
from voice import ROOT,RATE,generate,sha,valid
from score import score,db
from verify import compare,phrase_check

def dump(path,obj):
    with open(path,'x') as out:json.dump(obj,out,indent=2,ensure_ascii=False,allow_nan=False)
def ff(*args):
    subprocess.run(['ffmpeg','-nostdin','-v','error','-xerror','-n',*args],check=True)
def raw(path,channels=2):
    return ['-f','f32le','-ar',str(RATE),'-ac',str(channels),'-i',path]
def wav(path,out,channels=2,filters='anull'):
    ff(*raw(path,channels),'-af',filters,'-c:a','pcm_s24le',out)
def probe(path):
    return json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','stream=codec_name,width,height,avg_frame_rate,nb_frames,duration,duration_ts,sample_rate,channels','-of','json',path]))['streams']
def video_hash(path):
    return subprocess.check_output(['ffmpeg','-v','error','-i',path,'-map','0:v:0','-c:v','copy','-f','hash','-hash','sha256','-']).decode().strip()
def levels(path):
    s=subprocess.run(['ffmpeg','-nostdin','-hide_banner','-i',path,'-vn','-af','ebur128=peak=true','-f','null','-'],capture_output=True,check=True,text=True).stderr.split('Summary:')[-1]
    return {key:float(re.search(pattern,s)[1]) for key,pattern in [('lufs',r'I:\s*([-.0-9]+) LUFS'),('peak',r'Peak:\s*([-.0-9]+) dBFS'),('lra',r'LRA:\s*([-.0-9]+) LU')]}
def mapped(folder,name,n,ch=2):
    return np.memmap(folder/(name+'.f32'),dtype='<f4',mode='w+',shape=(n,ch))
def stamp(n):
    ms=round(n/48)
    return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
def captions(takes,n):
    cues=[]
    for i,t in enumerate(takes):
        words=t['words']
        first=0
        while first<len(words):
            last=first+1
            while last<len(words) and words[last][1]-words[first][1]<RATE*5 and len(' '.join(w for w,_ in words[first:last+1]))<=64:last+=1
            text=' '.join(w for w,_ in words[first:last])
            if len(text)>30:
                parts=text.split()
                if len(parts)>1:
                    k=min(range(1,len(parts)),key=lambda j:abs(len(' '.join(parts[:j]))-len(' '.join(parts[j:]))))
                    text=' '.join(parts[:k])+'\n'+' '.join(parts[k:])
            start=t['start']+(words[first][1] if first else 0)
            end=t['start']+words[last][1] if last<len(words) else min(n,t['end']+round(.31*RATE),
                takes[i+1]['start']-1600 if i+1<len(takes) else n)
            cues.append(dict(line=t['id'],text=text,inSample=start,outSample=end))
            first=last
    return cues
def srt(cues,n):
    last=0;rows=[]
    for i,c in enumerate(cues):
        a,b=c['inSample'],c['outSample']
        valid(last<=a<b<=n and round(a/48)<round(b/48) and len(c['text'].splitlines())<=2,'Bad caption timing')
        rows.append(f"{i+1}\n{stamp(a)} --> {stamp(b)}\n{c['text']}\n")
        last=b
    return '\n'.join(rows)+'\n'
def automation(n,takes):
    # 10 ms control grid, pre-roll and release combined by maximum across VO slots.
    curve=np.zeros(n//480+2)
    for t in takes:
        start=t['start']/480;end=t['end']/480
        lo=max(0,int(start)-12);hi=min(len(curve),int(end)+33)
        u=np.arange(lo,hi)
        depth=np.clip(np.minimum((u-start+11)/10,(end+32-u)/30),0,1)
        curve[lo:hi]=np.maximum(curve[lo:hi],.5-.5*np.cos(np.pi*depth))
    return curve
def add_files(project,work,p,buses):
    files={a['id']:project/a['path'] for a in p['assets']}
    for i,s in enumerate(p['sounds']):
        path=work/f'cue-{i}.f32'
        count=s['outSample']-s['inSample']
        ff('-i',files[s['asset']],'-vn','-ac','2','-ar','48000','-t',str(count/RATE),'-f','f32le',path)
        x=np.memmap(path,dtype='<f4',mode='r').reshape(-1,2)
        for k in range(0,min(len(x),count),RATE):
            values=x[k:min(k+RATE,count)]
            start=s['inSample']+k
            buses[s['bus']][start:start+len(values)]+=values*db(s['gainDb'])
def mix(work,n,vo,buses,takes):
    env=automation(n,takes)
    premix=mapped(work,'pre',n)
    me=mapped(work,'ME',n)
    moments=np.zeros(6)
    for start in range(0,n,RATE):
        end=min(start+RATE,n);i=slice(start,end)
        u=np.arange(start,end)
        k=u//480;f=u%480/480
        duck=(env[k]*(1-f)+env[k+1]*f)[:,None]
        fade=np.minimum(1,np.minimum(u/1440,(n-1-u)/14400))[:,None]
        me[i]=0
        bed=np.zeros((len(u),2))
        for bus,amount in [('music',6.5),('ambience',3.5),('sfx',2.4)]:
            buses[bus][i]*=fade
            me[i]+=buses[bus][i]
            bed+=buses[bus][i]*db(-amount*duck)
        dialogue=vo[i]*.70710678
        block=dialogue+bed
        premix[i]=block
        mask=duck>.95
        moments+=np.array([np.sum(block[:,0]**2),np.sum(block[:,1]**2),np.sum(block[:,0]*block[:,1]),
                           np.sum(mask*dialogue**2)*2,np.sum(mask*bed**2),np.sum(mask)])
    l,r,c,d,b,_=moments
    valid(min(l,r,d)>0,'Silent channel or voice')
    return dict(balanceDb=10*math.log10(l/r),correlation=c/math.sqrt(l*r),dialogueOverBedDb=10*math.log10(d/b) if b else None)
def asr(work,voice,locale,takes):
    dest=work/'words.json'
    with open(work/'whisper.log','w') as err:
        result=subprocess.run([sys.executable,'-B',Path(__file__).with_name('verify.py'),voice,dest,locale],stderr=err)
    if result.returncode:
        return dict(status='skipped',reason='Whisper unavailable or failed. See whisper.log')
    return compare(takes,json.loads(dest.read_text()))
def main(work):
    project=ROOT/'projects'/work.parent.name
    info=json.loads((work/'request.json').read_text())
    p,timeline,config,lang,name=[info[k] for k in ('project','timeline','config','locale','name')]
    n=timeline['samples']
    results=ROOT/'temporary'/project.name/'render'
    picture=results/config['picture']
    valid(sha(picture)==config['pictureSHA256'],'Unapproved picture hash')
    video=probe(picture)[0]
    valid((video['width'],video['height'],video['avg_frame_rate'],int(video['nb_frames']))==(p['width'],p['height'],'30/1',timeline['frames']),'Picture timing mismatch')
    track=next(t for t in p['tracks'] if t['locale']==lang)
    takes=[]
    if lang=='en':
        vo=mapped(work,'VO',n,1)
        for start,x,t in generate(p['script'],timeline['slots'],config.get('direction',{}),work.parent/'lore-voice-cache'):
            valid(np.isfinite(x).all() and np.max(np.abs(x))>0,'Invalid take')
            vo[start:start+len(x),0]=x
            takes.append(t)
        vo.flush()
        cues=captions(takes,n)
    else:
        valid(track.get('recording') and track['subtitles'],'Supply approved local recording and timed subtitles')
        file=next(project/a['path'] for a in p['assets'] if a['id']==track['recording'])
        ff('-i',file,'-vn','-ac','1','-ar','48000','-f','f32le',work/'VO.f32')
        vo=np.memmap(work/'VO.f32',dtype='<f4',mode='r').reshape(-1,1)
        valid(len(vo)==n,'Localized VO must match locked samples')
        cues=track['subtitles']
        for l in track['lines']:
            merged=' '.join(c['text'] for c in cues if c['line']==l['id'])
            valid(merged.split()==l['text'].split(),'Localized subtitle/text mismatch: '+l['id'])
        for c in cues:
            tokens=c['text'].split()
            takes.append(dict(id=c['line'],start=c['inSample'],end=c['outSample'],words=[(word,i*(c['outSample']-c['inSample'])//len(tokens)) for i,word in enumerate(tokens)]))
    dump(work/'takes.json',takes)
    dump(work/'captions.json',cues)
    (work/'captions.srt').write_text(srt(cues,n))
    voice=work/('VO.'+lang+'.wav')
    wav(work/'VO.f32',voice,1)
    for label,rows in [('scene',timeline['scenes']),('take',takes)]:
        for i,row in enumerate(rows):
            a,b=(row['startFrame']*1600,row['endFrame']*1600) if label=='scene' else (row['start'],row['end'])
            # Seek directly to the slice to avoid scanning a long voice track per line.
            ff('-f','f32le','-ar','48000','-ac','1','-skip_initial_bytes',str(a*4),'-i',work/'VO.f32',
               '-af',f'atrim=end_sample={b-a}','-c:a','pcm_s24le',work/f"{label}-{i:03}-{row['id']}.wav")
    verification=asr(work,voice,lang,takes)
    phrases=phrase_check(vo,cues)
    text_ok=verification.get('matched',0)>0 and not verification.get('differences')
    sentence_ok=text_ok and phrases['status']=='pass'
    dump(work/'phrases.json',phrases)
    dump(work/'asr.json',verification)
    buses={bus:mapped(work,bus,n) for bus in ['music','ambience','sfx']}
    events=score(buses,config,timeline,p['seed'])
    dump(work/'events.json',events+p['sounds'])
    add_files(project,work,p,buses)
    stereo=mix(work,n,vo,buses,takes)
    for file in list(buses.values())+[vo]:
        for start in range(0,n,RATE):
            valid(np.max(np.abs(file[start:start+RATE]))<1,'Overloaded stem. Lower source level')
    for stem in [*buses,'ME','pre']:
        if stem in ['ME','pre']:
            check=np.memmap(work/(stem+'.f32'),mode='r',dtype='<f4')
            for start in range(0,len(check),RATE*2):
                valid(np.max(np.abs(check[start:start+RATE*2]))<1,'Bus overload: '+stem)
        wav(work/(stem+'.f32'),work/(stem+'.wav'))
    before=levels(work/'pre.wav')
    gain=-16-before['lufs']
    master=work/('mix.'+lang+'.wav')
    wav(work/'pre.f32',master,2,f'volume={gain}dB,alimiter=limit=0.79:attack=5:release=90:level=false:latency=true,apad=whole_len={n},atrim=end_sample={n}')
    for file in [master,voice,*[work/(s+'.wav') for s in [*buses,'ME']]]:
        valid(int(probe(file)[0]['duration_ts'])==n,'Wrong samples: '+str(file))
    temp=work/'mux.partial'
    ff('-i',picture,'-i',master,'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart','-f','mp4',temp)
    ff('-i',temp,'-map','0','-f','null','-')
    final=levels(temp)
    v,a=probe(temp)
    h=video_hash(temp)
    valid(h==video_hash(picture) and v==video,'Video changed')
    valid(a['channels']==2 and a['sample_rate']=='48000' and abs(float(a['duration'])-n/RATE)<=1/30,'Audio duration or format mismatch')
    valid(abs(final['lufs']+16)<=1 and final['peak']<=-1 and abs(stereo['balanceDb'])<1.5 and stereo['correlation']>0,'Audio QC failed')
    qc=dict(audioQC='pass',locale=lang,samples=n,frames=timeline['frames'],streams=[v,a],videoHash=h,unchangedVideo=True,
        sourceSha256=sha(picture),fileSha256=sha(temp),stereo=stereo,levels=final,masterGainDb=gain,
        stems={s:levels(work/(s+'.wav')) for s in ['VO.'+lang,'music','ambience','sfx','ME','mix.'+lang]},
        subtitles=len(cues),cues=len(events)+len(p['sounds']),cacheHits=sum(t.get('hit',False) for t in takes),
        asr=verification,phraseTiming=phrases,subtitleQC='pass' if sentence_ok else 'review',release='pending human approval' if verification['status']=='pass' and sentence_ok else 'blocked: verify speech',work=str(work.relative_to(ROOT)))
    dump(work/'qc.json',qc)
    for src,suffix in [('captions.srt','.srt'),('qc.json','-qc.json'),('mux.partial','.mp4')]:
        os.link(work/src,results/(name+suffix))
    print(name,final,stereo,'Whisper:',verification['status'])
if __name__=='__main__':main(Path(sys.argv[1]))
