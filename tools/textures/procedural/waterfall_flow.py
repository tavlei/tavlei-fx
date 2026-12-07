"""Procedural falling-water sprites for environment_loop/waterfall realistic (no AI, deterministic).

Writes two value-only sprites (greyscale RGB, straight alpha; the particle colour gives the hue) for `stretched`
particles, x along the particle's motion with the head at x = 0, y across:

- waterfall_body.png (256 x 160): the sheet hanging from the lip (head = lip, at x = 0). A rounded glossy lip, then a
  bundle of streaks (bright highlights beside darker troughs) whose sides are eroded by noise, with a few ribbons torn
  off each side that fall apart from the main sheet; the edges are darker than the middle (the water is thinner and
  shows its cool body colour there), so the sheet reads on a light ground; the lower sheet tears into ribbons.
- waterfall_ribbon.png (128 x 32): one falling ribbon of water (head = the leading, lower end, at x = 0): a rounded
  teardrop head with a bright core and darker rims, tapering into a streaky tail that fades out.

  python tools/textures/procedural/waterfall_flow.py   # writes textures/procedural/waterfall_{body,ribbon}.png
"""
import math
import random
from pathlib import Path

from PIL import Image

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


def clamp(v: float, lo: float = 0.0, hi: float = 1.0) -> float:
    return max(lo, min(hi, v))


def body() -> Image.Image:
    W, H = 256, 160
    rng = random.Random(41)
    fine = noise1d(rng, H * 3, 3)
    mid = noise1d(rng, H * 3, 8)
    coarse = noise1d(rng, H * 3, 24)
    # Eroded sides: two noise bands along the fall per side (a slow wobble and a fine bite).
    l_slow, l_fine = noise1d(rng, W, 34), noise1d(rng, W, 7)
    r_slow, r_fine = noise1d(rng, W, 34), noise1d(rng, W, 7)
    tear = noise1d(rng, H * 3, 12)
    tear_along = noise1d(rng, W, 28)
    # Torn-off side ribbons: gaps that open between the sheet and a ribbon beside it, starting a little below the lip.
    gaps = [(-1, 0.72, 0.16, 6.0), (-1, 0.9, 0.4, 4.0), (1, 0.75, 0.1, 6.5), (1, 0.92, 0.46, 4.0)]
    img = Image.new("RGBA", (W, H))
    px = img.load()
    for x in range(W):
        fall = 1 - x / (W - 1)  # 0 at the lip, 1 at the bottom (drawn lip at the right, flipped below)
        drift = 7 * fall * fall
        half = H * (0.34 + 0.11 * fall)
        bite = 0.08 + 0.2 * fall
        lo = H / 2 - half * (1 - bite * (0.6 * l_slow[x] + 0.4 * l_fine[x]) * 2)
        hi = H / 2 + half * (1 - bite * (0.6 * r_slow[x] + 0.4 * r_fine[x]) * 2)
        for y in range(H):
            yy = y + drift + H
            s = 0.45 * at(fine, yy) + 0.33 * at(mid, yy) + 0.22 * at(coarse, yy)
            side = min(1.0, max(0.0, (y - lo) / 2.5), max(0.0, (hi - y) / 2.5))
            if side <= 0:
                px[x, y] = (255, 255, 255, 0)
                continue
            # Edge distance 0..1 across the half-width: thin, darker water toward the sides.
            e = clamp(min(y - lo, hi - y) / (0.3 * (hi - lo)))
            hl = max(0.0, (s - 0.55) / 0.45) ** 1.4
            val = (0.3 + 0.38 * s + 0.55 * hl) * (0.55 + 0.45 * e ** 0.7)
            a = (0.5 + 0.48 * s) * (0.92 + 0.08 * e)
            # Torn-off side ribbons: a narrow gap at a set position across, wobbling, opening below `start`.
            for sgn, pos, start, wid in gaps:
                if fall < start:
                    continue
                open_ = clamp((fall - start) / 0.15)
                cy = H / 2 + sgn * (pos * half - 3 * (l_slow[x] if sgn < 0 else r_slow[x]))
                d = abs(y - cy)
                if d < wid * open_:
                    a *= clamp(d / (wid * open_) * 1.4 - 0.4)
            # Lower sheet tears into ribbons: gaps open between the streaks toward the bottom.
            g = at(tear, yy * 0.7 + 40 * tear_along[x])
            a *= 1 - clamp((fall - 0.4) * 1.8) * clamp((0.6 - s) / 0.3) * min(1.0, 0.3 + g)
            # Lip: a smooth rounded glossy band with a thin shadow just under it (the curl), slightly arched.
            d = (W - 1 - x) - 2 * (1 - ((y - H / 2) / (H / 2)) ** 2)
            if d < 13:
                band = math.sin(clamp(d / 13) * math.pi)
                val = (0.5 + 0.5 * band) * (0.65 + 0.35 * e)
                a = max(a, 0.88)
            elif d < 19:
                val *= 0.55 + 0.45 * (d - 13) / 6
            a *= clamp(d / 2.5) * clamp(x / 34)
            a *= side
            v = round(255 * clamp(val))
            px[x, y] = (v, v, v, round(255 * clamp(a)))
    return img.transpose(Image.FLIP_LEFT_RIGHT)


def ribbon() -> Image.Image:
    W, H = 128, 32
    rng = random.Random(7)
    streak = noise1d(rng, H * 3, 4)
    wob = noise1d(rng, W, 16)
    img = Image.new("RGBA", (W, H))
    px = img.load()
    for x in range(W):
        t = x / (W - 1)  # 0 at the head (leading, lower end), 1 at the tail
        if t < 0.14:  # rounded teardrop head
            w = math.sqrt(max(0.0, 1 - ((0.14 - t) / 0.14) ** 2))
        else:
            w = (1 - (t - 0.14) / 0.86) ** 0.8 * (0.85 + 0.3 * wob[x])
        half = (H / 2 - 1.5) * min(1.0, w)
        fade = clamp(1 - (t - 0.35) / 0.65) ** 1.3
        for y in range(H):
            dy = abs(y + 0.5 - H / 2)
            if dy > half + 1 or half <= 0:
                px[x, y] = (255, 255, 255, 0)
                continue
            e = clamp(1 - dy / max(half, 0.5))  # 1 at the centre line, 0 at the rim
            s = at(streak, y + 3 * t + H)
            val = 0.4 + 0.35 * e ** 0.6 + 0.3 * max(0.0, (s - 0.5) / 0.5) * e
            if t < 0.14:
                val += 0.15 * e
            a = clamp(half + 1 - dy) * (0.55 + 0.45 * e ** 0.5) * fade * (0.75 + 0.25 * s)
            v = round(255 * clamp(val))
            px[x, y] = (v, v, v, round(255 * clamp(a)))
    return img


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for name, img in (("waterfall_body.png", body()), ("waterfall_ribbon.png", ribbon())):
        path = OUT / name
        img.save(path, optimize=True)
        print(path)


if __name__ == "__main__":
    main()
