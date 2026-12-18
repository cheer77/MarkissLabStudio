"""Turn the director's scene beats into explicit, checkable 1-based frame ranges."""
import math

from .catalog import HOME, ROOT, Catalog, now, read, require, save, sha
from .mixing import BUSES, SPEECH, combine, speech_check

DEFAULT_DB = dict(music=-12, dialogue=-6, narration=-6, characters=-10, sfx=-9, ambience=-20)
STYLE = {"Pip":1.04,"Kit":.90,"Markiss":.76,"Ember":1.12}


def sections(events, frames):
    groups = {k:[] for k in (*BUSES,"contacts","no_music")}
    for e in sorted(events,key=lambda e:e["start"]):
        groups[e["type"]].append([e["start"],e["end"],e["id"]])
        if e["binding"]["kind"]=="contact":
            groups["contacts"].append([e["binding"]["frame"],e["id"]])
    cursor = 1
    for start,end,_ in groups["music"]:
        if cursor < start:
            groups["no_music"].append([cursor,start-1])
        cursor = max(cursor,end+1)
    if cursor <= frames:
        groups["no_music"].append([cursor,frames])
    return groups


def scene_file(folder):
    source = ROOT/"projects"/folder.name/"scene.json"
    return source if source.is_file() else folder/"scene.json"


def cue(cat, c, start, end, used, name):
    k = c["type"]
    duration = (end-start+1)/60
    if "asset_id" in c:
        a = cat.get(c["asset_id"])
        require(a, "Unknown recording")
        candidates = [a]
    else:
        query = c.get("query","")
        require(query or c.get("mood"), "Select a sound by query, mood or ID")
        candidates = cat.search(query,c.get("category", "characters" if k in SPEECH else k),
                                c.get("mood",""),c.get("energy"),c.get("bpm"),
                                duration+c.get("offset",0),name)
        require(candidates, f"No suitable local asset for {query}. Run audio find and review candidates")
        a = min(candidates,key=lambda x:(x["license"]=="CC BY", used.count(x["id"])))
    used.append(a["id"])
    subject = c.get("subject","environment")
    physical = {key:c.get(key,1) for key in ("mass","speed","force","size")}
    scale = math.prod(physical.values())**.18 if k in ("sfx","characters") else 1
    intensity = c.get("intensity",min(1.6,scale*STYLE.get(subject,1)))
    pan = c.get("pan",0)
    fade = min(.005,duration/3)
    binding = dict(kind="contact" if c.get("contact") is not None else "marker" if c.get("marker") else "frame",
                   frame=start+c.get("lead_frames",0), marker=c.get("marker"), contact=c.get("contact"))
    return dict(id=c.get("id",f"cue-{len(used):04}"), scene=c.get("scene",1),start=start,end=end,
                type=k,subject=subject,description=c["description"],material=c.get("material","air"),
                asset_id=a["id"],alternatives=[m["id"] for m in candidates if m!=a][:4],
                volume_db=c.get("volume_db",DEFAULT_DB[k]),pan=pan,pan_end=c.get("pan_end",pan),
                distance=c.get("distance",1),intensity=intensity,physics=physical,offset=c.get("offset",0),
                fade_in=c.get("fade_in",fade),fade_out=c.get("fade_out",fade),mood=c.get("mood",a["mood"]),
                binding=binding,priority=c.get("priority",5),acoustics=c.get("acoustics","outside"),
                automation=c.get("automation",[]),text=c.get("text",""),
                highpass_hz=c.get("highpass_hz",35))


def create(cat, folder, spec):
    src = scene_file(folder)
    scene = read(src) if src.is_file() else {}
    markers = {title:f for f,title in scene.get("markers",[]) }
    contacts = scene.get("contacts",[])
    used,events = [],[]
    for c in spec["cues"]:
        if "contact" in c:
            require(type(c["contact"]) is int and c["contact"]>=0,"Contact index")
            frame = contacts[c["contact"]]["frames"][0]
        elif "marker" in c:
            frame = markers.get(c["marker"],c.get("start"))
        else:
            frame = c["start"]
        start = frame-c.get("lead_frames",0)
        end = start+c["length"]-1 if "length" in c else c["end"]
        events.append(cue(cat,c,start,end,used,folder.name))
    frames = scene.get("frames",spec.get("frames"))
    plan = dict(version=1, video=folder.name, fps=60, frames=frames, events=events,
                scene_sha256=sha(src) if scene else None, sections=sections(events,frames),
                pauses=spec.get("pauses",[]),youtube=spec.get("youtube",{}))
    validate(cat,folder,plan)
    save(folder/"audio-plan.json",plan)
    return plan


