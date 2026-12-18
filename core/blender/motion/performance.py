"""Optional V2 timing and pose constraints on the same Moonstep XY channels."""

from math import atan2, cos, floor, hypot, pi, sin

from .solve import ease, hermite, lerp, mix, point, sample, sat, value

SUPPORTED = {"stride", "vault", "shoulder-roll", "tabby", "prowl", "pounce"}


def interval(t, a, b):
    return ease((t - a) / (b - a))


def travel(t, n, d, entry, exit, ramp):
    """Integrate smoothstep speed ramps. Both endpoint velocities and distance are prescribed."""
    t = max(0, min(n, t))
    r = min(n * 0.46, max(1, ramp))
    cruise = (d - r * (entry + exit) * 0.5) / (n - r)

    def start(t, v):
        u = t / r
        return t * (v + (cruise - v) * u * u * (1 - 0.5 * u))

    if t < r:
        return start(t, entry)
    if t > n - r:
        return d - start(n - t, exit)
    return r * (entry + cruise) * 0.5 + (t - r) * cruise


def running(p, n):
    gait = p.get("gait", "run" if abs(p["distance"]) / n > 4 else "walk")
    if gait not in ("walk", "run"):
        raise ValueError("Expected walk or run")
    return gait == "run"


def stride(rows, rig, origin, prev, p):
    x, y = origin
    n = len(rows)
    count = p["steps"]
    direction = 1 if p["distance"] > 0 else -1
    kit = rig == "Kit"
    lead = p.get("first", 0)
    if lead not in (0, 1):
        raise ValueError("first must be 0 (far) or 1 (near)")
    run = running(p, n)
    scale = p.get("arm_scale", 0.91 if kit else 1)
    compliance = {"wood": 1, "stone": 0.83, "snow": 1.32, "ice": 0.68}.get(
        p.get("surface", "wood"), 1
    )
    if not 0 <= scale <= 1.5:
        raise ValueError("arm_scale")

    def route(t):
        return x + travel(
            t,
            n,
            p["distance"],
            p.get("entry", 0),
            p.get("exit", 0),
            p.get("ramp", n * 0.19),
        )

    # Time the individual footfalls, independently of upper-body follow-through.
    weights = p.get("rhythm", [1] * count)
    if len(weights) != count or min(weights) <= 0:
        raise ValueError("One positive weight per step")
    clock = [round((n - 1) * sum(weights[:i]) / sum(weights)) for i in range(count + 1)]
    if min(b - a for a, b in zip(clock, clock[1:])) < 5:
        raise ValueError("Cadence too fast")
    sides = ("Far", "Near")
    feet = [
        [prev["Foot." + key][0], y + 9, 0]
        if prev
        else [x + direction * (-34 if i == lead else 34), y + 9, 0]
        for i, key in enumerate(sides)
    ]
    swings = [[], []]
    for j in range(count):
        k = (lead + j) % 2
        a, b = clock[j : j + 2]
        slow = not run or j == count - 1 and not p.get("exit")
        off = a + (round((b - a) * 0.10) if slow else -round((b - a) * 0.17))
        off = max(0, off)
        if j == count - 1:
            dest = x + p["distance"] + direction * (19 if p.get("push") else 36)
        elif j == count - 2:
            dest = x + p["distance"] - direction * 36
        else:
            dest = route(b + 0.42 * (clock[j + 2] - b))
        swings[k].append((off, b, dest))
    for t, s in enumerate(rows):
        j = next((i for i, b in enumerate(clock[1:]) if t <= b), count - 1)
        a, b = clock[j : j + 2]
        phase = pi * (j + (t - a) / (b - a) + lead)
        speed = abs(route(min(n, t + 1)) - route(t))
        drive = ease(speed / (4.7 if run else 2.45))
        sprint = drive if run else 0
        # The pelvis shifts onto the planted foot just before the opposite heel comes up.
        weight = sin(phase + 0.32)
        h = route(t) + direction * drive * (1.55 if kit else 2.05) * sin(
            2 * phase - 0.54
        )
        push = p.get("push", 0) * sin(pi * sat((t - n + 16) / 16)) ** 2
        drop = (3.25 + 3.45 * sprint) * cos(2 * phase - 0.55) * drive
        hy = y + 104 - drop - 3.8 * sprint - push - 2 * p.get("load", 0)
        if p.get("push"):
            hy = lerp(hy, y + 102 - 5.3 * (n - t), interval(t, n - 6, n))
        hip = [h, hy]
        twist = drive * sin(phase + 0.56) * (3.1 + 2 * sprint)
        inclination = direction * (
            0.055 * drive + 0.29 * sprint + 0.035 * weight * drive
        )
        inclination += value(p, "lean", t)
        if p.get("push"):
            inclination += 0.11 * sin(pi * sat((t - n + 18) / 18))
        chest = [
            h + 65 * sin(inclination) + twist,
            hy + 65 * cos(inclination) + 1.2 * drive * sin(2 * phase - 1.1),
        ]
        angle = (
            inclination * 0.54 + 0.026 * drive * sin(phase - 0.54) + value(p, "look", t)
        )
        s.update(
            Hip=hip,
            Chest=chest,
            Bend=point(mix(hip, chest, 0.5), -twist * 0.85 - 2.2 * direction, 1.3),
            Head=[
                chest[0] + 54 * sin(angle) - twist * 0.5,
                chest[1] + 54 * cos(angle) - drop * 0.23,
                -angle,
            ],
        )
        for i, key in enumerate(sides):
            q = feet[i].copy()
            for off, land, dest in swings[i]:
                if t <= off:
                    break
                if t >= land:
                    q = [dest, y + 9, 0]
                    continue
                start_x = q[0]
                u = (t - off) / (land - off)
                # Heel folds first in a run. Fully stationary world targets outside the swing.
                lift = (
                    compliance
                    * p.get("lift", 34 if run else 13 if kit else 15)
                    / (1 + 0.09 * p.get("load", 0))
                )
                arc = sin(pi * u) ** 1.55
                q = [
                    lerp(q[0], dest, ease(u))
                    - direction * 13 * arc * sprint * cos(pi * u),
                    y + 9 + lift * arc * (1 + 0.26 * sprint * cos(pi * u)),
                    -direction * (0.24 + 0.4 * sprint) * sin(2 * pi * u) * arc,
                ]
                if q[1] - y - 9 < 0.03:
                    q = [dest if u > 0.5 else start_x, y + 9, 0]
                break
            s["Foot." + key] = q
            side = 1 - 2 * i
            # Forward arm opposes forward foot. Upper arm leads the wrist around a curved path.
            arm = side * direction * cos(phase - 0.18)
            wrist = side * direction * cos(phase - (0.55 if kit else 0.48))
            carry = drive * scale
            shoulder = (3.2 + 3 * sprint) * arm * drive
            dx = (
                direction * (6 + 12 * sprint)
                + shoulder
                + carry * (12 * arm + 9 * wrist + 24 * sprint * wrist)
            )
            dy = (
                -85
                + drive * (4 + 4 * wrist * wrist + 3 * wrist)
                + sprint * (34 + 15 * arm + 8 * wrist)
            )
            dx += side * (1 - drive) * -14
            s["Hand." + key] = [chest[0] + dx, chest[1] + dy, 0]


