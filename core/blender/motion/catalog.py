"""One index for V3 ranges, procedural actions and portable pose tracks."""

import datetime
import hashlib
import json
import math
import re
from functools import lru_cache
from pathlib import Path

HERE = Path(__file__).parent
BASE = HERE.parent
MEM = HERE / "direction.json"
PEOPLE = ["Pip", "Kit", "Ember"]


def read(p):
    return json.loads(p.read_text())


def write(p, v):
    tmp = p.with_suffix(p.suffix + ".tmp")
    tmp.write_text(json.dumps(v, ensure_ascii=False, indent=2, allow_nan=False) + "\n")
    tmp.replace(p)


def memory():
    return read(MEM) if MEM.exists() else {"preferences": {}, "history": []}


def digest(v):
    return hashlib.sha256(json.dumps(v, sort_keys=True).encode()).hexdigest()


@lru_cache
def bank():
    return read(BASE / "Motion.json")


def pivot(rig):
    return {"Markiss": "Travel", "Spear": "Pole"}.get(rig, "Hip")


def check_samples(data, rig):
    template = bank()[rig][0]
    if len(data) < 2:
        raise ValueError("Short track")
    for s in data:
        if s.keys() != template.keys() or any(
            len(s[k]) != len(v) or not all(math.isfinite(x) for x in s[k])
            for k, v in template.items()
        ):
            raise ValueError("Incompatible V3 channels")


def record(
    id,
    rigs,
    category,
    description,
    frames,
    params,
    phases,
    contacts,
    events,
    source,
    **extra,
):
    return {
        "id": id,
        "name": id.split(".")[-1],
        "rigs": rigs,
        "description": description,
        "category": category,
        "version": 1,
        "fps": 60,
        "frames": frames,
        "duration": frames / 60,
        "start_pose": phases[0],
        "end_pose": phases[-1],
        "direction": "local X",
        "root_offset": "computed at sampling",
        "phases": phases,
        "contacts": contacts,
        "parameters": params,
        "constraints": ["XY, 60 fps", "verify support and reach in context"],
        "objects": [],
        "dependencies": [],
        "sound": events,
        "mirror": True,
        "speed": True,
        "technical": "Experimental",
        "artistic": "Experimental",
        "history": [],
        "source": source,
    } | extra


GROUPS = {
    "locomotion": "walk arrive cross",
    "acrobatics": "cartwheel backbend jump",
    "weapons": "catch brace duel lunge",
    "reactions": "fall trip reaction duck",
    "acting": "sit meow portrait",
}


def inspect_range(rig, a, b):
    samples = bank()[rig][a - 1 : b]
    if len(samples) != b - a + 1:
        raise ValueError(rig)
    check_samples(samples, rig)
    k = pivot(rig)
    spans = []
    for channel in samples[0]:
        if not channel.startswith(("Foot.", "Paw.")):
            continue
        start = 0

        def pos(i, channel=channel):
            s = samples[i]
            return [s[channel][j] + s.get("Travel", [0, 0])[j] for j in (0, 1)]

        for i in range(1, len(samples) + 1):
            if i == len(samples) or math.dist(pos(start), pos(i)) > 0.05:
                if i - start >= 4:
                    spans.append([channel, start + 1, i, "stationary candidate"])
                start = i
    return {
        "root_offset": [
            round(y - x, 4) for x, y in zip(samples[0][k][:2], samples[-1][k][:2])
        ],
        "contacts": spans,
        "technical": "Technical Passed",
        "fingerprint": digest(samples),
    }


