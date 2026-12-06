import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
import atlas_to_library as al  # noqa: E402


def numbered_atlas(cols: int, rows: int, cell: int) -> np.ndarray:
    """Cell i is filled with value i (RGB) and alpha 255."""
    cells = np.stack([np.dstack([np.full((cell, cell, 3), i, np.uint8), np.full((cell, cell), 255, np.uint8)]) for i in range(cols * rows)])
    grid = cells.reshape(rows, cols, cell, cell, 4).transpose(0, 2, 1, 3, 4)
    return grid.reshape(rows * cell, cols * cell, 4)


def test_split_cells_is_row_major_from_top_left():
    cells = al.split_cells(numbered_atlas(4, 2, 3), cols=4, rows=2)
    assert cells.shape == (8, 3, 3, 4)
    assert [int(c[0, 0, 0]) for c in cells] == list(range(8))


def test_pick_frames_one_shot_keeps_first_and_last():
    assert al.pick_frames(64, 16, loop=False).tolist()[0] == 0
    assert al.pick_frames(64, 16, loop=False).tolist()[-1] == 63


def test_pick_frames_loop_keeps_even_steps_across_the_seam():
    idx = al.pick_frames(64, 16, loop=True).tolist()
    assert idx == list(range(0, 64, 4))  # 60 -> 0 is one ordinary step, so the loop stays seamless


def test_fps_keeps_the_clip_duration():
    assert al.out_fps(12.0, 64, 16) == 3.0
    assert al.out_fps(12.0, 64, 64) == 12.0


def test_resize_is_premultiplied_so_transparent_colour_does_not_bleed():
    # Left half: opaque black; right half: transparent but bright red (straight alpha keeps junk colour there).
    c = np.zeros((1, 8, 8, 4), np.uint8)
    c[0, :, :4] = (0, 0, 0, 255)
    c[0, :, 4:] = (255, 0, 0, 0)
    out = al.resize_cells(c, 4)
    assert out.shape == (1, 4, 4, 4)
    edge = out[0, :, 1]  # the opaque column next to the border
    assert edge[:, 0].max() <= 2  # no red pulled in from the transparent side


def test_build_writes_png_and_provenance_with_flipbook_block(tmp_path: Path):
    src = tmp_path / "src.png"
    Image.fromarray(numbered_atlas(8, 8, 8), "RGBA").save(src)
    (tmp_path / "src.json").write_text(json.dumps({"fps": 12.0, "frames": 64, "cols": 8, "rows": 8, "cell": 8, "loop": True}))
    (tmp_path / "src.provenance.json").write_text(
        json.dumps({"asset": "src.png", "generator": {"model": "m", "model_licence": "MIT"}, "output_licence": "CC0-1.0", "ai_generated": True})
    )
    out = tmp_path / "textures" / "flipbooks" / "k6lite" / "thing_s1.png"
    al.build(src, out, cols=4, rows=4, cell=4)

    img = np.asarray(Image.open(out))
    assert img.shape == (16, 16, 4)
    assert [int(img[r * 4, c * 4, 0]) for r in range(4) for c in range(4)] == list(range(0, 64, 4))
    prov = json.loads(Path(f"{out}.provenance.json").read_text())
    assert prov["asset"] == "thing_s1.png"
    assert prov["output_licence"] == "CC0-1.0" and prov["ai_generated"] is True
    assert prov["generator"]["model_licence"] == "MIT"
    assert prov["flipbook"] == {"cols": 4, "rows": 4, "frames": 16, "cell": 4, "fps": 3.0, "loop": True, "alpha": "straight"}
    assert prov["derived_from"]["file"] == "src.png" and len(prov["derived_from"]["sha256"]) == 64
    assert "atlas_to_library.py" in prov["library_post"]


def test_shrink_keeps_alpha_and_coarsens_colour():
    px = np.array([[[201, 7, 255, 1], [201, 7, 255, 200], [255, 255, 255, 255]]], np.uint8)
    out = al.shrink(px, rgb_bits=6)
    assert out[..., 3].tolist() == [[0, 200, 255]]  # alpha below 2/255 is dropped, the rest kept exactly
    assert out[0, 0].tolist() == [0, 0, 0, 0]  # invisible texels carry no colour noise
    assert out[0, 1, :3].tolist() == [202, 6, 254]  # 64 levels, centred in each step
    assert all(abs(int(a) - int(b)) <= 2 for a, b in zip(out[0, 1, :3], px[0, 1, :3]))
    assert al.shrink(px, rgb_bits=8)[0, 1].tolist() == [201, 7, 255, 200]


def test_grey_keeps_luma_and_alpha_and_drops_hue():
    px = np.array([[[200, 220, 255, 128], [10, 20, 40, 255], [0, 0, 0, 0]]], dtype=np.uint8)
    g = al.grey(px)
    assert (g[..., 0] == g[..., 1]).all() and (g[..., 1] == g[..., 2]).all()  # no hue left
    assert (g[..., 3] == px[..., 3]).all()  # alpha untouched
    luma = 0.2126 * px[..., 0] + 0.7152 * px[..., 1] + 0.0722 * px[..., 2]
    assert np.abs(g[..., 0].astype(float) - luma).max() <= 1.0  # brightness kept
