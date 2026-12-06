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


# ---------- v2 keying: soft key, glow colour, rounded-square border fade, tail fade ----------


def halo_frame() -> np.ndarray:
    """A bright core on a wide, dim dark-red glow (the K6 explosion background)."""
    im = np.zeros((1, 64, 64, 3), np.uint8)
    im[0, :, :] = (50, 15, 6)  # dim red glow everywhere
    im[0, 24:40, 24:40] = (255, 210, 140)  # core
    return im


def test_soft_key_drops_dim_red_halo_keeps_core():
    rgba = cf.key_rgba(halo_frame(), black=0.15, knee=0.25)
    assert rgba[0, 2, 2, 3] == 0.0  # halo is keyed out
    assert rgba[0, 32, 32, 3] > 0.99  # core stays
    # negative control: the v1 max-channel key leaves the halo as a red alpha film
    assert cf.to_rgba(halo_frame(), black=0.10)[0, 2, 2, 3] > 0.08


def test_soft_key_low_alpha_colour_is_a_bright_glow_not_a_dark_fringe():
    px = np.array([[[[90, 45, 10]]]], np.uint8)  # dim orange glow just above the key
    rgba = cf.key_rgba(px, black=0.13, knee=0.5, shade=1.0)
    assert 0.0 < rgba[0, 0, 0, 3] < 0.3
    assert rgba[0, 0, 0, :3].max() > 0.95  # glow colour at full value: lightens a grey background, never darkens it


def test_soft_key_shade_darkens_opaque_smoke():
    px = np.array([[[[110, 110, 110]]]], np.uint8)  # mid-grey smoke, well above the knee
    lit = cf.key_rgba(px, black=0.05, knee=0.2, shade=0.0)
    shaded = cf.key_rgba(px, black=0.05, knee=0.2, shade=1.0)
    assert lit[0, 0, 0, 3] > 0.99 and shaded[0, 0, 0, 3] > 0.99
    assert lit[0, 0, 0, 0] > 0.95  # shade 0: flat light colour
    assert shaded[0, 0, 0, 0] < 0.5  # shade 1: keeps the clip's grey


def test_border_fade_is_a_rounded_square_not_a_circle():
    rgba = np.ones((1, 64, 64, 4), np.float32)
    out = cf.border_fade(rgba, band=0.15)
    assert out[0, 32, 32, 3] == 1.0
    assert out[0, 32, 0, 3] < 0.05 and out[0, 0, 0, 3] < 0.05  # edge and corner clear
    # on the diagonal at 0.8 of the half-cell: kept (a circle of radius 0.6..1 would have erased it)
    d = int(round(32 + 0.8 * 32 / np.sqrt(2)))
    assert out[0, d, d, 3] > 0.95
    assert cf.edge_fade(rgba, 0.6)[0, d, d, 3] < 0.6  # negative control: the v1 circle eats it


def test_tail_fade_ramps_alpha_to_zero_over_the_last_frames():
    rgba = np.ones((10, 4, 4, 4), np.float32)
    out = cf.tail_fade(rgba, 0.3)
    assert np.all(out[:7, ..., 3] == 1.0)
    assert out[-1, 0, 0, 3] == 0.0 and 0.0 < out[8, 0, 0, 3] < 1.0
    assert np.all(out[..., :3] == 1.0)


def test_cli_soft_key_records_settings(tmp_path: Path):
    frames = tmp_path / "frames"
    frames.mkdir()
    for i in range(20):
        Image.fromarray(np.ascontiguousarray(halo_frame()[0])).save(frames / f"{i:03d}.png")
    out = tmp_path / "fx"
    args = [str(frames), "--out", str(out), "--cols", "4", "--rows", "4", "--cell", "16", "--key", "soft", "--black", "0.15"]
    args += ["--knee", "0.25", "--shade", "0.5", "--border-fade", "0.1", "--tail-fade", "0.2"]
    assert cf.main(args) == 0
    a = np.asarray(Image.open(out.with_suffix(".png")))
    assert a[0, 0, 3] == 0 and a[2, 2, 3] == 0 and a[8, 8, 3] > 200  # halo gone, core kept
    src = json.loads(out.with_suffix(".json").read_text())["source"]
    assert src["key"] == "soft" and src["knee"] == 0.25 and src["border_fade"] == 0.1 and src["tail_fade"] == 0.2


def test_resize_is_premultiplied_so_edges_keep_their_colour():
    f = np.zeros((1, 32, 32, 4), np.float32)
    f[0, 8:24, 8:24] = (1.0, 1.0, 1.0, 1.0)  # white square, transparent black around it
    out = cf.resize_cells(f, 12)[0]
    edge = out[(out[..., 3] > 20) & (out[..., 3] < 235)]
    assert len(edge) and edge[:, :3].min() > 240  # no dark fringe from the transparent black


def test_soft_key_shade_spares_saturated_glow():
    px = np.array([[[[200, 40, 10]]]], np.uint8)  # saturated red glow, alpha high
    rgba = cf.key_rgba(px, black=0.05, knee=0.3, shade=1.0)
    assert rgba[0, 0, 0, 3] > 0.5
    assert rgba[0, 0, 0, 0] > 0.95  # stays a bright red, not the dark-red fringe


def test_border_fade_follow_keeps_dense_content_longer_than_wisps():
    rgba = np.zeros((1, 64, 64, 4), np.float32)
    rgba[0, :, :32, 3] = 1.0  # dense smoke on the left half
    rgba[0, :, 32:, 3] = 0.3  # thin wisps on the right half
    plain = cf.border_fade(rgba, band=0.4)
    follow = cf.border_fade(rgba, band=0.4, follow=1.0)
    y, xl, xr = 32, 6, 57  # same distance from the left and right edges, inside the band
    assert follow[0, y, xr, 3] < 0.5 * plain[0, y, xr, 3]  # wisps fade sooner
    assert follow[0, y, xl, 3] >= plain[0, y, xl, 3]  # dense part keeps more
    assert follow[0, y, 0, 3] < 0.05 and follow[0, 0, 0, 3] == 0.0  # border still clear


def test_crop_larger_than_the_short_side_pads_with_black_and_keeps_wide_content():
    f = np.zeros((2, 4, 8, 3), dtype=np.uint8)
    f[:, :, 0] = 200  # content at the left edge of a wide clip
    f[:, :, 7] = 100  # and at the right edge
    out = cf.centre_crop(f, 8)
    assert out.shape == (2, 8, 8, 3)
    assert out[0, 2:6, 0].min() == 200 and out[0, 2:6, 7].min() == 100  # both edges kept, centred vertically
    assert out[0, :2].max() == 0 and out[0, 6:].max() == 0  # padding is black (transparent after the key)
    assert cf.centre_crop(f, None).shape == (2, 4, 4, 3)  # default unchanged: the short side
