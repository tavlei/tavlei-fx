"""Procedural tumbling-leaf flipbooks for weather/leaves realistic (no AI, deterministic, Pillow only).

Each sheet is 8 x 8 cells of 128 px: one leaf seen while it tumbles. Over the 64 frames the leaf turns once in the
image plane and flips twice about its long axis (its width shrinks to a thin edge-on sliver and opens again, showing
the paler back), so the sheet loops with no seam. The leaf is drawn in grey values only (a dark core, a lit translucent band
inside a dark margin, a matte back, a lighter midrib and veins, a few blotches): its hue comes from the emitter's colour.

  python tools/textures/procedural/leaf_tumble.py   # writes textures/procedural/leaf_tumble_{a,b}.png
"""
import math
from pathlib import Path

from PIL import Image, ImageFilter

COLS = ROWS = 8
CELL = 128
BIG = 512  # the leaf is drawn once at this size, then warped per frame
OUT = Path(__file__).resolve().parents[3] / "textures" / "procedural"


def half_width(kind: str, t: float) -> float:
    """Half width of the blade at t (0 = base, 1 = tip), in units of the blade length."""
    if t <= 0 or t >= 1:
        return 0.0
    if kind == "a":  # ovate, finely toothed (beech / birch-like)
        w = 0.3 * math.sin(math.pi * t ** 0.75) ** 1.1
        return w * (1 + 0.035 * math.sin(t * 70))
    # b: oak-like, rounded lobes
    w = 0.27 * math.sin(math.pi * t ** 0.85) ** 0.9
    return w * (0.66 + 0.34 * abs(math.sin(t * math.pi * 4.5 + 0.4)))


def blotch(x: float, y: float, seed: float) -> float:
    return (math.sin(x * 9.1 + seed) * math.sin(y * 7.3 + seed * 2) + 0.5 * math.sin(x * 23 + y * 17 + seed * 3)) / 1.5


def leaf(kind: str, back: bool) -> Image.Image:
    """The flat leaf, tip up, base (with a stalk) down, grey value + alpha."""
    img = Image.new("LA", (BIG, BIG), (0, 0))
    px = img.load()
    length = 0.82  # blade length as a share of the cell
    seed = 1.3 if kind == "a" else 4.1
    for j in range(BIG):
        y = 1 - (j + 0.5) / BIG  # 0 bottom, 1 top
        t = (y - 0.12) / length
        for i in range(BIG):
            x = (i + 0.5) / BIG - 0.5
            xm = x - 0.03 * t * t  # midrib bends a little to one side
            side = 1.03 if xm > 0 else 0.97  # left and right halves differ
            w = half_width(kind, t) * side
            a = 0.0
            v = 0.0
            if 0 < t < 1 and w > 0:
                d = w - abs(xm)  # distance to the rim
                a = max(0.0, min(1.0, d * BIG * 0.7 + 0.5))
                if a > 0:
                    u = abs(xm) / max(w, 1e-4)  # 0 midrib .. 1 rim
                    v = 0.5  # a dark core
                    v += 0.08 if xm > 0 else -0.06  # fold along the midrib: one half catches the light
                    # lit, translucent band just inside the edge, brightest on the lit half; the margin itself is
                    # dark, so no pale fringe shows against a light ground
                    v += 0.4 * math.exp(-((u - 0.7) / 0.14) ** 2) * (1.0 if xm > 0 else 0.6)
                    v -= 0.22 * max(0.0, u - 0.86) / 0.14
                    v += 0.06 * blotch(x, y, seed) - 0.02
                    # midrib and lateral veins
                    rib = max(0.0, 1 - abs(xm) / 0.009)
                    vein_ph = (t - abs(xm) * 1.4) * (9 if kind == "a" else 7)
                    vein = max(0.0, 1 - abs(vein_ph - round(vein_ph)) / 0.07) * (1 - u) * (t < 0.97)
                    if back:
                        v = 0.6 + 0.6 * (v - 0.6)  # matte back, softer contrast
                        v += 0.12 * rib + 0.07 * vein  # raised veins
                    else:
                        v += 0.3 * rib + 0.1 * vein  # light midrib and veins over the dark core
            # stalk
            if -0.11 < t <= 0.02 and abs(x - 0.004 * t) < 0.008:
                a = max(a, 1.0)
                v = 0.55 if a and v == 0 else v
            if a > 0:
                px[i, j] = (round(255 * max(0.0, min(1.0, v))), round(255 * a))
    return img.filter(ImageFilter.GaussianBlur(0.6))


def frame(front: Image.Image, back: Image.Image, f: int) -> Image.Image:
    n = COLS * ROWS
    phi = 2 * math.pi * f / n + 0.35 * math.sin(4 * math.pi * f / n)  # in-plane turn, uneven speed
    theta = 4 * math.pi * f / n  # two flips per cycle
    c = math.cos(theta)
    sx = max(0.1, abs(c))  # edge-on still shows a sliver (the leaf is cupped)
    src = front if c >= 0 else back.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    # light: brightest face-on, darker as it turns away; the back is a little darker overall
    shade = (0.62 + 0.38 * abs(c)) * (1.0 if c >= 0 else 0.86)
    # inverse affine: output pixel -> source pixel (scale x by sx, then rotate by phi, about the centre)
    cs, sn = math.cos(phi), math.sin(phi)
    scale = BIG / CELL
    cx = CELL / 2
    a = cs / sx * scale
    b = sn / sx * scale
    d = -sn * scale
    e = cs * scale
    # source = centre + M * (out - centre)
    m = (a, b, BIG / 2 - a * cx - b * cx, d, e, BIG / 2 - d * cx - e * cx)
    out = src.transform((CELL, CELL), Image.Transform.AFFINE, m, resample=Image.Resampling.BICUBIC)
    l, al = out.split()
    l = l.point(lambda p: round(p * shade))
    return Image.merge("LA", (l, al))


def sheet(kind: str) -> Image.Image:
    front, back = leaf(kind, False), leaf(kind, True)
    img = Image.new("LA", (COLS * CELL, ROWS * CELL), (0, 0))
    for f in range(COLS * ROWS):
        r, c = divmod(f, COLS)
        img.paste(frame(front, back, f), (c * CELL, r * CELL))
    return img.convert("RGBA")


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for kind in ("a", "b"):
        path = OUT / f"leaf_tumble_{kind}.png"
        sheet(kind).save(path, optimize=True)
        print(path)


if __name__ == "__main__":
    main()
