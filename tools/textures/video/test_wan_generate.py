import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import wan_generate as wg  # noqa: E402

PROMPT = (
    "Visual effects element on a pure black background: a fireball. Static camera. "
    "Audio: one deep explosion boom. No dialogue, music, text or logos."
)


def test_clean_prompt_drops_audio_sentence():
    p = wg.clean_prompt(PROMPT)
    assert "Audio" not in p and "dialogue" not in p
    assert "no backdrop, no fabric, no studio, no wall" in p
    assert wg.clean_prompt(p) == p  # idempotent


def test_clean_prompt_framing_words():
    p = wg.clean_prompt(PROMPT, framing=True)
    assert "central third" in p and "wide empty black margins" in p and "Audio" not in p


def test_expand_jobs_order_and_filter():
    jobs = [{"id": "a", "seeds": [1, 2], "prompt": "pa"}, {"id": "b", "seeds": [3], "prompt": "pb"}]
    assert wg.expand_jobs(jobs) == [("a", 1, "pa"), ("a", 2, "pa"), ("b", 3, "pb")]
    assert wg.expand_jobs(jobs, ["b"]) == [("b", 3, "pb")]


def test_sidecar_keys_and_gallery_layout(tmp_path: Path):
    side = wg.sidecar("wan22-a14b-lightning", "m", "fire", "p", 7, 12.345, 4, "fp8")
    assert set(side) == {"generator", "model", "prompt_id", "prompt", "seed", "seconds", "steps", "accel"}
    assert side["seconds"] == 12.3
    src = tmp_path / "clip.mp4"
    src.write_bytes(b"x")
    import pytest

    # the ffmpeg re-encode must fail on a fake mp4, but the raw copy and the sidecar are written first
    with pytest.raises(Exception):
        wg.publish_clip(tmp_path / "gal", side, src)
    d = tmp_path / "gal" / "wan22-a14b-lightning"
    assert (d / "fire_s7.mp4").read_bytes() == b"x"
    assert json.loads((d / "fire_s7.json").read_text())["seed"] == 7


def test_wait_for_host_ram_waits_until_enough():
    vals = iter([5.0, 12.0, 25.0])
    sleeps = []
    got = wg.wait_for_host_ram(20, poll_s=1, sleep=sleeps.append, free=lambda: next(vals))
    assert got == 25.0 and len(sleeps) == 2


def test_wait_for_host_ram_unknown_does_not_block():
    assert wg.wait_for_host_ram(20, sleep=lambda s: 1 / 0, free=lambda: None) is None
