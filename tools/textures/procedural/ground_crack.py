"""Procedural realistic ground-crack decals (no AI, deterministic, Python + Pillow only).

Greyscale value + straight alpha, so an effect tints them with a mid ground colour: the fissure's depth goes near black,
its broken lip stays light, and a faint scuffed halo darkens the ground around it. Paths are jagged random walks with
midpoint displacement, independent jitter on each edge, uneven width along the run, forks and hairlines.

  ground_crack_a.png      radial: a crushed crater with 7 uneven main fissures, forks and broken partial cross-cracks
  ground_crack_b.png      radial: a smaller, lopsided crater with 5 fissures (a different seed and layout)
  ground_crack_a_seam.png the thin inner seam of a's paths (white), for a hot glow
  ground_fissure.png      a strip: one wide fissure running along +x (u), near-constant width with ragged edges and
                          short side hairlines; laid along a stretched sprite, its ends overlap the next segment
  ground_fissure_seam.png the strip's thin inner seam (white)
  ground_fissure_tile_lip.png / ground_fissure_tile_depth.png   the same fissure across a square tile, split into its
                          scuffed halo + broken lip and its walls + depth, for flat decals rotated along a path (two
                          layers, so overlapping tiles never cover each other's depth)
  ground_flash_a.png / ground_flash_b.png   a soft, ragged ground flash stretched along +x (white + soft alpha), for a
                          flat (horizontal) quad: a small hot contact spot and a lopsided spill of lobes and thin
                          raking fingers, torn by noise into a ragged rim with loose scraps, never a disc or ellipse;
                          a is broad, b long and thin

  python tools/textures/procedural/ground_crack.py   # writes textures/procedural/ground_*.png
"""
import math
import random
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parents[3] / "textures" / "procedural"
SS = 4  # supersampling for the polygons

Pt = tuple[float, float, float]  # x, y (normalised -1..1), half-width


def noise(rng: random.Random, w: int, h: int, cells: int) -> Image.Image:
    """Smooth value noise in 0..255: a small random grid scaled up bicubic."""
    gw, gh = max(2, cells), max(2, round(cells * h / w))
    g = Image.new("L", (gw, gh))
    g.putdata([rng.randrange(256) for _ in range(gw * gh)])
    return g.resize((w, h), Image.BICUBIC)


def fbm(rng: random.Random, w: int, h: int, base: int) -> Image.Image:
    out = noise(rng, w, h, base)
    for k, wt in ((2, 0.5), (4, 0.3), (8, 0.2)):
        out = Image.blend(out, noise(rng, w, h, base * k), wt)
    return out


def jag(rng: random.Random, pts: list[Pt], rough: float, depth: int) -> list[Pt]:
    """Midpoint displacement: split every segment and push the midpoint sideways by rough x its length."""
    for _ in range(depth):
        out = [pts[0]]
        for (x1, y1, w1), (x2, y2, w2) in zip(pts, pts[1:]):
            dx, dy = x2 - x1, y2 - y1
            L = math.hypot(dx, dy) or 1e-9
            o = rng.uniform(-rough, rough) * L
            out.append(((x1 + x2) / 2 - dy / L * o, (y1 + y2) / 2 + dx / L * o, (w1 + w2) / 2 * rng.uniform(0.7, 1.25)))
            out.append((x2, y2, w2))
        pts = out
    return pts


def walk(rng: random.Random, x: float, y: float, ang: float, length: float, steps: int, w0: float, w1: float, wob: float) -> list[Pt]:
    pts: list[Pt] = [(x, y, w0)]
    for k in range(1, steps + 1):
        ang += rng.uniform(-wob, wob)
        seg = length / steps * rng.uniform(0.75, 1.25)
        x, y = x + seg * math.cos(ang), y + seg * math.sin(ang)
        pts.append((x, y, w0 + (w1 - w0) * k / steps))
    return pts


