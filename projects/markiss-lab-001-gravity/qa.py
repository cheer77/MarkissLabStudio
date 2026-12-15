import numpy as np,subprocess as sp,json
f='../../results/markiss-lab-001-gravity-v1.mp4'
def audio(path):
 return np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i',path,'-ac','1','-ar','8000','-f','f32le','-']),'<f4')
a,b=audio(f),audio('audio/master-voice.wav')
for t in range(0,45,5):
 x,y=[v[t*8000:(t+5)*8000] for v in [a,b]]
 delay=np.argmax(np.correlate(x,y[800:-800],'valid'))-800
 print(t,delay/8,'ms',round(np.corrcoef(x,y)[0,1],3))
p=sp.Popen(['ffmpeg','-v','error','-xerror','-i',f,'-vf','scale=108:192,format=gray','-f','rawvideo','-'],stdout=sp.PIPE)
frames=np.frombuffer(p.communicate()[0],np.uint8).reshape(-1,192,108)
assert p.returncode==0 and len(frames)==1575
diff=np.mean(abs(np.diff(frames.astype('int16'),axis=0)),axis=(1,2))
print('frames',len(frames),'duplicates',sum(diff==0),'darkest',frames.mean(axis=(1,2)).min(),'max delta',diff.max(),'frame',diff.argmax())
lines=json.load(open('audio/master-voice.json'))['lines']
times=[w['start'] for l in lines for w in l['words']]
assert times==sorted(times) and times[-1]<45
print(len(times),'word cues')
sp.run(['ffmpeg','-y','-v','error','-i',f,'-vf','fps=1,scale=120:214,tile=9x5','-frames:v','1','-q:v','2','work/final.jpg'],check=True)
