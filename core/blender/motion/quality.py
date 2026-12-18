"""Frame-level checks in stage space, plus contact sheets from the encoded draft."""

import hashlib
import subprocess
from math import dist, hypot

from .catalog import pivot, read, write
from .solve import point, sample


def verify(plan, cast, tracks, props, pins, events, world):
    tol = {
        "slip": 0.18,
        "floor": 0.32,
        "leg": 132,
        "arm": 122,
        "grip": 0.1,
        "speed": 22,
        "accel": 10,
        "jump": 39,
        "hand_speed": 47,
        "hang": 12,
        **plan.get("limits", {}),
    }
    errors = []
    notes = []
    spans = []
    responses = []
    maxima = {}
    seen = set()

    def flag(f, id, kind, value, hard=True):
        if (id, kind, hard) in seen:
            return
        seen.add((id, kind, hard))
        (errors if hard else notes).append(
            {
                "frame": f,
                "seconds": round((f - 1) / 60, 4),
                "actor": id,
                "issue": kind,
                "value": round(value, 3),
            }
        )

    def test(f, id, k, v, limit, hard=True):
        if v > maxima.get(id + "." + k, [0])[0]:
            maxima[id + "." + k] = [round(v, 5), f]
        if v > limit:
            flag(f, id, k, v, hard)

    def xy(id, k, f):
        return world(cast[id], tracks[id][f - 1], k)[:2]

    for id, c in cast.items():
        rig = c["model"]
        cat = rig == "Markiss"
        if rig == "Spear":
            continue
        root = pivot(rig)
        old = None
        velocity = None
        bends = {}
        floor = c["origin"][1]
        sides = (
            ["Paw." + str(i) for i in range(4)] if cat else ["Foot.Near", "Foot.Far"]
        )
        radius = 5.75 if cat else 9
        locks = {}
        hover = 0
        counts = {}
        for a in c["actions"]:
            p = a["parameters"]
            name = a["motion"]
            for f in range(a["start"], a["end"] + 1):
                row = tracks[id][f - 1]
                pos = xy(id, root, f)
                if old:
                    dv = [x - y for x, y in zip(pos, old)]
                    test(f, id, "speed", hypot(*dv), tol["speed"])
                    if velocity:
                        test(f, id, "accel", dist(dv, velocity), tol["accel"])
                    if f == a["start"]:
                        test(f, id, "seam", dist(pos, old), tol["speed"])
                    velocity = dv
                    for k in ["Head", *sides] + (
                        [] if cat else ["Hand.Near", "Hand.Far"]
                    ):
                        test(
                            f,
                            id,
                            k + " jump",
                            dist(xy(id, k, f), xy(id, k, f - 1)),
                            tol["hand_speed"] if k.startswith("Hand") else tol["jump"],
                        )
                old = pos
                if not cat:
                    for end, b, j, r in [
                        ("Foot", "Hip", "Knee", "leg"),
                        ("Hand", "Chest", "Elbow", "arm"),
                    ]:
                        for part in [".Near", ".Far"]:
                            q = row[b]
                            z = row[end + part]
                            m = row[j + part]
                            l = dist(q, z[:2])
                            test(f, id, r, l, tol[r])
                            cross = (
                                (z[0] - q[0]) * (m[1] - q[1])
                                - (z[1] - q[1]) * (m[0] - q[0])
                            ) / max(1, l)
                            if bends.get(j + part, 0) * cross < -25:
                                flag(f, id, j + part + " flip", cross)
                            bends[j + part] = cross
                falling = name == "unbalance" and f >= a["start"] + p["release"]
                if not falling:
                    for k in ["Head"] + (
                        [] if cat else ["Hand.Far", "Hand.Near", "Hip"]
                    ):
                        test(
                            f,
                            id,
                            k + " penetration",
                            floor
                            + ({"Head": 24 if cat else 35, "Hip": 10}.get(k, 10))
                            - xy(id, k, f)[1],
                            tol["floor"],
                        )
                for k in sides:
                    q = xy(id, k, f)
                    landing_floor = (
                        floor + min(0, p.get("rise", 0))
                        if name in ("vault", "pounce")
                        else floor
                    )
                    height = q[1] - landing_floor - radius
                    if not falling:
                        test(f, id, "penetration", -height, tol["floor"])
                    if abs(height) < 0.03 and not falling:
                        if k not in locks:
                            locks[k] = (f, q)
                    elif k in locks:
                        begin, anchor = locks.pop(k)
                        if f - begin >= 3:
                            drift = max(
                                dist(anchor, xy(id, k, i)) for i in range(begin, f)
                            )
                            spans.append([id, k, begin, f - 1, round(drift, 4)])
                            test(begin, id, k + " slip", drift, tol["slip"])
                            if begin > 1:
                                counts[k] = counts.get(k, 0) + 1
                                events.append(
                                    [
                                        begin,
                                        ("PawContact" if cat else "FootContact")
                                        + "."
                                        + id
                                        + "."
                                        + k
                                        + "."
                                        + str(counts[k]),
                                    ]
                                )
                hover = (
                    hover + 1
                    if not locks
                    and name not in ("vault", "pounce", "shoulder-roll", "unbalance", "back-handspring", "tuck-flip", "deck-fall")
                    else 0
                )
                test(f, id, "unsupported", hover, tol["hang"])
                if name in ("vault", "pounce", "tuck-flip") and f > a["start"] + 1:
                    residual = abs(
                        velocity[1]
                        - (xy(id, root, f - 1)[1] - xy(id, root, f - 2)[1])
                        + plan["gravity"] / 3600
                    )
                    test(f, id, "gravity residual", residual, 0.02)
                if p.get("obstacle"):
                    box = plan["set"]["obstacles"][p["obstacle"]]
                    for k in sides:
                        x, y = xy(id, k, f)
                        if abs(x - box["x"]) <= box["width"] / 2 + 14:
                            test(
                                f, id, "obstacle", floor + box["height"] + radius - y, 0
                            )
            floor += p.get("rise", 0)
        for k, (begin, anchor) in locks.items():
            drift = max(
                dist(anchor, xy(id, k, i)) for i in range(begin, plan["frames"] + 1)
            )
            spans.append([id, k, begin, plan["frames"], round(drift, 4)])
            test(begin, id, k + " slip", drift, tol["slip"])
    for f, id, k, obj, anchor in pins:
        test(
            f,
            id,
            "grip",
            dist(xy(id, k, f), point(props[obj][f - 1], *anchor)),
            tol["grip"],
        )
    for name, curve in props.items():
        for i in range(1, len(curve)):
            test(i + 1, name, "jump", dist(curve[i][:2], curve[i - 1][:2]), tol["jump"])
    for hit in plan.get("combat_contacts", []):
        f = hit["frame"]
        source, target = hit["source"], hit["target"]
        def gap(i):
            p = (point(props[source][i-1],hit["offset"]) if source in props
                 else xy(source,hit["channel"],i))
            return dist(p,xy(target,hit["part"],i))
        if gap(f)>hit["radius"] or (f>1 and gap(f-1)<=hit["radius"]):
            flag(f,source,"missed first touch "+hit["event"],gap(f))
        if [f,hit["event"]] not in events:
            flag(f,source,"mistimed accent",f)
        if hit["reaction"] is not None:
            reaction=hit["reaction"]
            if not (1<=reaction-f<=5 and any(a["start"]==reaction for a in cast[target]["actions"])):
                flag(f,target,"reaction onset",reaction)
    for c in plan.get("checks", []):
        a, b = c["frames"]
        id = c["actor"]
        k = c["channel"]
        if (
            c["type"] not in ("support", "impact", "water", "frame", "catch")
            or not 1 <= a <= b <= plan["frames"]
        ):
            raise ValueError("Bad QC interval or type")
        if c["type"] == "support":
            surface = c.get("height", cast[id]["origin"][1])
            for f in range(a, b + 1):
                expected = c.get("radius", 5.75 if k.startswith("Paw") else 9)
                test(
                    f,
                    id,
                    k + " lost contact",
                    abs(xy(id, k, f)[1] - surface - expected),
                    tol["floor"],
                )
                test(
                    f, id, k + " support", dist(xy(id, k, f), xy(id, k, a)), tol["slip"]
                )
        if c["type"] == "impact":
            hit = next(
                (
                    f
                    for f in range(a, b + 1)
                    if dist(xy(id, k, f), xy(c["other"], c["target"], f)) <= c["radius"]
                ),
                None,
            )
            reaction = next(
                r["start"]
                for r in cast[c["other"]]["actions"]
                if r["motion"] == c["reaction"]
            )
            if hit is None or not 1 <= reaction - hit <= c.get("lag", 5):
                flag(reaction, id, "missing contact or mistimed reaction", hit or -1)
            if hit:
                events.append([hit, c["event"]])
        if c["type"] == "water":

            def low(f, id=id, c=c):
                return min(xy(id, ch, f)[1] - r for ch, r in c["outline"].items())

            hit = next(
                (f for f in range(a + 1, b + 1) if low(f) <= c["level"] < low(f - 1)),
                None,
            )
            if not hit:
                flag(a, id, "water contact missing", 0)
                continue
            speed = low(hit - 1) - low(hit)
            x = xy(id, k, hit)[0]
            responses.append(
                {
                    "material": "water",
                    "frame": hit,
                    "x": x,
                    "y": c["level"],
                    "power": min(1.6, (speed * c["mass"] / 720) ** 0.5),
                    "vx": x - xy(id, k, hit - 1)[0],
                }
            )
            events.append([hit, c["event"]])
        if c["type"] == "frame":
            for f in range(a, b + 1):
                x, y, w = sample(plan["cameraKeys"], f)
                px, py = xy(id, k, f)
                pad = c["margin"]
                test(
                    f,
                    id,
                    "framing " + k,
                    max(abs(px - x) + pad - w / 2, abs(py - y) + pad - w * 9 / 32),
                    0,
                )
        if c["type"] == "catch":
            for f in range(a, b + 1):
                test(
                    f,
                    id,
                    "catch gap",
                    dist(
                        point(xy(id, k, f), *c["offset"]), props[c["object"]][f - 1][:2]
                    ),
                    tol["grip"],
                )
            events.append([a, c["event"]])
    return {
        "fps": 60,
        "frames": plan["frames"],
        "errors": errors,
        "warnings": notes,
        "maxima": maxima,
        "supports": spans,
        "grip_frames": len(pins),
        "responses": responses,
        "limits": tol,
        "artistic": "Pending Approval",
    }


