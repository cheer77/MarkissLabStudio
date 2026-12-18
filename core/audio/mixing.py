"""48 kHz float stereo, disk-backed stems, sample accurate at 60 fps."""
import json
import math
import re
import subprocess
import tempfile
from pathlib import Path

import numpy as np

from .catalog import ROOT, HOME, require, probe, save, read, sha

RATE, FRAME = 48000, 800
BUSES = ("music","dialogue","narration","characters","sfx","ambience")
SPEECH = ("dialogue","narration")


def ff(*args, capture=False):
    return subprocess.run(["ffmpeg","-v","error","-nostdin","-xerror","-y",*args],
                          check=True, stdout=subprocess.PIPE if capture else None).stdout


def tempo(path):
    pcm = ff("-i",path,"-t","120","-ac","1","-ar","8000","-f","f32le","-",capture=True)
    x = np.frombuffer(pcm,"<f4")
    if len(x) < 16000:
        return None
    windows = np.lib.stride_tricks.sliding_window_view(x,512)[::80]
    bands = abs(np.fft.rfft(windows*np.hanning(512),axis=1))
    onset = np.maximum(0,np.diff(np.log1p(bands),axis=0)).sum(axis=1)
    onset -= onset.mean()
    ac = np.fft.irfft(abs(np.fft.rfft(onset,n=len(onset)*2))**2)
    lag = max(range(32,94), key=lambda k: ac[k]+.45*ac[2*k])
    return round(6000/lag,1)


def measure(path, seconds=None, strict=True):
    s = probe(path)
    require(s["sample_rate"]=="48000" and s["channels"]==2, "Expected 48 kHz stereo")
    # Container durations include padding on MP3. Count decoded samples instead.
    cmd = ["ffmpeg","-nostdin","-hide_banner","-nostats","-xerror","-i",path,"-vn",
           "-af","astats=metadata=0:reset=0,loudnorm=I=-16:TP=-1.5:LRA=12:print_format=json",
           "-f","null","-"]
    log = subprocess.run(cmd,check=True,capture_output=True,text=True).stderr
    data = json.loads(re.search(r'\{\s*"input_i".*?\}',log,re.S)[0])
    samples = int(re.findall(r"Number of samples: (\d+)",log)[-1])
    mono = subprocess.run(["ffmpeg","-nostdin","-hide_banner","-nostats","-xerror","-i",path,"-vn",
        "-af","pan=mono|c0=0.5*c0+0.5*c1,ebur128=peak=true","-f","null","-"],
        check=True,capture_output=True,text=True).stderr
    mono_i = float(re.findall(r"I:\s*([-\d.inf]+) LUFS",mono)[-1])
    lu, peak = float(data["input_i"]), float(data["input_tp"])
    require(math.isfinite(lu) and math.isfinite(mono_i) and math.isfinite(peak),"Silence or mono cancellation")
    if strict:
        require(peak <= -1 and abs(lu+16) <= 1.5 and lu-mono_i < 8,
                f"Check master LUFS {lu}, dBTP {peak}, mono {mono_i}")
    if seconds is not None:
        tolerance = 1024 if s["codec_name"]=="aac" else 1
        require(abs(samples-round(seconds*RATE)) <= tolerance,"Decoded duration mismatch")
    return dict(codec=s["codec_name"], sample_rate=RATE, channels=2, samples=samples, seconds=samples/RATE,
                lufs=lu, true_peak=peak, lra=float(data["input_lra"]), mono_lufs=mono_i, sha256=sha(path))


def master(raw, wav, mp3, frames):
    # Static gain preserves the deliberately quiet scenes. A look-ahead limiter catches transients.
    pre = wav.with_suffix(".premaster.wav")
    ff("-f","f32le","-ar","48000","-ac","2","-i",raw,
       "-af","acompressor=threshold=0.16:ratio=1.65:attack=18:release=145:knee=2.5",
       "-c:a","pcm_f32le","-rf64","auto",pre)
    length = frames/60
    gain = -16-measure(pre,length,False)["lufs"]
    ceiling = -2.1
    for _ in range(5):
        chain = (f"volume={gain}dB:precision=float,aresample=192000,"
                 f"alimiter=limit={10**(ceiling/20)}:level=false:attack=5:release=90:latency=true,"
                 f"aresample=48000,apad,atrim=end_sample={frames*FRAME}")
        ff("-i",pre,"-af",chain,"-c:a","pcm_s24le","-rf64","auto",wav)
        ff("-i",wav,"-c:a","libmp3lame","-b:a","320k",mp3)
        stats = {p.name:measure(p,length,False) for p in (wav,mp3)}
        tp = max(v["true_peak"] for v in stats.values())
        delta = -16-stats[wav.name]["lufs"]
        if tp <= -1.05 and abs(delta)<.4:
            break
        if tp > -1.05:
            ceiling -= tp+1.35
        gain += delta
    for row in stats.values():
        require(row["true_peak"]<=-1 and abs(row["lufs"]+16)<=1.5 and row["lufs"]-row["mono_lufs"]<8,
                f"QC failed {row}")
    pre.unlink()
    return stats


