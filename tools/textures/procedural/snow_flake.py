"""Procedural snowflake sprite for weather/snow realistic (no AI, deterministic).

Two 64 x 64 sprites: a soft, slightly irregular clump of snow as a falling flake reads at game distance (a few fused
crystals, not a six-pointed star): several overlapping soft lobes around an off-centre heart. Value only (greyscale
RGB, straight alpha): one soft white body with a faint darker edge band (no ring), so the particle colour gives the
hue and the flake keeps a thin edge that still reads on a light background. The second sprite (snow_flake_soft.png) is the same clump out
of focus, for flakes close to the camera: the outline blurred into a soft lump of one mid value.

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
    # Outline: a radius that wobbles round the clump (a few low harmonics with random phases), so the flake is an
    # irregular soft lump of fused crystals, not a disc and not a ring of beads.
    harm = [(k, rng.uniform(0.04, 0.09) / k ** 0.5, rng.uniform(0, 2 * math.pi)) for k in (2, 3, 5, 7)]
    img = Image.new("RGBA", (SIZE, SIZE))
    px = img.load()
    for y in range(SIZE):
        for x in range(SIZE):
            u, v = (x + 0.5) / SIZE - 0.5, (y + 0.5) / SIZE - 0.48
            r, th = math.hypot(u, v), math.atan2(v, u)
            edge = 0.3 * (1 + sum(amp * math.sin(k * th + ph) for k, amp, ph in harm))
            # Density: 1 inside, a soft falloff across the outline.
            dens = min(1.0, max(0.0, (edge - r) / 0.06 + 0.45))
            if dens < 0.01:
                px[x, y] = (255, 255, 255, 0)
                continue
            # One soft white body (no bright heart inside a darker halo: that reads as a ring) with a faint darker edge
            # only in the outermost band, so the flake is white on a dark ground and keeps a thin cool edge on a light one.
            depth = min(1.0, max(0.0, (edge - r) / edge))
            rim = min(1.0, max(0.0, 1 - depth / 0.5))
            rim = rim * rim * (3 - 2 * rim)
            a = min(1.0, dens * 1.25)
            val = 1.0 - 0.45 * rim + 0.04 * (-u - v)
            g = round(255 * min(1.0, max(0.0, val)))
            px[x, y] = (g, g, g, round(255 * a))
    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / "snow_flake.png"
    img.save(path, optimize=True)
    print(path)
    # Out of focus: the clump outline blurred into a soft lump of one light value (no dark rim: blurred, a rim would turn
    # into a ring).
    alpha = img.getchannel("A")
    pad = Image.new("L", (SIZE * 2, SIZE * 2), 0)
    pad.paste(alpha.resize((SIZE, SIZE)), (SIZE // 2, SIZE // 2))
    blur = pad.filter(ImageFilter.GaussianBlur(9)).resize((SIZE, SIZE), Image.LANCZOS)
    soft = Image.merge("RGBA", (Image.new("L", (SIZE, SIZE), 170),) * 3 + (blur.point(lambda v: min(255, round(v * 1.3))),))
    path = OUT / "snow_flake_soft.png"
    soft.save(path, optimize=True)
    print(path)


if __name__ == "__main__":
    main()
