from pathlib import Path

from atlas_batch import args_for, is_loop, source_of


def test_loop_token_with_variant_suffix():
    assert is_loop("fire_torch_loop_s701")
    assert is_loop("fire_torch_loop_a_s701")
    assert is_loop("dark_smoke_column_loop_r4g2n_s702")
    assert not is_loop("steam_jet_a_s701")
    assert not is_loop("loopy_burst_a_s701")


def test_loop_args_crossfade():
    a = args_for(Path("raw/x_loop_a_s1"), Path("out/x"), "g", 65, True, Path("t.py"))
    assert "--loop" in a and a[a.index("--end") + 1] == "55"
    b = args_for(Path("raw/x_a_s1"), Path("out/x"), "g", 65, False, Path("t.py"))
    assert "--loop" not in b and b[b.index("--end") + 1] == "65"


def test_source_falls_back_to_gallery_mp4(tmp_path):
    d = tmp_path / "raw" / "x_a_s1"
    (d / "frames").mkdir(parents=True)
    assert source_of(d, tmp_path / "g") == tmp_path / "g" / "x_a_s1.mp4"
    (d / "frames" / "0000.png").write_bytes(b"")
    assert source_of(d, tmp_path / "g") == d / "frames"
