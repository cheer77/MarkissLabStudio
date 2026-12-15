"""Decode all effects and previews. Refresh the sound catalog."""
import json, subprocess, concurrent.futures, pathlib
P=pathlib.Path
def inspect(p):
    data=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration:stream=codec_name,width,height,r_frame_rate,sample_rate,channels,nb_frames','-of','json',p]))
    result=subprocess.run(['ffmpeg','-v','error','-xerror','-threads','2','-i',p,'-f','null','-'],capture_output=True)
    return dict(file=str(p),duration=float(data['format']['duration']),**data['streams'][0],error=result.stderr.decode() if result.returncode else '')
with concurrent.futures.ThreadPoolExecutor(4) as pool:
    sounds=list(pool.map(inspect,sorted(p for p in P('library/sounds').rglob('*') if p.suffix.lower() in ('.mp3','.wav'))))
    for s in sounds:s['file']=str(P(s['file']).relative_to('library/sounds'))
    previews=list(pool.map(inspect,sorted(P('library/animations').glob('*/preview.mp4'))))
for target,rows in [('library/sounds/catalog.json',sounds),('reports/previews.json',previews)]:
    P(target).write_text(json.dumps(rows,ensure_ascii=False,indent=2))
    print(target,len(rows),[r['file'] for r in rows if r['error']])
assert not any(r['error'] for r in sounds+previews)
assert len(previews)==len(json.loads(P('library/animations/catalog.json').read_text()))