def arms(s, run):
    # V3 arms are quadratic curves. The elbow pole must lead the visible mid-curve.
    for side in ("Far", "Near"):
        a = s["Chest"]
        b = s["Hand." + side]
        x, y = b[0] - a[0], b[1] - a[1]
        l = max(1, hypot(x, y))
        flex = ease((91 - l) / 40)
        k = 1.03 + (0.39 if run else 0.18) * flex
        m = mix(a, b[:2], 0.5)
        s["Elbow." + side] = mix(m, s["Elbow." + side], k)


def vault(rows, prev):
    if not prev:
        return
    n = len(rows)
    for t, s in enumerate(rows):
        # Carry wrist momentum through launch, then reach for the ground before the roll.
        for i, k in enumerate(("Far", "Near")):
            blend = interval(t, 0, min(12, n * 0.2))
            hand = s["Hand." + k]
            target = point(
                s["Chest"],
                (1 - 2 * i) * 54 * cos(2 * pi * t / n) + 12,
                -46 + (1 - 2 * i) * 20 * cos(2 * pi * t / n),
            )
            target = mix(
                target,
                point(s["Chest"], 64 - i * 35, -54 - i * 10),
                interval(t, n * 0.74, n),
            )
            carry = point(
                s["Chest"],
                prev["Hand." + k][0] - prev["Chest"][0],
                prev["Hand." + k][1] - prev["Chest"][1],
            )
            hand[:2] = mix(carry, target, blend)
            foot = s["Foot." + k]
            if t < 10:
                foot[0] = lerp(prev["Foot." + k][0], foot[0], interval(t, 0, 10))
            if i == 0:
                foot[1] += 12 * interval(t, n * 0.84, n)


