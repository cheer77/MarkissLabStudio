"""Local asset registry. Each JSON record also survives losing the SQLite index."""
import hashlib
import json
import os
import re
import shutil
import sqlite3
import subprocess
import tempfile
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[2]
HOME = Path(os.getenv("MARKISS_AUDIO_HOME", "~/Music/MarkissLab")).expanduser().resolve()
KINDS = ("music", "sfx", "ambience", "characters", "animals")
STATES = ("Untested", "Approved", "Preferred", "Rejected")
CC0 = "https://creativecommons.org/publicdomain/zero/1.0/"
BY = "https://creativecommons.org/licenses/by/4.0/"
LIC = {"CC0": CC0, "CC BY": BY, "YouTube Audio Library": None, "Reviewed": None}
DB = HOME/"catalog.sqlite"


def require(ok, message):
    if not ok:
        raise ValueError(message)


def sha(path):
    with path.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def save(path, data):
    with tempfile.NamedTemporaryFile("w", dir=path.parent, delete=False) as f:
        json.dump(data, f, ensure_ascii=False, indent=2, allow_nan=False)
    os.replace(f.name, path)


def now():
    return datetime.now(timezone.utc).isoformat()


def project(name):
    require(re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", name), "Invalid video slug")
    path = ROOT/"temporary"/name
    require(path.resolve() == path, "No symlinked workspace")
    path.mkdir(parents=True, exist_ok=True)
    return path


def probe(path):
    return json.loads(subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", "a:0", "-show_streams", "-of", "json", path
    ]))["streams"][0]


def inspect(path):
    s = probe(path)
    require(int(s["sample_rate"]) >= 32000 and s["channels"] in (1, 2), "Low rate or unsupported layout")
    rate = int(s.get("bit_rate", 0))
    # Silence can dominate a short, variable-bitrate mono recording.
    if s["codec_name"] in ("mp3", "aac") and rate < 95000:
        require(s["channels"] == 1 and rate >= 64000 and float(s["duration"]) < 3, "Low bitrate")
        packets = json.loads(subprocess.check_output(["ffprobe","-v","error","-show_entries",
            "packet=size,duration_time","-of","json",path]))["packets"]
        require(sum(int(p["size"])*8/float(p["duration_time"]) >= 160000 for p in packets) >= 4,
                "Low transient bitrate")
    p = subprocess.run(["ffmpeg","-v","info","-xerror","-nostdin","-i",path,"-map","0:a:0",
                        "-af","volumedetect","-f","null","-"], capture_output=True, check=True, text=True)
    peak = float(re.findall(r"max_volume: (-?[\d.]+)", p.stderr)[-1])
    require(peak > -60, "Silent recording")
    return dict(duration=float(s["duration"]), format=s["codec_name"], sample_rate=int(s["sample_rate"]),
                channels=s["channels"], quality=dict(decoded=True, bitrate=rate, peak_dbfs=peak))


def policy(a):
    for field in ("source", "source_id", "title", "author", "original_url", "license_url",
                  "version", "review", "subcategory", "mood"):
        require(isinstance(a[field], str) and a[field].strip(), f"Missing {field}")
    require(a["source_id"].strip() and a.get("license") in LIC,"Missing identity or unsupported license")
    require(a["category"] in KINDS and a["status"] in STATES, "Bad category or status")
    require(isinstance(a["tags"], list) and all(isinstance(t,str) for t in a["tags"]) and 0 <= a["energy"] <= 1, "Invalid tags/energy")
    require(all(a[k] is True for k in ("free", "commercial_sync", "monetization", "verified")),
            "Unconfirmed commercial rights")
    for key in ("original_url", "license_url"):
        u = urlparse(a[key])
        require(u.scheme == "https" and u.hostname, "Missing source or terms URL")
    name = a["license"]
    require(name in LIC, "Unsupported license")
    if LIC[name]:
        require(a["license_url"] == LIC[name] and a["version"] == ("1.0" if name == "CC0" else "4.0"),
                "License/version mismatch")
    else:
        require("creativecommons.org" not in a["license_url"].lower(), "Do not relabel CC licenses")
    if a["category"]=="music" and a.get("bpm") is not None:
        require(0<a["bpm"]<=400, "Invalid tempo")
    if name == "YouTube Audio Library":
        require(urlparse(a["original_url"]).hostname in ("studio.youtube.com","www.youtube.com")
                and "audio" in a["original_url"].lower(), "YouTube Studio library imports only")
    if name == "CC BY":
        require(a["category"] == "music" and a["attribution"] is True and
                all(a[k] in a["credit"] for k in ("title", "author", "original_url", "license_url"))
                and "edit" in a["credit"].lower(), "CC BY 4.0 requires complete music credit including edits")
    else:
        require(a["attribution"] is False and not a["credit"], "Only one CC BY music credit permitted")