class Canvas:
    """Supersampled masks in a box: x in [-1, 1], y in [-ah, ah] (ah = aspect half-height)."""

    def __init__(self, w: int, h: int):
        self.w, self.h = w, h
        self.W, self.H = w * SS, h * SS
        self.ah = h / w

    def px(self, x: float, y: float) -> tuple[float, float]:
        return ((x + 1) / 2 * self.W, (y / self.ah + 1) / 2 * self.H)

    def mask(self) -> Image.Image:
        return Image.new("L", (self.W, self.H), 0)

    def line(self, d: ImageDraw.ImageDraw, pts: list[Pt], scale: float, add: float, rng: random.Random, edge_jit: float) -> None:
        """Fill the polyline as one polygon: averaged normals at the joints, left and right edges jittered apart."""
        n = len(pts)
        left, right = [], []

        def wobble() -> list[float]:
            # per-point edge jitter, lightly smoothed along the run: ragged, not saw teeth
            j = [rng.uniform(1 - edge_jit, 1 + edge_jit) for _ in pts]
            return [(j[max(0, i - 1)] + 2 * j[i] + j[min(n - 1, i + 1)]) / 4 for i in range(n)]

        jl, jr = wobble(), wobble()
        for i, (x, y, w) in enumerate(pts):
            ax, ay, _ = pts[max(0, i - 3)]
            bx, by, _ = pts[min(n - 1, i + 3)]
            dx, dy = bx - ax, by - ay
            L = math.hypot(dx, dy) or 1e-9
            nx, ny = -dy / L, dx / L
            a = (w * scale + add) * jl[i]
            b = (w * scale + add) * jr[i]
            left.append(self.px(x + nx * a, y + ny * a))
            right.append(self.px(x - nx * b, y - ny * b))
        d.polygon(left + right[::-1], fill=255)

    def down(self, m: Image.Image, blur: float = 0.6) -> Image.Image:
        return m.resize((self.w, self.h), Image.LANCZOS).filter(ImageFilter.GaussianBlur(blur))


def scale_l(m: Image.Image, k: float) -> Image.Image:
    return m.point(lambda v: min(255, round(v * k)))


