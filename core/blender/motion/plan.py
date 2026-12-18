"""Resolve a directed timeline into V3 samples before assembly and audio planning."""

from math import pi

from . import performance, combat
from .catalog import PEOPLE, allowed, catalog, check_samples, digest, pivot, read, write
from .quality import verify
from .solve import ACT, ease, generate, ik, mix, point, sample


def require(test, reason):
    if not test:
        raise ValueError(reason)


def validate(plan, index, folder):
    require(
        plan["name"] == folder.name
        and plan["fps"] == 60
        and type(plan["frames"]) == int
        and plan["frames"] > 0,
        "Invalid animation-plan.json identity",
    )
    require(
        plan["cameraKeys"][0][0] == 1
        and all(
            w > 0 and 1 <= f <= plan["frames"] for f, x, y, w in plan["cameraKeys"]
        ),
        "Invalid camera",
    )
    require(
        len({a["id"] for a in plan["actors"]}) == len(plan["actors"]) > 0,
        "Duplicate actor",
    )
    require(
        plan["gravity"] > 0
        and all(
            a[0] < b[0] for a, b in zip(plan["cameraKeys"], plan["cameraKeys"][1:])
        ),
        "Gravity or camera order",
    )
    ids = [a["id"] for a in plan["actors"] + plan.get("props", [])]
    require(len(set(ids)) == len(ids), "Duplicate object")
    for actor in plan["actors"]:
        last = 0
        require(
            actor.get("at", [0, 0, 0])[:2] == [0, 0] and actor.get("scale", 1) == 1,
            "Set world placement via origin",
        )
        for a in actor["actions"]:
            require(
                {
                    "scene",
                    "shot",
                    "start",
                    "end",
                    "motion",
                    "new",
                    "parameters",
                    "direction",
                    "trajectory",
                    "emotion",
                    "support",
                    "contacts",
                    "objects",
                    "partners",
                    "constraints",
                    "effects",
                    "camera",
                    "sound",
                    "transition",
                    "start_pose",
                    "end_pose",
                }
                <= a.keys(),
                a,
            )
            require(
                a["start"] == last + 1
                and a["end"] >= a["start"]
                and type(a["end"]) == int
                and a["emotion"] in ACT
                and isinstance(a["parameters"], dict)
                and a["direction"] in (-1, 1),
                "Timeline gap, overlap or invalid action",
            )
            last = a["end"]
            r = index[a["motion"]]
            allowed(r)
            for dep in r["dependencies"]:
                allowed(index[dep])
            require(
                actor["model"] in r["rigs"]
                and a["motion"] != "grip-transfer"
                and not a["new"],
                "Unknown or incompatible motion",
            )
            require(
                a["scene"] == folder.name
                and a["shot"]
                and a["start_pose"]
                and a["end_pose"]
                and a["trajectory"]
                and a["constraints"],
                "Incomplete shot",
            )
            require(
                a["direction"] == (-1 if actor.get("mirror") else 1),
                "Direction differs from actor mirror",
            )
            require(
                0 <= a["transition"] <= (last - a["start"] + 1) // 2,
                "Invalid transition",
            )
        require(last == plan["frames"], "Incomplete actor timeline")
    for obj in plan.get("props", []):
        require(
            obj["mass"] > 0
            and obj["inertia"] > 0
            and obj["material"]
            and len(obj["size"]) == 2,
            "Missing rigid body properties",
        )
        last = 0
        for route in obj["route"]:
            require(
                route["start"] == last + 1
                and route["end"] >= route["start"]
                and route["keys"]
                and all(len(k) == 4 for k in route["keys"]),
                "Invalid prop route",
            )
            last = route["end"]
        require(last == plan["frames"], "Incomplete prop timeline")
        for arc in obj.get("flights", []):
            require(
                1 <= arc["start"] < arc["end"] <= last
                and not any(
                    g["start"] < arc["end"] and g["end"] > arc["start"]
                    for g in obj["grips"]
                ),
                "Cannot throw while held",
            )
        for grip in obj["grips"]:
            allowed(index[grip["motion"]])
            require(
                grip["motion"] == "grip-transfer"
                and grip["anchor"] in obj["anchors"]
                and 1 <= grip["start"] <= grip["end"] <= plan["frames"],
                "Bad grip",
            )


