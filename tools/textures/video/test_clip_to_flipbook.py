import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
import clip_to_flipbook as cf  # noqa: E402


def test_black_becomes_transparent_and_colour_unpremultiplied():
    px = np.array([[[0, 0, 0], [10, 10, 10], [255, 128, 0], [128, 64, 0]]], dtype=np.uint8)
    rgba = cf.to_rgba(px, black=0.05)
    assert rgba[0, 0, 3] == 0 and rgba[0, 1, 3] == 0  # below black level
    assert abs(rgba[0, 2, 3] - 1.0) < 1e-6
    # half-bright orange keeps the hue of full orange: same colour, lower alpha
    assert rgba[0, 3, 3] < 0.6
    assert np.allclose(rgba[0, 3, :3], rgba[0, 2, :3], atol=0.05)


def test_atlas_layout_row_major():
    cells = np.stack([np.full((2, 2, 1), i, np.uint8) for i in range(6)])
    a = cf.atlas(cells, cols=3, rows=2)
    assert a.shape == (4, 6, 1)
    assert a[0, 0, 0] == 0 and a[0, 2, 0] == 1 and a[0, 4, 0] == 2 and a[2, 0, 0] == 3


def test_crossfade_reduces_seam():
    t = np.arange(40, dtype=np.float32)
    seq = np.stack([np.full((4, 4, 3), v * 4, np.float32) for v in t])  # ramp: hard seam if looped raw
    raw = cf.seam_stats(seq[:32])
    faded = cf.seam_stats(cf.crossfade_loop(seq, 32, 8))
    assert raw["seam_ratio"] > 10
    assert faded["seam_ratio"] < raw["seam_ratio"] / 3


def test_cli_end_to_end(tmp_path: Path):
    frames = tmp_path / "frames"
    frames.mkdir()
    for i in range(20):
        im = np.zeros((48, 64, 3), np.uint8)
        im[16:32, 24:40] = (255, 100 + i * 5, 0)
        Image.fromarray(im).save(frames / f"{i:03d}.png")
    meta = tmp_path / "meta.json"
    meta.write_text(json.dumps({"model": "m", "revision": "abc", "prompt": "p", "seed": 1, "steps": 10}))
    out = tmp_path / "out" / "fx"
    assert cf.main([str(frames), "--out", str(out), "--cols", "4", "--rows", "4", "--cell", "16", "--meta", str(meta)]) == 0
    im = Image.open(out.with_suffix(".png"))
    assert im.mode == "RGBA" and im.size == (64, 64)
    a = np.asarray(im)
    assert a[0, 0, 3] == 0 and a[8, 8, 3] > 200  # corner transparent, centre opaque
    side = json.loads(out.with_suffix(".json").read_text())
    assert side["frames"] == 16 and side["cols"] == 4 and side["loop"] is False
    prov = json.loads(out.with_suffix(".provenance.json").read_text())
    assert prov["generator"]["revision"] == "abc" and prov["output_licence"] == "CC0-1.0"


def test_edge_fade_clears_border_keeps_centre():
    rgba = np.ones((1, 32, 32, 4), np.float32)
    out = cf.edge_fade(rgba, 0.7)
    assert out[0, 16, 16, 3] > 0.99
    assert out[0, 0, 16, 3] < 0.05 and out[0, 0, 0, 3] == 0
    assert np.allclose(out[..., :3], 1.0)