def validate(cat,folder,plan):
    events, frames = plan["events"],plan["frames"]
    require(plan["version"]==1 and plan["fps"]==60 and plan["video"]==folder.name and
            type(frames) is int and frames>0 and events,"Wrong plan or empty timeline")
    src = scene_file(folder)
    if src.is_file():
        require(sha(src)==plan["scene_sha256"] and read(src)["frames"]==frames,"Scene changed. Replan")
    elif plan["scene_sha256"]:
        raise ValueError("Missing source timeline")
    prefs = cat.preferences()
    require(prefs.get("direction:"+folder.name,{}).get("status")!="Rejected", "Rejected direction")
    assets,ids = {},set()
    for e in events:
        k, key, start, end = e["type"],e["asset_id"],e["start"],e["end"]
        require(k in BUSES and e["id"] and e["id"] not in ids, "Bad bus or duplicate cue")
        ids.add(e["id"])
        require(all(type(v) is int for v in (start,end,e["scene"])) and 1<=start<=end<=frames and
                e["scene"]>=1, "Invalid frame range")
        require(all(isinstance(e[v],str) and e[v].strip() for v in ("subject","description","material","mood")),
                "Missing direction")
        require(-80<=e["volume_db"]<=6 and -1<=e["pan"]<=1 and -1<=e["pan_end"]<=1
                and 0<e["intensity"]<=2 and 0<e["distance"]<=10000 and 0<=e["priority"]<=10
                and all(0<e["physics"][p]<=1e6 for p in ("mass","force","size","speed"))
                and e["acoustics"] in ("outside","room","hall","cave"),"Invalid mix parameters")
        require(isinstance(e.get("highpass_hz",35),(int,float)) and 20<=e.get("highpass_hz",35)<=1200,
                "Invalid highpass frequency")
        duration = (end-start+1)/60
        require(0<=e["fade_in"] and 0<=e["fade_out"] and e["fade_in"]+e["fade_out"]<=duration+.00001,
                f"Invalid fades {e['id']}")
        last = -1
        for t,db in e["automation"]:
            require(last<t<=duration and t>=0 and -80<=db<=12,"Bad gain curve")
            last=t
        b = e["binding"]
        require(b["kind"] in ("frame","marker","contact") and type(b["frame"]) is int and
                start<=b["frame"]<=end,"Invalid binding")
        if b["kind"]=="marker":
            require(b["marker"], "Missing marker")
            if src.is_file():
                require([b["frame"],b["marker"]] in read(src).get("markers",[]),"Marker moved")
        if b["kind"]=="contact":
            require(type(b["contact"]) is int and b["contact"]>=0 and src.is_file() and
                    read(src)["contacts"][b["contact"]]["frames"][0]==b["frame"], "Contact frame changed")
        if key not in assets:
            assets[key] = cat.get(key)
            cat.check(assets[key])
        a = assets[key]
        require(prefs.get(a["category"]+":"+a["subcategory"],{}).get("status")!="Rejected",
                "Rejected style")
        require((k=="music")== (a["category"]=="music"), "Music must stay on the music bus")
        if k in SPEECH:
            require(prefs.get("voice:"+e["subject"],{}).get("status")!="Rejected","Rejected voice")
            require(e["text"].strip() and a["category"]=="characters","Expected approved dialogue source and script")
        if e["subject"]=="Markiss" and k=="characters":
            require(a["category"]=="animals" and "cat" in a["subcategory"].lower(),"Use real cat recordings")
        require(0<=e["offset"] and e["offset"]+duration<=a["duration"]+.001, f"Short recording {e['id']}")
    require(sum(a["attribution"] for a in assets.values())<=1,"More than one music credit")
    require(plan["sections"]==sections(events,frames), "Stale plan sections")
    require(plan["sections"]["no_music"], "Provide space without music")
    for p in plan["pauses"]:
        require(p["type"] in ("comic","silence","music_stop") and 1<=p["start"]<=p["end"]<=frames,
                "Invalid pause")
        for e in events:
            if p["type"]=="silence" or e["type"]=="music":
                require(e["start"]>p["end"] or e["end"]<p["start"],"Cue inside pause")
    return assets


def manifests(folder, assets):
    save(folder/"licenses.json",list(assets.values()))
    save(folder/"sources.json",[{k:a[k] for k in ("id","title","author","source","source_id","original_url",
                                                   "category","path","sha256")} for a in assets.values()])


def youtube(plan,assets):
    meta = plan["youtube"]
    require(all(meta.get(k) for k in ("title","description","hashtags")) and
            isinstance(meta["hashtags"],list) and all(t.startswith("#") for t in meta["hashtags"]),
            "Supply English publication copy")
    require(not any(term in str(meta).lower() for term in ("music credits", "http://", "https://", *assets)),
            "Keep technical details and credits out of the promotional copy")
    credits = [a["credit"] for a in assets.values() if a["attribution"]]
    return "\n\n".join([meta["title"],meta["description"]," ".join(meta["hashtags"])]
                       + (["Music Credits",*credits] if credits else []))+"\n"


def mix(cat,folder,name="master",extra=None):
    path = folder/"audio-plan.json"
    digest = sha(path)
    plan = read(path)
    assets = validate(cat,folder,plan)
    stats = combine(folder,plan,assets,name)
    wav = folder/(name+".wav")
    speech = speech_check(folder,plan["events"],wav)
    require(sha(path)==digest,"Plan changed during mix")
    manifests(folder, {**assets,**(extra or {})})
    receipt = dict(plan=digest,master=wav.name,sha256=sha(wav),qc=stats,speech=speech,
                   rights={k:a["evidence"] for k,a in assets.items()})
    save(folder/"audio-mix.json",receipt)
    for a in assets.values():
        if not any(h["video"]==folder.name and h["plan"]==digest for h in a["history"]):
            a["history"].append(dict(video=folder.name,plan=digest,used=now()))
            cat.store(a)
    return receipt


def preflight(folder,final):
    path = folder/"audio-plan.json"
    if not path.exists():
        require(not (folder/"audio-mix.json").exists(), "Missing audio plan")
        return None,None
    plan = read(path)
    assets = validate(Catalog(),folder,plan)
    receipt = read(folder/"audio-mix.json")
    wav = folder/"master.wav"
    require(receipt["plan"]==sha(path) and receipt["master"]==wav.name and
            receipt["sha256"]==sha(wav) and receipt["rights"]=={k:a["evidence"] for k,a in assets.items()},
            "Remix required")
    require(receipt["qc"]["master.wav"]["sha256"] == receipt["sha256"]
            and receipt["qc"]["master.wav"]["samples"] == plan["frames"]*800,"Stale audio QC")
    if final:
        require(receipt["speech"]["status"]!="review","Review speech intelligibility")
    return dict(plan=receipt["plan"],master=receipt["sha256"]), youtube(plan,assets) if final else None
