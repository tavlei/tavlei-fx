"""Procedural ground sheets for the realistic zone effects (no AI, deterministic, numpy + Pillow).

Single images (no flipbook), laid flat on the ground by `horizontal` particles. RGB carries value only (grey); the
emitter colour gives the hue (it multiplies the grey). Straight alpha. Every outline is a noise-eroded blob (domain
warped fractal noise on the radius), never a circle or a ring, and the insides carry their own value structure, so a
sheet reads as a surface, not a flat fill:

- zone_mine_scorch: blast-scorched ground round a mine: a dark char heart cut by a few irregular fissures, radial scorch streaks, grit,
  a ragged soot fringe that breaks up into flecks.
- zone_mine_casing: grimy worn metal (grime blotches, rust streaks, a dirt band, scratches) for the mine's dome.
- zone_mine_cracks: the scorch's fissures alone (same layout), lit only near the device, tinted per element over it.
- zone_puddle_pool: a liquid pool: a few big lobes and some satellite drops, a fairly crisp edge with a darker wet
  meniscus line, deeper (darker) towards the middle, faint surface swirls.
- zone_puddle_sheen: broken sky-reflection patches clipped to the pool's shape (drawn over the pool, same transform).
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
    alpha = np.maximum(smooth(-0.02, 0.1, d), 0.9 * fleck) * smooth(-0.02, 0.06, d + 0.2 * fbm(rng, 6, 3))
    # Value (kept dark, so it reads as burnt ground on a light floor too): a black char heart, dark burnt earth with
    # radial blast streaks and grit, cracks, and a scorched edge: a darker sooty band just inside the ragged outline
    # with a thin rust-brown burnt line at its very rim.
    heart = smooth(0.05, 0.6, r + 0.25 * (fbm(rng, 4, 3) - 0.5))
    streak_n = fbm(rng, 16, 3)
    streaks = sample(streak_n, np.cos(th) * 0.7 + 0.04 * r, np.sin(th) * 0.7)
    # Cracks: a few irregular fissures running out from the device (ridged noise round the centre, wandering, broken,
    # each ending at its own length), thinning outward, plus a few faint hairline branches; no cell net.
    wander = (fbm(rng, 4, 3) - 0.5) * 0.9
    tw = th + wander * (0.3 + r)
    ang = fbm(rng, 6, 3)
    ridge = 1 - np.abs(2 * sample(ang, 0.42 * np.cos(tw), 0.42 * np.sin(tw)) - 1)
    reach = 0.42 + 0.4 * sample(fbm(rng, 3, 2), 0.5 * np.cos(th), 0.5 * np.sin(th))
    thin = 0.925 + 0.06 * smooth(0.1, 0.8, r / reach)
    main_c = smooth(thin, thin + 0.02, ridge) * smooth(reach, reach - 0.15, r) * smooth(0.05, 0.12, r)
    main_c *= smooth(0.15, 0.35, fbm(rng, 10, 2))  # breaks along each fissure
    hx, hy = (fbm(rng, 5, 2) - 0.5) * 0.2, (fbm(rng, 5, 2) - 0.5) * 0.2
    hair = 1 - np.abs(2 * sample(fbm(rng, 7, 3), x * 0.8 + hx, y * 0.8 + hy) - 1)
    hair_c = 0.6 * smooth(0.96, 0.985, hair) * smooth(0.5, 0.2, r) * smooth(0.55, 0.75, fbm(rng, 6, 2))
    crack = np.clip(np.maximum(main_c, hair_c), 0, 1)
    edge_soot = np.exp(-((d - 0.07) / 0.06) ** 2)
    burnt_rim = np.exp(-((d - 0.012) / 0.014) ** 2) * smooth(0.3, 0.6, fbm(rng, 10, 2))
    val = 0.1 + 0.32 * heart + 0.22 * (streaks - 0.5) * smooth(0.1, 0.4, r) + 0.14 * (grit - 0.5)
    val = val * (1 - 0.55 * edge_soot) + 0.22 * burnt_rim
    val = val * (1 - 0.8 * crack)
    alpha = np.clip(alpha * (0.94 + 0.06 * (1 - heart)), 0, 1)
    save("zone_mine_scorch", val, alpha, "blast-scorched ground patch, noise-eroded outline, scorched edge")
    # The same cracks alone (plus a faint seep beside them), for the element tint: embers, frost, moss, acid, water.
    seep = np.asarray(Image.fromarray((crack * 255).astype(np.uint8), "L").filter(ImageFilter.GaussianBlur(3))) / 255
    near = smooth(0.5, 0.12, r)  # lit only near the device, dying out along each fissure
    calpha = np.clip(crack * 0.9 + seep * 0.25, 0, 1) * near * smooth(0.0, 0.08, d)
    save("zone_mine_cracks", 0.55 + 0.45 * crack * near, calpha,
         "the mine scorch's crack lines alone, lit near the device, for an element tint")


def centre(*imgs: np.ndarray, mask: np.ndarray) -> list[np.ndarray]:
    """Roll images so the mask's centroid sits in the middle of the sheet (the sheets have a clear border)."""
    n = mask.shape[0]
    yy, xx = np.mgrid[0:n, 0:n]
    w = mask.sum()
    dy, dx = int(round(n / 2 - (yy * mask).sum() / w)), int(round(n / 2 - (xx * mask).sum() / w))
    return [np.roll(np.roll(i, dy, axis=0), dx, axis=1) for i in imgs]


