"""Markiss Lab Studio • Blender V3. Draft by default."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
import sys

ROOT = Path(__file__).resolve().parent
CORE = ROOT / "core/blender"
BLENDER = os.getenv("BLENDER") or shutil.which("blender") or "/Applications/Blender.app/Contents/MacOS/Blender"
APPROVAL = "Окей, это финал"


def sha(path):
    with path.open("rb") as file:
        return hashlib.file_digest(file, "sha256").hexdigest()


def run(work, *command):
    with (work/"studio.log").open("a") as log:
        proc = subprocess.run(command, cwd=work, stdout=log, stderr=subprocess.STDOUT)
    if proc.returncode:
        raise SystemExit(f"Command failed. See {work/'studio.log'}")


def build(name, folder):
    spec = ROOT/"projects"/name/"scene.json"
    if not spec.exists():
        spec = folder/"scene.json"
    if not spec.is_file() or json.loads(spec.read_text())["name"] != name:
        raise SystemExit("Missing or mismatched scene.json")
    work = Path(tempfile.mkdtemp(dir=folder, prefix="build-"))
    scene = work/"scene.blend"
    run(work, BLENDER, "-b", "--factory-startup", "--python-exit-code", "1",
        "-P", CORE/"assemble.py", "--", spec, scene)
    return scene


def encode(work, name, final):
    info = json.loads((work/"render.json").read_text())
    count = info["frames"]
    if len(list((work/"frames").glob("f*.png"))) != count:
        raise SystemExit("Incomplete frame sequence")
    movie = work/f"{name}.mp4"
    cmd = ["ffmpeg", "-v", "error", "-n", "-framerate", "60", "-start_number",
           str(info["start"]), "-i", work/"frames/f%06d.png"]
    if info["audio"]:
        cmd += ["-i", work/"mix.wav", "-af", f"apad,atrim=end_sample={count*800}",
                "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-ac", "2"]
    cmd += ["-c:v", "libx264", "-crf", "16" if final else "19",
            "-preset", "slow" if final else "veryfast", "-pix_fmt", "yuv420p",
            "-vf", "scale=out_color_matrix=bt709", "-colorspace", "bt709",
            "-color_trc", "bt709", "-color_primaries", "bt709", "-movflags", "+faststart", movie]
    run(work, *cmd)
    run(work, "ffmpeg", "-v", "error", "-xerror", "-i", movie, "-f", "null", "-")
    probe = subprocess.check_output(["ffprobe", "-v", "error", "-show_streams", "-of", "json", movie])
    (work/"probe.json").write_bytes(probe)
    streams = json.loads(probe)["streams"]
    v = streams[0]
    size = (1920,1080) if final else (960,540)
    if ((v["width"],v["height"]) != size or v["codec_name"] != "h264" or
            v["avg_frame_rate"] != "60/1" or int(v["nb_frames"]) != count or
            any(abs(float(t["duration"])-count/60) > .001 for t in streams)):
        raise SystemExit("Invalid video or duration")
    if info["audio"] and (len(streams)!=2 or streams[1]["codec_name"]!="aac"
                          or streams[1]["sample_rate"]!="48000"):
        raise SystemExit("Invalid audio")
    if info["audio"]:
        from core.audio.mixing import measure
        qc = measure(movie, count/60)
        (work/"aac-qc.json").write_text(json.dumps(qc, indent=2))
    return movie


def main():
    parser = argparse.ArgumentParser(description=__doc__, epilog="Audio tools: python3 studio.py audio --help")
    parser.add_argument("name")
    parser.add_argument("--build", action="store_true", help="compile animation-plan.json and render")
    parser.add_argument("--legacy-build", action="store_true", help="import a pre-plan V3 scene.json")
    parser.add_argument("--scene", type=Path, help="existing local .blend")
    parser.add_argument("--final", metavar="APPROVAL")
    args = parser.parse_args()
    name = args.name
    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", name):
        parser.error("Use a lowercase video slug")
    if args.legacy_build and (args.build or args.scene or args.final is not None):
        parser.error("Use --legacy-build on its own")
    final = args.final is not None
    if final and (args.final != APPROVAL or args.build or args.scene):
        parser.error("Final requires explicit approval of the last draft scene")
    if args.build and args.scene:
        parser.error("Choose either --build or --scene")
    folder = ROOT/"temporary"/name
    result = ROOT/"results"/name
    for path in (folder, result):
        if path.resolve() != path:
            parser.error("Symlinked output folders are not supported")
    for kind in ("projects", "temporary", "results"):
        (ROOT/kind).mkdir(exist_ok=True)
    folder.mkdir(parents=True, exist_ok=True)
    receipt = folder/"draft.json"
    if args.build:
        from core.blender.motion.plan import compile_plan
        if not (folder/"animation-plan.json").is_file():
            parser.error("Provide temporary/<name>/animation-plan.json for prompt builds. Existing .blend files use --scene")
        if (ROOT/"projects"/name/"scene.json").exists():
            parser.error("Preserve the authored scene.json. Build the new plan under a distinct name")
        audio_python()
        spec = compile_plan(folder)
        if spec["sound"]:
            from core.audio.cli import main as audio_command
            cues = folder/"cues.json"
            if not cues.is_file():
                parser.error("Provide marker-based cues.json")
            if any(not c.get("marker") or "start" in c or "contact" in c
                   for c in json.loads(cues.read_text())["cues"]):
                parser.error("Planned animation requires sound cues bound to timeline markers")
            for command in (["plan",name,str(cues)],["mix",name],["licenses",name],["check",name]):
                audio_command(["--offline",*command])
    sound = publication = None
    if (folder/"audio-plan.json").exists() or (folder/"audio-mix.json").exists():
        audio_python()
        from core.audio.direction import preflight
        sound, publication = preflight(folder, final)
    elif final:
        meta = ROOT/"projects"/name/"youtube.json"
        if not meta.is_file():
            parser.error("Provide English publication copy in youtube.json for a silent release")
        audio_python()
        from core.audio.direction import youtube
        publication = youtube({"youtube":json.loads(meta.read_text())}, {})

    if final:
        if name in ("core-validation","audio-library-test"):
            parser.error("Validation is draft-only")
        if result.exists() and any(result.iterdir()):
            parser.error("Protected result already exists")
        if not receipt.is_file():
            parser.error("Render a draft first")
        draft = json.loads(receipt.read_text())
        scene = ROOT/draft["source"]
    elif args.build or args.legacy_build:
        if args.legacy_build:
            from core.blender.motion.catalog import allowed, catalog
            path = ROOT/"projects"/name/"scene.json"
            if not path.exists():
                path = folder/"scene.json"
            legacy = json.loads(path.read_text())
            if legacy.get("animation") or (folder/"animation-plan.json").exists():
                parser.error("Use --build for planned scenes")
            index = catalog()
            for actor in legacy["actors"]:
                for action in actor["actions"]:
                    if "clip" in action:
                        allowed(index[action["clip"]])
        scene = build(name, folder)
    else:
        scene = args.scene or ROOT/"projects"/name/"scene.blend"
        if not args.scene and not scene.exists():
            scene = folder/"scene.blend"
            if not scene.exists() and receipt.is_file():
                scene = ROOT/json.loads(receipt.read_text())["source"]
    scene = scene.resolve()
    if (scene.suffix != ".blend" or not scene.is_file() or
            not any(scene.is_relative_to(p) for p in (folder,ROOT/"projects"/name))):
        parser.error("Expected a .blend inside this video's project or temporary folder")
    identity = dict(source=str(scene.relative_to(ROOT)), sha256=sha(scene), sound=sound)
    preview = folder/f"{name}.mp4"
    if final and (draft.get("sound") != sound or draft["sha256"] != identity["sha256"] or not preview.is_file()
                  or draft["video_sha256"] != sha(preview)):
        parser.error("Source or preview changed. A new approved draft is required")
    work = Path(tempfile.mkdtemp(dir=folder, prefix="final-" if final else "draft-"))
    if sound:
        for original, dest, key in [("audio-plan.json","audio-plan.json","plan"),("master.wav","mix.wav","master")]:
            shutil.copyfile(folder/original,work/dest)
            if sha(work/dest) != sound[key]:
                parser.error("Audio changed before render")
    run(work, BLENDER, "-b", "--factory-startup", scene, "--python-exit-code", "1",
        "-P", CORE/"render.py", "--", work, args.final or "draft")
    if sound and (preflight(folder,final)[0] != sound or sha(work/"mix.wav") != sound["master"]):
        parser.error("Audio changed during render")
    movie = encode(work, name, final)
    if sha(scene) != identity["sha256"]:
        parser.error("Source changed during render")
    if args.build:
        alias = folder/"scene.blend"
        if not alias.exists() or (receipt.exists() and sha(alias)==json.loads(receipt.read_text()).get("sha256")):
            shutil.copyfile(scene,work/"scene.blend")
            (work/"scene.blend").replace(alias)
    if final:
        result.mkdir(parents=True, exist_ok=True)
        output = result/movie.name
        if publication:
            (work/"youtube.md").write_text(publication)
            os.link(work/"youtube.md", result/"youtube.md")
            (work/"youtube.md").unlink()
        os.link(movie, output)
        movie.unlink()
    else:
        output = preview
        identity["video_sha256"] = sha(movie)
        movie.replace(output)
        (work/"draft.json").write_text(json.dumps(identity, indent=2))
        (work/"draft.json").replace(receipt)
    print(output)


def audio_python():
    python = CORE/"audio/.venv/bin/python"
    if python.is_file() and Path(sys.executable) != python:
        os.execv(python, [str(python), "-B", __file__, *sys.argv[1:]])


if __name__ == "__main__":
    if sys.argv[1:2] == ["motion"] and len(sys.argv)>2 and not sys.argv[2].startswith("--"):
        from core.blender.motion.cli import entry
        entry()
    elif sys.argv[1:2] == ["audio"] and len(sys.argv)>2 and sys.argv[2] not in ("--scene","--build","--final"):
        audio_python()
        from core.audio.cli import entry
        entry()
    else:
        main()
