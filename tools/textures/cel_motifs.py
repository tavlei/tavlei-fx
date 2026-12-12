"""Rebuild the six original toon motifs. Run from repo root with uv run --with pillow==13.0.0."""

import json
from math import cos, sin, tau, pi
from pathlib import Path
from PIL import Image, ImageDraw

SIZE = 768


def polar(a, r):
    return r * cos(a), r * sin(a)


def xy(p):
    return tuple(round((c + 1) * SIZE / 2) for c in p)


def poly(color, points):
    draw.polygon([xy(p) for p in points], color)


def oval(x, y, r, color):
    draw.ellipse([xy((x - r, y - r)), xy((x + r, y + r))], color)


def gem(a, radius, length, width, color):
    poly(
        color,
        [
            polar(a, radius - length),
            polar(a - width, radius),
            polar(a, radius + length),
            polar(a + width, radius),
        ],
    )


def corona(t):
    for i in range(7):
        a = i * tau / 7
        u = min(1, max(0, (t - 0.03 * (i % 3)) * 1.13))
        h = (0.64 if i % 2 else 0.54) * sin(pi * u) ** 0.52
        for w, color in [
            (0.094, "#8c162a"),
            (0.065, "#ff5317"),
            (0.034, "#ffdb46"),
            (0.012, "#fffdd5"),
        ]:
            for side in (-1, 1):
                pts = []
                for sign in (-1, 1):
                    for j in range(41):
                        v = (j if sign < 0 else 40 - j) / 40
                        b = side * (0.32 * (1 - v) + max(0, u - 0.53) * 0.48 * v)
                        r = 0.23 + h * sin(v * pi / 2) + sign * w * (1 - u**3) * (0.45 + v * 0.6)
                        b += side * sign * w * (1 - u**3) * (1 - v**2) * 1.24
                        pts.append(polar(a + b + 0.16 * v, r))
                poly(color, pts)
        gem(a + 0.16, 0.37 + 0.48 * u, 0.13 * (1 - u), 0.05 * (1 - u), "#ffb52e")


def lotus(t):
    for i in range(8):
        a = i * pi / 4 + 0.32 * t
        for w, color in [
            (0.43, "#103a36"),
            (0.388, "#12976a"),
            (0.316, "#8bd948"),
            (0.225, "#e3ff97"),
        ]:
            pts = []
            for j in range(81):
                v = j * pi / 40
                r = 0.09 + (0.84 - (0.43 - w) * 0.48) * (0.5 - 0.5 * cos(v))
                pts.append(polar(a + w * sin(v) + r * 0.28, r))
            poly(color, pts)
        poly(
            "#fffbd2",
            [polar(a + 0.19, 0.28), polar(a + 0.25, 0.79), polar(a + 0.12, 0.5)],
        )
        gem(a + 0.65, 0.78, 0.096, 0.04, "#abf85e")


def dial(t):
    # Six locked frames separate the forward and reverse sweeps.
    k = round(min(t, 1 - t, 0.39), 6) / 0.39
    a = -0.5 * pi + 4.8 * k
    for r, c in [
        (0.89, "#371352"),
        (0.84, "#ea93ff"),
        (0.815, "#542599"),
        (0.75, "#140c39"),
    ]:
        oval(0, 0, r, c)
    for i in range(60):
        b = i * tau / 60
        major = i % 5 == 0
        gem(
            b,
            0.745,
            0.205 if major else 0.04,
            0.054 if major else 0.012,
            "#ffda88" if major else "#ea93ff",
        )
        if major:
            gem(b, 0.77, 0.067, 0.022, "#7922a3")
    for b, r, c in [(a * 0.35, 0.43, "#ffb44c"), (a, 0.72, "#fffada")]:
        poly(
            c,
            [
                polar(b, r),
                polar(b + pi / 2, 0.055),
                polar(b, -0.18),
                polar(b - pi / 2, 0.055),
            ],
        )
    oval(0, 0, 0.099, "#ec59f6")
    oval(0, 0, 0.059, "#fffacd")
    for i in range(5):
        b = i * 1.257 + 0.34
        r = 0.83 - 0.54 * k
        poly(
            "#b88fff",
            [
                polar(b, 0.89),
                polar(b + 0.19, 0.58),
                polar(b + 0.08, 0.56),
                polar(b + 0.24, r),
                polar(b + 0.02, 0.59),
                polar(b + 0.13, 0.61),
            ],
        )


def umbra(t):
    # The disk stays fixed while the shadow crosses it.
    oval(0, 0, 0.88, "#441052")
    oval(0, 0, 0.83, "#fc7bff")
    oval(0, 0, 0.77, "#fff3ec")
    oval(-0.34 * (1 - t) ** 3, 0, 0.717, "#100828")
    for i in range(16):
        gem(
            i * pi / 8 + t * 0.28, 0.87, 0.11 if i % 4 == 0 else 0.058, 0.033, "#ffa9e8"
        )


