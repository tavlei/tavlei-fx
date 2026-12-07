"""Procedural ground sheets for the realistic zone effects (no AI, deterministic, numpy + Pillow).

Single images (no flipbook), laid flat on the ground by `horizontal` particles. RGB carries value only (grey); the
emitter colour gives the hue (it multiplies the grey). Straight alpha. Every outline is a noise-eroded blob (domain
warped fractal noise on the radius), never a circle or a ring, and the insides carry their own value structure, so a
sheet reads as a surface, not a flat fill:

- zone_mine_scorch: blast-scorched ground round a mine: a dark char heart cut by cracks, radial scorch streaks, grit,
  a ragged soot fringe that breaks up into flecks.
- zone_puddle_pool: a liquid pool: a few big lobes and some satellite drops, a fairly crisp edge with a darker wet
  meniscus line, deeper (darker) towards the middle, faint surface swirls.
- zone_puddle_sheen: soft sky-reflection streaks clipped to the pool's shape (drawn over the pool, same transform).
- zone_surface_coat: a broad thin coat: a wide ragged outline with holes eaten into it, mottled and streaked inside.
- zone_surface_veins: glowing crack veins (ridged-noise lines broken up by noise), for smouldering char.
- zone_mist_wisps: a low streaky mist sheet (long thin noise wisps, soft edges), for gas or frost mist.
- zone_bubble: one surface bubble (a lit dome with a highlight and a dark film edge, slightly irregular), 128 px.

  uv run --with numpy --with pillow python tools/textures/procedural/zone_ground_sheets.py
"""
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

N = 512
OUT = Path(__file__).resolve().parents[3] / "textures" / "procedural"
SCRIPT = "tools/textures/procedural/zone_ground_sheets.py"


def grid(n: int = N):
    y, x = (np.mgrid[0:n, 0:n] + 0.5) / n * 2 - 1
    return x, y


def sample(img: np.ndarray, x: np.ndarray, y: np.ndarray) -> np.ndarray:
    """Bilinear sample of a periodic square array at x, y in [-1, 1] units (wraps)."""
    n = img.shape[0]
    fx = (x + 1) / 2 * n - 0.5
    fy = (y + 1) / 2 * n - 0.5
    x0 = np.floor(fx).astype(int)
    y0 = np.floor(fy).astype(int)
    tx, ty = fx - x0, fy - y0
    x0, y0 = x0 % n, y0 % n
    x1, y1 = (x0 + 1) % n, (y0 + 1) % n
    a = img[y0, x0] * (1 - tx) + img[y0, x1] * tx
    b = img[y1, x0] * (1 - tx) + img[y1, x1] * tx
    return a * (1 - ty) + b * ty


def fbm(rng: np.random.Generator, base: int, octaves: int, n: int = N, gain: float = 0.5) -> np.ndarray:
    """Fractal value noise in [0, 1]: random grids upsampled bicubically (periodic), summed by octave."""
    out = np.zeros((n, n))
    amp, tot = 1.0, 0.0
    for o in range(octaves):
        r = base * 2 ** o
        g = rng.random((r, r))
        g = np.tile(g, (3, 3))  # pad periodically so the bicubic edge wraps
        big = np.asarray(Image.fromarray(g.astype(np.float32), "F").resize((n * 3, n * 3), Image.BICUBIC))[n:2 * n, n:2 * n]
        out += amp * big
        tot += amp
        amp *= gain
    out /= tot
    lo, hi = np.percentile(out, [1, 99])
    return np.clip((out - lo) / (hi - lo), 0, 1)


