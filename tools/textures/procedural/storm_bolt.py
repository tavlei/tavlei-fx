"""Procedural lightning-bolt sprites for weather/storm realistic (no AI, deterministic).

A 512 x 128 sprite per bolt, drawn along +u (u = 0 the cloud end, u = 1 the far end), for `stretched` particles that
run the bolt along their velocity: one jagged main channel (recursive midpoint displacement) that tapers from the cloud end,
with many thin forked branches (some forking again) that split off and taper to points. Value only (greyscale RGB, straight alpha): a near-white core
a few pixels wide and a soft glow around it, so the particle colour gives the hue. Two variants (different seeds) in
one 1 x 2 sheet, so two bolts in one loop are not the same shape.

A matching rim sheet (storm_bolt_rim.png: the same channels a little wider, white, no glow) edges the bolt.

  python tools/textures/procedural/storm_bolt.py   # writes textures/procedural/storm_bolt.png and storm_bolt_rim.png
"""
import math
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

W, H = 512, 128
SS = 2  # supersampling for the core lines
OUT = Path(__file__).resolve().parents[3] / "textures" / "procedural"


def jag(rng: random.Random, a: tuple[float, float], b: tuple[float, float], spread: float, depth: int) -> list[tuple[float, float]]:
    """Midpoint displacement between a and b: the offset shrinks each level, so the path is jagged at every scale."""
    if depth == 0:
        return [a, b]
    m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + rng.uniform(-spread, spread))
    return jag(rng, a, m, spread * 0.55, depth - 1)[:-1] + jag(rng, m, b, spread * 0.55, depth - 1)


def bolt(seed: int, rim: bool = False) -> Image.Image:
    rng = random.Random(seed)
    core = Image.new("L", (W * SS, H * SS), 0)
    d = ImageDraw.Draw(core)
    main = jag(rng, (6, H / 2 + rng.uniform(-6, 6)), (W - 6, H / 2 + rng.uniform(-14, 14)), 38, 7)

    def line(pts: list[tuple[float, float]], width: float, value: int) -> None:
        d.line([(x * SS, y * SS) for x, y in pts], fill=value, width=max(1, round(width * SS)), joint="curve")

    # Main channel: tapers from the cloud end (u = 0) to a thinner strike end, never an even-width tube.
    n = len(main) - 1
    for k in range(n):
        f = 1 - k / n
        line(main[k:k + 2], 2.2 + 2.8 * f, 255)
    # Branches: many thin forks off the main channel past its first tenth; each angles away, may fork again, and
    # tapers to a point (thinner and dimmer toward its tip).
    def branch(x0: float, y0: float, length: float, ang: float, w0: float, depth: int) -> None:
        end = (min(W - 4, x0 + length * math.cos(ang)), min(H - 10.0, max(10.0, y0 + length * math.sin(ang))))
        br = jag(rng, (x0, y0), end, 0.09 * length, 5)
        m = len(br) - 1
        for k in range(m):
            f = 1 - k / m
            line(br[k:k + 2], 0.4 + w0 * f, round(110 + 145 * f))
        if depth > 0:
            for _ in range(rng.randint(0, 2)):
                j = rng.randrange(m // 4, max(m // 4 + 1, m * 3 // 4))
                bx, by = br[j]
                branch(bx, by, length * rng.uniform(0.3, 0.55), ang + rng.choice((-1, 1)) * rng.uniform(0.25, 0.6),
                       w0 * 0.55, depth - 1)

    for _ in range(7):
        i = rng.randrange(len(main) // 10, len(main) * 17 // 20)
        x0, y0 = main[i]
        branch(x0, y0, rng.uniform(60, 170), rng.choice((-1, 1)) * rng.uniform(0.3, 0.8), rng.uniform(1.2, 2.2), 1)
    core = core.resize((W, H), Image.LANCZOS)
    glow = core.filter(ImageFilter.GaussianBlur(3.5))
    halo = core.filter(ImageFilter.GaussianBlur(14))
    if rim:
        # Rim: the channel a little wider and soft, no halo: alpha-blended under the core, it edges the bolt so it
        # reads on a bright sky too.
        wide = core.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.5))
        out = Image.new("RGBA", (W, H))
        px, wp = out.load(), wide.load()
        for y in range(H):
            for x in range(W):
                edge = min(1.0, x / 24, (W - 1 - x) / 24)
                px[x, y] = (255, 255, 255, round(255 * min(1.0, 1.4 * wp[x, y] / 255) * edge))
        return out
    out = Image.new("RGBA", (W, H))
    px, cp, gp, hp = out.load(), core.load(), glow.load(), halo.load()
    for y in range(H):
        # Fade the ends of the sprite so a stretched quad never shows a hard edge.
        for x in range(W):
            edge = min(1.0, x / 24, (W - 1 - x) / 24)
            c, g, h = cp[x, y] / 255, gp[x, y] / 255, hp[x, y] / 255
            a = min(1.0, c + 1.2 * g + 0.12 * h) * edge
            v = min(1.0, 0.55 + 0.45 * c + 0.3 * g)
            px[x, y] = (round(255 * v),) * 3 + (round(255 * a),)
    return out


def main() -> None:
    sheet = Image.new("RGBA", (W, H * 2))
    sheet.paste(bolt(11), (0, 0))
    sheet.paste(bolt(29), (0, H))
    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / "storm_bolt.png"
    sheet.save(path, optimize=True)
    print(path)
    rim = Image.new("RGBA", (W, H * 2))
    rim.paste(bolt(11, rim=True), (0, 0))
    rim.paste(bolt(29, rim=True), (0, H))
    path = OUT / "storm_bolt_rim.png"
    rim.save(path, optimize=True)
    print(path)


if __name__ == "__main__":
    main()
