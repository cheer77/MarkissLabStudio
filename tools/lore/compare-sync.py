"""Verify every left/right sample of a two-up against decoded source clocks."""
import subprocess,sys
import numpy as np
from pathlib import Path
def decode(path,w):
    raw=subprocess.check_output(['ffmpeg','-v','error','-xerror','-i',str(path),'-vf',f'scale={w}:90:flags=area','-pix_fmt','gray','-f','rawvideo','-'])
    return np.frombuffer(raw,'u1').reshape(-1,90,w)
left,right,folder=sys.argv[1:]
src=np.concatenate([decode(v,160) for v in (left,right)],axis=2)
for k in (1,2,4):
    pair=decode(Path(folder)/f'compare-{k}.mp4',320)
    assert len(pair)==len(src)*k
    for side in [slice(0,160),slice(160,None)]:
        worst=0
        for offset in range(k):
            diff=np.abs(pair[offset::k,:,side].astype('i2')-src[:,:,side]).mean(axis=(1,2))
            worst=max(worst,diff.max())
        print(k,side,round(float(worst),3))
        if worst>4:raise ValueError('check comparison sync')

