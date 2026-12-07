"""Procedural dust-wisp flipbooks for the realistic vortex funnels (no AI, deterministic, numpy + Pillow).

A cell maps onto a whole cone mesh (u around, v up from the waist). The alpha is a soft, ragged band of wisps: a
periodic noise (a sum of cosines with whole-number frequencies, so it wraps in u and loops in time) that is long along
a helix (phase K*u + M*v) and fine across it, thresholded with a soft knee, broken up along its length and faded out
towards the far end of the cone (v = 1: the funnel's top rim or the ground tip), so no clean rim line shows. Frame f
shifts the helix phase by f/63: the sheet played at 63 frames per turn rotates once with no seam.

Layout: one row of 64 cells, the last a copy of the first, played with `frames: 63`. The web runtime samples a
fractional frame by sliding the cell window right by the fraction, into the next cell; with this layout the window
never leaves the atlas (an 8 x 8 sheet slid off its right edge every eighth frame and smeared clamped texels over the
cone), and the next cell is the next phase, so the slide reads as rotation. `down` sheets are
for the cone flipped by rotation3d [180, 0, 0]; their helix runs on across the joint.

The alpha is a continuous dusty haze (low-frequency noise that turns with the helix) with the wisps riding on it as
denser streaks, so the funnel reads as a volume of air, not a striped shell. RGB is grey, not white: a fixed light from
the left (u = 0.75 is -x on a three.js cone, for both the upright and the flipped cone) is baked in, and it does not
turn with the frames, so the funnel keeps a lit flank and a shadow flank while its dust spins; hue still comes from the
emitter colours (they multiply the grey).

  uv run --with numpy --with pillow python tools/textures/procedural/vortex_wisps.py
"""
import json
from pathlib import Path

import numpy as np
from PIL import Image

COLS, ROWS = 64, 1
PHASES = COLS - 1
CELL_W, CELL_H = 96, 128
OUT = Path(__file__).resolve().parents[3] / "textures" / "procedural"

# Across-helix frequencies (whole numbers, so the sheet loops) with weights: fine for the tall tornado, broad for the
# squat whirlwind bowl, whose wisps would otherwise read as thin rings.
FINE = [(3, 0, 1.0), (4, 1, 0.8), (5, -1, 0.7), (7, 1, 0.5), (9, -2, 0.35), (6, 2, 0.45), (11, 1, 0.25)]
BROAD = [(2, 0, 1.0), (3, 1, 0.8), (4, -1, 0.6), (5, 1, 0.4), (6, -2, 0.3), (7, 2, 0.2)]
# name: (K turns around, M helix periods up the upper cone, lower/upper height ratio, coverage, fade start, seed, freqs,
# knee: the width of the soft edge; wide = hazy sheets, narrow = crisp wisps; haze: the alpha of the dusty body between
# the wisps; dark: the value of the shadow flank, 1 = no shading; edge: the width of the eroded side edge, a fraction of
# the projected radius)
SHEETS = {
    "vortex_tornado_wisps": (2, 2.2, 1.02 / 1.4, 0.36, 0.5, 7, FINE, 0.6, 0.22, 0.3, 0.45),
    "vortex_whirlwind_wisps": (2, 0.4, 1.0 / 0.28, 0.5, 0.45, 13, BROAD, 0.8, 0.2, 0.3, 0.5),
}


def haze_field(u, v, f, K, M, ratio, seed, down):
    """Low-frequency dust density that turns with the helix (same phase as the wisps), in 0..1."""
    rng = np.random.default_rng(seed + 101)
    p = (-K * u - M * ratio * v) if down else (K * u + M * v)
    p = p - (f % PHASES) / PHASES
    acc = np.zeros_like(u)
    norm = 0.0
    for n, m, a in [(1, 1, 1.0), (2, -1, 0.7), (1, 2, 0.5), (3, 1, 0.35)]:
        acc += a * np.cos(2 * np.pi * (n * p + m * u) + rng.uniform(0, 2 * np.pi))
        norm += a
    return 0.5 + 0.5 * acc / norm


def shading(u, dark):
    """Fixed light from the front left: 1 on the lit flank (u = 0.85), `dark` on the shadow flank (u = 0.35)."""
    s = 0.5 + 0.5 * np.cos(2 * np.pi * (u - 0.85))
    return dark + (1 - dark) * s ** 0.8


