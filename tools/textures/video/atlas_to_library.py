# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy", "pillow"]
# ///
"""Turn a generated flipbook atlas (clip_to_flipbook.py output: <name>.png + .json + .provenance.json) into a library
texture under textures/flipbooks/: re-tiled to a smaller tier, PNG-optimised, with <file>.provenance.json.

Run:
  uv run tools/textures/video/atlas_to_library.py C:/tavlei-gen/atlases/wan22/arcane_burst_small_s141.png \
      textures/flipbooks/wan22/arcane_burst_s141.png --cols 8 --rows 8 --cell 128

Tiers: 8x8 at 128 px (1024 px, 64 frames) for fast motion; 4x4 at 256 px (1024 px, 16 frames) for slow, detailed
shapes. Colour keeps 6 bits by default (alpha 8): ~30% smaller, no visible change on the probes. Frames are picked evenly (a loop keeps an even step across the seam); fps is rescaled so the clip keeps its
duration. Cells are resized premultiplied (no colour bleed from transparent pixels); the PNG keeps straight alpha.

The provenance is the source's, plus `derived_from` (source file + sha256), `library_post` (this command) and a
`flipbook` block (cols, rows, frames, cell, fps, loop, alpha) that effects must match (spec/test/flipbook-assets.test.ts).
"""

from __future__ import annotations

import argparse
import hashlib
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image


def split_cells(img: np.ndarray, cols: int, rows: int) -> np.ndarray:
    """[H,W,C] atlas -> [cols*rows, h, w, C] cells, row-major from the top-left."""
    h, w = img.shape[0] // rows, img.shape[1] // cols
    c = img.shape[2]
    return img[: rows * h, : cols * w].reshape(rows, h, cols, w, c).transpose(0, 2, 1, 3, 4).reshape(rows * cols, h, w, c)


def atlas(cells: np.ndarray, cols: int, rows: int) -> np.ndarray:
    n, h, w, c = cells.shape
    if n != cols * rows:
        raise ValueError(f"{n} cells for a {cols}x{rows} atlas")
    return cells.reshape(rows, cols, h, w, c).transpose(0, 2, 1, 3, 4).reshape(rows * h, cols * w, c)


def pick_frames(n_in: int, n_out: int, loop: bool) -> np.ndarray:
    """One-shot: evenly spaced, first and last kept. Loop: an even step that also holds from the last pick to frame 0."""
    if loop:
        return np.floor(np.arange(n_out) * n_in / n_out).astype(int)
    return np.round(np.linspace(0, n_in - 1, n_out)).astype(int)


def out_fps(fps_in: float, n_in: int, n_out: int) -> float:
    return round(fps_in * n_out / n_in, 3)


def resize_cells(cells: np.ndarray, cell: int) -> np.ndarray:
    """uint8 straight-alpha RGBA cells -> resized, premultiplied during the filter so transparent colour does not bleed."""
    out = []
    for c in cells:
        f = c.astype(np.float32) / 255.0
        pm = np.concatenate([f[..., :3] * f[..., 3:4], f[..., 3:4]], axis=-1)
        ch = [np.asarray(Image.fromarray(pm[..., k], "F").resize((cell, cell), Image.LANCZOS)) for k in range(4)]
        r = np.clip(np.stack(ch, axis=-1), 0.0, 1.0)
        a = r[..., 3:4]
        rgb = np.where(a > 1e-4, np.clip(r[..., :3] / np.maximum(a, 1e-4), 0.0, 1.0), 0.0)
        out.append(np.clip(np.concatenate([rgb, a], axis=-1) * 255.0 + 0.5, 0, 255).astype(np.uint8))
    return np.stack(out)


def shrink(rgba: np.ndarray, rgb_bits: int = 6) -> np.ndarray:
    """Smaller PNG, same look: texels with alpha < 2/255 become 0; colour keeps `rgb_bits` bits (centred in each step).
    Alpha stays 8-bit: it carries the soft edges, where banding would show."""
    out = rgba.copy()
    out[out[..., 3] < 2] = 0
    if rgb_bits < 8:
        s = 1 << (8 - rgb_bits)
        out[..., :3] = np.minimum((out[..., :3] // s) * s + s // 2, 255)
        out[out[..., 3] == 0, :3] = 0
    return out


def grey(rgba: np.ndarray) -> np.ndarray:
    """Drop hue and saturation, keep brightness (Rec. 709 weights on the stored values) and alpha: a neutral texture
    (smoke, water, dust, sparks) that the engine tints."""
    out = rgba.copy()
    y = 0.2126 * rgba[..., 0] + 0.7152 * rgba[..., 1] + 0.0722 * rgba[..., 2]
    out[..., :3] = np.clip(y + 0.5, 0, 255).astype(np.uint8)[..., None]
    return out


def build(src: Path, out: Path, cols: int, rows: int, cell: int, command: str | None = None, rgb_bits: int = 8, to_grey: bool = False) -> dict:
    stem = src.with_suffix("")
    meta = json.loads(Path(f"{stem}.json").read_text(encoding="utf8"))
    prov = json.loads(Path(f"{stem}.provenance.json").read_text(encoding="utf8"))
    img = np.asarray(Image.open(src).convert("RGBA"))
    n_in = int(meta.get("frames", meta["cols"] * meta["rows"]))
    cells = split_cells(img, meta["cols"], meta["rows"])[:n_in]
    n_out = cols * rows
    loop = bool(meta.get("loop", False))
    picked = resize_cells(cells[pick_frames(n_in, n_out, loop)], cell)
    if to_grey:
        picked = grey(picked)

    out.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(shrink(atlas(picked, cols, rows), rgb_bits), "RGBA").save(out, optimize=True, compress_level=9)

    prov = {
        **prov,
        "asset": out.name,
        "derived_from": {"file": src.name, "sha256": hashlib.sha256(src.read_bytes()).hexdigest()},
        "library_post": command or f"tools/textures/video/atlas_to_library.py {src.name} {out.as_posix()} --cols {cols} --rows {rows} --cell {cell} --rgb-bits {rgb_bits}{' --grey' if to_grey else ''}",
        "flipbook": {"cols": cols, "rows": rows, "frames": n_out, "cell": cell, "fps": out_fps(float(meta["fps"]), n_in, n_out), "loop": loop, "alpha": "straight"},
    }
    Path(f"{out}.provenance.json").write_text(json.dumps(prov, indent=2, ensure_ascii=False) + "\n", encoding="utf8")
    return prov


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("src", type=Path, help="source atlas PNG (with <name>.json and <name>.provenance.json beside it)")
    ap.add_argument("out", type=Path, help="library PNG, e.g. textures/flipbooks/wan22/arcane_burst_s141.png")
    ap.add_argument("--cols", type=int, default=8)
    ap.add_argument("--rows", type=int, default=8)
    ap.add_argument("--cell", type=int, default=128)
    ap.add_argument("--rgb-bits", type=int, default=6, help="colour bits per channel kept (alpha keeps 8)")
    ap.add_argument("--grey", action="store_true", help="store brightness only (neutral texture, tinted in the engine)")
    a = ap.parse_args(argv)
    cmd = f"tools/textures/video/atlas_to_library.py {a.src.name} {a.out.as_posix()} --cols {a.cols} --rows {a.rows} --cell {a.cell} --rgb-bits {a.rgb_bits}{' --grey' if a.grey else ''}"
    prov = build(a.src, a.out, a.cols, a.rows, a.cell, cmd, a.rgb_bits, a.grey)
    print(f"{a.out} {a.out.stat().st_size // 1024} KiB {json.dumps(prov['flipbook'])}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
