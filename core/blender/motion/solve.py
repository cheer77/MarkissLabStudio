"""Planar V3 controls. Units are rig units, slopes in units/frame and ballistic time in seconds."""

from math import cos, exp, hypot, pi, sin, sqrt

from .catalog import bank, pivot


def sat(x):
    return min(1, max(0, x))


def ease(x):
    x = sat(x)
    return x * x * (3 - 2 * x)


def lerp(a, b, u):
    return a + (b - a) * u


def mix(a, b, u):
    return [lerp(x, y, u) for x, y in zip(a, b, strict=True)]


def blend(a, b, u):
    return {k: mix(v, b[k], u) for k, v in a.items()}


def hermite(t, n, d, v, w):
    u = sat(t / n)
    return d * ease(u) + n * u * (1 - u) * ((1 - u) * v - u * w)


def sample(keys, t):
    if t <= keys[0][0]:
        return keys[0][1:]
    for i, b in enumerate(keys[1:]):
        if t <= b[0]:
            a = keys[i]
            p = keys[max(i - 1, 0)]
            q = keys[min(i + 2, len(keys) - 1)]

            def slope(a, b, k):
                return (b[k] - a[k]) / (b[0] - a[0]) if a != b else 0

            def tangent(l, r):
                return 2 * l * r / (l + r) if l * r > 0 else 0

            def coord(k, a=a, b=b, p=p, q=q):
                s = slope(a, b, k)
                return a[k] + hermite(
                    t - a[0],
                    b[0] - a[0],
                    b[k] - a[k],
                    tangent(slope(p, a, k), s),
                    tangent(s, slope(b, q, k)),
                )

            return [coord(k) for k in range(1, len(a))]
    return keys[-1][1:]


def value(p, k, t, default=0):
    v = p.get(k, default)
    return sample(v, t)[0] if isinstance(v, list) else v


def point(p, x=0, y=0):
    a = p[2] if len(p) > 2 else 0
    return [p[0] + x * cos(a) - y * sin(a), p[1] + x * sin(a) + y * cos(a)]


def pole(a, b, side, length):
    x, y = b[0] - a[0], b[1] - a[1]
    l = hypot(x, y)
    delta = length**2 - l * l / 4
    h = (
        sqrt(8 + 0.5 * (delta + hypot(delta, 205)))
        * ease(l / 30)
        * side
        / max(0.001, l)
    )
    return [(a[0] + b[0]) / 2 - h * y, (a[1] + b[1]) / 2 + h * x]


def ik(s, face, floor):
    for limb, end, base, r, d in [
        ("Elbow", "Hand", "Chest", 48, -face),
        ("Knee", "Foot", "Hip", 56, face),
    ]:
        for j in (".Far", ".Near"):
            q = pole(s[base], s[end + j], d, r)
            if floor is not None:
                q[1] = max(floor + 9, q[1])
            s[limb + j] = q


# eyes, brow, mouth, inclination, respiratory rate, arm lift
ACT = {
    "calm": (1, 0.04, 0, 0, 0.074, 0),
    "joy": (1.12, 0, 1, -0.1, 0.12, 22),
    "surprise": (1.24, 0, 1, -0.18, 0.15, 18),
    "fear": (1.15, 0.1, 0.8, -0.25, 0.19, 32),
    "panic": (1.28, 0, 1, -0.28, 0.27, 48),
    "doubt": (0.75, 0.3, 0.25, -0.08, 0.06, 7),
    "suspicion": (0.8, 0.75, 0, 0.16, 0.05, 12),
    "annoyance": (0.75, 0.85, 0, 0.05, 0.12, 5),
    "sarcasm": (0.65, 0.23, 0.3, -0.13, 0.05, 12),
    "anger": (0.92, 1, 0, 0.24, 0.14, 29),
    "tired": (0.63, 0.05, 0.5, 0.28, 0.16, -2),
    "relief": (0.86, 0, 0.35, -0.06, 0.049, 0),
    "confusion": (0.96, 0.15, 0.65, -0.09, 0.088, 16),
    "confident": (0.95, 0.55, 0, -0.08, 0.062, 8),
    "resolve": (0.97, 0.94, 0, 0.11, 0.11, 19),
    "shy": (0.8, 0.05, 0, 0.19, 0.085, 6),
}


