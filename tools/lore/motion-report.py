"""Aggregate independently per film. Retain the frame and track tables as evidence."""
import json,sys,csv
from pathlib import Path
import numpy as np

def stats(v):
    if not v:return None
    return dict(count=len(v),mean=round(float(np.mean(v)),3),p95=round(float(np.percentile(v,95)),3),max=round(float(max(v)),3))
def summary(video,tracks):
    v=[r for r in video if not r['cut']]
    t=tracks['table']
    changes=[r for r in t if r['still']==1 and not r['cut']]
    result={'celIds':len(tracks['observations']),'longest':max(r['still'] for r in t),
        'flags':sum(bool(r['warnings']) for r in t),'changes':len(changes),
        'mad':stats([r['mad'] for r in v]),'transient':stats([r['spike'][0] for r in v if not r['light']]),
        'flip':stats([r['contourReturn']*100 for r in changes]),
        'outline':stats([r['silhouette']*100 for r in changes]),
        'object':stats([abs(r['sizesDelta']['objectWidth'])*100 for r in t if 'objectWidth' in r['sizesDelta']]),
        'grip':stats([r['errors']['hand'] for r in t if 'hand' in r['errors']]),
        'gaps':stats([s['gap'] for r in t for s in r['gaps']])}
    for k in ['hand','ear','shoulder','foot','neck','chin','eye','axis','sole']:
        result[k]=stats([r['motion'][k]['delta'] for r in changes if k in r['motion']])
    return result

def report(path):
    def read(stem):return json.loads((path/(stem+'.json')).read_text())
    out={}
    for version,source in [('093','control'),('094','motion')]:
        v,t=read('video'+version),read(source)
        out[version]=summary(v,t)
        with (path/('frames-'+version+'.csv')).open('w',newline='') as f:
            writer=csv.writer(f)
            writer.writerow(['frame','shot','cels','cut','light','MAD','peak tile','transient','signals'])
            for r in v:
                writer.writerow([r['frame'],r['shot'],' '.join(r['cels']),int(r['cut']),int(r['light']),r['mad'],*map(str,[r['local'],r['spike']]),', '.join(r['warnings'])])
    (path/'summary.json').write_text(json.dumps(out,indent=2))
    for k in out['093']:
        print(k,*[list(row[k].values())[1:] if isinstance(row[k],dict) else row[k] for row in out.values()])
if __name__=='__main__':report(Path(sys.argv[1]))