class Catalog:
    def __init__(self, rebuild=False):
        require(not HOME.is_relative_to(ROOT), "Keep recordings outside the repository")
        for d in (*KINDS, "licenses"):
            (HOME/d).mkdir(parents=True, exist_ok=True)
        if rebuild and DB.exists():
            DB.rename(DB.parent/f"catalog-{datetime.now():%Y%m%d-%H%M%S-%f}.bak")
        fresh = not DB.exists()
        self.db = sqlite3.connect(DB, timeout=15)
        self.db.execute("CREATE TABLE IF NOT EXISTS assets(id TEXT PRIMARY KEY, source TEXT UNIQUE, data TEXT)")
        if fresh:
            for path in sorted((HOME/"licenses").glob("*/record.json")):
                a = read(path)
                require(a["id"] == path.parent.name, "Wrong record directory")
                self.store(a, mirror=False)

    def store(self, a, mirror=True):
        with self.db:
            self.db.execute("INSERT INTO assets VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data",
                            (a["id"], a["source"]+":"+a["source_id"], json.dumps(a)))
            if mirror:
                save(HOME/"licenses"/a["id"]/"record.json", a)

    def all(self):
        return [json.loads(x[0]) for x in self.db.execute("SELECT data FROM assets ORDER BY id")]

    def get(self, key):
        row = self.db.execute("SELECT data FROM assets WHERE id=? OR source=?", (key,key)).fetchone()
        return json.loads(row[0]) if row else None

    def check(self, a, playback=True):
        require(a, "Unknown asset")
        policy(a)
        if playback:
            require(a["status"] != "Rejected", f"Rejected: {a['title']}")
        path = HOME/a["path"]
        require(path.resolve().is_relative_to(HOME) and path.is_file() and sha(path) == a["sha256"]
                and a["id"] == a["sha256"][:16], f"Missing or modified audio {path}")
        proof = HOME/"licenses"/a["id"]
        require(read(proof/"record.json") == a and a["evidence"], "Missing or inconsistent record")
        for file, digest in a["evidence"].items():
            require(Path(file).name == file and sha(proof/file) == digest, f"Bad license evidence for {path}")
        if a["source"] == "Freesound":
            from .providers import verify_page
            verify_page((proof/"source.html").read_text(), a)
        else:
            require(len(set(a["evidence"].values()))>=2, "Missing source or terms evidence")
        return path

    def add(self, path, metadata, evidence):
        digest = sha(path)
        key = digest[:16]
        a = dict(metadata, id=key, sha256=digest, downloaded=now(), status="Untested",
                 rating=None, history=[], evidence={})
        a.setdefault("bpm", None)
        policy(a)
        old = self.get(key) or self.get(a["source"]+":"+a["source_id"])
        if old:
            require(old["sha256"] == digest, "Changed upstream file, review before replacing")
            if not (HOME/old["path"]).exists():
                shutil.copyfile(path, HOME/old["path"])
            self.check(old)
            return old
        require(evidence and all(p.stat().st_size > 32 for p in evidence.values()), "Source proof required")
        ext = path.suffix.lower()
        require(ext in (".mp3",".wav",".aif",".aiff",".flac",".ogg",".m4a",".opus"), "Audio only")
        a.update(inspect(path))
        a["path"] = str(Path(a["category"])/(key+ext))
        if a["category"] == "music" and not a["bpm"]:
            from .mixing import tempo
            a["bpm"] = tempo(path)
            a["bpm_estimated"] = True
        proof = HOME/"licenses"/key
        proof.mkdir(exist_ok=True)
        for file, src in evidence.items():
            require(Path(file).name == file and file != "record.json", "Bad proof filename")
            shutil.copyfile(src, proof/file)
            a["evidence"][file] = sha(proof/file)
        shutil.copyfile(path, HOME/a["path"])
        self.store(a)
        self.check(a)
        return a

    def prefer(self, key, status, rating, note):
        a = self.get(key)
        if a:
            a.update(status=status, rating=rating, note=note)
            self.store(a)
        else:
            require(key.startswith(("direction:", "voice:", "music:", "ambience:", "sfx:")), "Unknown ID")
            path = HOME/"preferences.json"
            prefs = read(path) if path.exists() else {}
            prefs[key] = dict(status=status, rating=rating, note=note, date=now())
            save(path, prefs)

    def preferences(self):
        path = HOME/"preferences.json"
        return read(path) if path.exists() else {}

    def search(self, query="", category=None, mood="", energy=None, bpm=None, seconds=0, video=None):
        words = set(query.casefold().split())
        hits = []
        prefs = self.preferences()
        for a in self.all():
            if a["status"] == "Rejected" or (category and a["category"] != category):
                continue
            desc = " ".join([a["title"],a["author"],a["subcategory"],a["mood"],*a["tags"]]).casefold()
            if not all(word in desc for word in words) or a["duration"] < seconds:
                continue
            if mood and mood.casefold() not in desc:
                continue
            try:
                self.check(a)
            except (OSError,ValueError):
                continue
            use = sum(h["video"] != video for h in a["history"])
            score = {"Preferred":6,"Approved":3,"Untested":0}[a["status"]] + (a["rating"] or 0)
            pref = prefs.get(a["category"]+":"+a["subcategory"],{})
            if pref.get("status") == "Rejected":
                continue
            score += {"Approved":2, "Preferred":5}.get(pref.get("status"),0)
            score -= min(12,use*3) if a["category"] == "music" else 0
            if energy is not None:
                score -= abs(energy-a["energy"])*8
            if bpm:
                score -= abs(bpm-(a.get("bpm") or 0))/10
            score += min(2, a["quality"]["bitrate"]/128000)
            rank = ("CC0","YouTube Audio Library","Reviewed","CC BY").index(a["license"])
            hits.append((rank,-score,a["id"],a))
        return [v[-1] for v in sorted(hits)]
