"""Local sound department. Audio creation is always separate from animation rendering."""
import argparse
import json
import subprocess
import os
from pathlib import Path
import sys

from .catalog import Catalog, STATES, KINDS, project, read, require, save, sha
from .direction import create, mix, validate, cue
from .mixing import combine, measure
from .providers import discover, acquire


def preview(cat,folder,entries):
    items, events, used, frame = {}, [], [], 1
    lines = ["# Markiss Lab · Private listening copy", "",
             "Укажите номер фрагмента и оценку. Время дано от начала MP3.", "",
             "| № | Начало | Фрагмент | Автор | ID |","|---:|---|---|---|---|"]
    for i,entry in enumerate(entries,1):
        a = cat.get(entry["asset_id"])
        cat.check(a)
        require(a["license"]=="CC0","Private sampler accepts only CC0")
        items[a["id"]] = a
        n = entry["length"]
        k = a["category"] if a["category"]!="animals" else "characters"
        events.append(cue(cat,dict(entry,type=k,description=a["title"],volume_db=-9 if k=="music" else -7,
                                   fade_in=.18 if k=="music" else .004,fade_out=min(.4 if k=="music" else .06,n/180)),
                          frame,frame+n-1,used,folder.name))
        seconds = (frame-1)/60
        title = a["title"].replace("|","/")
        lines.append(f"| {i} | {int(seconds//60):02}:{seconds%60:05.2f} | {title} | {a['author']} | {a['id']} |")
        frame += n + (48 if k=="music" else 32)
    stats = combine(folder,dict(frames=frame-1,events=events),items,"audio-library-preview",False)
    (folder/"audio-library-tracklist.md").write_text("\n".join(lines)+"\n")
    save(folder/"preview-qc.json",stats)
    return items


def parser():
    p = argparse.ArgumentParser(description=__doc__,prog="studio.py audio")
    p.add_argument("--offline",action="store_true")
    sub = p.add_subparsers(dest="action",required=True)
    for k in ("list","preferences","verify","reindex"):
        sub.add_parser(k)
    for k in ("search","find"):
        q = sub.add_parser(k)
        q.add_argument("query")
        q.add_argument("--category",choices=KINDS)
        q.add_argument("--seconds",type=float,default=0)
        if k=="search":
            q.add_argument("--bpm",type=float)
            q.add_argument("--energy",type=float)
            q.add_argument("--mood",default="")
    q = sub.add_parser("fetch")
    q.add_argument("request",type=Path)
    q = sub.add_parser("import")
    q.add_argument("file",type=Path)
    q.add_argument("metadata",type=Path)
    q.add_argument("proof",nargs="+",type=Path)
    q = sub.add_parser("rate")
    q.add_argument("key")
    q.add_argument("status",choices=STATES)
    q.add_argument("--rating",type=int,choices=range(1,6))
    q.add_argument("--note",default="")
    for k in ("plan","mix","check","licenses","demo"):
        q = sub.add_parser(k)
        q.add_argument("name")
        if k=="plan":
            q.add_argument("cues",type=Path)
    q = sub.add_parser("qc")
    q.add_argument("file",type=Path)
    return p


def main(args):
    opts = parser().parse_args(args)
    if opts.offline:
        os.environ["MARKISS_OFFLINE"]="1"
    action = opts.action
    if action=="qc":
        return measure(opts.file)
    cat = Catalog(action=="reindex")
    if action=="preferences":
        return dict(decisions=cat.preferences(),
                    assets={a["id"]:[a["status"],a["rating"],a.get("note")] for a in cat.all()
                            if a["status"]!="Untested" or a["rating"]})
    if action in ("list","search","find"):
        if action=="find":
            rows = discover(cat,opts.query,opts.category,opts.seconds)
        elif action=="search":
            rows = cat.search(opts.query,opts.category,opts.mood,opts.energy,opts.bpm,opts.seconds)
        else:
            rows = cat.all()
        return [{k:a[k] for k in ("id","title","category","subcategory","mood","energy","bpm","duration",
                                "author","status","rating","tags","history","license","path")} if "id" in a
                else a for a in rows]
    if action=="rate":
        return cat.prefer(opts.key,opts.status,opts.rating,opts.note)
    if action in ("reindex","verify"):
        problems = []
        for a in cat.all():
            try:
                cat.check(a,playback=False)
            except (OSError,ValueError,KeyError) as err:
                problems.append([a["id"],str(err)])
        require(not problems,str(problems))
        return {"verified":len(cat.all())}
    if action=="import":
        meta = read(opts.metadata)
        require(meta["source"]!="Freesound","Use verified source acquisition")
        evidence = {p.name:p for p in opts.proof}
        require(len(evidence)>=2 and len({sha(p) for p in opts.proof})>=2,
                "Preserve both the original listing and the license terms")
        return cat.add(opts.file,meta,evidence)
    if action=="fetch":
        return acquire(cat,read(opts.request))
    folder = project(opts.name)
    if action=="plan":
        return create(cat,folder,read(opts.cues))
    if action=="demo":
        items = preview(cat,folder,read(folder/"preview.json"))
        return mix(cat,folder,"sound-design-test",items)
    if action=="mix":
        return mix(cat,folder)
    plan = read(folder/"audio-plan.json")
    assets = validate(cat,folder,plan)
    if action=="licenses":
        return {"verified":len(assets),"credits":[a["credit"] for a in assets.values() if a["attribution"]]}
    receipt = read(folder/"audio-mix.json")
    require(receipt["plan"]==sha(folder/"audio-plan.json") and
            receipt["rights"]=={k:a["evidence"] for k,a in assets.items()},"Plan or license changed")
    for filename, data in receipt["qc"].items():
        require(Path(filename).name==filename and measure(folder/filename,plan["frames"]/60)==data,"Mix changed")
    return receipt


def entry():
    try:
        result = main(sys.argv[2:])
        if result is not None:
            print(json.dumps(result,ensure_ascii=False,indent=2))
    except (ValueError,KeyError,OSError,subprocess.CalledProcessError,IndexError,TypeError) as exc:
        sys.exit(f"Audio error: {exc}")
