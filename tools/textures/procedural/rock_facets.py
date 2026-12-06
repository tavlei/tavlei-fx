"""Procedural faceted rock value strip for spike meshes (no AI, deterministic).

One 256 x 256 opaque greyscale image that maps onto a whole cone mesh (u around, v up; image rows run top-down, so the
top row is the tip). It is value only: a material ramp over luma turns it into rock, ice or crystal per element.
- Facets: a Voronoi of jittered cells, wrapped in u so the seam around the cone does not show. Each facet is a flat
  plane at its own tilt (a value offset plus a small slope), so it reads as chipped stone lit from above.
- Cracks: a thin dark line along some facet borders (each facet has its own depth, many none).
- Grain: two octaves of value noise, also wrapped in u.
- Light: dark at the foot, lit toward the tip (the ground shades the foot).

  python tools/textures/procedural/rock_facets.py   # writes textures/procedural/rock_facets.png
"""
import math
import random
from pathlib import Path

from PIL import Image

SIZE = 256
CELLS_U, CELLS_V = 5, 8  # facets around and up: taller than wide, like split stone
OUT = Path(__file__).resolve().parents[3] / "textures" / "procedural"


def value_noise(rng: random.Random, period: int):
    grid = [[rng.random() for _ in range(period)] for _ in range(period)]

    def at(x: float, y: float) -> float:
        x0, y0 = math.floor(x), math.floor(y)
        fx, fy = x - x0, y - y0
        fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
        a = grid[y0 % period][x0 % period]
        b = grid[y0 % period][(x0 + 1) % period]
        c = grid[(y0 + 1) % period][x0 % period]
        d = grid[(y0 + 1) % period][(x0 + 1) % period]
        return (a + (b - a) * fx) + ((c + (d - c) * fx) - (a + (b - a) * fx)) * fy

    return at


def main() -> None:
    rng = random.Random(7)
    # jittered facet centres in cell units, with a value offset and a slope (du, dv) per facet
    cells = {}
    for j in range(CELLS_V):
        for i in range(CELLS_U):
            cells[(i, j)] = (
                i + rng.uniform(0.15, 0.85),
                j + rng.uniform(0.15, 0.85),
                rng.uniform(-0.12, 0.12),
                rng.uniform(-0.22, 0.22),
                rng.uniform(0.0, 0.16),
                rng.random() ** 2,  # how deep the crack along this facet's border runs
            )
    n1, n2 = value_noise(rng, 16), value_noise(rng, 32)
    img = Image.new("L", (SIZE, SIZE))
    px = img.load()
    for y in range(SIZE):
        v = 1 - (y + 0.5) / SIZE  # 0 at the foot, 1 at the tip
        cy = v * CELLS_V
        for x in range(SIZE):
            u = (x + 0.5) / SIZE
            cx = u * CELLS_U
            best = second = 9.0
            facet = None
            ci, cj = int(cx), int(cy)
            for dj in (-1, 0, 1):
                for di in (-1, 0, 1):
                    j = cj + dj
                    if j < 0 or j >= CELLS_V:
                        continue
                    i = (ci + di) % CELLS_U
                    fx, fy, off, su, sv, ck = cells[(i, j)]
                    dx = cx - (fx + (ci + di - i))  # wrap in u
                    dy = (cy - fy) * 0.8
                    d = math.hypot(dx, dy)
                    if d < best:
                        second, best, facet = best, d, (dx, dy, off, su, sv, ck)
                    elif d < second:
                        second = d
            dx, dy, off, su, sv, ck = facet
            plane = off + su * dx + sv * dy  # the facet's own tilt
            crack = ck * max(0.0, 1 - (second - best) / 0.07)  # near the border between two facets
            grain = (n1(u * 16, v * 16) - 0.5) * 0.12 + (n2(u * 32, v * 32) - 0.5) * 0.07
            light = 0.2 + 0.72 * v ** 0.85
            val = light + plane + grain - 0.32 * crack
            px[x, y] = max(0, min(255, round(255 * val)))
    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / "rock_facets.png"
    img.convert("RGBA").save(path, optimize=True)
    print(path)


if __name__ == "__main__":
    main()