def catalog():
    result = {}
    for id, (rig, a, b) in read(BASE / "Clips.json").items():
        name = id.split(".")[1]
        cat = next((k for k, v in GROUPS.items() if name in v.split()), "combat")
        info = inspect_range(rig, a, b)
        r = record(
            id,
            PEOPLE if rig in PEOPLE else [rig],
            cat,
            f"Moonstep V3 {rig} {name} [{a}, {b}]",
            b - a + 1,
            ["speed", "mirror", "offset"],
            [f"{rig}@{a}", f"{rig}@{b}"],
            [],
            [],
            [rig, a, b],
        )
        r.update(info)
        r["sound"] = [
            ["FootContact" if c.startswith("Foot") else "PawContact", f]
            for c, f, *_ in info["contacts"]
            if f > 1
        ]
        if cat == "weapons":
            r["objects"] = ["Spear"]
        result[id] = r
    for path in sorted(HERE.glob("*.motion.json")):
        r = read(path)
        if r["id"] in result:
            raise ValueError("Duplicate motion")
        check_samples(r["samples"], r["rigs"][0])
        r["fingerprint"] = digest(r)
        result[r["id"]] = r
    rules = HERE / "library.json"
    if rules.exists():
        for args in read(rules):
            r = record(*args[:-1], source="generator", **args[-1])
            if r["id"] in result:
                raise ValueError("Duplicate motion")
            r["fingerprint"] = digest(
                [
                    r,
                    (HERE / "solve.py").read_text(),
                    (HERE / "plan.py").read_text(),
                    (HERE / "performance.py").read_text()
                    if r["version"] == 2
                    else (HERE / "combat.py").read_text() if r.get("combat") else None,
                    [result[dep]["fingerprint"] for dep in r["dependencies"]],
                ]
            )
            result[r["id"]] = r
    history = memory()["history"]
    for r in result.values():
        for change in history:
            if change["id"] != r["id"]:
                continue
            r["history"].append(change)
            if (
                change["status"] in ["Rejected", "Deprecated"]
                or change["fingerprint"] == r["fingerprint"]
            ):
                key = (
                    "technical"
                    if change["status"] == "Technical Passed"
                    else "artistic"
                )
                if (
                    key == "artistic"
                    and r[key] in ["Rejected", "Deprecated"]
                    and change["status"] != "Approved"
                ):
                    continue
                r[key] = change["status"]
    return result


def allowed(r):
    if r["artistic"] in ["Rejected", "Deprecated"]:
        raise ValueError("Blocked motion " + r["id"])


def install(item):
    id = item["id"]
    if not re.fullmatch("[a-zA-Z][a-zA-Z0-9._-]+", id) or id in catalog():
        raise ValueError("Use a unique versioned ID")
    rig = item["rig"]
    samples = item["samples"]
    check_samples(samples, rig)
    if (
        len(item["phases"]) < 2
        or type(item["version"]) != int
        or item["version"] < 1
        or not item["description"]
    ):
        raise ValueError("Incomplete motion metadata")
    if any(r.get("samples") == samples for r in catalog().values()):
        raise ValueError("Duplicate keys")
    k = pivot(rig)
    if samples[0][k][0] != 0:
        raise ValueError("Normalize initial X")
    r = record(
        id,
        [rig],
        item["category"],
        item["description"],
        len(samples),
        ["speed", "mirror"],
        item["phases"],
        item["contacts"],
        item["sound"],
        "samples",
        samples=samples,
        version=item["version"],
        dependencies=item.get("dependencies", []),
        objects=item.get("objects", []),
    )
    r["root_offset"] = [b - a for a, b in zip(samples[0][k][:2], samples[-1][k][:2])]
    for dep in r["dependencies"]:
        allowed(catalog()[dep])
    write(HERE / (id + ".motion.json"), r)


def decide(id, status, note):
    r = catalog()[id]
    if (
        status in ["Approved", "Pending Approval"]
        and r["technical"] != "Technical Passed"
    ):
        raise ValueError("Check first")
    if status == "Approved" and any(
        e["status"] == "Rejected" and e["fingerprint"] == r["fingerprint"]
        for e in r["history"]
    ):
        raise ValueError("Correct the rejected version first")
    mem = memory()
    mem["history"].append(
        {
            "id": id,
            "status": status,
            "note": note,
            "fingerprint": r["fingerprint"],
            "at": datetime.datetime.now(datetime.UTC).isoformat(),
        }
    )
    if status == "Approved":
        dest = HERE / "approved" / r["fingerprint"]
        dest.mkdir(parents=True, exist_ok=True)
        if not (dest / "definition.json").exists():
            if r["source"] == "generator":
                for file in ("solve.py", "plan.py", "performance.py", "combat.py"):
                    (dest / file).write_bytes((HERE / file).read_bytes())
            elif isinstance(r["source"], list):
                rig, a, b = r["source"]
                write(dest / "keys.json", bank()[rig][a - 1 : b])
            write(dest / "definition.json", r)
    write(MEM, mem)
