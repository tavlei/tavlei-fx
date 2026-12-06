"""Procedural falling-water sheet for environment_loop/waterfall realistic (no AI, deterministic).

One 256 x 160 sprite for a `stretched` particle that runs the sheet along its velocity: x is the fall (x = 0 the top,
where the water rolls over the lip, at the particle's head; x = 255 the bottom, where the sheet meets the pool), y is
across the sheet. The
lip is a rounded glossy band with a thin shadow under it where the water curls over; below it the sheet is a bundle
of streaks, bright highlights and darker troughs side by side, which slowly drift across as they fall and break up
toward the bottom into separate ribbons with gaps between them; the sheet is a little narrower at the lip and widens as
it falls, with ragged sides. Value only (greyscale RGB, straight alpha), so the particle colour gives the hue; the
troughs keep the sheet readable on a light ground.

  python tools/textures/procedural/waterfall_sheet.py   # writes textures/procedural/waterfall_sheet.png
"""
import math
import random
from pathlib import Path

from PIL import Image

W, H = 256, 160
OUT = Path(__file__).resolve().parents[3] / "textures" / "procedural"


def noise1d(rng: random.Random, n: int, step: int) -> list[float]:
    """Smooth value noise in 0..1, one value per sample, control points every `step` samples (cosine-interpolated)."""
    pts = [rng.random() for _ in range(n // step + 3)]
    out = []
    for i in range(n):
        k, f = divmod(i / step, 1)
        k = int(k)
        t = (1 - math.cos(math.pi * f)) / 2
        out.append(pts[k] * (1 - t) + pts[k + 1] * t)
    return out


def at(arr: list[float], f: float) -> float:
    """Linear sample of a periodic noise array at a fractional index."""
    n = len(arr)
    k = math.floor(f)
    t = f - k
    return arr[k % n] * (1 - t) + arr[(k + 1) % n] * t


def main() -> None:
    rng = random.Random(23)
    # Streaks across the sheet: fine and coarse noise, so there are thin bright threads and wider dark troughs.
    fine = noise1d(rng, H * 3, 3)
    mid = noise1d(rng, H * 3, 9)
    coarse = noise1d(rng, H * 3, 26)
    # Ragged sides: a slow wobble along the fall, per side.
    left = noise1d(rng, W, 20)
    right = noise1d(rng, W, 20)
    # Break-up: where the lower sheet tears into ribbons (noise across, stretched along the fall).
    tear = noise1d(rng, H * 3, 14)
    tear_along = noise1d(rng, W, 30)
    img = Image.new("RGBA", (W, H))
    px = img.load()
    for x in range(W):
        fall = 1 - x / (W - 1)  # 0 at the lip, 1 at the bottom
        # Streaks drift across a little as they fall (the sheet twists), more toward the bottom.
        drift = 6 * fall * fall
        half = H * (0.36 + 0.09 * fall)
        lo, hi = H / 2 - half * (0.92 + 0.16 * left[x]), H / 2 + half * (0.92 + 0.16 * right[x])
        for y in range(H):
            yy = y + drift + H
            s = 0.5 * at(fine, yy) + 0.3 * at(mid, yy) + 0.2 * at(coarse, yy)
            # Side mask: soft 3 px edges.
            side = min(1.0, max(0.0, (y - lo) / 3), max(0.0, (hi - y) / 3))
            if side <= 0:
                px[x, y] = (255, 255, 255, 0)
                continue
            # Highlights: sharpen the brightest threads; troughs: the low end of the streak noise.
            hl = max(0.0, (s - 0.56) / 0.44) ** 1.3
            val = 0.46 + 0.34 * s + 0.5 * hl
            a = 0.42 + 0.56 * s
            # Lower sheet tears into ribbons: gaps open between the streaks toward the bottom.
            gap = at(tear, yy * 0.7 + 40 * tear_along[x])
            a *= 1 - min(1.0, max(0.0, (fall - 0.3) * 1.8)) * min(1.0, max(0.0, (0.62 - s) / 0.3)) * min(1.0, 0.3 + gap)
            # Lip: the top 16 px is a smooth rounded glossy band, with a thin shadow just under it (the curl).
            d = (W - 1 - x) - 2 * (1 - ((y - H / 2) / (H / 2)) ** 2)  # a slight arch: the middle rolls over first
            if d < 14:
                band = math.sin(max(0.0, min(1.0, d / 14)) * math.pi)
                val = 0.55 + 0.45 * band
                a = max(a, 0.85)
            elif d < 20:
                val *= 0.6 + 0.4 * (d - 14) / 6
            # Top edge soft, bottom fades into the plunge.
            a *= min(1.0, max(0.0, d / 2.5)) * min(1.0, x / 30)
            a *= side
            v = round(255 * min(1.0, val))
            px[x, y] = (v, v, v, round(255 * max(0.0, min(1.0, a))))
    OUT.mkdir(parents=True, exist_ok=True)
    # The stretched particle maps the texture's x = 0 to its head: put the lip there.
    img = img.transpose(Image.FLIP_LEFT_RIGHT)
    path = OUT / "waterfall_sheet.png"
    img.save(path, optimize=True)
    print(path)


if __name__ == "__main__":
    main()
