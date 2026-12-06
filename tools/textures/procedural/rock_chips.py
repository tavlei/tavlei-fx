"""Procedural rock chip atlas and grit sprite (no AI, no inputs, deterministic by seed): grey luma in RGB, shape in alpha.

Hue comes from the effect's colour keys (the texture multiplies them), so every pixel is neutral grey (r = g = b).

  rock_chips.png  4 x 4 atlas, 128 px cells: 16 angular stone chips (blocky chunks, long shards, thin flakes). Each chip
                  is an irregular polygon split into facets around one or two ridge points; every facet is a plane in 3D
                  lit from the upper left, so the chip reads as faceted stone, plus fine grain and a dark rim.
  rock_grit.png   256 px dust and grit sprite: a soft, noisy dust puff with small angular grains, denser in the middle.

Ground cracks and the faceted strip for spike meshes are ground_crack.py and rock_facets.py.

  python tools/textures/procedural/rock_chips.py [--seed 11]   # writes textures/procedural/rock_{chips,grit}.png + provenance
"""
import argparse
import json
import math
import random
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parents[3] / "textures" / "procedural"
SCRIPT = "tools/textures/procedural/rock_chips.py"
SS = 4  # supersampling for hard, antialiased edges
COLS = ROWS = 4
CELL = 128
LIGHT = (-0.55, -0.6, 0.58)  # image x right, y down, z toward the viewer: light from the upper left, in front


def norm(v):
    n = math.sqrt(sum(c * c for c in v)) or 1.0
    return tuple(c / n for c in v)


L = norm(LIGHT)


def noise(rng: random.Random, size: int, grid: int, lo: int = 0, hi: int = 255) -> Image.Image:
    """Value noise: a grid x grid random image scaled up with bicubic filtering (deterministic for a given rng)."""
    small = Image.frombytes("L", (grid, grid), bytes(rng.randint(lo, hi) for _ in range(grid * grid)))
    return small.resize((size, size), Image.BICUBIC)


def fbm(rng: random.Random, size: int, grids=(4, 8, 16, 32), weights=(0.45, 0.28, 0.17, 0.1)) -> Image.Image:
    out = Image.new("L", (size, size), 0)
    for g, w in zip(grids, weights):
        out = ImageChops.add(out, noise(rng, size, g).point(lambda v, w=w: v * w))
    return out


def lambert(a, b, c) -> float:
    """Shade of the plane through three (x, y, height) points, light L, ambient 0.3."""
    u = (b[0] - a[0], b[1] - a[1], b[2] - a[2])
    v = (c[0] - a[0], c[1] - a[1], c[2] - a[2])
    n = norm((u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]))
    if n[2] < 0:
        n = (-n[0], -n[1], -n[2])
    return 0.3 + 0.7 * max(0.0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2])


# --- chips -------------------------------------------------------------------------------------------------------
KINDS = ["chunk"] * 6 + ["shard"] * 6 + ["flake"] * 4


def chip_outline(rng: random.Random, kind: str) -> list[tuple[float, float]]:
    """An irregular polygon in the unit square around (0, 0)."""
    if kind == "chunk":
        n, aspect, rmin = rng.randint(5, 8), rng.uniform(1.0, 1.5), 0.55
    elif kind == "shard":
        n, aspect, rmin = rng.randint(4, 6), rng.uniform(2.0, 3.0), 0.35
    else:
        n, aspect, rmin = rng.randint(4, 7), rng.uniform(1.3, 1.9), 0.5
    angles = sorted((2 * math.pi * (i + rng.uniform(-0.3, 0.3)) / n) for i in range(n))
    pts = []
    for a in angles:
        r = rng.uniform(rmin, 1.0)
        pts.append((r * math.cos(a) * aspect, r * math.sin(a)))
    if kind == "shard":  # one or two sharp tips along the long axis
        tip = max(range(n), key=lambda i: abs(pts[i][0]))
        pts[tip] = (pts[tip][0] * 1.25, pts[tip][1] * 0.3)
    rot = rng.uniform(0, 2 * math.pi)
    cr, sr = math.cos(rot), math.sin(rot)
    pts = [(x * cr - y * sr, x * sr + y * cr) for x, y in pts]
    s = 0.9 / max(max(abs(x), abs(y)) for x, y in pts)  # fit the cell with a margin
    return [(x * s, y * s) for x, y in pts]