def transitions(actor, index, g):
    x, y = actor["origin"]
    out = []
    rig = actor["model"]
    for a in actor["actions"]:
        prev = out[-1] if out else None
        if a["motion"] in combat.NAMES:
            data = list(combat.controls(a, rig, (x, y), prev, g))
        else:
            data = list(generate(a, rig, (x, y), prev, index[a["motion"]], g))
        v2 = a["parameters"].get("mechanics", 1) == 2
        if v2:
            performance.apply(data, rig, a, (x, y), prev)
        if a["parameters"].get("low_exit") and a["motion"]=="shoulder-roll":
            for j,row in enumerate(data):
                combat.crouch_exit(row, j/len(data), y)
                for k in ("Foot.Near","Foot.Far"):
                    if j>len(data)*.7 and row[k][1]<=y+9.03:
                        row[k]=data[-1][k][:]
        # Tangent-preserving inertialization of free channels. Contacts are solved last.
        n = a["transition"]
        if prev and n:
            for k, v in prev.items():
                if k.startswith(("Foot.", "Paw.")) or k == "Travel":
                    continue
                for j, end in enumerate(v):
                    if k == "Head" and j == 2:
                        for row in data:
                            row[k][j] += round((end - row[k][j]) / (2 * pi)) * 2 * pi
                    d = end - data[0][k][j]
                    m = end - out[-2][k][j] if len(out) > 1 else 0
                    w = data[1][k][j] - data[0][k][j]
                    for t, row in enumerate(data[:n]):
                        u = t / n
                        row[k][j] += (d + m) * (1 - ease(u)) + (m - w) * t * (
                            1 - u
                        ) ** 2
        if rig in PEOPLE and index[a["motion"]]["source"] == "generator":
            for row in data:
                ik(
                    row,
                    -1 if rig == "Ember" else 1,
                    None if a["motion"] == "unbalance" else y,
                )
                if v2 and a["motion"] == "stride":
                    performance.arms(
                        row, performance.running(a["parameters"], len(data))
                    )
        out += data
        p = a["parameters"]
        if index[a["motion"]]["source"] == "generator":
            x += p.get("distance", 0)
            y += p.get("rise", 0)
        else:
            x = out[-1][pivot(rig)][0]
    check_samples(out, rig)
    return out


def world(actor, s, k):
    p = s[k].copy()
    if actor["model"] == "Markiss" and k != "Travel":
        p[0] += s["Travel"][0]
        p[1] += s["Travel"][1]
    if actor.get("mirror"):
        p[0] *= -1
    return p


def objects(plan, cast, tracks, events):
    n = plan["frames"]
    props = {}
    pins = []
    occupied = set()
    for obj in plan.get("props", []):
        name = obj["id"]
        curve = []
        for f in range(1, n + 1):
            row = next(r for r in obj["route"] if r["start"] <= f <= r["end"])
            if row.get("sampled"):
                key=row["keys"][f-row["start"]]
                require(key[0]==f-row["start"], "Non-contiguous prop track")
                pos=key[1:]
            else:
                pos = sample(row["keys"], f - row["start"])
            if row.get("follow"):
                a = row["follow"]
                base = world(cast[a], tracks[a][f - 1], row.get("channel", "Hip"))
                pos[0] += base[0]
                pos[1] += base[1]
            if row.get("blend") and f - row["start"] < row["blend"]:
                pos = mix(
                    curve[row["start"] - 2],
                    pos,
                    ease((f - row["start"] + 1) / row["blend"]),
                )
            curve.append(pos)
        for flight in obj.get("flights", []):
            a, b = flight["start"] - 1, flight["end"] - 1
            for j in range(a + 1, b):
                u = (j - a) / (b - a)
                q = mix(curve[a], curve[b], u)
                q[1] += 0.5 * plan["gravity"] * ((b - a) / 60) ** 2 * u * (1 - u)
                q[2] += 2 * pi * flight.get("turns", 0) * u
                curve[j] = q
        props[name] = curve
        for grip in obj["grips"]:
            who = grip["actor"]
            hand = grip["channel"]
            anchor = obj["anchors"][grip["anchor"]]
            a, b = grip["start"], grip["end"]
            require(
                hand in ("Hand.Near", "Hand.Far") and cast[who]["model"] in PEOPLE,
                "Invalid grip channel",
            )
            into = grip.get("approach", 12)
            after = grip.get("release", 10)
            for f in range(max(1, a - into), min(n, b + after) + 1):
                s = tracks[who][f - 1]
                q = point(curve[min(f, b) - 1], *anchor)
                if a <= f <= b:
                    require((who, hand, f) not in occupied, "Overlapping grips")
                    occupied.add((who, hand, f))
                    pins.append((f, who, hand, name, anchor))
                if cast[who].get("mirror"):
                    q[0] *= -1
                k = (
                    ease((f - a + into) / into)
                    if f < a
                    else ease((b + after - f) / after)
                    if f > b
                    else 1
                )
                s[hand][:2] = mix(s[hand][:2], q, k)
                ik(s, -1 if cast[who]["model"] == "Ember" else 1, None)
            events.append([a, "Grip." + name + "." + who + "." + hand])
            if b < n:
                events.append([b + 1, "Release." + name + "." + who + "." + hand])
    return props, pins