def flight(height, distance, rise=0, g=1000):
    """Quantize to frames and return velocities that hit the prescribed landing exactly."""
    if not (height > max(rise, 0) and g > 0):
        raise ValueError("Apex must be above both supports")
    n = round(60 * (sqrt(2 * height / g) + sqrt(2 * (height - rise) / g)))
    if n < 2:
        raise ValueError("Flight shorter than two frames")
    vy = launch({"height": height, "distance": distance, "rise": rise}, n, g)
    return {
        "frames": n,
        "velocity": distance * 60 / n,
        "vertical": vy,
        "height": vy * vy / (2 * g),
        "distance": distance,
        "rise": rise,
    }


def launch(p, n, g):
    rise = p.get("rise", 0)
    T = n / 60
    vy = rise / T + g * T / 2
    if vy <= 0 or vy >= g * T:
        raise ValueError("Impossible flight")
    h = vy * vy / (2 * g)
    if (
        abs(h - p.get("height", h)) > g * T / 120 + 1
        or abs(p["distance"] / T - p.get("velocity", p["distance"] / T)) > 1
    ):
        raise ValueError("Height, velocity and landing must agree with gravity")
    return vy


def raw(r, t, n, x, y):
    rig = r["rigs"][0]
    if r["source"] == "samples":
        data = r["samples"]
    else:
        rig, a, b = r["source"]
        data = bank()[rig][a - 1 : b]
    u = (len(data) - 1) * t / n
    i = int(u)
    s = blend(data[i], data[min(i + 1, len(data) - 1)], u - i)
    k = pivot(rig)
    for name, v in s.items():
        if name != "Expression" and (rig != "Markiss" or name == k):
            v[0] += x - data[0][k][0]
            v[1] += y
    return s


def steps(path, n, count, initial, last, pace, load):
    # Alternate world anchors. Swing ends before the next support for a walk.
    out = []
    prev = [v[:] for v in initial]
    for i in range(count):
        a, b = round(i * n / count), round((i + 1) * n / count)
        k = i % 2
        speed = abs(path(b) - path(a)) / (b - a)
        run = sat((speed - 3) / 3)
        dest = (
            [path((b + min(n, b + n / count)) / 2), 9, 0] if i < count - 2 else last[k]
        )
        if i == count - 2:
            dest = [path(b) + max(-27, min(27, (path(n) - path(b)) * 0.4)), 9, 0]
        out.append((a, b, k, prev[k], dest, run))
        prev[k] = dest

    def pose(t):
        feet = [v[:] for v in initial]
        for a, b, k, start, end, run in out:
            u = sat((t - a) / (b - a))
            u = sat((u - 0.1 * (1 - run)) / (0.9 + 0.08 * run))
            if t == n - 1 and b == n:
                u = 1
            pair = mix(start, end, ease(u))
            pair[1] += sin(pi * u) ** 2 * (16 + pace * run) / (1 + load * 0.1)
            pair[2] = -0.42 * sin(2 * pi * u) * run
            feet[k] = pair
            if t < b:
                # Short ballistic double-float at running pace. The previous stance ends before touchdown.
                if run > 0.3 and b < n:
                    flight = sat((u - 0.76) / 0.24)
                    if flight > 0:
                        q = feet[1 - k].copy()
                        q[1] += run * 7 * sin(pi * flight)
                        feet[1 - k] = q
                break
        return feet

    return pose