def review(folder):
    report = read(folder / "motion-report.json")
    movie = folder / (folder.name + ".mp4")
    qc = folder / "qc"
    qc.mkdir(exist_ok=True)
    receipt = read(folder / "draft.json")

    def sha(path):
        with path.open("rb") as f:
            return hashlib.file_digest(f, "sha256").hexdigest()

    source = folder.parents[1] / receipt["source"]
    if sha(movie) != receipt["video_sha256"] or sha(source) != receipt["sha256"]:
        raise ValueError("Draft changed")
    from .catalog import digest

    if (
        digest(read(folder / "animation-plan.json"))
        != read(folder / "scene.json")["animation"]
    ):
        raise ValueError("Plan changed")
    if report["errors"]:
        raise ValueError("Correct plan errors before reviewing")
    native = read(source.parent / "world-qc.json")
    if native["frames"] != report["frames"]:
        raise ValueError("Stale world QC")
    audio = []
    if receipt["sound"]:
        if sha(folder / "audio-plan.json") != receipt["sound"]["plan"]:
            raise ValueError("Stale audio timeline")
        for event in read(folder / "audio-plan.json")["events"]:
            b = event["binding"]
            if [b["frame"], b["marker"]] not in report["markers"]:
                raise ValueError("Mistimed sound " + event["id"])
            audio.append([b["marker"], b["frame"], event["start"]])
    write(
        qc / "measurements.json",
        {
            "native": native,
            "sound": audio,
            "video": receipt["video_sha256"],
            "frames": report["frames"],
        },
    )
    run_count = report["frames"] // 30
    layout = "4x5" if run_count >= 20 else f"2x{max(1, (run_count + 1) // 2)}"

    def run(*cmd):
        subprocess.run(["ffmpeg", "-v", "error", "-y", *cmd], check=True)

    run(
        "-i",
        movie,
        "-vf",
        f"fps=2,scale=320:180,tile={layout}",
        "-fps_mode",
        "vfr",
        qc / "sheet-%02d.jpg",
    )
    frames = {d["frame"] for d in report["errors"] + report["warnings"]}
    frames.update(read(folder / "animation-plan.json").get("review", []))
    run("-xerror", "-i", movie, "-f", "null", "-")
    for f in sorted(frames):
        t = max(0, (f - 1) / 60 - 0.4)
        run(
            "-ss",
            str(max(0, (f - 4) / 60)),
            "-i",
            movie,
            "-vf",
            "scale=480:270,tile=3x3",
            "-frames:v",
            "1",
            qc / f"key-{f}.jpg",
        )
        for factor in (2, 4):
            run(
                "-ss",
                str(t),
                "-t",
                "1",
                "-i",
                movie,
                "-an",
                "-vf",
                f"setpts={factor}*(PTS-STARTPTS)",
                "-r",
                "60",
                "-preset",
                "veryfast",
                qc / f"frame-{f}-div{factor}.mp4",
            )
