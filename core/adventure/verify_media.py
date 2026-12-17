"""Decode every stream and measure timing, peaks, captions and independent ASR."""
from pathlib import Path
import json,re,subprocess as sp,sys
import numpy as np
root=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(root/'tools/lore/audio'))
from verify import compare
def run(*a):return sp.check_output(a)
def measure(movie,seconds,fps,job=None,transcript=None):
    info=json.loads(run('ffprobe','-v','error','-show_streams','-of','json',movie))['streams']
    run('ffmpeg','-nostdin','-v','error','-xerror','-i',movie,'-map','0:v','-map','0:a?','-f','null','-')
    video=info[0]
    assert int(video['nb_frames'])==round(seconds*fps) and video['r_frame_rate']==f'{fps}/1'
    tracks=[]
    for i,s in enumerate(info):
        if s['codec_type']=='subtitle':continue
        assert abs(float(s['duration'])-seconds)<.001
        row=dict(codec=s['codec_name'],duration=s['duration'],frames=s['nb_frames'])
        if s['codec_type']=='audio':
            out=sp.run(['ffmpeg','-nostdin','-i',movie,'-map',f'0:{i}','-af','loudnorm=print_format=json','-f','null','-'],capture_output=True,check=True)
            data=json.JSONDecoder().raw_decode(out.stderr.decode().split('[Parsed_loudnorm')[-1].split(']',1)[1].lstrip())[0]
            row.update(lufs=data['input_i'],dbtp=data['input_tp'])
        tracks.append(row)
    report=dict(file=str(movie),decode='pass',tracks=tracks)
    if job:
        takes=json.loads((job/'takes.json').read_text())
        srt=movie.with_suffix('.en.srt').read_text()
        stamps=[((int(h)*60+int(m))*60+int(s))*1000+int(ms) for h,m,s,ms in re.findall(r'(\d+):(\d+):(\d+),(\d+)',srt)]
        assert stamps==[round(a[k]/48) for a in takes for k in ['start','end']]
        report.update(speed=[t['speed'] for t in takes],subtitles='pass',whisper=compare(takes,json.loads(transcript.read_text())))
        # Search for a possible constant AAC offset by correlating each dry take.
        x=np.fromfile(job/'voice.f32',dtype='<f4')
        y=np.frombuffer(run('ffmpeg','-v','error','-i',movie,'-ac','1','-ar','48000','-f','f32le','-'),'<f4')
        offsets=[]
        for t in takes:
            i,j=t['start'],t['end']
            a=x[i:j];b=y[i-4800:j+4800]
            n=1<<(len(a)+len(b)).bit_length()
            corr=np.fft.irfft(np.fft.rfft(b,n)*np.fft.rfft(a,n).conj(),n)
            offsets.append(int(np.argmax(corr[:9601]))-4800)
        report.update(lagSamples=offsets)
    return report
if __name__=='__main__':
    file,seconds,fps,dest,*opts=sys.argv[1:]
    result=measure(Path(file),float(seconds),int(fps),*map(Path,opts))
    with open(dest,'x') as out:json.dump(result,out,indent=2)
    print(file,result['tracks'],result.get('lagSamples'),flush=True)