def compose(cv: Canvas, rng: random.Random, paths: list[tuple[list[Pt], float]], crater: list[tuple[float, float]] | None,
            seam_paths: list[list[Pt]], halo_k: float = 5.0, self_split: list | None = None,
            lip_k: float = 1.9, core_k: float = 0.42) -> tuple[Image.Image, Image.Image]:
    """paths: (polyline, strength 0..1). Returns (decal RGBA, seam RGBA)."""
    depth, lip, core, halo, seam = cv.mask(), cv.mask(), cv.mask(), cv.mask(), cv.mask()
    dd, dl, dc, dh, ds = (ImageDraw.Draw(m) for m in (depth, lip, core, halo, seam))
    for pts, st in paths:
        cv.line(dh, pts, halo_k, 0.03 * st * halo_k / 5, rng, 0.5)  # scuffed ground around the run
        cv.line(dl, pts, lip_k, 0.006, rng, 0.45)  # the broken lip
        cv.line(dd, pts, 1.0, 0.0, rng, 0.35)  # the open fissure
        cv.line(dc, pts, core_k, 0.0, rng, 0.3)  # its deep shadow
    for pts in seam_paths:
        cv.line(ds, pts, 0.32, 0.0015, rng, 0.35)
    if crater:
        poly = [cv.px(x, y) for x, y in crater]
        dh.polygon([cv.px(x * 1.7, y * 1.7) for x, y in crater], fill=255)
        dl.polygon([cv.px(x * 1.15, y * 1.15) for x, y in crater], fill=255)
        dd.polygon(poly, fill=255)
        dc.polygon([cv.px(x * 0.38 + 0.01, y * 0.5 - 0.008) for x, y in crater], fill=255)
        ds.polygon([cv.px(x * 0.5, y * 0.5) for x, y in crater], fill=255)
    w, h = cv.w, cv.h
    depth, core, seam = cv.down(depth, 0.5), cv.down(core, 0.8), cv.down(seam, 0.5)
    lip = cv.down(lip, 1.0)
    halo = cv.down(halo, 6.0 * w / 512 if crater else 3.0)
    grain = fbm(rng, w, h, 48)
    breakup = fbm(rng, w, h, 24)
    # the lip is broken: noise eats it in places, so it is never a clean outline
    lip_break = breakup.point(lambda v: max(0, min(255, (v - 96) * 4)))
    lip_a = scale_l(ImageChops.multiply(ImageChops.subtract(lip, depth), lip_break), 0.75)
    halo_a = scale_l(ImageChops.multiply(ImageChops.subtract(halo, lip), fbm(rng, w, h, 12)), 0.4)
    # value layers (straight alpha, painted back to front)
    v_halo = grain.point(lambda v: 110 + v // 4)  # dusty, darker ground
    v_lip = grain.point(lambda v: 205 + v // 6)  # light broken lip
    v_wall = grain.point(lambda v: 40 + v // 5)  # fissure walls
    v_core = Image.new("L", (w, h), 6)  # the depth
    val = v_halo.copy()
    alpha = halo_a
    for v, a in ((v_lip, lip_a), (v_wall, depth), (v_core, core)):
        val = Image.composite(v, val, a)
        alpha = ImageChops.screen(alpha, a)
    decal = Image.merge("RGBA", (val, val, val, alpha))
    # the same decal split in two (for tiles laid in a row, so a later tile's lip never covers an earlier one's depth):
    # under = halo and lip, over = the fissure's walls and depth
    under_v = Image.composite(v_lip, v_halo, lip_a)
    under = Image.merge("RGBA", (under_v, under_v, under_v, ImageChops.screen(halo_a, lip_a)))
    over_v = Image.composite(v_core, v_wall, core)
    over = Image.merge("RGBA", (over_v, over_v, over_v, ImageChops.screen(depth, core)))
    if self_split is not None:
        self_split[:] = [under, over]
    # seam: white, broken a little along its length
    seam_a = ImageChops.multiply(seam, breakup.point(lambda v: max(60, min(255, (v - 40) * 3))))
    white = Image.new("L", (w, h), 255)
    return decal, Image.merge("RGBA", (white, white, white, seam_a))


def radial(seed: int, arms: int, size: int, lopsided: float) -> tuple[Image.Image, Image.Image]:
    rng = random.Random(seed)
    cv = Canvas(size, size)
    paths: list[tuple[list[Pt], float]] = []
    seams: list[list[Pt]] = []
    # crater: a lumpy broken polygon, off-round
    cr = 0.13
    crater = []
    for k in range(11):
        a = 2 * math.pi * k / 11
        r = cr * rng.uniform(0.7, 1.25) * (1 + lopsided * math.cos(a - 0.6))
        crater.append((r * math.cos(a), r * math.sin(a)))
    ring = jag(rng, [(x, y, 0.0) for x, y in crater + crater[:1]], 0.18, 2)
    crater = [(x, y) for x, y, _ in ring[:-1]]
    ends: list[tuple[float, list[Pt]]] = []
    base = rng.uniform(0, 2 * math.pi)
    for i in range(arms):
        a = base + 2 * math.pi * (i + rng.uniform(-0.3, 0.3)) / arms
        length = rng.uniform(0.5, 0.88) * (1 + 0.25 * lopsided * math.cos(a - 0.6))
        w0 = rng.uniform(0.028, 0.045)
        start = (cr * 0.8 * math.cos(a), cr * 0.8 * math.sin(a))
        pts = jag(rng, walk(rng, start[0], start[1], a, length, 6, w0, 0.002, 0.45), 0.22, 3)
        paths.append((pts, 1.0))
        seams.append(pts[: int(len(pts) * 0.75)])
        ends.append((a, pts))
        for _ in range(rng.choice([1, 2, 2, 3])):
            j = rng.randrange(len(pts) // 5, len(pts) * 3 // 4)
            x, y, w = pts[j]
            fa = a + rng.choice([-1, 1]) * rng.uniform(0.4, 0.95)
            fl = rng.uniform(0.14, 0.34)
            fork = jag(rng, walk(rng, x, y, fa, fl, 4, w * 0.75, 0.0015, 0.5), 0.25, 3)
            paths.append((fork, 0.7))
            seams.append(fork[: len(fork) // 2])
            # hairlines off the fork
            for _ in range(rng.choice([0, 1, 2])):
                k = rng.randrange(1, len(fork) - 1)
                hx, hy, hw = fork[k]
                ha = fa + rng.choice([-1, 1]) * rng.uniform(0.5, 1.1)
                paths.append((jag(rng, walk(rng, hx, hy, ha, rng.uniform(0.06, 0.14), 3, max(0.003, hw * 0.5), 0.001, 0.6), 0.3, 2), 0.35))
    # broken partial cross-cracks between neighbouring arms (never a full ring)
    ends.sort(key=lambda e: e[0] % (2 * math.pi))
    for i in range(len(ends)):
        if rng.random() < 0.45:
            continue
        (_, p), (_, q) = ends[i], ends[(i + 1) % len(ends)]
        f = rng.uniform(0.25, 0.5)
        a, b = p[int(len(p) * f)], q[int(len(q) * rng.uniform(0.25, 0.5))]
        mid = ((a[0] + b[0]) / 2 * 1.08, (a[1] + b[1]) / 2 * 1.08)
        part = rng.uniform(0.45, 0.8)  # only part of the way across
        bx, by = a[0] + (mid[0] - a[0]) * 2 * part, a[1] + (mid[1] - a[1]) * 2 * part
        cross = jag(rng, [(a[0], a[1], 0.009), (mid[0], mid[1], 0.006), (bx, by, 0.0015)], 0.3, 3)
        paths.append((cross, 0.5))
    # crushed web inside and just around the crater
    for _ in range(9):
        a = rng.uniform(0, 2 * math.pi)
        r0 = rng.uniform(0, cr * 0.6)
        paths.append((jag(rng, walk(rng, r0 * math.cos(a), r0 * math.sin(a), a + rng.uniform(-1, 1), rng.uniform(0.08, 0.16), 3, 0.007, 0.002, 0.7), 0.3, 2), 0.4))
    return compose(cv, rng, paths, crater, seams)


def strip(seed: int, w: int, h: int, hw_k: float = 0.2, wob_k: float = 0.12, hair_k: tuple[float, float] = (0.35, 0.8),
          ext: float = 0.99, taper_k: float = 0.12, halo_k: float = 2.4, x0: float = -0.99,
          split: list | None = None, lip_k: float = 1.9, core_k: float = 0.42) -> tuple[Image.Image, Image.Image]:
    """One fissure along x; widths and wobble are fractions of the half-height (ah), so the same call shape draws the
    4:1 strip and the square tile."""
    rng = random.Random(seed)
    cv = Canvas(w, h)
    ah = cv.ah
    hw = ah * hw_k  # half-width of the fissure in the middle
    pts: list[Pt] = []
    n = 9
    for k in range(n + 1):
        x = x0 + (ext - x0) * k / n
        taper = min(1.0, (x - x0) / taper_k, (ext - x) / taper_k)  # only the ends taper, so overlapping pieces stay one run
        pts.append((x, rng.uniform(-wob_k, wob_k) * ah, hw * rng.uniform(0.7, 1.2) * (0.35 + 0.65 * taper)))
    pts = jag(rng, pts, 0.12, 3)
    # smooth the width along the run (a moving average): the width wanders, the edge stays ragged but not toothed
    m = len(pts)
    pts = [(x, y, sum(pts[k][2] for k in range(max(0, i - 4), min(m, i + 5))) / (min(m, i + 5) - max(0, i - 4)))
           for i, (x, y, _) in enumerate(pts)]
    paths: list[tuple[list[Pt], float]] = [(pts, 1.0)]
    # short side hairlines splitting off the lip
    for _ in range(7):
        j = rng.randrange(4, len(pts) - 4)
        x, y, ww = pts[j]
        side = rng.choice([-1, 1])
        a = side * rng.uniform(0.5, 1.2) + (0 if rng.random() < 0.5 else math.pi)
        L = rng.uniform(*hair_k) * ah
        paths.append((jag(rng, walk(rng, x, y, a, L, 3, ww * 0.3, 0.0008, 0.5), 0.3, 2), 0.35))
    return compose(cv, rng, paths, None, [pts], halo_k, split, lip_k, core_k)


def flash(seed: int, size: int, lobes: int, spread: float, thick: float, fingers: int = 11) -> Image.Image:
    """A ragged ground flash: a small hot spot at the contact point (the quad centre) and an uneven, lopsided spill of
    soft lobes and thin raking fingers along x, eaten by noise into a torn rim with loose scraps. Its body sits well
    below opaque (about 0.45) and only the contact spot reaches 1, so stacked additive copies never clip to one shape."""
    rng = random.Random(seed)
    sm = 96  # field resolution, scaled up smooth
    blobs: list[tuple[float, float, float, float, float, float]] = []  # cx, cy, sx, sy, angle, amp
    lean = rng.choice([-1, 1]) * rng.uniform(0.15, 0.35)  # the spill runs further to one side
    blobs.append((rng.uniform(-0.03, 0.03), rng.uniform(-0.02, 0.02), 0.07, 0.05, rng.uniform(-0.4, 0.4), 2.2))  # contact
    for k in range(lobes):
        side = rng.choice([-1, 1])
        f = rng.random() ** 0.8 * side
        cx = f * spread * (1 + lean * side)
        cy = rng.uniform(-1, 1) * thick * 0.35 * (1 - abs(f) * 0.5)
        sx = rng.uniform(0.07, 0.2) * (1.1 - 0.5 * abs(f))
        sy = rng.uniform(0.35, 0.8) * thick * (1.1 - 0.6 * abs(f))
        blobs.append((cx, cy, sx, sy, rng.uniform(-0.5, 0.5), rng.uniform(0.35, 0.75) * (1.1 - 0.6 * abs(f))))
    for k in range(fingers):
        # thin raking streaks out of the contact, mostly along x (light skimming the ground), different lengths
        a = (0 if rng.random() < 0.5 else math.pi) + rng.uniform(-0.55, 0.55)
        L = rng.uniform(0.25, 0.85) * spread * (1.25 if math.cos(a) * lean > 0 else 0.9)
        cx, cy = math.cos(a) * L * 0.55, math.sin(a) * L * 0.55 * 0.6
        blobs.append((cx, cy, L * 0.5, rng.uniform(0.012, 0.03), math.atan2(math.sin(a) * 0.6, math.cos(a)), rng.uniform(0.3, 0.6)))
    field = [[0.0] * sm for _ in range(sm)]
    for cx, cy, sx, sy, ang, amp in blobs:
        ca, sa = math.cos(ang), math.sin(ang)
        for j in range(sm):
            y = (j + 0.5) / sm * 2 - 1 - cy
            for i in range(sm):
                x = (i + 0.5) / sm * 2 - 1 - cx
                u, v = (x * ca + y * sa) / sx, (-x * sa + y * ca) / sy
                d = u * u + v * v
                if d < 12:
                    field[j][i] += amp * math.exp(-d)
    g = Image.new("L", (sm, sm))
    # soft roll-off: the body saturates gently near 0.45, the contact spot climbs to 1
    g.putdata([min(255, round(255 * (0.5 * (1 - math.exp(-1.6 * v)) + 0.5 * max(0.0, v - 1.2) / 1.2))) for r in field for v in r])
    g = g.resize((size, size), Image.BICUBIC)
    # two noise scales: coarse tears the rim into scraps, fine roughens every edge; the middle keeps more of itself
    coarse = Image.blend(noise(rng, size, size, 7), noise(rng, size, size, 13), 0.4)
    fine = noise(rng, size, size, 31)
    tear = Image.blend(coarse, fine, 0.3).point(lambda v: max(0, min(255, (v - 70) * 2)))
    keep = g.point(lambda v: min(255, v * 3))  # where the field is strong, tearing is weaker
    erosion = ImageChops.screen(tear, ImageChops.multiply(keep, keep))
    a = ImageChops.multiply(g, erosion)
    a = a.filter(ImageFilter.GaussianBlur(size / 256 * 1.2))
    # fade to zero well inside the quad so no edge is cut
    edge = Image.new("L", (size, size), 0)
    ImageDraw.Draw(edge).ellipse([size * 0.04, size * 0.04, size * 0.96, size * 0.96], fill=255)
    a = ImageChops.multiply(a, edge.filter(ImageFilter.GaussianBlur(size * 0.05)))
    white = Image.new("L", (size, size), 255)
    return Image.merge("RGBA", (white, white, white, a))


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    out = {
        "a": radial(11, 7, 512, 0.15),
        "b": radial(23, 5, 512, 0.45),
    }
    for name, (decal, seam) in out.items():
        decal.save(OUT / f"ground_crack_{name}.png", optimize=True)
        if name == "a":  # only a's seam is used (slam's hot glow)
            seam.save(OUT / f"ground_crack_{name}_seam.png", optimize=True)
    decal, seam = strip(5, 512, 128, x0=-0.99)
    decal.save(OUT / "ground_fissure.png", optimize=True)
    seam.save(OUT / "ground_fissure_seam.png", optimize=True)
    # square tile: the fissure runs from just behind the centre to the right edge, so a flat (horizontal) decal spawned at a
    # segment's start and rotated to it covers the segment; the ends taper so neighbours blend at the joints
    split: list = []
    strip(9, 256, 256, 0.3, 0.03, (0.1, 0.26), 0.95, 0.2, 0.6, x0=-0.08, split=split, lip_k=1.45, core_k=0.62)
    split[0].save(OUT / "ground_fissure_tile_lip.png", optimize=True)
    split[1].save(OUT / "ground_fissure_tile_depth.png", optimize=True)
    flash(31, 256, 9, 0.62, 0.22).save(OUT / "ground_flash_a.png", optimize=True)
    flash(47, 256, 8, 0.78, 0.13, 14).save(OUT / "ground_flash_b.png", optimize=True)
    for p in sorted(OUT.glob("ground_*.png")):
        print(p)


if __name__ == "__main__":
    main()
