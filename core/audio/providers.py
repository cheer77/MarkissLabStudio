"""Search through Openverse. Use only a CC0 file explicitly linked on its public source page."""
import html
import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path
from urllib.parse import urlencode

from .catalog import CC0, HOME, require

NOTICE = "Made using Openverse. Not endorsed or certified by Openverse."
LEGAL = CC0+"legalcode.en"
SITE = "https://freesound.org/help/tos_web/"
SOURCE = r"https://freesound\.org/people/([\w.-]+)/sounds/(\d+)/?"
CDN = r"https://cdn\.freesound\.org/previews/\d+/(\d+)_\d+-hq\.mp3"


def download(url, out, max_size=6000000):
    require(not os.getenv("MARKISS_OFFLINE"), "Offline mode")
    require(url.startswith(("https://api.openverse.org/v1/audio/?", "https://docs.openverse.org/terms_of_service"))
            or url in (LEGAL, SITE) or re.fullmatch(SOURCE,url) or re.fullmatch(CDN,url), "Unexpected host")
    subprocess.run(["curl","-q","--proto","=https","--fail","--silent","--show-error",
                    "--max-filesize",str(max_size),"--max-time","300","--connect-timeout","15",
                    "-A","MarkissLabStudio/1.0 (https://github.com/cheer77/MarkissLabStudio)",
                    "-o", out, url],check=True)


def discover(cat, query, category, seconds=0):
    hits = cat.search(query, category, seconds=seconds)
    if hits:
        return hits
    require(query.strip(), "Describe a missing sound")
    print(NOTICE, file=sys.stderr)
    with tempfile.TemporaryDirectory() as d:
        path = Path(d)/"candidates.json"
        download("https://api.openverse.org/v1/audio/?"+urlencode(
            dict(q=query,license="cc0",page_size=20)), path)
        options = []
        for x in json.loads(path.read_text())["results"]:
            source = re.fullmatch(SOURCE, x.get("foreign_landing_url") or "")
            if not source or x["license"] != "cc0" or x.get("mature") or "deleted_user" in source[1]:
                continue
            if cat.get("Freesound:"+source[2]):
                continue
            length = (x.get("duration") or 0)/1000
            if length < seconds:
                continue
            tags = [t["name"] for t in x.get("tags",[])]
            text = " ".join([x["title"],*tags]).lower()
            score = sum(w in text for w in query.lower().split()) + min(1,length/60)
            if category == "music":
                score += 2*("instrumental" in text) - 3*("vocal" in text)
            options.append(dict(score=score,title=x["title"],author=x["creator"],seconds=length,
                                original_url=x["foreign_landing_url"].rstrip("/")+"/",
                                openverse_id=x["id"], tags=tags))
        return sorted(options,key=lambda o:-o["score"])


def page_metadata(page, url):
    m = re.fullmatch(SOURCE,url)
    require(m and "deleted_user" not in m[1], "Invalid source")
    require(f'data-sound-id="{m[2]}"' in page and f'data-sound-page-url="https://freesound.org/s/{m[2]}/"' in page,
            "Source ID mismatch")
    require(re.search(r'title="Go to the full license text" href="https?://creativecommons\.org/publicdomain/zero/1\.0/"', page),
            "No primary CC0 declaration")
    file = re.search('data-static-file-url="([^"]+)"',page)
    title = re.search('name="twitter:title" content="([^"]+)"',page)
    require(file and title and re.fullmatch(CDN,file[1]) and re.fullmatch(CDN,file[1])[1] == m[2],
            "Unconfirmed public asset")
    require(f" by {m[1]}</title>" in page, "Author mismatch")
    return dict(author=m[1], title=html.unescape(title[1]), source_id=m[2], source="Freesound",
                original_url=url, media_url=file[1], license="CC0", version="1.0", license_url=CC0,
                free=True, commercial_sync=True, monetization=True, verified=True, attribution=False, credit="")


def verify_page(page, a):
    require(all(a[k] == v for k,v in page_metadata(page,a["original_url"]).items()), "Source proof mismatch")
    require({"cc0.html","source.html","website.html"}.issubset(a["evidence"]), "Missing CC0 or site terms")
    if a.get("openverse_id"):
        require("openverse.html" in a["evidence"],"Missing API terms")


def acquire(cat, request, cache=None):
    """The director reviews the artist, recording and third-party rights before requesting this URL."""
    url = request["original_url"].rstrip("/")+"/"
    m = re.fullmatch(SOURCE,url)
    require(m and request["review"].strip(), "Review source before downloading")
    old = cat.get("Freesound:"+m[2])
    if old:
        cat.check(old)
        return old
    if not cache:
        require(request.get("query","").strip(),"Supply the missing local search query")
    if request.get("query"):
        hits = cat.search(request["query"],request["category"],seconds=request.get("seconds",0))
        if hits:
            return hits[0]
    with tempfile.TemporaryDirectory(dir=HOME) as d:
        def take(file, link, limit=6000000):
            if cache:
                return cache[file]
            path = Path(d)/file
            download(link,path,limit)
            return path
        proof = {"source.html":take("source.html",url)}
        info = page_metadata(proof["source.html"].read_text(),url)
        for file,link in [("cc0.html",LEGAL),("website.html",SITE)]:
            proof[file] = take(file,link)
            expected = "CC0 1.0" if file=="cc0.html" else "Freesound Terms"
            require(expected in proof[file].read_text(), "Terms unavailable")
        if "openverse_id" in request:
            proof["openverse.html"] = take("openverse.html","https://docs.openverse.org/terms_of_service")
        path = take("track.mp3",info["media_url"],80000000)
        return cat.add(path,{**request,**info},proof)