def roll(rows, origin, p):
    """Transfer the load through leading sole, palms, scapula, curved back and feet."""
    n = len(rows)
    x, y = origin
    d = p["distance"]

    def route(u):
        return x + hermite(u * n, n, d, p.get("entry", d / n), p.get("exit", d / n))

    for t, s in enumerate(rows):
        u = t / n
        h = route(u)
        # Non-uniform pitching, deepest tuck as pelvis passes over the shoulders.
        hy, angle, neck = sample(
            [
                [0, 102, 0.335, 0.25],
                [0.055, 78, 0.58, 0.52],
                [0.135, 59, 1.04, 1.04],
                [0.21, 69, 1.55, 1.64],
                [0.30, 103, 2.25, 2.3],
                [0.37, 119, 2.9, 3.54],
                [0.44, 104, 3.46, 4.52],
                [0.53, 64, 3.9, 5.30],
                [0.61, 38, 4.34, 5.54],
                [0.69, 21, 4.83, 5.87],
                [0.77, 29, 5.53, 6.17],
                [0.87, 67, 6.05, 6.4],
                [0.96, 101, 6.48, 6.42],
                [1, 104, 6.52, 6.39],
            ],
            u,
        )
        hy -= 6 * (p.get("absorption", 1) - 1) * sin(pi * sat(u / 0.28)) ** 2
        hip = [h, y + hy]
        tuck = interval(u, 0.14, 0.35) * interval(1 - u, 0.23, 0.46)
        chest = point(hip, (65 - 5 * tuck) * sin(angle), (65 - 5 * tuck) * cos(angle))
        chest[1] = max(y + 17, chest[1])
        bend = point(
            mix(hip, chest, 0.5), -13 * tuck * cos(angle), 13 * tuck * sin(angle)
        )
        head = point(chest, (55 - 14 * tuck) * sin(neck), (55 - 14 * tuck) * cos(neck))
        head[1] = max(y + 43, head[1])
        s.update(Hip=hip, Chest=chest, Bend=bend, Head=head + [-neck])
        for i, k in enumerate(("Far", "Near")):
            # Position each planted palm in stage space, independently of root travel.
            a, b = (0.26, 0.415) if i == 0 else (0.285, 0.45)
            palm = route(0.305) + 77 - 26 * i
            start = point(chest, 64 - i * 35, -54 - i * 10)
            hand = mix(start, [palm, y + 11], interval(u, 0, a))
            if u > b:
                dx, dy = sample(
                    [
                        [b, palm - route(b), 11],
                        [0.55, -75 + 34 * i, 26 + i * 7],
                        [0.68, -51 + 39 * i, 88],
                        [0.81, 31 + 30 * i, 117],
                        [1, 44 - 52 * i, 89],
                    ],
                    u,
                )
                hand = [h + dx, y + dy]
            s["Hand." + k] = hand + [0]
            leave, plant = (0.0, 0.865) if not i else (0.19, 0.80)
            start = x + (-36 if not i else 36)
            end = x + d + (-36 if not i else 30)
            dx, dy = sample(
                [
                    [0, -36, 21],
                    [0.13, -59, 33],
                    [0.29, -68, 56],
                    [0.43, -54, 104],
                    [0.56, 16, 134],
                    [0.67, 55, 96],
                    [0.79, 41, 37],
                    [0.865, 8, 9],
                ]
                if not i
                else [
                    [0, 36, 9],
                    [0.19, -21, 9],
                    [0.33, -37, 37],
                    [0.46, -30, 92],
                    [0.58, 48, 116],
                    [0.70, 74, 57],
                    [0.80, 73, 9],
                ],
                u,
            )
            tx = lerp(start, h + dx, interval(u, leave, leave + 0.12))
            tx = lerp(tx, end, interval(u, plant - 0.15, plant))
            if u >= plant:
                dy = 9
            s["Foot." + k] = [tx, y + dy, 0]


def paw_base(i):
    return (22 if i % 2 else -24) + (4 if i < 2 else -4)


def paws(s):
    """Elbow trails the forelimb. Hind stifle leads a folded hock."""
    for i in range(4):
        front = i % 2
        key = str(i)
        q = s["Paw." + key]
        b = s["Chest" if front else "Hips"]
        lift = ease((q[1] - 5.75) / 10)
        wrist = point(
            q, -2.8 - 3.5 * lift if front else -7 - 2 * lift, 6.6 if front else 8.3
        )
        elbow = point(
            mix(b, wrist, 0.48),
            -5.3 - 2.7 * lift if front else 10 + 2.6 * lift,
            1.3 if front else 3.5,
        )
        s["Wrist." + key] = wrist
        s["Joint." + key] = elbow


