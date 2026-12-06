"""Procedural rim-spray flipbook for vortex/whirlpool realistic (no AI, deterministic, Pillow only).

The cell wraps a low flaring cone round the funnel mouth: u runs around, v from the rim (bottom of the cell) out and up
to the cone's top edge. Drops are flung off the rim along the spin: each one leaves the rim, runs along u (the spin)
while it climbs the skirt (outward and up) as a short streak along its motion, thins and fades. A low, broken mist band
hugs the rim. Time is periodic: every drop repeats one loop later and the mist only scrolls by whole turns, so frame
63 runs on into frame 0 with no seam. Grey values only: the hue comes from the emitter.

Cells are wide (512 x 96): the skirt is about 9 m round and under 1 m across, so a drop keeps its shape on the mesh.

  python tools/textures/procedural/swirl_rim_spray.py   # writes textures/procedural/swirl_rim_spray.png
"""
import math
import random
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

COLS = ROWS = 8
W, H = 512, 96
SS = 3  # supersampling for smooth streaks
N = COLS * ROWS
DROPS = 240
MARGIN = 3  # clear rows at the top and bottom of each cell
SPIN = 1  # u direction of the spin on this mesh (matches the surface swirl as rendered)
OUT = Path(__file__).resolve().parents[3] / "textures" / "procedural"


def mist(f: int) -> Image.Image:
    """A broken, soft band along the rim, drifting with the spin by one whole turn per loop."""
    img = Image.new("L", (W, H), 0)
    px = img.load()
    rnd = random.Random(5)
    waves = [(rnd.randrange(3, 14), rnd.uniform(0, 2 * math.pi), rnd.uniform(0.5, 1.0)) for _ in range(6)]
    tot = sum(a for *_, a in waves)
    shift = f / N
    for x in range(W):
        u = x / W - SPIN * shift
        n = sum(a * math.sin(2 * math.pi * k * u + ph) for k, ph, a in waves) / tot  # -1..1
        top = 0.18 + 0.12 * (n + 1) / 2  # band height (share of the cell) varies round the rim
        dens = max(0.0, 0.35 + 0.65 * n)
        for y in range(H):
            v = 1 - (y + 0.5) / H  # 0 at the rim
            if v < top:
                px[x, y] = round(255 * 0.32 * dens * (1 - v / top) ** 1.5 * min(1.0, v / 0.03 + 0.4))
    return img.filter(ImageFilter.GaussianBlur(3))


def main() -> None:
    rnd = random.Random(17)
    drops = [{
        "phase": rnd.random(),
        "u0": rnd.random(),
        "life": rnd.uniform(0.1, 0.18),  # share of the loop
        "du": rnd.uniform(0.09, 0.17),  # along the spin over its life (share of a turn)
        "vmax": rnd.uniform(0.3, 0.75),
        "w": rnd.uniform(1.4, 2.6),
        "bright": rnd.uniform(0.75, 1.0),
    } for _ in range(DROPS)]
    atlas = Image.new("LA", (COLS * W, ROWS * H), (0, 0))
    for f in range(N):
        t = f / N
        big = Image.new("L", (W * SS, H * SS), 0)
        draw = ImageDraw.Draw(big)
        for d in drops:
            age = (t - d["phase"]) % 1.0
            if age >= d["life"]:
                continue
            s = age / d["life"]
            # flung fast off the rim, slowing as it climbs: v eases out, u keeps the spin
            v = d["vmax"] * (1 - (1 - s) ** 2)
            u = d["u0"] + SPIN * d["du"] * s
            vel_u = SPIN * d["du"] / d["life"] / N  # per frame
            vel_v = d["vmax"] * 2 * (1 - s) / d["life"] / N
            a = d["bright"] * min(1.0, s / 0.12) * (1 - s) ** 0.7
            tail = 2.2  # streak length in frames of motion
            for wrap in (-1, 0, 1):
                x1 = (u + wrap) * W * SS
                y1 = (1 - v) * H * SS
                x0 = x1 - vel_u * tail * W * SS
                y0 = y1 + vel_v * tail * H * SS
                draw.line([(x0, y0), (x1, y1)], fill=round(255 * a), width=max(1, round(d["w"] * SS * (1 - 0.4 * s))))
        streaks = big.resize((W, H), Image.Resampling.LANCZOS)
        m = mist(f)
        a = ImageChops.lighter(streaks, m)  # alpha: drops over the mist band
        # clear rows at the cell's top and bottom: bilinear sampling at the mesh edge reads the neighbouring cell, and
        # a mist row there would draw a thin ring round the skirt's outer edge
        ImageDraw.Draw(a).rectangle((0, 0, W, MARGIN - 1), fill=0)
        ImageDraw.Draw(a).rectangle((0, H - MARGIN, W, H), fill=0)
        luma = Image.eval(ImageChops.subtract(streaks, m), lambda p: 225 + round(30 * min(1, p / 64)))  # drops white, mist pale
        r, c = divmod(f, COLS)
        atlas.paste(Image.merge("LA", (luma, a)), (c * W, r * H))
    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / "swirl_rim_spray.png"
    atlas.convert("RGBA").save(path, optimize=True)
    print(path)


if __name__ == "__main__":
    main()
