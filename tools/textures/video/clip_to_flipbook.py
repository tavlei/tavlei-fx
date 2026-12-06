# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy", "pillow", "imageio[pyav]"]
# ///
"""Turn a short VFX clip rendered on black into a flipbook atlas (RGBA) + JSON sidecar + provenance.

Run:
  uv run tools/textures/video/clip_to_flipbook.py CLIP.mp4 --out out/fire_burst --start 0 --end 96
  uv run tools/textures/video/clip_to_flipbook.py CLIP.mp4 --out out/fire_loop --start 20 --end 92 --loop --crossfade 8
  uv run tools/textures/video/clip_to_flipbook.py CLIP.mp4 --contact out/fire_contact.png   # 8 frames in a row only

CLIP may be a video file or a folder of PNG frames (sorted by name).

Alpha: the clip is read as "emission over black" (premultiplied colour). Each channel is black-level clamped
(c' = clamp((c - black) / (1 - black))), alpha = max(r', g', b') ** alpha_gamma, colour is un-premultiplied
(c' / alpha). So the atlas looks the same alpha-blended as the clip looks added over black. The black level must
be set from the clip's own border noise (see "border_luma_p99" in the sidecar stats).

v2 (--key soft, see key_rgba): a soft key on a max/luma mix drops the dim dark-red glow video models paint around
fire; low-alpha colour is a bright glow (no dark fringe on light backgrounds), --shade keeps the clip's greys in
opaque smoke. --border-fade fades on a rounded square (the cell's shape, not a circle); --follow makes that fade eat
thin wisps first so overflowing smoke ends in its own curls; --tail-fade fades the last frames out.

Loop: --loop --crossfade K takes frames + K extra frames after --end and blends the tail into the head; the
sidecar reports the seam error (mean abs diff of last->first frame) before and after, relative to the median
step between neighbouring frames (1.0 = the seam is as smooth as an ordinary frame step).

Provenance: --meta JSON (written by the generator: model id, revision, prompt, seed, steps) is merged into
<out>.provenance.json with the licence fields. Numbers in defaults are starting points, not targets.
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

CONTACT_BG = (0x10, 0x10, 0x14)


# ---------- io ----------


def read_frames(src: Path) -> tuple[np.ndarray, float]:
    """Return (frames uint8 [N,H,W,3], fps)."""
    if src.is_dir():
        files = sorted(p for p in src.iterdir() if p.suffix.lower() == ".png")
        if not files:
            raise SystemExit(f"no PNG frames in {src}")
        frames = np.stack([np.asarray(Image.open(f).convert("RGB")) for f in files])
        fps_file = src / "fps.txt"
        fps = float(fps_file.read_text().strip()) if fps_file.exists() else 24.0
        return frames, fps
    import imageio.v3 as iio

    meta = iio.immeta(src, plugin="pyav")
    fps = float(meta.get("fps", 24.0))
    frames = np.stack([f for f in iio.imiter(src, plugin="pyav")])
    return frames[..., :3], fps


# ---------- core maths (pure, tested) ----------


def to_rgba(frames: np.ndarray, black: float = 0.04, alpha_gamma: float = 1.0) -> np.ndarray:
    """frames uint8 [...,3] over black -> float32 straight-alpha RGBA in [0,1]."""
    c = frames.astype(np.float32) / 255.0
    c = np.clip((c - black) / max(1e-6, 1.0 - black), 0.0, 1.0)
    a = c.max(axis=-1, keepdims=True)
    rgb = np.where(a > 1e-4, c / np.maximum(a, 1e-4), 0.0)
    a = a**alpha_gamma
    return np.concatenate([rgb, a], axis=-1)


def edge_fade(rgba: np.ndarray, start: float) -> np.ndarray:
    """Fade alpha to 0 at the cell edge: radial smoothstep from start*R to R (R = half the cell side).
    Hides glow that the clip lets reach the crop border (else a square edge shows in-engine)."""
    h, w = rgba.shape[1:3]
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    r = np.hypot((x + 0.5) / w * 2 - 1, (y + 0.5) / h * 2 - 1)
    t = np.clip((r - start) / max(1e-6, 1.0 - start), 0.0, 1.0)
    m = 1.0 - t * t * (3 - 2 * t)
    out = rgba.copy()
    out[..., 3] *= m
    return out


def _smoothstep(t: np.ndarray) -> np.ndarray:
    t = np.clip(t, 0.0, 1.0)
    return t * t * (3 - 2 * t)


def key_rgba(frames: np.ndarray, black: float = 0.13, knee: float = 0.25, shade: float = 0.0, luma_mix: float = 0.5) -> np.ndarray:
    """v2 key. frames uint8 [...,3] over black -> float32 straight-alpha RGBA in [0,1].

    Alpha: a soft key on v = mix(max(r,g,b), luma, luma_mix): 0 below `black`, a smoothstep up to 1 at `black + knee`.
    The luma share keys out the dim, saturated dark-red glow that video models paint around fire (max alone keeps it
    as a red film); the knee gives a soft matte that follows the content instead of a hard threshold.
    Colour: hue at full value (glow: lightens any background, so no dark fringe), blended towards the clip's own
    shading (premultiplied colour / alpha) by `shade` where alpha is high and colour is unsaturated (smoke keeps its
    greys, the red glow around fire never turns into a dark fringe)."""
    c = frames.astype(np.float32) / 255.0
    luma = 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]
    v = (1.0 - luma_mix) * c.max(axis=-1) + luma_mix * luma
    a = _smoothstep((v - black) / max(1e-6, knee))
    cp = np.clip((c - black) / max(1e-6, 1.0 - black), 0.0, 1.0)
    hue = np.clip(cp / np.maximum(cp.max(axis=-1, keepdims=True), 1e-4), 0.0, 1.0)
    shaded = np.clip(cp / np.maximum(a[..., None], 1e-4), 0.0, 1.0)
    mx = cp.max(axis=-1)
    sat = np.where(mx > 1e-4, (mx - cp.min(axis=-1)) / np.maximum(mx, 1e-4), 0.0)
    u = (shade * _smoothstep((a - 0.1) / 0.4) * (1.0 - sat))[..., None]  # saturated glow stays bright
    rgb = np.where(a[..., None] > 0.0, hue * (1.0 - u) + shaded * u, 0.0)
    return np.concatenate([rgb, a[..., None]], axis=-1).astype(np.float32)


def border_fade(rgba: np.ndarray, band: float, p: float = 8.0, follow: float = 0.0) -> np.ndarray:
    """Fade alpha to 0 at the cell border over the outer `band` (fraction of the half-cell), on a rounded square
    (superellipse |x|^p + |y|^p, the cell's own shape), so no circle is cut into the content.

    `follow` (0..1) makes the fade follow the content: in the band, a density threshold rises towards the border
    (alpha' = (alpha - t) / (1 - t), t = follow * (1 - m)), so thin wisps go first and the dense parts keep their own
    outline; a clip whose smoke runs past the frame ends in its own curls, not along a straight line."""
    h, w = rgba.shape[1:3]
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    nx, ny = np.abs((x + 0.5) / w * 2 - 1), np.abs((y + 0.5) / h * 2 - 1)
    r = (nx**p + ny**p) ** (1.0 / p)
    m = 1.0 - _smoothstep((r - (1.0 - band)) / max(1e-6, band))
    out = rgba.copy()
    a = out[..., 3]
    if follow > 0:
        t = follow * (1.0 - m)
        a = np.clip((a - t) / np.maximum(1.0 - t, 1e-4), 0.0, 1.0) * m
    else:
        a = a * m
    out[..., 3] = a
    return out


def tail_fade(rgba: np.ndarray, frac: float) -> np.ndarray:
    """Ramp alpha to 0 over the last `frac` of the frames (a clip cut before its smoke has thinned out)."""
    n = len(rgba)
    k = int(round(frac * n))
    out = rgba.copy()
    for j in range(k):
        out[n - k + j, ..., 3] *= float(_smoothstep(np.float32(1.0 - (j + 1) / k)))
    return out


def centre_crop(frames: np.ndarray, size: int | None, cx: float = 0.5, cy: float = 0.5) -> np.ndarray:
    h, w = frames.shape[1:3]
    if size is not None and size > min(h, w):  # larger than the short side: pad with black (transparent after the key)
        ph, pw = max(0, size - h), max(0, size - w)
        frames = np.pad(frames, ((0, 0), (ph // 2, ph - ph // 2), (pw // 2, pw - pw // 2), (0, 0)))
        h, w = frames.shape[1:3]
    s = min(h, w) if size is None else min(size, h, w)
    x0 = int(round(cx * w - s / 2))
    y0 = int(round(cy * h - s / 2))
    x0 = max(0, min(w - s, x0))
    y0 = max(0, min(h - s, y0))
    return frames[:, y0 : y0 + s, x0 : x0 + s]


def pick(n_in: int, n_out: int) -> np.ndarray:
    """Evenly spaced indices from range(n_in), n_out of them (repeats if n_in < n_out)."""
    return np.round(np.linspace(0, n_in - 1, n_out)).astype(int)


def step_error(a: np.ndarray, b: np.ndarray) -> float:
    return float(np.abs(a.astype(np.float32) - b.astype(np.float32)).mean())


def crossfade_loop(seq: np.ndarray, n: int, k: int) -> np.ndarray:
    """seq has n + k frames. Return n frames whose last->first step is a natural continuation."""
    if len(seq) < n + k:
        raise ValueError(f"need {n + k} frames for the crossfade, have {len(seq)}")
    seq = seq.astype(np.float32)
    out = seq[:n].copy()
    for j in range(k):
        w = (j + 1) / (k + 1)
        out[j] = (1.0 - w) * seq[n + j] + w * seq[j]
    return out


def seam_stats(frames: np.ndarray) -> dict:
    steps = [step_error(frames[i], frames[i + 1]) for i in range(len(frames) - 1)]
    med = float(np.median(steps)) if steps else 0.0
    seam = step_error(frames[-1], frames[0])
    return {"seam_abs": round(seam, 3), "median_step_abs": round(med, 3), "seam_ratio": round(seam / med, 2) if med else None}


def border_luma(frames: np.ndarray, band: int = 8) -> np.ndarray:
    """Per-frame 99th percentile of luma (0-255) in a band along the frame border."""
    f = frames.astype(np.float32)
    luma = 0.2126 * f[..., 0] + 0.7152 * f[..., 1] + 0.0722 * f[..., 2]
    top, bot = luma[:, :band], luma[:, -band:]
    left, right = luma[:, :, :band], luma[:, :, -band:]
    edge = np.concatenate([top.reshape(len(f), -1), bot.reshape(len(f), -1), left.reshape(len(f), -1), right.reshape(len(f), -1)], axis=1)
    return np.percentile(edge, 99, axis=1)


def atlas(cells: np.ndarray, cols: int, rows: int) -> np.ndarray:
    n, h, w, c = cells.shape
    if n != cols * rows:
        raise ValueError(f"{n} cells for a {cols}x{rows} atlas")
    grid = cells.reshape(rows, cols, h, w, c).transpose(0, 2, 1, 3, 4)
    return grid.reshape(rows * h, cols * w, c)


def resize_cells(frames: np.ndarray, cell: int) -> np.ndarray:
    out = []
    for f in frames:
        im = Image.fromarray(np.clip(f * 255.0 + 0.5, 0, 255).astype(np.uint8), "RGBA" if f.shape[-1] == 4 else "RGB")
        out.append(np.asarray(im.resize((cell, cell), Image.LANCZOS)))
    return np.stack(out)


def contact_sheet(frames: np.ndarray, out: Path, n: int = 8, cell: int = 192, pad: int = 6) -> None:
    idx = pick(len(frames), n)
    h, w = frames.shape[1:3]
    cw = int(round(cell * w / h))
    sheet = Image.new("RGB", (pad + n * (cw + pad), cell + 2 * pad), CONTACT_BG)
    for i, k in enumerate(idx):
        im = Image.fromarray(frames[k]).resize((cw, cell), Image.LANCZOS)
        sheet.paste(im, (pad + i * (cw + pad), pad))
    out.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out)


# ---------- cli ----------


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("clip", type=Path)
    ap.add_argument("--out", type=Path, help="output prefix: <out>.png, <out>.json, <out>.provenance.json")
    ap.add_argument("--contact", type=Path, help="also write an 8-frame contact sheet (whole clip, or range if set)")
    ap.add_argument("--start", type=int, default=0)
    ap.add_argument("--end", type=int, default=None, help="exclusive")
    ap.add_argument("--cols", type=int, default=8)
    ap.add_argument("--rows", type=int, default=8)
    ap.add_argument("--cell", type=int, default=256)
    ap.add_argument("--crop", type=int, default=None, help="square crop size in source px (default: min side; larger pads with black, e.g. the long side keeps a wide clip whole)")
    ap.add_argument("--cx", type=float, default=0.5)
    ap.add_argument("--cy", type=float, default=0.5)
    ap.add_argument("--black", type=float, default=0.04, help="black level clamp, 0-1")
    ap.add_argument("--alpha-gamma", type=float, default=1.0)
    ap.add_argument("--key", choices=["max", "soft"], default="max", help="max: v1 (alpha = max channel); soft: key_rgba (v2)")
    ap.add_argument("--knee", type=float, default=0.25, help="soft key: alpha ramps from --black to --black + knee")
    ap.add_argument("--shade", type=float, default=0.0, help="soft key: 0 = glow colour, 1 = the clip's own shading")
    ap.add_argument("--luma-mix", type=float, default=0.5, help="soft key: share of luma in the key value (rest: max channel)")
    ap.add_argument("--border-fade", type=float, default=None, help="rounded-square alpha fade over this outer fraction of the half-cell")
    ap.add_argument("--follow", type=float, default=0.0, help="border fade follows the content density (0..1), see border_fade")
    ap.add_argument("--tail-fade", type=float, default=None, help="fade alpha out over this last fraction of the frames")
    ap.add_argument("--edge-fade", type=float, default=None, help="radial alpha fade from this fraction of the half-cell to the edge, e.g. 0.8")
    ap.add_argument("--loop", action="store_true")
    ap.add_argument("--crossfade", type=int, default=0, help="frames of loop crossfade (needs --loop)")
    ap.add_argument("--meta", type=Path, help="generator metadata JSON for provenance")
    ap.add_argument("--name", default=None, help="effect name for the sidecar")
    a = ap.parse_args(argv)

    frames, fps = read_frames(a.clip)
    end = len(frames) if a.end is None else min(a.end, len(frames))
    rng = frames[a.start : end]

    if a.contact:
        contact_sheet(rng if (a.start or a.end) else frames, a.contact)
        print(f"contact -> {a.contact}")
    if not a.out:
        return 0

    n_cells = a.cols * a.rows
    k = a.crossfade if a.loop else 0
    if k:
        ext_end = min(len(frames), end + k)
        if ext_end - end < k:
            raise SystemExit(f"crossfade needs {k} frames after --end; clip has {len(frames) - end}")
        seq = frames[a.start : ext_end]
    else:
        seq = rng
    seq = centre_crop(seq, a.crop, a.cx, a.cy)
    n_src = len(rng)

    stats: dict = {}
    bl = border_luma(seq[:n_src])
    stats["border_luma_p99_max"] = round(float(bl.max()), 2)
    stats["border_luma_p99_median"] = round(float(np.median(bl)), 2)
    stats["frames_with_dirty_border"] = int((bl > a.black * 255).sum())

    if a.loop:
        stats["seam_before"] = seam_stats(seq[:n_src])
        work = crossfade_loop(seq, n_src, k) if k else seq[:n_src].astype(np.float32)
        stats["seam_after"] = seam_stats(work)
        work = np.clip(work + 0.5, 0, 255).astype(np.uint8)
    else:
        work = seq[:n_src]

    idx = pick(len(work), n_cells)
    if a.key == "soft":
        rgba = key_rgba(work[idx], a.black, a.knee, a.shade, a.luma_mix)
    else:
        rgba = to_rgba(work[idx], a.black, a.alpha_gamma)
    if a.edge_fade is not None:
        rgba = edge_fade(rgba, a.edge_fade)
    if a.border_fade is not None:
        rgba = border_fade(rgba, a.border_fade, follow=a.follow)
    if a.tail_fade is not None:
        rgba = tail_fade(rgba, a.tail_fade)
    cells = resize_cells(rgba, a.cell)
    sheet = atlas(cells, a.cols, a.rows)

    a.out.parent.mkdir(parents=True, exist_ok=True)
    png = a.out.with_suffix(".png")
    Image.fromarray(sheet, "RGBA").save(png, optimize=True)
    out_fps = round(fps * n_cells / max(1, n_src), 3)
    side = {
        "name": a.name or a.out.name,
        "fps": out_fps,
        "frames": n_cells,
        "cols": a.cols,
        "rows": a.rows,
        "cell": a.cell,
        "loop": bool(a.loop),
        "alpha": "straight; colour un-premultiplied from emission-over-black",
        "source": {
            "file": a.clip.name,
            "fps": fps,
            "range": [a.start, end],
            "crop": [int(seq.shape[2]), float(a.cx), float(a.cy)],
            "black": a.black,
            "alpha_gamma": a.alpha_gamma,
            "crossfade": k,
            "edge_fade": a.edge_fade,
            "key": a.key,
            **({"knee": a.knee, "shade": a.shade, "luma_mix": a.luma_mix} if a.key == "soft" else {}),
            "border_fade": a.border_fade,
            "follow": a.follow,
            "tail_fade": a.tail_fade,
        },
        "stats": stats,
    }
    a.out.with_suffix(".json").write_text(json.dumps(side, indent=2) + "\n", encoding="utf-8")

    meta = json.loads(a.meta.read_text(encoding="utf-8")) if a.meta else {}
    prov = {
        "asset": png.name,
        "kind": "flipbook atlas from AI video",
        "generator": {
            "model": meta.get("model"),
            "revision": meta.get("revision"),
            "model_licence": meta.get("model_licence", "MIT"),
            "pipeline": meta.get("pipeline"),
            "prompt": meta.get("prompt"),
            "seed": meta.get("seed"),
            "steps": meta.get("steps"),
            "guidance": meta.get("guidance"),
            "resolution": meta.get("resolution"),
            "num_frames": meta.get("num_frames"),
            "hardware": meta.get("hardware"),
        },
        "post": "tools/textures/video/clip_to_flipbook.py " + " ".join(sys.argv[1:] if argv is None else argv),
        "output_licence": "CC0-1.0",
        "ai_generated": True,
        "date": dt.date.today().isoformat(),
    }
    if meta.get("negative_prompt"):
        prov["generator"]["negative_prompt"] = meta["negative_prompt"]
    a.out.with_suffix(".provenance.json").write_text(json.dumps(prov, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(json.dumps({"atlas": str(png), "fps": out_fps, **stats}))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
