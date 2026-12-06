"""Procedural ice-chip sprite for status/freeze realistic (no AI, deterministic).

One 64 x 64 sprite: an angular, elongated shard of ice with 6 uneven corners, cut into flat facets from an off-centre
apex. Value only (greyscale RGB, straight alpha): each facet has its own flat value and one facet edge is a bright
glint, so the particle colour gives the hue and the sprite gives the light. The interior is slightly translucent.

  python tools/textures/procedural/freeze_chip.py   # writes textures/procedural/freeze_chip.png
"""
import math
import random
from pathlib import Path

from PIL import Image

SIZE = 64
SS = 4
OUT = Path(__file__).resolve().parents[3] / "textures" / "procedural"


def main() -> None:
    rng = random.Random(23)
    # corners of an elongated irregular hexagon (long axis tilted), in 0..1 sprite space
    pts = []
    for i in range(6):
        a = 2 * math.pi * i / 6 + rng.uniform(-0.25, 0.25)
        r = rng.uniform(0.7, 1.0)
        x, y = 0.27 * r * math.cos(a), 0.44 * r * math.sin(a)
        c, s = math.cos(0.35), math.sin(0.35)
        pts.append((0.5 + x * c - y * s, 0.5 + x * s + y * c))
    apex = (0.46, 0.42)
    values = [0.95, 0.72, 0.58, 0.66, 0.84, 1.0]

    def cross(o, a, b):
        return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])

    def facet(x: float, y: float) -> int:
        p = (x, y)
        for i in range(6):
            a, b = pts[i], pts[(i + 1) % 6]
            if cross(apex, a, p) >= 0 and cross(a, b, p) >= 0 and cross(b, apex, p) >= 0:
                return i
        return -1

    def edge_dist(p, a, b):
        ax, ay = b[0] - a[0], b[1] - a[1]
        t = max(0.0, min(1.0, ((p[0] - a[0]) * ax + (p[1] - a[1]) * ay) / (ax * ax + ay * ay)))
        return math.hypot(p[0] - a[0] - t * ax, p[1] - a[1] - t * ay)

    img = Image.new("RGBA", (SIZE, SIZE))
    px = img.load()
    for y in range(SIZE):
        for x in range(SIZE):
            hits, val = 0, 0.0
            for sy in range(SS):
                for sx in range(SS):
                    u, v = (x + (sx + 0.5) / SS) / SIZE, (y + (sy + 0.5) / SS) / SIZE
                    f = facet(u, v)
                    if f < 0:
                        continue
                    hits += 1
                    val += values[f]
            if not hits:
                px[x, y] = (255, 255, 255, 0)
                continue
            u, v = (x + 0.5) / SIZE, (y + 0.5) / SIZE
            val /= hits
            glint = max(0.0, 1 - edge_dist((u, v), apex, pts[0]) / 0.03)
            rim = min(edge_dist((u, v), pts[i], pts[(i + 1) % 6]) for i in range(6))
            val = min(1.0, val + 0.35 * glint)
            a = hits / (SS * SS) * (0.82 + 0.18 * max(0.0, 1 - rim / 0.05))
            g = round(255 * val)
            px[x, y] = (g, g, g, round(255 * a))
    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / "freeze_chip.png"
    img.save(path, optimize=True)
    print(path)


if __name__ == "__main__":
    main()
