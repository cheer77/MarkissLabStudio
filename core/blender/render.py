"""Render only from an opened Blender scene. Keep original animation and sound."""
import json
from pathlib import Path
import sys
import bpy

folder, mode = sys.argv[sys.argv.index("--")+1:]
work = Path(folder).resolve()
if not work.is_relative_to(Path(__file__).resolve().parents[2]/"temporary"):
    raise ValueError(work)
if mode not in ("draft", "Окей, это финал"):
    raise ValueError("Invalid render approval")
draft = mode == "draft"
s = bpy.context.scene
r = s.render
if r.fps != 60 or r.fps_base != 1 or not s.camera:
    raise ValueError("Expected a V3 camera and a 60 fps timeline")
r.engine = 'BLENDER_WORKBENCH'
r.resolution_x, r.resolution_y = 1920, 1080
r.resolution_percentage = 50 if draft else 100
r.pixel_aspect_x = r.pixel_aspect_y = 1
r.use_border = False
if s.sequence_editor and any(t.type != 'SOUND' and not t.mute for t in s.sequence_editor.strips_all):
    raise ValueError("V3 requires a native camera scene and audio-only sequencer")
r.use_sequencer = False
s.frame_step = 1
s.display.render_aa = 'FXAA' if draft else '32'
r.image_settings.media_type = 'IMAGE'
r.image_settings.file_format = 'PNG'
r.image_settings.color_mode = 'RGB'
r.image_settings.compression = 12
r.filepath = str(work/"frames"/"f######")
r.use_overwrite = False
r.use_file_extension = True
# Never export unchecked embedded sound. An approved external mix replaces all guide tracks.
guide = bool(s.sequence_editor and any(t.type == 'SOUND' and not t.mute
                                      for t in s.sequence_editor.strips_all))
audio = (work/"audio-plan.json").is_file()
if (guide or s.get("markiss_audio_required") or any(o.type=="SPEAKER" for o in s.objects)) and not audio:
    raise ValueError("Sound scene requires an audio plan, license check and master")
if audio:
    plan = json.loads((work/"audio-plan.json").read_text())
    if (s.frame_start != 1 or plan["frames"] != s.frame_end or not (work/"mix.wav").is_file()
            or (s.get("markiss_spec_sha256") and s["markiss_spec_sha256"] != plan["scene_sha256"])):
        raise ValueError("Audio timeline mismatch")
    for e in plan["events"]:
        bind = e["binding"]
        if bind["marker"]:
            marker = s.timeline_markers.get(bind["marker"])
            if not marker or marker.frame != bind["frame"]:
                raise ValueError("Replan moved marker: "+bind["marker"])
        if bind["kind"] == "contact" and not s.get("markiss_spec_sha256"):
            raise ValueError("V3 contact cues require a verified build. Use timeline markers on hand-authored scenes")
metadata = dict(start=s.frame_start, frames=s.frame_end-s.frame_start+1, audio=audio,
                percentage=r.resolution_percentage, aa=s.display.render_aa, fps=r.fps)
(work/"render.json").write_text(json.dumps(metadata, indent=2))
bpy.ops.render.render(animation=True)