def insert(bus, event, file):
    e = event
    n = (e["end"]-e["start"]+1)*FRAME
    start = (e["start"]-1)*FRAME
    distance = max(1,e["distance"])
    filters = [f"highpass=f={float(e.get('highpass_hz',35))}",f"lowpass=f={max(2400,19000/distance**.42)}"]
    if e["type"] in SPEECH:
        filters += ["highpass=f=75","equalizer=f=3000:t=q:w=1:g=1.8",
                    "acompressor=threshold=0.085:ratio=2.4:attack=8:release=110"]
    if e["acoustics"] in ("cave","hall","room"):
        delay = {"cave":85,"hall":47,"room":19}[e["acoustics"]]
        filters += [f"aecho=0.9:0.9:{delay}|{delay*2+9}:0.19|0.08"]
    pcm = ff("-ss",str(e["offset"]),"-i",file,"-t",str(n/RATE),"-vn","-af",",".join(filters),
             "-ar","48000","-ac","2","-f","f32le","-",capture=True)
    x = np.frombuffer(pcm,"<f4").reshape(-1,2).copy()[:n]
    require(len(x)>=n-2400 and len(x)>0,f"Short source for {e['id']}")
    n = len(x)
    peak = float(np.max(abs(x)))
    require(peak>1e-5, f"Empty excerpt {e['id']}")
    # Reference is a role-specific peak, with a ceiling on automatic trim.
    x *= (10**(e["volume_db"]/20) / max(peak,.004)) * e["intensity"] / distance**.72
    for fade, view in [(e["fade_in"],x),(e["fade_out"],x[::-1])]:
        count = min(n,round(fade*RATE))
        if count:
            view[:count] *= np.sin(np.linspace(0,np.pi/2,count))[:,None]
    pan = np.linspace(e["pan"], e["pan_end"],n,dtype=np.float32)
    x[:,0] *= np.sqrt(1-pan)
    x[:,1] *= np.sqrt(1+pan)
    curve = e.get("automation",[])
    if curve:
        t,db = zip(*curve)
        x *= 10**(np.interp(np.arange(n)/RATE,t,db)[:,None]/20)
    bus[start:start+n] += x


def envelope(events, frames):
    # Look ahead 75 ms for voice and leave a natural release after the phrase.
    duck = np.zeros(frames+1,np.float32)
    for e in events:
        db = -12 if e["type"] in SPEECH else (-5 if e["priority"]>=8 and e["type"]!="music" else 0)
        if db:
            a,b = e["start"]-1,e["end"]
            left,right = max(0,a-5),min(frames,b+18)
            duck[left:right+1] = np.minimum(duck[left:right+1],np.interp(
                np.arange(left,right+1),[a-5,a,b,b+18],[0,db,db,0]))
    return duck


def combine(folder, plan, assets, name="master", stems=True):
    frames = plan["frames"]
    events = plan["events"]
    count = frames*FRAME
    with tempfile.TemporaryDirectory(dir=folder) as tmp:
        tmp = Path(tmp)
        buses = {k:np.memmap(tmp/k,mode="w+",dtype="<f4",shape=(count,2)) for k in BUSES}
        for e in events:
            insert(buses[e["type"]],e,HOME/assets[e["asset_id"]]["path"])
        duck = envelope(events,frames)
        with (tmp/"sum").open("wb") as stream:
            for i in range(0,count,RATE*5):
                part = slice(i,min(i+RATE*5,count))
                level = np.interp(np.arange(i,part.stop)/FRAME,np.arange(i//FRAME,part.stop//FRAME+1),
                                  duck[i//FRAME:part.stop//FRAME+1])[:,None]
                buses["music"][part] *= 10**(level/20)
                for k in ("ambience","sfx"):
                    buses[k][part] *= 10**(np.minimum(0,level+5)/20)
                sum(b[part] for b in buses.values()).astype("<f4").tofile(stream)
        if stems:
            dest = folder/"stems"
            dest.mkdir(exist_ok=True)
            for k,b in buses.items():
                b.flush()
                ff("-f","f32le","-ar","48000","-ac","2","-i",tmp/k,"-c:a","pcm_f32le","-rf64","auto",dest/(k+".wav"))
        return master(tmp/"sum",folder/(name+".wav"),folder/(name+".mp3"),frames)


def speech_check(folder, events, path):
    lines = sorted((e for e in events if e["type"] in SPEECH),key=lambda e:e["start"])
    if not lines:
        return {"status":"no speech"}
    engine = ROOT/"core/blender/audio"
    if not (engine/"models/ggml-base-q5_1.bin").exists() or not (engine/".whisper").exists():
        return {"status":"skipped"}
    out = folder/"heard.json"
    subprocess.run([engine/".venv/bin/python","-B",engine/"verify.py",path,out,"en"],check=True)
    tokens = lambda s: re.findall(r"\w+",s.casefold())
    expected = tokens(" ".join(e["text"] for e in lines))
    heard = tokens(" ".join(w["text"] for w in read(out)))
    return dict(status="pass" if expected==heard else "review", expected=expected, heard=heard)
