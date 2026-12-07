"""Procedural swept-dust flipbook for the realistic vortex effects (no AI, deterministic, numpy + Pillow).

64 frames (8x8, 64 px cells), a one-shot clip played once over a particle's life: a torn tuft of dust swept sideways
by the wind. The density is a domain-warped sum of plane waves, stretched about four times along x (so the dust reads
as streaks dragged round the vortex, never a round puff), inside a long, slightly bent envelope with ragged ends.
Over the clip the noise streams along x, the envelope widens and the density thins and frays (the tuft disperses
into wisps). RGB carries value only (lit from the upper left, darker underside); the emitter colour gives the hue,
so every element can keep its own dust tint. Straight alpha.

  uv run --with numpy --with pillow python tools/textures/procedural/vortex_dust_streaks.py
"""
import json
from pathlib import Path

import numpy as np
from PIL import Image

COLS = ROWS = 8
CELL = 64
N = COLS * ROWS
SS = 2  # supersample
OUT = Path(__file__).resolve().parents[3] / "textures" / "procedural"
NAME = "vortex_dust_streaks"


def waves(rng, count, fmin, fmax, stretch):
    """Random plane waves: (kx, ky, phase, amplitude, drift). kx is scaled down by `stretch` (long along x)."""
    out = []
    for _ in range(count):
        f = np.exp(rng.uniform(np.log(fmin), np.log(fmax)))
        th = rng.uniform(0, np.pi)
        out.append((f * np.cos(th) / stretch, f * np.sin(th), rng.uniform(0, 2 * np.pi), f ** -0.6, rng.uniform(0.6, 1.4)))
    return out


def field(x, y, t, ws):
    acc = np.zeros_like(x)
    norm = 0.0
    for kx, ky, ph, a, d in ws:
        acc += a * np.cos(2 * np.pi * (kx * (x - 0.35 * d * t) + ky * y) + ph)
        norm += a * a
    return acc / np.sqrt(norm / 2)  # unit variance


def frame(f, main, warp):
    t = f / (N - 1)
    n = CELL * SS
    y, x = (np.mgrid[0:n, 0:n] + 0.5) / n * 2 - 1
    y = -y  # up is +y
    # Domain warp: the streaks curl and kink instead of running as straight lines.
    wx = field(x, y, t, warp)
    wy = field(y + 3.1, x - 1.7, t, warp)
    xs, ys = x + 0.1 * wx, y + 0.06 * wy
    d = field(xs, ys, t, main)
    d = 0.5 + 0.3 * d
    # Envelope: long along x, thin across, bent into a shallow arc; grows and loosens over the clip.
    half_w = 0.86 + 0.1 * t
    half_h = 0.26 + 0.18 * t
    yb = y - 0.08 * (x / half_w) ** 2 + 0.03
    ex = np.clip(1 - (np.abs(x) / half_w) ** 2, 0, 1)
    ey = np.exp(-((yb / half_h) ** 2) * 1.2)
    env = ex ** 0.8 * ey
    # Ragged ends and edges: the noise cuts the envelope, harder as the tuft disperses.
    cut = 0.26 + 0.2 * t
    a = np.clip((env * (0.25 + 0.9 * d) - cut) / 0.6, 0, 1)
    a = a * a * (3 - 2 * a)
    a = a * (0.95 - 0.35 * t)  # thins as it disperses
    # Value: lit from the upper left, darker underside, denser cores a touch darker (self-shadow).
    val = 0.78 + 0.1 * (0.6 * yb / half_h - 0.25 * x) - 0.06 * np.clip(d * env - 0.5, 0, 1)
    val = np.clip(val, 0.35, 1)
    a2 = a.reshape(CELL, SS, CELL, SS).mean(axis=(1, 3))
    c2 = (val * a).reshape(CELL, SS, CELL, SS).mean(axis=(1, 3)) / np.maximum(a2, 1e-6)
    img = np.zeros((CELL, CELL, 4), np.uint8)
    img[..., 0:3] = (np.clip(c2, 0, 1) * 255).round().astype(np.uint8)[..., None]
    img[..., 3] = (np.clip(a2, 0, 1) * 255).round().astype(np.uint8)
    return img


def main() -> None:
    rng = np.random.default_rng(31)
    main_w = waves(rng, 64, 1.5, 18.0, 6.0)
    warp_w = waves(rng, 10, 0.8, 2.5, 2.0)
    sheet = np.zeros((ROWS * CELL, COLS * CELL, 4), np.uint8)
    for f in range(N):
        r, c = divmod(f, COLS)
        sheet[r * CELL:(r + 1) * CELL, c * CELL:(c + 1) * CELL] = frame(f, main_w, warp_w)
    OUT.mkdir(parents=True, exist_ok=True)
    Image.fromarray(sheet, "RGBA").save(OUT / f"{NAME}.png", optimize=True)
    prov = {
        "asset": f"{NAME}.png",
        "kind": "procedural flipbook (code-drawn swept dust tuft dispersing into wisps, value only)",
        "generator": {"script": "tools/textures/procedural/vortex_dust_streaks.py", "tool": "Python + numpy + Pillow, deterministic, no inputs"},
        "output_licence": "CC0-1.0",
        "ai_generated": False,
        "date": "2026-12-07",
        "flipbook": {"cols": COLS, "rows": ROWS, "frames": N, "cell": CELL, "loop": False, "alpha": "straight"},
    }
    (OUT / f"{NAME}.png.provenance.json").write_text(json.dumps(prov, indent=2) + "\n")
    print(OUT / f"{NAME}.png")


if __name__ == "__main__":
    main()
