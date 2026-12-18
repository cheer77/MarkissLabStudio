"""Planar scenery and contact driven effects for native V3 scenes."""

import random
from math import cos, pi, sin

from .stage import disk, ell, empty, layer, lerpc, poly, put, rect, smooth


def key(o, f):
    for k in ("location", "scale", "rotation_euler"):
        o.keyframe_insert(data_path=k, frame=f)


def landscape(kind, config):
    water = kind == "bridge"
    rng = random.Random(822)
    layer("Horizon")
    sky = empty("Light")
    mid = empty("Peaks")
    near = empty("Forest")
    colors = ("ffd79a", "826799", "473d80") if water else ("f9dfd0", "679abb", "305a93")
    rect(colors[2], 0, 0, 6000, 4000, -490, sky)
    for j in range(110):
        rect(
            lerpc(colors[0], colors[1], smooth((j - 10) / 95)),
            0,
            -154 + j * 9,
            4400,
            10,
            -480 + j * 0.1,
            sky,
        )
    for r, c in (
        [(142, "f8bc96"), (134, "ffd79b"), (125, "fff4d1")]
        if water
        else [(109, "d3e2e8"), (102, "fff8df")]
    ):
        ell(c, 238, 285, r, r, -451 - r * 0.01, sky)
    for i in range(52):
        x = rng.uniform(-1250, 1250)
        y = rng.uniform(215, 610)
        if (x - 238) ** 2 + (y - 285) ** 2 > 22800:
            ell("fff4cc", x, y, 1.3, 1.4, -432, sky)
    for i in range(16):
        x = rng.uniform(-1500, 1500)
        y = rng.uniform(189, 500)
        w = rng.uniform(53, 191)
        poly(
            "Cloud",
            "ffe4bb" if water else "f1ebdc",
            [
                (x - w, y),
                (x - w * 0.25, y + 6),
                (x, y + 14),
                (x + w * 0.1, y + 5),
                (x + w, y - 2),
            ],
            -426 + i * 0.04,
            sky,
        )
    for j, c in enumerate(
        ["e59e89", "bf7a89", "845781", "514472"]
        if water
        else ["b8c5d5", "8799bb", "536e99", "354777"]
    ):
        par = mid if j < 2 else near
        for i in range(-9, 12):
            x = i * 244 + 101 * j
            y = (
                216
                - 56 * j
                + rng.randrange(-40, 80)
                + (0 if water else rng.randrange(0, 200))
            )
            w = rng.randrange(162, 290)
            z = -409 + j * 36 + i * 0.1
            poly(
                "Ridge",
                c,
                [
                    (x - w, -370),
                    (x - w, y - 258),
                    (x - w * 0.32, y - 62),
                    (x, y),
                    (x + w * 0.32, y - 90),
                    (x + w, y - 244),
                    (x + w, -370),
                ],
                z,
                par,
            )
            if not water:
                poly(
                    "Snowcap",
                    ["fff9e6", "ebecf4", "cfe3ed", "b2c4dd"][j],
                    [
                        (x - w * 0.32, y - 62),
                        (x, y),
                        (x + w * 0.32, y - 90),
                        (x + w * 0.14, y - 63),
                        (x + 8, y - 76),
                        (x - 25, y - 45),
                    ],
                    z + 0.04,
                    par,
                )
        if j == 3:
            for x in range(-1550, 2250, 24):
                h = rng.uniform(35, 91)
                y = 44 + 32 * cos(x * 0.007) + rng.uniform(-20, 25)
                poly(
                    "Cedar",
                    c,
                    [(x - 28, y - 70), (x, y + h), (x + 28, y - 70)],
                    -265,
                    par,
                )
    if water:
        layer("River")
        rect("426188", 470, -383, 5600, 810, -254)
        for j in range(29):
            rect(
                lerpc("fcbd87", "477698", smooth(j / 27)),
                400,
                17 - j * 7,
                5400,
                8,
                -249 + j * 0.03,
            )
        for j in range(160):
            x = rng.randrange(-1200, 2550)
            y = rng.randrange(-357, 13)
            rect(
                rng.choice(["75adba", "f7cd96", "edb188", "5a8eb0"]),
                x,
                y,
                rng.randrange(11, 99),
                rng.uniform(1, 4),
                -239 + j * 0.02,
            )
        layer("Footbridge")
        for x in range(-1300, 2701, 320):
            for dx in [-87, 87]:
                rect("382539", x + dx, -95, 23, 199, -183, r=0.09)
                rect("79404a", x + dx - 7, -87, 4, 178, -182, r=0.09)
                ell("aab6ab", x + dx - 8, -179, 53, 3, -170)
                rect(
                    "45293b",
                    x + dx * 0.53,
                    -70,
                    18,
                    159,
                    -166,
                    r=0.87 * (1 if dx > 0 else -1),
                )
            rect("45293b", x, 25, 17, 99, -138)
            rect("ffbc6b", x, 76, 23, 7, -137)
            rect("713648", x, 56, 19, 10, -136)
            for i in range(16):
                t = (i + 0.5) / 16
                rect(
                    "754055",
                    x + t * 320,
                    60 - 33 * sin(t * pi),
                    22,
                    4,
                    -140,
                    r=-0.32 * cos(t * pi),
                )
        rect("47263e", 600, -25, 4200, 50, -124)
        rect("995144", 600, -26, 4200, 6, -119)
        for i in range(-22, 43):
            x = i * 64
            rect("a45548", x, -9, 62, 18, -110)
            rect("f8ad5b", x, -3, 62, 6, -108)
            rect("ffe5a0", x, -1, 62, 2, -105)
            ell("673244", x + 20, -11, 2, 2, -99)
            rect("d27850", x - 11, -12, 25, 1.5, -100)
        rect("285678", 600, -422, 5100, 480, 135)
        for j in range(87):
            rect(
                "4686a0",
                rng.uniform(-1080, 2210),
                rng.uniform(-347, -183),
                rng.uniform(12, 65),
                2,
                136 + j * 0.01,
            )
    else:
        layer("Basalt")
        for x in range(-1400, 1500, 145):
            poly(
                "Basalt",
                "31374e",
                [
                    (x - 72, 0),
                    (x + 72, 0),
                    (x + 64, -162),
                    (x - 31, -311),
                    (x - 63, -126),
                ],
                -92,
            )
            poly("Facet", "475470", [(x - 68, -6), (x + 47, -7), (x - 30, -142)], -91)
            rect("88a5bc", x, -13, 144, 14, -90)
            rect("fff2da", x, -4, 144, 8, -89)
    for box in config.get("obstacles", {}).values():
        x, w, h = box["x"], box["width"], box["height"]
        if water:
            rect("5c3040", x, h / 2, w, h, 41)
            for i in range(4):
                rect(
                    "ae5742" if i % 2 else "b86645",
                    x,
                    h * (i + 0.5) / 4,
                    w - 8,
                    h / 4 - 3,
                    42,
                )
            for dx in (-1, 1):
                rect("efa34f", x + dx * (w / 2 - 9), h / 2, 10, h - 6, 43)
                rect("f4b859", x, h / 2, 10, h * 1.22, 43.2 + 0.05 * dx, r=0.8 * dx)
                for y in (10, h - 10):
                    ell("683a42", x + dx * (w / 2 - 9), y, 2.4, 2.4, 44)
            rect("ffe79d", x, h - 3, w, 6, 45)
        else:
            poly(
                "Shale",
                "384162",
                [
                    (x - w / 2, 0),
                    (x - w * 0.36, h * 0.79),
                    (x - w * 0.22, h),
                    (x + 0.38 * w, h),
                    (x + w / 2, 0),
                ],
                37,
            )
            poly(
                "Light",
                "7986a9",
                [
                    (x - w / 2, 0),
                    (x - w * 0.36, h * 0.79),
                    (x - w * 0.22, h),
                    (x + w * 0.25, h),
                    (x, h * 0.26),
                ],
                38,
            )
            rect("fef4d4", x + w * 0.08, h - 5, w * 0.63, 10, 39)
    return [sky, mid, near]