def generate(a, rig, origin, prev, record, g):
    name = a["motion"]
    p = a["parameters"]
    n = a["end"] - a["start"] + 1
    x, y = origin
    d = p.get("distance", 0)
    face = -1 if rig == "Ember" else 1
    v = p.get("entry", 0)
    w = p.get("exit", 0)
    load = p.get("load", 0)
    surface = p.get("surface", "wood")
    compliance = {"wood": 1, "stone": 0.83, "snow": 1.32, "ice": 0.68}.get(surface, 1)
    if load < 0:
        raise ValueError("Negative load")

    def route(t):
        return x + hermite(t, n, d, v, w)

    startfeet = [[x - 36 * face, 9, 0], [x + 36 * face, 9, 0]]
    if prev and rig != "Markiss":
        startfeet = [
            [prev["Foot." + k][0], prev["Foot." + k][1] - y, 0] for k in ("Far", "Near")
        ]
    endfeet = [[x + d - 36 * face, 9, 0], [x + d + 36 * face, 9, 0]]
    if name == "stride":
        count = p["steps"]
        if not 2 <= count <= n // 5:
            raise ValueError("Stride timing")
        foot = steps(
            route, n, count, startfeet, endfeet, p.get("lift", 20) * compliance, load
        )
    if name in ("vault", "pounce"):
        vy = launch(p, n, g)
    if name == "prowl":
        cycle = p.get("stride", 74)
    if record["source"] != "generator":
        for t in range(n):
            yield raw(record, t, n, x, y)
        return
    for t in range(n):
        u = t / n
        f = t + a["start"]
        h = route(t)
        if rig == "Markiss":

            def cat(i):
                return {k: v[:] for k, v in bank()["Markiss"][round(i) - 1].items()}

            if name == "tabby":
                s = cat(407 + 12 * sin(f * 0.04))
                sit = value(p, "sit", t, 1)
                stand = cat(759)
                stand["Hips"] = [-25, 36]
                stand["Chest"] = [22, 36]
                stand["Spine"] = [0, 38]
                stand["Head"] = [36, 53, 0]
                s = blend(stand, s, sit)
                for i in range(4):
                    q = s["Paw." + str(i)]
                    r = ease((sit - i * 0.244) / 0.268)
                    q[:2] = [
                        lerp([-24, 22, -24, 22][i], [20, 2, -5, -18][i], r),
                        5.75 + 11 * sin(pi * r),
                    ]
                turn = value(p, "turn", t, -1)
                s["Expression"][1:3] = [value(p, "look", t, turn), turn]
                s["Head"][0] += 8 * (turn + 1) * sit
                s["Head"][1] += sin(f * 0.08) * 0.9 + value(p, "nod", t)
                s["Head"][2] = value(p, "tilt", t)
                for i in range(2):
                    s["Ear." + str(i)][0] += (
                        (-1) ** i * value(p, "ears", t - 3 * i) * (1 - 0.4 * i)
                    )
                s["Expression"][3] = value(p, "voice", t)
                s["Expression"][0] *= value(p, "blink", t, 1)
                s["Travel"] = [x, y]
                squash = value(p, "compress", t)
                for k in ("Hips", "Spine", "Chest", "Head"):
                    s[k][1] -= squash * (0.8 if k == "Hips" else 1)
                if p.get("land"):
                    for i in (0, 2):
                        s["Paw." + str(i)][1] += 7 * ease(1 - t / 6)
            elif name == "prowl":
                phase = (h - x) / cycle
                s = cat(8)
                for i in range(18):
                    s["Tail." + str(i)][0] += i * 0.4 * sin(phase * pi * 2 - i * 0.13)
                s["Travel"] = [h, y]

                for i in range(4):
                    j = str(i)
                    c = (phase + 0.5 * (i >= 2) + 0.33 * (i % 2)) % 1
                    q = sat((c - 0.59) / 0.41)
                    s["Paw." + j] = [
                        22 if i % 2 else -24,
                        5.75 + 11 * sin(pi * q) ** 2,
                        0,
                    ]
                    s["Paw." + j][0] += cycle * (0.295 - c + ease(q))
                    # Replant each paw individually at the start and stop.
                    for boundary, base in [(t, x), (n - t, x + d)]:
                        k = ease((boundary - 2 * i) / 12)
                        s["Paw." + j][0] = lerp(
                            base - h + (22 if i % 2 else -24), s["Paw." + j][0], k
                        )
                        s["Paw." + j][1] += 9 * sin(pi * k)
                s["Hips"][1] = 36 + 1.6 * sin(4 * pi * phase)
                s["Chest"][1] = 36 + 1.8 * sin(4 * pi * phase + 2)
                s["Head"][1] = s["Chest"][1] + 17
                s["Expression"] = [0.8, 1, 1, 0, 11, 7, 7, 0]
            elif name == "pounce":
                s = cat(783 + 36 * u)
                s["Travel"] = [x + d * u, y + vy * t / 60 - 0.5 * g * (t / 60) ** 2]
                for i in range(4):
                    q = s["Paw." + str(i)]
                    q[0] = (22 if i % 2 else -24) + (16 if i % 2 else -15) * sin(pi * u)
                    q[1] = (
                        5.75
                        + sin(pi * u) ** 2 * 13 * p.get("tuck", 1)
                        + (0 if i % 2 else 7 * u**5)
                    )
            else:
                raise ValueError(name)
            for i in range(4):
                j = str(i)
                q = s["Paw." + j]
                b = s["Chest" if i % 2 else "Hips"]
                s["Joint." + j] = point(mix(b, q[:2], 0.42), -6 if i % 2 else 7, 1)
                s["Wrist." + j] = point(q, -3 if i % 2 else -6, 6)
            s["Expression"][-1] = 0
            yield s
            continue
        eyes, brow, mouth, att, breath, lift = ACT[a["emotion"]]
        air = sin(pi * u)
        phase = f * breath + (0.6 if rig == "Pip" else 2.3)
        feet = [q[:] for q in startfeet]
        lean = face * att + value(p, "lean", t)
        hy = 104 - value(p, "sink", t) - load * 2
        angle = value(p, "look", t)
        swing = 0
        fold = 0
        if name == "stride":
            feet = foot(t)
            step = pi * p["steps"] * u
            run = sat((abs(route(t + 1) - route(t)) - 2) / 4)
            lean += run * 0.27 * (1 if d > 0 else -1) + 0.035 * sin(step)
            swing = cos(step - 0.22) * (39 + 29 * run)
            hy -= cos(step * 2) * (3.4 + 4.8 * run) + 3 * run
            if p.get("push"):
                hy -= (
                    p["push"]
                    * compliance
                    * (1 + load * 0.05)
                    * sin(pi * sat((t - n + 16) / 16)) ** 2
                )
        elif name == "vault":
            h = x + d * u
            hy = 102 + vy * t / 60 - 0.5 * g * (t / 60) ** 2
            fold = p.get("tuck", 1) * air / (1 + 0.08 * load)
            lean += 0.22 + 0.25 * air + 0.06 * load
            for i, q in enumerate(feet):
                q[0] = (
                    h
                    + lerp(q[0] - x, endfeet[i][0] - x - d, u)
                    + (-23 if i == 0 else 24) * air
                )
                q[1] = hy - 93 + (60 if i == 0 else 72) * fold
                q[2] = (-0.8 if i == 0 else 0.34) * air
            swing = 68 * cos(2 * pi * u) if p.get("lead", 1) > 0 else -68 * cos(pi * u)
        elif name == "shoulder-roll":
            # Angles are unwrapped through a shoulder roll. Hands take weight before hips pass overhead.
            hy, lean, neck, fx, fy, nx, ny, ax, ay, bx, by = sample(
                [
                    [0, 102, 0.32, 0.2, -36, 9, 36, 9, 90, 120, -32, 122],
                    [0.15, 65, 1.05, 1, -48, 9, 34, 9, 138, 39, 110, 38],
                    [0.28, 97, 2.13, 1.83, -80, 28, 2, 9, 93, 11, 69, 11],
                    [0.36, 131, 2.63, 3.15, -74, 75, -18, 41, 57, 11, 33, 11],
                    [0.42, 121, 3.04, 4.52, -77, 98, -42, 60, 34, 11, 12, 11],
                    [0.57, 64, 3.91, 5.34, 18, 151, 61, 125, -69, 25, -36, 19],
                    [0.7, 22, 4.79, 5.63, 74, 89, 87, 48, -53, 93, -10, 86],
                    [0.82, 44, 5.88, 6.37, 36, 9, 73, 9, 54, 125, 75, 94],
                    [1, 103, 6.52, 6.4, -36, 9, 36, 9, 53, 94, -35, 96],
                ],
                u,
            )
            hy -= p.get("absorption", 1) * compliance * 6 * sin(pi * sat(u / 0.28))
            feet = [[h + fx, fy, 0], [h + nx, ny, 0]]
            for i, toe in enumerate(feet):
                leave = 0.04 if not i else 0.18
                join = 0.86 if not i else 0.80
                if u <= leave:
                    toe[:2] = [x + (-36 if not i else 36), 9]
                elif u < 0.42:
                    t0 = sat((u - leave) / (0.42 - leave))
                    toe[0] = lerp(x + (-36 if not i else 36), toe[0], ease(t0))
                    toe[1] += 14 * sin(pi * t0)
                if u >= join:
                    toe[:2] = [x + d + (-36 if not i else 30), 9]
                elif u > 0.6:
                    t0 = sat((u - 0.6) / (join - 0.6))
                    toe[0] = lerp(toe[0], x + d + (-36 if not i else 30), ease(t0))
                    toe[1] += 16 * sin(pi * t0)
        elif name == "slip-under":
            fold = ease(u / 0.32) * ease((1 - u) / 0.28)
            hy -= 44 * fold
            lean += 1.15 * fold
            angle -= 0.5 * fold
        elif name == "low-sweep":
            k = p["hit"]
            r = ease((t - k + 17) / 17) * ease((k + 21 - t) / 21)
            coil = ease(t / (k - 16)) * ease((n - t) / (n - k - 16))
            hy -= 30 * coil + 12 * r
            lean -= 0.54 * coil
            feet[1] = mix(feet[1], [x + p["reach"], 10, 0], r)
            feet[1][1] += 16 * sin(pi * r)
            swing = 55 * coil
        elif name == "unbalance":
            release = p["release"]
            z = sat(t / release)
            flight = max(0, (t - release) / 60)
            speed = p["impulse"] / p["mass"]
            if "water" in p:
                # Drag after entering the water. Asymptotic submersion.
                water = p["water"] / 60
                if flight > water:
                    flight = water + 0.32 * (1 - exp(-(flight - water) / 0.32))
            h = x + speed * (release * z * z / 120 + flight)
            hy += 16 * sin(pi * z) - 0.5 * g * flight**2
            lean += 0.85 * z * z + flight * p["spin"]
            angle += 0.17 * z
            for i in (0, 1):
                r = ease((t - (0 if i else release - 5)) / (release + 4))
                feet[i] = mix(
                    feet[i], [h + (-1 if i else 1) * 65, hy - 45 + i * 54, 0.6], r
                )
            swing = 70 * sin(z * 2.7 + flight * 5)
        elif name != "stance":
            raise ValueError(name)
        hip = [h, y + hy]

        def axis(a, l):
            return [l * sin(a), l * cos(a)]

        chest = point(hip, *axis(lean, 65 + 1.6 * sin(phase)))
        neckangle = (
            neck
            if name == "shoulder-roll"
            else lean * 0.83 + angle + 0.035 * sin(phase - 0.45)
        )
        head = point(chest, *axis(neckangle, 55 - 6 * fold))
        head[1] = (
            max(head[1], y + (46 if name == "shoulder-roll" else 36))
            if name != "unbalance"
            else head[1]
        )
        s = {
            "Hip": hip,
            "Chest": chest,
            "Head": head + [-neckangle],
            "Bend": point(mix(hip, chest, 0.5), face * (3 + 3 * sin(phase - 0.8)), 1),
            "Expression": [eyes * value(p, "blink", t, 1), brow, mouth],
        }
        for i, key in enumerate((".Far", ".Near")):
            q = feet[i]
            q[1] += y
            s["Foot" + key] = q
            dx = (1 - 2 * i) * (swing - 28) + face * 9
            hand = point(
                chest, dx, -sqrt(max(500, 78**2 - dx**2)) + lift + 2 * sin(phase + i)
            )
            if name == "shoulder-roll":
                hand = [h + (ax if not i else bx), y + (ay if not i else by)]
                if 0.28 <= u <= 0.42:
                    hand[0] = route(0.28 * n) + (93 if not i else 69)
                elif 0.42 < u < 0.57:
                    hand[0] = lerp(
                        route(0.28 * n) + (93 if not i else 69),
                        hand[0],
                        ease((u - 0.42) / 0.15),
                    )
            if "hand" + key in p:
                hand = point(hip, *sample(p["hand" + key], t))
            if name != "unbalance":
                hand[1] = max(y + 11, hand[1])
            s["Hand" + key] = hand + [0]
        ik(s, face, None if name == "unbalance" else y)
        yield s
