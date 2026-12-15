from pathlib import Path
import wave,json
a=Path('../audio')
src=Path('../../moon-switch/audio')
j=json.loads((src/'am_fenrir.json').read_text())
j['frames']=354
for p in j['phrases']:
 for k in ['start','end']:p[k]+=2.4
for c in j['cues']:c[1]+=2.4;c[2]+=2.4
(a/'am_fenrir.json').write_text(json.dumps(j))
with wave.open(str(src/'am_fenrir.wav')) as w,wave.open(str(a/'am_fenrir.wav'),'wb') as v:
 v.setparams(w.getparams());v.writeframes(bytes(int(2.4*w.getframerate())*2)+w.readframes(w.getnframes()))
