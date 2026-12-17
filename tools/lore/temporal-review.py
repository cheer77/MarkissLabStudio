"""Decode and compare in camera-compensated coordinates. Requires FFmpeg and numpy."""
import subprocess,json,sys
from pathlib import Path
import numpy as np

def track(frames, camera):
    a,b,x,y=camera
    for i in range(frames):
        t=i/max(1,frames-1)
        yield a+(b-a)*t*t*(3-2*t),x/4,y/4

def sample(img,ratio,x,y):
    # Bilinear sample of neighbour in the coordinate system of current frame.
    def axis(n,anchor):
        g=(np.arange(n)+.5-anchor)*ratio+anchor-.5
        z=np.clip(g,0,n-1.00001)
        ix=z.astype(int)
        return ix,z-ix
    c,u=axis(480,x)
    r,v=axis(270,y)
    tmp=img[:,c]*(1-u)+img[:,c+1]*u
    return tmp[r]*(1-v[:,None])+tmp[r+1]*v[:,None]

def tile(diff):
    blocks=diff[5:265,10:470].reshape(13,20,23,20).mean(axis=(1,3))
    j,i=np.unravel_index(blocks.argmax(),blocks.shape)
    return [round(float(blocks[j,i]),3),int(i*80+40),int(j*80+20)]

def review(video,config,motion):
    p=json.loads(Path(config).read_text())
    rows=json.loads(Path(motion).read_text())['table']
    cmd=['ffmpeg','-v','error','-xerror','-i',video,'-an','-vf','scale=480:270','-pix_fmt','gray','-f','rawvideo','-']
    proc=subprocess.Popen(cmd,stdout=subprocess.PIPE)
    data=[]
    for index,s in enumerate(p['shots']):
        cams=list(track(s['frames'],s['camera']))
        images=[np.frombuffer(proc.stdout.read(480*270),dtype=np.uint8).reshape(270,480).astype('f') for _ in cams]
        for j,(z,x,y) in enumerate(cams):
            frame=len(data)
            cur=images[j]
            prev=sample(images[j-1],cams[j-1][0]/z,x,y) if j else cur
            nxt=sample(images[j+1],cams[j+1][0]/z,x,y) if j+1<len(cams) else cur
            delta=np.abs(cur-prev)
            # Single-frame excursion outside the two adjacent intensities.
            spike=np.maximum(0,np.minimum(np.abs(cur-prev),np.abs(cur-nxt))*((cur-prev)*(cur-nxt)>0))
            light=any(abs(j-c[3])<=2*c[4] for c in s.get('lights',[])) or bool(s.get('approach'))
            actors=[r for r in rows if r['frame']==frame]
            warnings=[w for r in actors for w in r['warnings']]
            worst=tile(spike)
            if worst[0]>18 and not light and not any(r.get('accent') for r in actors):
                warnings.append('local transient')
            data.append(dict(frame=frame,shot=index,cut=j==0,zoom=round(z,5),light=light,
                cels=[r['id'] for r in actors],mad=round(float(delta.mean()),4),
                local=tile(delta),spike=worst,warnings=warnings))
    assert not proc.stdout.read(1) and proc.wait()==0 and len(data)==p['frames']
    return data

if __name__=='__main__':
    data=review(*sys.argv[1:4])
    Path(sys.argv[4]).write_text(json.dumps(data,indent=1))
    print(len(data),'frames',sorted([(r['mad'],r['frame']) for r in data if not r['cut']],reverse=True)[:5])
