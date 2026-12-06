"""Procedural snowflake sprite for weather/snow realistic (no AI, deterministic).

Two 64 x 64 sprites: a soft, slightly irregular clump of snow as a falling flake reads at game distance (a few fused
crystals, not a six-pointed star): several overlapping soft lobes around an off-centre heart. Value only (greyscale
RGB, straight alpha): a near-white heart and a mid-grey rim, so the particle colour gives the hue and the flake keeps
a darker edge that still reads on a light background. The second sprite (snow_flake_soft.png) is the same clump out
of focus, for flakes close to the camera: blurred, lower density, the dark rim spread into a soft cool ring.

  python tools/textures/procedural/snow_flake.py   # writes textures/procedural/snow_flake.png and snow_flake_soft.png
"""
import math
import random
from pathlib import Path

from PIL import Image, ImageFilter

SIZE = 64
OUT = Path(__file__).resolve().parents[3] / "textures" / "procedural"


def main() -> None:
    rng = random.Random(41)
    # Lobes: (centre x, centre y, radius) in 0..1 sprite space, clustered round an off-centre heart.
    lobes = [(0.5, 0.5, 0.17)]
    for i in range(6):
        a = 2 * math.pi * i / 6 + rng.uniform(-0.4, 0.4)
        d = rng.uniform(0.07, 0.13)
        lobes.append((0.5 + d * math.cos(a), 0.5 + d * math.sin(a), rng.uniform(0.09, 0.13)))
    img = Image.new("RGBA", (SIZE, SIZE))
    px = img.load()
    for y in range(SIZE):
        for x in range(SIZE):
            u, v = (x + 0.5) / SIZE, (y + 0.5) / SIZE
            # Fused lobes: their densities add, so neighbours merge into one clump instead of a ring of beads.
            dens = 0.0
            for cx, cy, r in lobes:
                d = math.hypot(u - cx, v - cy) / r
                dens += 0.6 * math.exp(-(d ** 2) * 1.8)
            dens = min(1.0, dens)
            a = min(1.0, dens * 1.3)
            if a < 0.01:
                px[x, y] = (255, 255, 255, 0)
                continue
            # Value: white where dense, a dark grey toward the soft rim (the edge that reads on a light ground).
            val = 0.18 + 0.82 * min(1.0, max(0.0, (dens - 0.55) / 0.4))
            g = round(255 * val)
            px[x, y] = (g, g, g, round(255 * a))
    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / "snow_flake.png"
    img.save(path, optimize=True)
    print(path)
    # Out of focus: premultiply, blur, unpremultiply, so the dark rim spreads without a black fringe.
    pad = Image.new("RGBA", (SIZE * 2, SIZE * 2))
    pad.paste(img, (SIZE // 2, SIZE // 2))
    pad = pad.resize((SIZE, SIZE), Image.LANCZOS)
    pre = Image.new("RGBA", pad.size)
    pp, sp = pre.load(), pad.load()
    for y in range(SIZE):
        for x in range(SIZE):
            r, g, b, a = sp[x, y]
            pp[x, y] = (r * a // 255, g * a // 255, b * a // 255, a)
    pre = pre.resize((SIZE * 2, SIZE * 2), Image.LANCZOS).filter(ImageFilter.GaussianBlur(7)).resize((SIZE, SIZE), Image.LANCZOS)
    soft = Image.new("RGBA", pre.size)
    op, qp = soft.load(), pre.load()
    for y in range(SIZE):
        for x in range(SIZE):
            r, g, b, a = qp[x, y]
            # Clamp the edge of the square to zero alpha.
            e = min(1.0, min(x, y, SIZE - 1 - x, SIZE - 1 - y) / 4)
            if a < 2:
                op[x, y] = (255, 255, 255, 0)
                continue
            op[x, y] = (min(255, r * 255 // a), min(255, g * 255 // a), min(255, b * 255 // a), round(min(255, a * 1.25) * e))
    path = OUT / "snow_flake_soft.png"
    soft.save(path, optimize=True)
    print(path)


if __name__ == "__main__":
    main()