def casing() -> None:
    """Grimy metal skin for the mine's dome mesh (u wraps round, v runs up): dull worn metal, dark grime blotches,
    rust and dirt streaks running down from the top, a dirt band where it meets the ground, fine scratches."""
    n = 256
    rng = np.random.default_rng(37)
    x, y = grid(n)
    v = (y + 1) / 2  # 0 at the top row, 1 at the bottom row
    blot = fbm(rng, 4, 4, n)
    grain = fbm(rng, 32, 3, n)
    streak = sample(fbm(rng, 16, 3, n), x, y * 0.08)
    scratch = smooth(0.9, 0.97, 1 - np.abs(2 * sample(fbm(rng, 12, 2, n), x * 0.4 + 0.3 * y, y * 2.5) - 1))
    dirt = smooth(0.55, 1.0, v + 0.25 * (fbm(rng, 6, 3, n) - 0.5))
    val = (0.5 + 0.22 * (blot - 0.5) + 0.12 * (grain - 0.5) - 0.28 * smooth(0.55, 0.85, blot)
           - 0.18 * smooth(0.5, 0.8, streak) - 0.3 * dirt + 0.22 * scratch)
    save("zone_mine_casing", np.clip(val, 0.04, 1), np.ones_like(val), "grimy worn metal skin for a dome mesh", n)


def pool() -> None:
    rng = np.random.default_rng(47)
    x, y = grid()
    # Irregular liquid outline: several lobes, a rough wavy edge, no lens or lip shape.
    d = blob(rng, x, y, 0.5, 0.6, 0.1, base=3)
    # Satellite drops near the edge: small thresholded noise blobs just outside the main body.
    drops = smooth(0.78, 0.84, fbm(rng, 12, 2)) * smooth(-0.2, -0.03, d) * smooth(0.75, 0.6, np.maximum(np.abs(x), np.abs(y)))
    inside = np.maximum(smooth(-0.006, 0.016, d), drops)
    depth = smooth(0.0, 0.4, d)  # 0 at the edge, 1 deep in the middle
    # Ripple bands: ridged noise lines (caustic-like), broken up, so a scrolling distortion reads as moving liquid.
    wx, wy = (fbm(rng, 4, 2) - 0.5) * 0.2, (fbm(rng, 4, 2) - 0.5) * 0.2
    ridge = 1 - np.abs(2 * sample(fbm(rng, 6, 3), x + wx, y + wy) - 1)
    ripple = smooth(0.7, 0.97, ridge) * smooth(0.3, 0.6, fbm(rng, 5, 2))
    swirl = fbm(rng, 5, 3)
    meniscus = np.exp(-((d - 0.014) / 0.016) ** 2)
    val = 0.9 - 0.22 * depth + 0.16 * (swirl - 0.5) + 0.14 * ripple - 0.28 * meniscus
    val = np.where(drops > 0.5, np.minimum(val, 0.75), val)
    alpha = inside * (0.8 + 0.2 * depth)
    # Sheen: broken patches of sky reflection (no single bar), kept off the edge; the material scrolls them.
    patches = smooth(0.55, 0.85, fbm(rng, 5, 3)) * (0.25 + 0.75 * smooth(0.5, 0.95, ridge))
    sheen = np.clip(patches, 0, 1) * smooth(0.02, 0.14, d) * 0.75
    val, alpha, sheen = centre(val, alpha, sheen, mask=inside)
    border = smooth(0.97, 0.88, np.maximum(np.abs(x), np.abs(y)))  # nothing touches the sheet edge
    alpha, sheen = alpha * border, sheen * border
    save("zone_puddle_pool", val, alpha, "liquid pool, irregular lobed noise outline with a wet meniscus and ripple bands")
    save("zone_puddle_sheen", np.ones_like(sheen), sheen, "broken sky-reflection patches clipped to the pool outline")