def shadow(t):
    bottom = -0.89 + 1.77 * min(1, t * 3.5)
    for w, c in [(0.22, "#46136a"), (0.18, "#ee91ff"), (0.127, "#120626")]:
        w *= 1 - t**3
        poly(
            c,
            [
                (-w, -0.91),
                (w, -0.91),
                (0.62 * w, bottom - 0.11),
                (w, bottom),
                (0, bottom + 0.04),
                (-w, bottom),
                (-0.62 * w, bottom - 0.11),
            ],
        )
    for i in (-1, 1):
        for j in range(3):
            y = -0.86 + (bottom + 0.86) * ((j * 0.33 + t * 2) % 1)
            x = i * (0.24 + 0.14 * t)
            poly("#e26fff", [(x, y), (x + 0.018, y - 0.22), (x - 0.016, y - 0.16)])


def facet(t):
    ink = "#122d62"
    tip = (0.14, -0.94)
    poly(
        ink,
        [
            (-0.33, 0.81),
            (-0.39, -0.25),
            tip,
            (0.39, -0.28),
            (0.25, 0.87),
            (-0.06, 0.97),
        ],
    )
    poly("#2273c6", [(-0.28, 0.78), (-0.34, -0.24), (-0.08, -0.09), (-0.06, 0.91)])
    poly("#48eafa", [(-0.06, 0.91), (-0.08, -0.09), (0.33, -0.28), (0.21, 0.82)])
    poly("#e7ffff", [(-0.34, -0.24), (0.13, -0.84), (-0.08, -0.09)])
    poly("#83ccff", [(-0.08, -0.09), (0.13, -0.84), (0.33, -0.28)])
    poly("#ffffff", [(-0.08, -0.09), (0.17, -0.2), (-0.06, 0.58)])
    poly(
        "#abffff",
        [
            (-0.26, 0.79),
            (-0.11, 0.34),
            (-0.19, 0.82),
            (0.17, 0.61),
            (0.18, 0.79),
            (-0.06, 0.9),
        ],
    )


def braid(t):
    # Sort short strips by depth so the two helices exchange occlusion twice per turn.
    strips = []
    for arm in (0, 1):
        for j in range(120):
            v = j / 120
            a = tau * (1.55 * v - t) + arm * pi
            strips.append((sin(a), arm, v))
    for i in range(24):
        v = (i * 0.618 + t) % 1
        x = (0.17 + 0.52 * v) * sin(i * 34 - 7 * v)
        y = 0.89 - 1.78 * v
        s = 0.024 * sin(pi * v)
        poly("#ff8c17", [(x - s, y), (x, y - 2.7 * s), (x + s, y), (x, y + s)])
    for depth in (-1, 1):
        for scale, c in [
            (1, "#a22122"),
            (0.85, "#ff4612"),
            (0.56, "#ffac14"),
            (0.24, "#fff5aa"),
        ]:
            for z, arm, v in strips:
                if (z >= 0) != (depth == 1):
                    continue
                a = tau * (1.55 * v - t) + arm * pi
                x, y = (0.13 + 0.33 * v) * cos(a), 0.86 - 1.72 * v
                w = (0.066 + 0.105 * (1 - v)) * sin(pi * v) ** 0.44
                oval(x, y, w * scale, c)
                if z > 0.15 and scale == 1 and int(v * 120) % 9 == 0:
                    poly(
                        "#ff7512",
                        [(x, y), (x + 0.055, y - 0.14 * w / 0.1), (x + w * 0.65, y)],
                    )


for name, paint, cols, rows in [
    ("corona", corona, 6, 4),
    ("lotus", lotus, 4, 4),
    ("dial", dial, 6, 5),
    ("umbra", umbra, 4, 3),
    ("shadow", shadow, 4, 4),
    ("facet", facet, 1, 1),
    ("braid", braid, 6, 4),
]:
    sheet = Image.new("RGBA", (256 * cols, 256 * rows))
    for n in range(cols * rows):
        tile = Image.new("RGBA", (SIZE, SIZE))
        draw = ImageDraw.Draw(tile)
        paint(n / max(1, cols * rows - (name != "braid")))
        sheet.paste(
            tile.resize((256, 256), Image.Resampling.BOX),
            (256 * (n % cols), 256 * (n // cols)),
        )
    path = Path("textures/toon") / f"{name}.png"
    sheet.save(path)
    meta = dict(
        asset=path.name,
        made_by="tavlei-fx",
        licence="CC0-1.0",
        tool="Pillow 13.0.0",
        generator="procedural geometry",
        script="tools/textures/cel_motifs.py",
        ai_generated=False,
        cols=cols,
        rows=rows,
    )
    Path(str(path) + ".provenance.json").write_text(
        json.dumps(meta, indent=2) + "\n", encoding="utf8", newline="\n"
    )