def field(u, v, f, K, M, ratio, seed, down, freqs):
    rng = np.random.default_rng(seed)
    p = (-K * u - M * ratio * v) if down else (K * u + M * v)
    p = p - (f % PHASES) / PHASES
    acc = np.zeros_like(u)
    norm = 0.0
    # Across the helix: fine (n up to 9), along it (around, m): slow, so the wisps are long streaks.
    for n, m, a in freqs:
        ph = rng.uniform(0, 2 * np.pi)
        acc += a * np.cos(2 * np.pi * (n * p + m * u) + ph)
        norm += a
    w = 0.5 + 0.5 * acc / norm * 1.6
    # Breaks along the length: a slow modulation around (whole m) that turns with the helix.
    br = np.zeros_like(u)
    for m, a in [(1, 1.0), (2, 0.6), (3, 0.4)]:
        br += a * np.cos(2 * np.pi * (m * u + 0.5 * p) + rng.uniform(0, 2 * np.pi))
    br = 0.5 + 0.5 * br / 2.0
    # Fine grain across the wisps so their edges fray instead of running as clean lines.
    gr = np.zeros_like(u)
    for n, m, a in [(17, 3, 1.0), (23, -4, 0.7), (29, 5, 0.5)]:
        gr += a * np.cos(2 * np.pi * (n * p + m * u) + rng.uniform(0, 2 * np.pi))
    return w * (0.45 + 0.85 * br) + 0.08 * gr / 2.2


def silhouette(u, v, f, seed, width):
    """Eroded side edges. The cone mesh does not turn (only its texture does), so its silhouettes stay at u = 0 and 0.5
    (+x and -x on the spec's cone, spec/src/semantics/meshes.ts, for the upright and the flipped cone alike). Near them the alpha fades out over `width` of the
    projected radius, through a ragged noise edge that wobbles along the height and over the frames (whole frequencies,
    so it loops), so the funnel has no clean straight side: a column of air thinning out, not a mesh rim."""
    e = 1 - np.abs(np.cos(2 * np.pi * u))  # projected distance from the silhouette, 0 at the edge, 1 at the centre
    rng = np.random.default_rng(seed + 202)
    t = (f % PHASES) / PHASES
    rag = np.zeros_like(u)
    norm = 0.0
    for n, m, k, a in [(2, 1, 1, 1.0), (3, -1, -2, 0.7), (5, 2, 3, 0.5), (8, -3, -4, 0.35), (13, 1, 5, 0.25)]:
        rag += a * np.cos(2 * np.pi * (n * v + m * u + k * t) + rng.uniform(0, 2 * np.pi))
        norm += a
    rag = rag / norm
    x = np.clip((e - 0.05 + 0.5 * width * rag) / width, 0, 1)
    return x * x * (3 - 2 * x)


def sheet(K, M, ratio, cover, fade, seed, freqs, knee, haze, dark, down, edge):
    ys, xs = np.mgrid[0:CELL_H, 0:CELL_W].astype(np.float64)
    u = (xs + 0.5) / CELL_W
    v = 1 - (ys + 0.5) / CELL_H
    alpha = np.zeros((ROWS * CELL_H, COLS * CELL_W))
    env = np.clip((1 - v) / (1 - fade), 0, 1) ** 1.6  # fade towards the far end of the cone
    env = env * np.clip(v / 0.05, 0, 1)  # and softly at the joint, so no seam band shows
    for fr in range(COLS * ROWS):
        r, c = divmod(fr, COLS)
        w = field(u, v, fr, K, M, ratio, seed, down, freqs)
        lo = 1 - cover
        a = np.clip((w - lo) / knee, 0, 1)
        a = a * a * (3 - 2 * a)
        h = haze_field(u, v, fr, K, M, ratio, seed, down)
        a = np.clip(haze * (0.4 + 0.6 * h) + (1 - haze * 0.6) * a, 0, 1) * env * silhouette(u, v, fr, seed, edge)
        alpha[r * CELL_H:(r + 1) * CELL_H, c * CELL_W:(c + 1) * CELL_W] = a
    value = np.tile(shading(u, dark), (ROWS, COLS))
    rgba = np.empty(alpha.shape + (4,), np.uint8)
    rgba[..., :3] = np.round(value * 255).astype(np.uint8)[..., None]
    rgba[..., 3] = np.round(alpha * 255).astype(np.uint8)
    return Image.fromarray(rgba, "RGBA")


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for name, (K, M, ratio, cover, fade, seed, freqs, knee, haze, dark, edge) in SHEETS.items():
        for down in (False, True):
            asset = f"{name}_{'down' if down else 'up'}.png"
            sheet(K, M, ratio, cover, fade, seed, freqs, knee, haze, dark, down, edge).save(OUT / asset, optimize=True)
            prov = {
                "asset": asset,
                "kind": "procedural flipbook (code-drawn noise dust haze and wisps, fixed left light baked in grey)",
                "generator": {"script": "tools/textures/procedural/vortex_wisps.py", "tool": "Python + numpy + Pillow, deterministic, no inputs"},
                "output_licence": "CC0-1.0",
                "ai_generated": False,
                "date": "2026-12-07",
                "flipbook": {"cols": COLS, "rows": ROWS, "frames": PHASES, "cell": [CELL_W, CELL_H], "loop": True, "alpha": "straight", "note": "last cell repeats the first"},
            }
            (OUT / f"{asset}.provenance.json").write_text(json.dumps(prov, indent=2) + "\n")
            print(OUT / asset)


if __name__ == "__main__":
    main()