def chip(rng: random.Random, kind: str) -> Image.Image:
    size = CELL * SS
    outline = chip_outline(rng, kind)
    h_ridge = {"chunk": 0.75, "shard": 0.5, "flake": 0.2}[kind]
    rim = [(x, y, rng.uniform(0.0, 0.3)) for x, y in outline]
    # Ridge: one point off centre, or a short ridge line (two points) for shards and some chunks.
    cx, cy = sum(p[0] for p in outline) / len(outline), sum(p[1] for p in outline) / len(outline)
    ridges = [(cx + rng.uniform(-0.25, 0.25), cy + rng.uniform(-0.25, 0.25), h_ridge)]
    if kind == "shard" or rng.random() < 0.4:
        far = max(outline, key=lambda p: (p[0] - cx) ** 2 + (p[1] - cy) ** 2)
        ridges.append((cx + 0.45 * (far[0] - cx), cy + 0.45 * (far[1] - cy), h_ridge * rng.uniform(0.7, 1.0)))
    px = lambda p: ((p[0] * 0.5 + 0.5) * size, (p[1] * 0.5 + 0.5) * size)  # noqa: E731
    val = lambda a, b, c: max(0, min(255, round(30 + 200 * lambert(a, b, c) * rng.uniform(0.9, 1.05))))  # noqa: E731
    shade = Image.new("L", (size, size), 120)
    mask = Image.new("L", (size, size), 0)
    ds, dm = ImageDraw.Draw(shade), ImageDraw.Draw(mask)
    dm.polygon([px(p) for p in outline], fill=255)
    n = len(rim)
    near = []
    for i in range(n):
        a, b = rim[i], rim[(i + 1) % n]
        mid = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
        near.append(min(ridges, key=lambda q: (q[0] - mid[0]) ** 2 + (q[1] - mid[1]) ** 2))
    for i in range(n):  # one facet per rim edge, up to its nearest ridge point
        a, b, r = rim[i], rim[(i + 1) % n], near[i]
        ds.polygon([px(a), px(b), px(r)], fill=val(a, b, r))
    for i in range(n):  # where the nearest ridge point changes, a facet spans both ridge points
        r0, r1 = near[i], near[(i + 1) % n]
        if r0 is not r1:
            v = rim[(i + 1) % n]
            ds.polygon([px(v), px(r0), px(r1)], fill=val(v, r0, r1))
    shade = shade.resize((CELL, CELL), Image.BOX)
    mask = mask.resize((CELL, CELL), Image.BOX)
    # Grain: fine noise and dark pits, then a darker rim one pixel inside the edge.
    grain = ImageChops.multiply(noise(rng, CELL, 12, 205, 255), noise(rng, CELL, 48, 215, 255))
    pits = noise(rng, CELL, 64, 0, 255).point(lambda v: 185 if v > 238 else 255)
    shade = ImageChops.multiply(ImageChops.multiply(shade, grain), pits)
    inner = mask.filter(ImageFilter.MinFilter(3))
    edge = ImageChops.subtract(mask, inner).point(lambda v: 255 - v // 2)
    shade = ImageChops.multiply(shade, edge)
    return Image.merge("RGBA", (shade, shade, shade, mask))


def chips(rng: random.Random) -> Image.Image:
    atlas = Image.new("RGBA", (COLS * CELL, ROWS * CELL), (0, 0, 0, 0))
    kinds = KINDS[:]
    rng.shuffle(kinds)
    for i, kind in enumerate(kinds):
        r, c = divmod(i, COLS)
        atlas.paste(chip(rng, kind), (c * CELL, r * CELL))
    return atlas


# --- grit ---------------------------------------------------------------------------------------------------------
def grit(rng: random.Random, size: int = 256) -> Image.Image:
    fall = Image.radial_gradient("L").resize((size, size), Image.BICUBIC).point(lambda v: max(0, 255 - v * 1.75))
    dust = ImageChops.multiply(fbm(rng, size, grids=(3, 6, 12, 24)).point(lambda v: min(255, max(0, (v - 70) * 2.2))), fall)
    dust = dust.point(lambda v: v * 0.6)
    S = size * SS
    grains = Image.new("L", (S, S), 0)
    shade = Image.new("L", (S, S), 0)
    dg, ds = ImageDraw.Draw(grains), ImageDraw.Draw(shade)
    for _ in range(70):
        a, r = rng.uniform(0, 2 * math.pi), S * 0.36 * rng.random() ** 0.7
        gx, gy, gr = S / 2 + r * math.cos(a), S / 2 + r * math.sin(a), S * rng.uniform(0.006, 0.02)
        k = rng.randint(3, 6)
        rot = rng.uniform(0, 2 * math.pi)
        poly = [(gx + gr * rng.uniform(0.5, 1.2) * math.cos(rot + 2 * math.pi * t / k), gy + gr * rng.uniform(0.5, 1.2) * math.sin(rot + 2 * math.pi * t / k)) for t in range(k)]
        dg.polygon(poly, fill=255)
        ds.polygon(poly, fill=rng.randint(90, 230))
    grains, shade = grains.resize((size, size), Image.BOX), shade.resize((size, size), Image.BOX)
    lum = ImageChops.multiply(Image.new("L", (size, size), 225), noise(rng, size, 48, 190, 255))
    lum = Image.composite(shade, lum, grains.point(lambda v: 255 if v > 96 else 0))
    alpha = ImageChops.lighter(dust, grains)
    return Image.merge("RGBA", (lum, lum, lum, alpha))


def provenance(name: str, kind: str, seed: int, extra: dict | None = None) -> dict:
    p = {
        "asset": name,
        "kind": kind,
        "generator": {"script": SCRIPT, "tool": "Python + Pillow, deterministic, no inputs", "args": ["--seed", str(seed)]},
        "seed": seed,
        "procedural": True,
        "output_licence": "CC0-1.0",
        "ai_generated": False,
        "date": "2026-12-06",
    }
    if extra:
        p.update(extra)
    return p


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--seed", type=int, default=11)
    seed = ap.parse_args().seed
    OUT.mkdir(parents=True, exist_ok=True)
    items = [
        ("rock_chips.png", chips, "procedural sprite atlas (code-drawn angular rock chips and shards, greyscale value + alpha)", {"atlas": {"cols": COLS, "rows": ROWS, "frames": COLS * ROWS, "cell": CELL}}),
        ("rock_grit.png", grit, "procedural sprite (code-drawn dust puff with angular grit, greyscale value + alpha)", None),
    ]
    for i, (name, fn, kind, extra) in enumerate(items):
        img = fn(random.Random(seed * 1000 + i))
        img.save(OUT / name, optimize=True)
        (OUT / f"{name}.provenance.json").write_text(json.dumps(provenance(name, kind, seed, extra), indent=2) + "\n", encoding="utf-8")
        print(OUT / name)


if __name__ == "__main__":
    main()