def tail(s, t, air, sit):
    # Integrate segment directions so transitions do not collapse tail length.
    x, y = s["Hips"]
    for i in range(18):
        u = (i + 1) / 18
        curl = 0.14 * sin(t * 0.097 - 3 * u) + 0.09 * sin(t * 0.049 - 2 * u)
        a = lerp(2.87 - 1.6 * u, 3.10 - 0.51 * u, air) + curl
        key = "Tail." + str(i)
        target = s[key]
        if sit:
            # Turn at the tail base. Linear XY blends would fold the tip through the belly.
            goal = atan2(target[1] - y, target[0] - x)
            a += sit * ((goal - a + pi) % (2 * pi) - pi)
        x += 4 * cos(a)
        y = max(7, y + 4 * sin(a))
        s[key] = mix([x, y], target, interval(sit, 0.82, 1))


def prowl(rows, origin, p):
    x, y = origin
    d = p["distance"]
    n = len(rows)
    stride = p.get("stride", 74)
    if not 42 <= stride <= 100:
        raise ValueError("Specify a walk stride in [42,100]")
    for t, s in enumerate(rows):
        h = x + travel(t, n, d, p.get("entry", 0), p.get("exit", 0), min(36, n * 0.25))
        turn = 1 if d >= 0 else -1
        length = abs(d)
        path = (h - x) * turn
        phase = path / stride
        w = phase * 2 * pi
        amp = interval(path, 0, stride * 0.55) * interval(
            length - path, 0, stride * 0.55
        )
        s["Travel"] = [h, y]
        # Lateral sequence, separated pairs. Solve contacts by distance, not time.
        for i, offset in enumerate((0, 0.25, 0.5, 0.75)):
            # One swing reaches the next fixed footprint. Shorten first and last steps.
            a = (floor(phase - offset) + offset) * stride
            b = a + 0.37 * stride
            previous = 0 if a < stride else a - 0.315 * stride
            following = min(length, a + 0.685 * stride)
            if a < 0:
                previous = following = 0
            elif length - a < 0.08 * stride:
                previous = following = length
            elif length - (a + stride) < 0.08 * stride:
                following = length
            b = min(length, b)
            u = sat((path - a) / max(0.001, b - a))
            rise = sin(pi * u) ** 1.45 if previous != following else 0
            if rise * (9 if i % 2 else 11) < 0.03:
                rise = 0
                u = round(u)
            footprint = lerp(previous, following, ease(u))
            s["Paw." + str(i)] = [
                paw_base(i) + (footprint - path) * turn,
                5.75 + (9 if i % 2 else 11) * rise,
                -0.17 * rise,
            ]
        # Shift the weight before lift. Shoulder and pelvis have different lead and rise.
        rear = sin(2 * w + 0.8)
        front = sin(2 * w - pi + 0.55)
        s["Hips"] = [-24 + amp * 1.6 * sin(w + 0.48), 36 + amp * 1.85 * rear]
        s["Chest"] = [22 + amp * 2.35 * sin(w - 1.04), 36 + amp * 1.6 * front]
        s["Spine"] = point(
            mix(s["Hips"], s["Chest"], 0.5),
            1.2 * amp * cos(w),
            2.6 + amp * 1.9 * sin(2 * w - 0.84),
        )
        s["Head"] = [
            36 + amp * 1.1 * sin(w - 1.49),
            53 + amp * 0.9 * sin(2 * w - 3.31),
            -0.035 * amp * cos(w),
        ]
        s["Ear.0"] = [0.05 * sin(w - 0.4)]
        s["Ear.1"] = [-0.06 * sin(w - 1.2)]
        s["Expression"] = [0.79, 1, 1, 0, 11, 7, 7, 0]
        tail(s, t, 0, 0)
        paws(s)


