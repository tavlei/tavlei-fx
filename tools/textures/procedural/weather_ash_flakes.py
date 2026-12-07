"""Procedural ash-flake flipbook for realistic weather/ash (no AI, deterministic, numpy + Pillow).

64 frames (8x8, 64 px cells) of one curled, soft-edged ash flake tumbling (three flips per loop, the face toward the light lighter than the back, so its value flickers): an irregular outline (a sum of whole-number harmonics
whose phases turn once over the 64 frames, so the sheet loops with no seam) foreshortened along a slowly turning axis
as the flake flips. Frame f and f+k look like different flakes, so a random start frame gives varied flakes. The body
is a mid grey with a lit side; the rim is near white (a thin lighter edge, curled ash catching light); a darker crease
runs across. RGB carries value only: the emitter colour gives the hue. Straight alpha, soft 1-2 px edge.

A second sheet, weather_ash_flakes_soft.png, holds the same frames drawn smaller in the cell and box-blurred
(defocused near flakes): same grid, same loop.

  uv run --with numpy --with pillow python tools/textures/procedural/weather_ash_flakes.py
"""
import json
from pathlib import Path

import numpy as np
from PIL import Image

COLS = ROWS = 8
CELL = 64
N = COLS * ROWS
OUT = Path(__file__).resolve().parents[3] / "textures" / "procedural"
NAME = "weather_ash_flakes"


def frame(f: int, rng_phases: np.ndarray, scale: float = 1.0) -> np.ndarray:
    t = 2 * np.pi * f / N
    s = 4  # supersample
    n = CELL * s
    y, x = ((np.mgrid[0:n, 0:n] + 0.5) / n * 2 - 1) / scale
    # Tumble: flip about an axis that turns slowly; the flake shrinks across it (never to a line).
    ax = 0.6 + t
    # Three flips per 64 frames: the flake turns its face to the light and away (value flickers as it tumbles).
    face = np.cos(3 * t)
    flip = 0.22 + 0.78 * abs(face)
    u = x * np.cos(ax) + y * np.sin(ax)
    v = (-x * np.sin(ax) + y * np.cos(ax)) / flip
    r = np.hypot(u, v)
    th = np.arctan2(v, u)
    edge = 0.62
    for k, (a, p) in enumerate(zip([0.12, 0.09, 0.07, 0.05, 0.04], rng_phases)):
        edge = edge + a * np.cos((k + 2) * th + p + (k % 2 * 2 - 1) * t)
    # Ragged, torn edge: fine harmonics (fixed to the flake, so they tumble with it).
    for k, a in [(7, 0.035), (11, 0.025), (17, 0.018)]:
        edge = edge + a * np.cos(k * th + 1.3 * k + (k % 3 - 1) * t)
    edge = edge * (0.9 + 0.1 * np.cos(3 * t))
    d = edge - r  # > 0 inside
    # Soft, feathered edge (ash is fluffy, not a cut-out).
    alpha = np.clip(d / 0.12, 0, 1) ** 0.8
    # Value: the face toward the light is lighter than the back (flicker as it flips), a lit side, a faint rim,
    # a dark crease (a bent line across the flake).
    lit = 0.5 + 0.2 * face + 0.14 * (u * np.cos(1.0) + v * np.sin(1.0)) * flip
    rim = np.clip(1 - d / 0.12, 0, 1) ** 2
    crease = np.exp(-((v * flip - 0.18 * u * u + 0.05) / 0.07) ** 2)
    val = np.clip(lit + 0.22 * rim - 0.08 * crease, 0, 1)
    a = alpha.reshape(CELL, s, CELL, s).mean(axis=(1, 3))
    c = (val * alpha).reshape(CELL, s, CELL, s).mean(axis=(1, 3)) / np.maximum(a, 1e-6)
    img = np.zeros((CELL, CELL, 4), np.uint8)
    img[..., 0:3] = (np.clip(c, 0, 1) * 255).astype(np.uint8)[..., None]
    img[..., 3] = (a * 255).astype(np.uint8)
    return img


def blur(img: np.ndarray, r: int) -> np.ndarray:
    """Box blur (three passes ~ Gaussian) of a straight-alpha cell: blur premultiplied colour and alpha."""
    a = img[..., 3].astype(np.float64) / 255
    c = img[..., 0].astype(np.float64) / 255 * a
    k = np.ones(2 * r + 1) / (2 * r + 1)
    for _ in range(3):
        for ax in (0, 1):
            a = np.apply_along_axis(lambda m: np.convolve(m, k, "same"), ax, a)
            c = np.apply_along_axis(lambda m: np.convolve(m, k, "same"), ax, c)
    out = np.zeros_like(img)
    out[..., 0:3] = (np.clip(c / np.maximum(a, 1e-6), 0, 1) * 255).astype(np.uint8)[..., None]
    out[..., 3] = (np.clip(a, 0, 1) * 255).astype(np.uint8)
    return out


def save(sheet: np.ndarray, name: str, kind: str) -> None:
    Image.fromarray(sheet, "RGBA").save(OUT / f"{name}.png")
    prov = {
        "asset": f"{name}.png",
        "kind": kind,
        "generator": {"script": "tools/textures/procedural/weather_ash_flakes.py", "tool": "Python + numpy + Pillow, deterministic, no inputs"},
        "output_licence": "CC0-1.0",
        "ai_generated": False,
        "date": "2026-12-07",
        "flipbook": {"cols": COLS, "rows": ROWS, "frames": N, "cell": CELL, "loop": True, "alpha": "straight"},
    }
    (OUT / f"{name}.png.provenance.json").write_text(json.dumps(prov, indent=2) + "\n")

def main() -> None:
    rng = np.random.default_rng(11)
    phases = rng.uniform(0, 2 * np.pi, 5)
    sheet = np.zeros((ROWS * CELL, COLS * CELL, 4), np.uint8)
    for f in range(N):
        r, c = divmod(f, COLS)
        sheet[r * CELL:(r + 1) * CELL, c * CELL:(c + 1) * CELL] = frame(f, phases)
    OUT.mkdir(parents=True, exist_ok=True)
    save(sheet, NAME, "procedural flipbook (code-drawn tumbling ash flake)")
    soft = np.zeros_like(sheet)
    for f in range(N):
        r, c = divmod(f, COLS)
        soft[r * CELL:(r + 1) * CELL, c * CELL:(c + 1) * CELL] = blur(frame(f, phases, 0.74), 3)
    save(soft, f"{NAME}_soft", "procedural flipbook (code-drawn defocused tumbling ash flake)")


if __name__ == "__main__":
    main()
