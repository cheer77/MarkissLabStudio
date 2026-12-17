import subprocess as sp, pathlib as pl,sys
D=pl.Path('../../../../temporary/cat-mouse-v3/phase102').resolve()
O=pl.Path('../../render/The Cat Has the Mouse.mp4')
def ff(*args):sp.run(['ffmpeg','-v','error','-n',*args],check=True)
take=sys.argv[2] if len(sys.argv)>2 else 'take4'
assert take.isalnum()
d=D/sys.argv[1]
d.mkdir()
ff('-i',O,'-map','0:v','-c','copy',d/'first.mp4')
(d/'list').write_text(f"file first.mp4\nduration 18\nfile ../{take}.mp4\n")
ff('-f','concat','-safe','0','-i',d/'list','-c','copy',d/'video.mp4')
ff('-i',O,'-map','0:a','-c','copy','-f','adts',d/'first.aac')
ff('-i','../../audio/combatV3master.wav','-af','atrim=start_sample=256,asetpts=PTS-STARTPTS','-c:a','aac','-b:a','256k','-f','adts',d/'second.aac')
a=(d/'second.aac').read_bytes()
head=((a[3]&3)<<11)+(a[4]<<3)+(a[5]>>5)
(d/'all.aac').write_bytes((d/'first.aac').read_bytes()+a[head:])
ff('-i',d/'video.mp4','-itsoffset','-0.021333333','-i',d/'all.aac','-map','0:v','-map','1:a','-c','copy','-bsf:a','aac_adtstoasc','-movflags','+faststart','-metadata','title=The Cat Has the Mouse',d/'full.mp4')
sp.run(['ffprobe','-v','error','-show_entries','stream=duration,start_time,nb_frames,width,height,r_frame_rate','-of','compact',d/'full.mp4'])
for stream in ['v','a']:
 def decode(file):
  return sp.check_output(['ffmpeg','-v','error','-i',file,'-t','18','-map','0:'+stream,'-f','hash','-'])
 assert decode(O)==decode(d/'full.mp4');print(stream,"prefix identical")