def feline(rows, action, origin):
    p = action["parameters"]
    n = len(rows)
    if action["motion"] == "prowl":
        prowl(rows, origin, p)
        return
    for t, s in enumerate(rows):
        u = t / n
        f = t + action["start"]
        sit = value(p, "sit", t, 1)
        if action["motion"] == "pounce":
            sit = 0
            ext = sin(pi * u)
            rear = interval(u, 0, 0.24)
            forward = interval(u, 0.63, 0.94)
            pitch = sin(2 * pi * u)
            s["Hips"] = [
                -26 - 5 * ext,
                36 - 5 * pitch + 6 * (1 - rear) + 10 * interval(u, 0.87, 1),
            ]
            s["Chest"] = [
                25 + 6 * ext,
                40
                + 6 * pitch
                - 4 * forward
                + 5 * (1 - rear)
                + 7 * interval(u, 0.88, 1),
            ]
            s["Spine"] = point(
                mix(s["Hips"], s["Chest"], 0.5), 0, 2 - 3 * ext + 4 * forward
            )
            s["Head"] = [
                s["Chest"][0] + 14 + 3 * ext,
                s["Chest"][1] + 16 + 0.9 * ext,
                0.17 * pitch,
            ]
            for i in range(4):
                front = i % 2
                lead = 1 if i < 2 else 0
                if front:
                    dx = 13 * (1 - forward) + 11 * ext
                    dy = (18 + lead * 3) * (1 - forward) + 4 * ext + 3 * lead * forward
                else:
                    dx = -17 * ext + 7 * forward
                    dy = (11 + 3 * lead) * rear * p.get("tuck", 1) + 4 * forward
                s["Paw." + str(i)] = [paw_base(i) + dx, 5.75 + dy, 0]
            tail(s, f, 1, 0)
        else:
            if sit >= 1:
                continue
            # Open into four distinct footprints when leaving the seated pose.
            for i in range(4):
                r = ease((sit - i * 0.244) / 0.268)
                q = s["Paw." + str(i)]
                if q[1] - 5.75 < 0.03:
                    r = round(r)
                    q[1] = 5.75
                q[0] = lerp(paw_base(i), [20, 2, -5, -18][i], r)
            if p.get("launch"):
                push = interval(t, n - 9, n)
                load = value(p, "compress", t)
                s["Hips"] = [
                    -24 - 5 * load / 13 - 2 * push,
                    36 - 0.88 * load + 6 * push**3,
                ]
                s["Chest"] = [22 - 4 * load / 13 + 3 * push, 36 - load + 9 * push**2]
                s["Spine"] = point(mix(s["Hips"], s["Chest"], 0.5), 0, 2 + 0.4 * load)
                s["Head"] = point(s["Chest"], 14, 16) + [0.11 * push]
                for i in (1, 3):
                    r = interval(t, n - 10 + (i == 3) * 2, n)
                    s["Paw." + str(i)] = [
                        paw_base(i) + 13 * r,
                        5.75 + (21 if i == 1 else 18) * r,
                        0,
                    ]
            if p.get("land") and t < 28:
                for i, delay in enumerate((9, 2, 7, 0)):
                    k = interval(t, 0, max(1, delay))
                    s["Paw." + str(i)] = [
                        paw_base(i) + (0 if i % 2 else 7) * (1 - k),
                        5.75 + ([18, 3, 15, 0][i]) * (1 - k),
                        0,
                    ]
                front = sample(
                    [[0, -7], [2, 4], [6, 11], [11, 7], [20, 0], [27, 0]], t
                )[0]
                rear = sample(
                    [[0, -10], [3, 0], [6, 3], [11, 11], [17, 5], [26, 0]], t
                )[0]
                s["Chest"] = [22 + 3 * front / 11, 36 - front]
                s["Hips"] = [-26 + 2 * interval(t, 0, 6) + 2 * rear / 11, 36 - rear]
                s["Spine"] = point(mix(s["Hips"], s["Chest"], 0.5), 0, 2 + 0.2 * rear)
                s["Head"] = [
                    36 + 2 * front / 11,
                    max(37, 52 - 0.67 * front + value(p, "nod", t)),
                    -0.09 * front / 11,
                ]
            tail(
                s,
                f,
                interval(t, n - 18, n)
                if p.get("launch")
                else interval(21 - t, 0, 21)
                if p.get("land")
                else 0,
                sit,
            )
        paws(s)


def apply(rows, rig, action, origin, prev):
    p = action["parameters"]
    if action["motion"] == "stride":
        stride(rows, rig, origin, prev, p)
    elif action["motion"] == "vault":
        vault(rows, prev)
    elif action["motion"] == "shoulder-roll":
        roll(rows, origin, p)
    elif rig == "Markiss":
        feline(rows, action, origin)
    else:
        raise ValueError("Unsupported V2 action")
