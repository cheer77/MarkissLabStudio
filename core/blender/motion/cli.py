import argparse
import json
import sys

from core.audio.catalog import project

from .catalog import MEM, Path, catalog, decide, install, memory, read, write


def entry():
    p = argparse.ArgumentParser()
    cmd = p.add_subparsers(dest="task", required=True)
    q = cmd.add_parser("plan")
    q.add_argument("name")
    q.add_argument("brief", type=Path)
    q = cmd.add_parser("flight")
    q.add_argument("height", type=float)
    q.add_argument("distance", type=float)
    q.add_argument("--rise", type=float, default=0)
    q.add_argument("--gravity", type=float, default=1000)
    q = cmd.add_parser("search")
    q.add_argument("word", nargs="?", default="")
    for k in ("category", "rig", "parameter", "status"):
        q.add_argument("--" + k)
    cmd.add_parser("preferences")
    cmd.add_parser("add").add_argument("file", type=Path)
    q = cmd.add_parser("prefer")
    q.add_argument("key")
    q.add_argument("note")
    q = cmd.add_parser("rate")
    q.add_argument("id")
    q.add_argument(
        "status",
        choices=[
            "Technical Passed",
            "Pending Approval",
            "Approved",
            "Rejected",
            "Deprecated",
        ],
    )
    q.add_argument("note")
    for c in ("check", "review", "index"):
        cmd.add_parser(c).add_argument("name")
    a = p.parse_args(sys.argv[2:])
    if a.task == "plan":
        from .plan import direct

        direct(project(a.name), read(a.brief))
    elif a.task == "flight":
        from .solve import flight

        print(json.dumps(flight(a.height, a.distance, a.rise, a.gravity), indent=2))
    elif a.task == "search":
        words = {
            "прыжок": "jump",
            "бег": "run",
            "шаг": "walk",
            "подсечка": "sweep",
            "уклонение": "dodge",
            "перекат": "roll",
            "хват": "grip",
            "передача": "transfer",
            "падение": "fall",
            "кот": "Markiss",
        }
        for r in catalog().values():
            if (
                a.rig
                and a.rig not in r["rigs"]
                or a.category
                and a.category != r["category"]
                or a.parameter
                and a.parameter not in r["parameters"]
                or a.status
                and a.status not in (r["technical"], r["artistic"])
            ):
                continue
            if all(
                words.get(w, w).lower()
                in " ".join(
                    [r["id"], r["category"], r["description"], *r["rigs"], *r["phases"]]
                ).lower()
                for w in a.word.lower().split()
            ):
                print(
                    r["id"],
                    r["category"],
                    r["technical"],
                    r["artistic"],
                    r["description"],
                )
    elif a.task == "preferences":
        print(json.dumps(memory(), ensure_ascii=False, indent=2))
    elif a.task == "prefer":
        m = memory()
        m["preferences"][a.key] = a.note
        write(MEM, m)
    elif a.task == "add":
        install(read(a.file))
    elif a.task == "rate":
        decide(a.id, a.status, a.note)
    elif a.task == "index":
        write(project(a.name) / "catalog.json", catalog())
    else:
        from .plan import compile_plan
        from .quality import review

        folder = project(a.name)
        if a.task == "check":
            compile_plan(folder)
        else:
            review(folder)