def compile_plan(folder):
    for file in ("scene.json", "tracks.json"):
        path = folder / file
        if path.exists() and (
            not (folder / "scene.json").exists()
            or not read(folder / "scene.json").get("animation")
        ):
            raise ValueError(
                "Existing non-generated scene. Preserve it and choose a new workspace."
            )
    plan = read(folder / "animation-plan.json")
    index = catalog()
    validate(plan, index, folder)
    cast = {a["id"]: a for a in plan["actors"]}
    tracks = {k: transitions(a, index, plan["gravity"]) for k, a in cast.items()}
    events = list(plan.get("markers", []))
    for a in cast.values():
        for action in a["actions"]:
            for offset, label in action["sound"]:
                require(
                    0 <= offset <= action["end"] - action["start"],
                    "Marker outside action",
                )
                events.append([action["start"] + offset, label])
    props, pins = objects(plan, cast, tracks, events)
    report = verify(plan, cast, tracks, props, pins, events, world)
    report["versions"] = {
        k: v["fingerprint"]
        for k, v in index.items()
        if k
        in {a["motion"] for actor in cast.values() for a in actor["actions"]}
        | ({"grip-transfer"} if pins else set())
    }
    require(
        len({t for f, t in events}) == len(events)
        and all(1 <= f <= plan["frames"] and len(t) < 63 for f, t in events),
        "Invalid marker",
    )
    report["markers"] = sorted(events)
    write(folder / "motion-report.json", report)
    if report["errors"]:
        raise ValueError(str(report["errors"][:6]))
    spec = {
        k: plan[k] for k in ("name", "frames", "cameraKeys", "stage", "sound", "set")
    }
    spec.update(
        camera=plan["cameraKeys"][0][1:],
        actors=[],
        markers=sorted(events),
        animation=digest(plan),
        samples=digest(tracks),
        props=[],
        responses=report["responses"],
        support_checks=[row[:4] for row in report["supports"]]
        + [
            [test["actor"], test["channel"], *test["frames"]]
            for test in plan.get("checks", [])
            if test["type"] == "support"
        ],
        support_tolerance=report["limits"]["slip"],
    )
    if plan.get("native"):
        spec.update(native=True, combat_contacts=plan.get("combat_contacts", []), effects=plan.get("effects", []), trails=plan.get("trails", []))
        spec["pose_keys"] = {a["id"]: sorted({f for b in a["actions"] for f in
            [b["start"], b["end"], *[b["start"]+k[0] for k in b["parameters"].get("poses", [])]]}) for a in cast.values()}
    for a in cast.values():
        spec["actors"].append(
            {k: v for k, v in a.items() if k not in ("actions", "origin")}
        )
    for obj in plan.get("props", []):
        if obj["model"] == "Spear":
            spec["actors"].append({"id": obj["id"], "model": "Spear", "at": obj["at"]})
            tracks[obj["id"]] = [{"Pole": q} for q in props[obj["id"]]]
        else:
            spec["props"].append(
                {
                    "model": obj["model"],
                    "at": obj["at"],
                    "shapes": obj["shapes"],
                    "keys": props[obj["id"]],
                    **({"widths":obj["widths"]} if "widths" in obj else {}),
                }
            )
    spec["samples"] = digest(tracks)
    write(folder / "tracks.json", tracks)
    write(folder / "scene.json", spec)
    print(
        folder.name,
        len(report["supports"]),
        "supports,",
        len(pins),
        "grip frames,",
        len(events),
        "markers",
    )
    return spec


def direct(folder, brief):
    """Expand authored beats. Resolve durations, contacts and defaults before animation."""
    path = folder / "animation-plan.json"
    if path.exists():
        raise FileExistsError(
            "Keep previous direction. Edit the existing plan or use another slug."
        )
    from .solve import flight

    index = catalog()
    brief.update(name=folder.name, fps=60)
    brief.setdefault("gravity", 1000)
    brief.setdefault("set", {})
    brief.setdefault("sound", False)
    brief.setdefault("stage", "sundown")
    for actor in brief["actors"]:
        actor.setdefault("id", actor["model"])
        actor.setdefault("origin", [0, 0])
        last = 0
        for i, a in enumerate(actor["actions"]):
            r = index[a["motion"]]
            p = a.setdefault("parameters", {})
            if a["motion"] in performance.SUPPORTED:
                p.setdefault("mechanics", 2)
            length = a.pop("frames", r["frames"])
            if a["motion"] in ("vault", "pounce") and "height" in p:
                trajectory = flight(
                    p["height"], p["distance"], p.get("rise", 0), brief["gravity"]
                )
                length = trajectory["frames"]
                p.setdefault("velocity", trajectory["velocity"])
            a.update(start=last + 1, end=last + length, scene=folder.name, new=False)
            last += length
            a.setdefault("shot", i + 1)
            a.setdefault("direction", -1 if actor.get("mirror") else 1)
            a.setdefault(
                "transition", 0 if not i or not r["speed"] else min(8, length // 3)
            )
            a.setdefault("trajectory", r["category"])
            a.setdefault("emotion", "calm")
            for k in ("objects", "constraints", "contacts", "start_pose", "end_pose"):
                a.setdefault(k, r[k])
            a.setdefault("support", r["contacts"])
            a.setdefault("camera", "cameraKeys")
            for k in ("effects", "partners", "sound"):
                a.setdefault(k, [])
        brief.setdefault("frames", last)
    validate(brief, index, folder)
    write(path, brief)
    print(path)
