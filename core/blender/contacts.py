"""Measure rig contacts independently of camera position, in V3 scene units."""
import json
from math import hypot


def verify(scene, casts, checks, path):
    report = []
    for test in checks:
        start, end = test["frames"]
        if not scene.frame_start <= start <= end <= scene.frame_end:
            raise ValueError(test)
        actor = casts[test["actor"]]
        point = actor[test["channel"]]
        errors = []
        for f in range(start, end+1):
            scene.frame_set(f)
            p = point.matrix_world.translation
            if "spear" in test:
                # The butt and blade bound the allowed gripping segment.
                pole = casts[test["spear"]]["Pole"].matrix_world
                local = pole.inverted() @ p
                local.x = min(45, max(-418, local.x))
                local.y = 0
                anchor = pole @ local
            elif f == start:
                anchor = p.copy()
            errors.append(hypot(p.x-anchor.x, p.y-anchor.y))
        report.append({**test, "max_error":max(errors), "worst_frame":start+errors.index(max(errors))})
    scene.frame_set(scene.frame_start)
    path.write_text(json.dumps(report, indent=2))
    failures = [r for r in report if r["max_error"] > r.get("tolerance", .1)]
    if failures:
        raise ValueError(f"Contact drift: {failures}")