def smooth(e0: float, e1: float, v: np.ndarray) -> np.ndarray:
    t = np.clip((v - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def cells(rng: np.random.Generator, count: int, x: np.ndarray, y: np.ndarray, warp=(0, 0)) -> np.ndarray:
    """Distance to the nearest cell edge (F2 - F1 of a Worley noise), periodic-free (points cover the square)."""
    pts = rng.uniform(-1.1, 1.1, (count, 2))
    px, py = x + warp[0], y + warp[1]
    d = np.sqrt((px[..., None] - pts[:, 0]) ** 2 + (py[..., None] - pts[:, 1]) ** 2)
    d.sort(axis=-1)
    return d[..., 1] - d[..., 0]


def blob(rng, x, y, size: float, lobes: float, rough: float, base: int = 2):
    """Signed distance-like field (> 0 inside) of a noise-eroded blob: radius warped by low and high noise."""
    low = fbm(rng, base, 3)
    high = fbm(rng, 8, 3)
    wx, wy = fbm(rng, 3, 2) - 0.5, fbm(rng, 3, 2) - 0.5
    xx, yy = x + 0.25 * wx, y + 0.25 * wy
    r = np.hypot(xx, yy)
    return size + lobes * (sample(low, x * 0.5, y * 0.5) - 0.5) + rough * (high - 0.5) - r


def save(name: str, val: np.ndarray, alpha: np.ndarray, kind: str, n: int = N) -> None:
    img = np.zeros((n, n, 4), np.uint8)
    img[..., 0:3] = (np.clip(val, 0, 1) * 255).astype(np.uint8)[..., None]
    img[..., 3] = (np.clip(alpha, 0, 1) * 255).astype(np.uint8)
    Image.fromarray(img, "RGBA").save(OUT / f"{name}.png")
    prov = {
        "asset": f"{name}.png",
        "kind": f"procedural texture ({kind})",
        "generator": {"script": SCRIPT, "tool": "Python + numpy + Pillow, deterministic, no inputs"},
        "output_licence": "CC0-1.0",
        "ai_generated": False,
        "date": "2026-12-07",
        "image": {"size": [n, n], "alpha": "straight", "rgb": "grey value only; the emitter colour gives the hue"},
    }
    (OUT / f"{name}.png.provenance.json").write_text(json.dumps(prov, indent=2) + "\n")


def scorch() -> None:
    rng = np.random.default_rng(31)
    x, y = grid()
    d = blob(rng, x, y, 0.62, 0.5, 0.14)
    r = np.hypot(x, y)
    th = np.arctan2(y, x)
    grit = fbm(rng, 16, 4)
    # Ragged fringe: the sheet fades over a noisy band and breaks into flecks of soot beyond it.
    fleck = smooth(0.62, 0.8, fbm(rng, 24, 2)) * smooth(-0.22, -0.02, d)
    alpha = np.maximum(smooth(-0.02, 0.16, d), 0.8 * fleck) * smooth(-0.02, 0.06, d + 0.2 * fbm(rng, 6, 3))
    # Value: char heart darkest, lighter scorched earth outwards, radial blast streaks, cracks, grit.
    heart = smooth(0.05, 0.6, r + 0.25 * (fbm(rng, 4, 3) - 0.5))
    streak_n = fbm(rng, 16, 3)
    streaks = sample(streak_n, np.cos(th) * 0.7 + 0.04 * r, np.sin(th) * 0.7)
    wx, wy = (fbm(rng, 5, 2) - 0.5) * 0.15, (fbm(rng, 5, 2) - 0.5) * 0.15
    cr = cells(rng, 60, x * 1.6, y * 1.6, (wx, wy))
    crack = (1 - smooth(0.0, 0.03, cr)) * (1 - smooth(0.3, 0.6, r)) * smooth(0.3, 0.5, fbm(rng, 5, 2))
    val = 0.16 + 0.6 * heart + 0.4 * (streaks - 0.5) * smooth(0.1, 0.4, r) + 0.16 * (grit - 0.5)
    val = val * (1 - 0.75 * crack)
    alpha = np.clip(alpha * (0.88 + 0.12 * (1 - heart)), 0, 1)
    save("zone_mine_scorch", val, alpha, "blast-scorched ground patch, noise-eroded outline")


def pool() -> tuple[np.ndarray, np.ndarray]:
    rng = np.random.default_rng(47)
    x, y = grid()
    d = blob(rng, x, y, 0.6, 0.6, 0.05, base=2)
    # Satellite drops near the edge: small thresholded noise blobs just outside the main body.
    drops = smooth(0.8, 0.86, fbm(rng, 10, 2)) * smooth(-0.18, -0.04, d)
    inside = np.maximum(smooth(-0.004, 0.012, d), drops)
    swirl = fbm(rng, 5, 3)
    depth = smooth(0.0, 0.35, d)  # 0 at the edge, 1 deep in the middle
    meniscus = np.exp(-((d - 0.012) / 0.014) ** 2)
    val = 0.92 - 0.42 * depth + 0.1 * (swirl - 0.5) - 0.35 * meniscus
    val = np.where(drops > 0.5, np.minimum(val, 0.7), val)
    alpha = inside * (0.86 + 0.14 * depth)
    save("zone_puddle_pool", val, alpha, "liquid pool, lobed noise outline with a wet meniscus")
    # Sheen: long soft reflection streaks across the pool, broken up by noise, kept off the very edge.
    a = 0.35
    u, v = x * np.cos(a) + y * np.sin(a), -x * np.sin(a) + y * np.cos(a)
    wob = 0.06 * (fbm(rng, 4, 3) - 0.5)
    bands = (np.exp(-((v + 0.12 + wob) / 0.07) ** 2) * np.exp(-((u + 0.05) / 0.38) ** 2)
             + 0.6 * np.exp(-((v + 0.0 + wob) / 0.03) ** 2) * np.exp(-((u - 0.1) / 0.3) ** 2))
    sheen = np.clip(bands, 0, 1) * smooth(0.02, 0.12, d) * (0.45 + 0.55 * smooth(0.25, 0.65, fbm(rng, 6, 3)))
    save("zone_puddle_sheen", np.ones_like(sheen), sheen, "soft reflection streaks clipped to the pool outline")
    return d, inside


def coat() -> None:
    rng = np.random.default_rng(67)
    x, y = grid()
    d = blob(rng, x, y, 0.74, 0.3, 0.2, base=3)
    holes = fbm(rng, 6, 4)
    body = smooth(-0.04, 0.14, d)
    # Holes eaten into the coat (more towards the rim), so it reads as a thin coating over the ground.
    rim = 1 - smooth(0.0, 0.4, d)
    eat = smooth(0.08 + 0.3 * rim, 0.2 + 0.3 * rim, holes)
    mottle = fbm(rng, 4, 4)
    grain = fbm(rng, 16, 4)
    streak = sample(fbm(rng, 4, 3), x * 0.3, y * 3)
    alpha = body * eat * (0.7 + 0.3 * mottle)
    speck = smooth(0.5, 0.85, fbm(rng, 48, 2))
    val = (0.62 + 0.4 * (mottle - 0.5) + 0.2 * (streak - 0.5) + 0.22 * (grain - 0.5) + 0.12 * smooth(0.0, 0.3, holes - 0.3)
           - 0.1 * speck - 0.2 * (1 - smooth(0.0, 0.06, d)))
    save("zone_surface_coat", val, alpha, "broad thin ground coat, noise-eroded outline with holes")


def veins() -> None:
    rng = np.random.default_rng(71)
    x, y = grid()
    wx, wy = (fbm(rng, 4, 2) - 0.5) * 0.12, (fbm(rng, 4, 2) - 0.5) * 0.12
    ridge = 1 - np.abs(2 * sample(fbm(rng, 5, 4), x + wx, y + wy) - 1)
    ridge2 = 1 - np.abs(2 * sample(fbm(rng, 9, 3), x - wy, y + wx) - 1)
    line = np.maximum(smooth(0.93, 0.985, ridge), 0.7 * smooth(0.95, 0.99, ridge2))
    glow = np.asarray(Image.fromarray((line * 255).astype(np.uint8), "L").filter(ImageFilter.GaussianBlur(6))) / 255 * 2.5
    keep = smooth(0.4, 0.6, fbm(rng, 4, 3)) * smooth(0.9, 0.5, np.hypot(x, y))
    alpha = np.clip(line * 0.9 + glow * 0.8, 0, 1) * keep
    val = 0.55 + 0.45 * line
    save("zone_surface_veins", val, alpha, "glowing crack veins from ridged noise")


def mist() -> None:
    rng = np.random.default_rng(83)
    x, y = grid()
    s = sample(fbm(rng, 4, 4), x * 0.6, y * 2.4 + 0.3 * (fbm(rng, 3, 2) - 0.5))
    env = smooth(1.0, 0.35, np.hypot(x * 0.85, y * 1.25))
    alpha = smooth(0.35, 0.85, s) * env * 0.9
    val = 0.75 + 0.25 * s
    save("zone_mist_wisps", val, alpha, "low streaky mist sheet")


def bubble() -> None:
    n = 128
    rng = np.random.default_rng(97)
    x, y = grid(n)
    th = np.arctan2(y, x)
    edge = 0.8 + 0.04 * np.cos(3 * th + 1.1) + 0.03 * np.cos(5 * th + 0.4)
    r = np.hypot(x, y) / edge
    inside = smooth(1.0, 0.94, r)
    film = np.exp(-((r - 0.93) / 0.06) ** 2)
    hl = np.exp(-(((x + 0.3) / 0.16) ** 2 + ((y + 0.32) / 0.11) ** 2))
    val = 0.45 + 0.25 * (1 - r) - 0.25 * film + 0.55 * hl
    alpha = inside * (0.55 + 0.4 * film + 0.4 * hl)
    save("zone_bubble", val, alpha, "one surface bubble with a highlight", n)
    _ = rng


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    scorch()
    pool()
    coat()
    veins()
    mist()
    bubble()


if __name__ == "__main__":
    main()