def coat() -> None:
    rng = np.random.default_rng(67)
    x, y = grid()
    d = blob(rng, x, y, 0.74, 0.3, 0.2, base=3)
    holes = fbm(rng, 6, 4)
    body = smooth(-0.02, 0.08, d)
    # A few holes eaten into the coat (more towards the rim), with soft worn edges and a darker band round each,
    # so it reads as a thin coating over the ground, not a cut-out.
    rim = 1 - smooth(0.0, 0.4, d)
    lo = 0.04 + 0.3 * rim
    eat = smooth(lo, lo + 0.22, holes)
    mottle = fbm(rng, 4, 4)
    grain = fbm(rng, 16, 4)
    streak = sample(fbm(rng, 4, 3), x * 0.3, y * 3)
    alpha = body * eat * (0.86 + 0.14 * mottle)
    speck = smooth(0.5, 0.85, fbm(rng, 48, 2))
    hole_band = np.exp(-((holes - lo - 0.22) / 0.08) ** 2)
    edge_band = np.exp(-((d - 0.06) / 0.06) ** 2)
    val = (0.74 + 0.5 * (mottle - 0.5) + 0.22 * (streak - 0.5) + 0.22 * (grain - 0.5) - 0.12 * speck
           - 0.2 * hole_band - 0.18 * edge_band)
    save("zone_surface_coat", val, alpha, "broad thin ground coat, noise-eroded outline with soft-edged holes")


def veins() -> None:
    rng = np.random.default_rng(71)
    x, y = grid()
    wx, wy = (fbm(rng, 4, 2) - 0.5) * 0.12, (fbm(rng, 4, 2) - 0.5) * 0.12
    ridge = 1 - np.abs(2 * sample(fbm(rng, 5, 4), x + wx, y + wy) - 1)
    ridge2 = 1 - np.abs(2 * sample(fbm(rng, 9, 3), x - wy, y + wx) - 1)
    # Crack width and heat vary along the cracks: wide hot fissures in places, hairlines and dim breaks elsewhere.
    width = fbm(rng, 3, 3)
    heat = fbm(rng, 4, 3)
    t1 = 0.978 - 0.03 * width
    line = np.maximum(smooth(t1, t1 + 0.012 + 0.012 * width, ridge), 0.55 * smooth(0.955, 0.99, ridge2))
    hot = 0.25 + 0.75 * smooth(0.25, 0.8, heat)
    lineh = line * hot
    glow_s = np.asarray(Image.fromarray((lineh * 255).astype(np.uint8), "L").filter(ImageFilter.GaussianBlur(4))) / 255
    glow_l = np.asarray(Image.fromarray((lineh * 255).astype(np.uint8), "L").filter(ImageFilter.GaussianBlur(14))) / 255
    keep = smooth(0.35, 0.6, fbm(rng, 4, 3)) * smooth(0.9, 0.5, np.hypot(x, y))
    alpha = np.clip(lineh * 0.95 + glow_s * 1.2 + glow_l * 1.6 * hot, 0, 1) * keep
    # Value: white-hot cores in the wide hot fissures, dull red glow round them (the material's ramp maps it).
    val = np.clip(0.25 + 0.75 * lineh * (0.6 + 0.4 * width) + 0.2 * glow_s, 0, 1)
    save("zone_surface_veins", val, alpha, "glowing crack veins from ridged noise, varied width and heat")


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
    casing()
    pool()
    coat()
    veins()
    mist()
    bubble()


if __name__ == "__main__":
    main()