def prop(item):
    layer("Props")
    pivot = empty(item["model"])
    pivot.location.z = item["at"][2]
    for i, (color, vertices) in enumerate(item["shapes"]):
        poly("Detail", color, vertices, i * 0.05, pivot)
    for f, (x, y, a) in enumerate(item["keys"], 1):
        put(pivot, x, y, item["widths"][f-1] if "widths" in item else 1, 1, a)
        key(pivot, f)
    return pivot


def response(material, frame, x, y, power, vx):
    layer("Contact response")
    rng = random.Random(frame)
    if material != "water":
        raise ValueError(material)
    for i in range(32):
        obj = poly("Spray", ["fffbe0", "81dfe4", "c8f7ea"][i % 3], disk, 145 + i * 0.04)
        speed = rng.uniform(3, 10) * power
        dx = rng.uniform(-6, 6) * power + 0.18 * vx
        duration = int(speed * 7.2)
        for n in range(-1, duration + 2):
            w = (9 if i % 3 else 4) * max(0, 1 - n / duration) ** 0.68 if n >= 0 else 0
            put(
                obj,
                x + dx * n,
                y + speed * n - 0.139 * n * n,
                w * 0.62,
                w * 1.46,
                -dx * 0.12,
            )
            key(obj, n + frame)
    for i in range(3):
        for side in (-1, 1):
            o = poly("Wake", "cef6e2", disk, 147 + i * 0.1)
            for t in range(-1, 83):
                u = max(0, t / 82)
                put(
                    o,
                    x + side * power * (21 + 126 * u),
                    y - i * 8 - 7,
                    59 * sin(pi * u),
                    3 * sin(pi * u),
                )
                key(o, frame + t + i * 7)
