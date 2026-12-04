import re
from pathlib import Path

import yaml

HEX = re.compile(r"^#[0-9a-fA-F]{6}$")
ELEMENTS = yaml.safe_load((Path(__file__).parent / "element.yaml").read_text(encoding="utf-8"))["values"]


def lin(c):
    c /= 255
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def luminance(h):
    r, g, b = (int(h[i:i + 2], 16) for i in (1, 3, 5))
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)


def ramp_problems(ramp):
    if not isinstance(ramp, list) or len(ramp) != 5:
        return ["ramp must be a list of exactly 5 stops"]
    if not all(isinstance(c, str) and HEX.match(c) for c in ramp):
        return ["every stop must be #rrggbb"]
    ls = [luminance(c) for c in ramp]
    out = []
    if not all(a < b for a, b in zip(ls, ls[1:])):
        out.append("luminance must strictly increase")
    if ls[-1] < 0.7:
        out.append("hot stop luminance < 0.7")
    return out


def all_ramps(e):
    yield e["id"], "ramp", e.get("ramp")
    if "ramp_realistic" in e:
        yield e["id"], "ramp_realistic", e["ramp_realistic"]


def test_every_element_has_valid_ramp():
    for e in ELEMENTS:
        assert "ramp" in e and e.get("ramp_note"), e["id"]
        for eid, key, r in all_ramps(e):
            assert ramp_problems(r) == [], (eid, key, ramp_problems(r))


def test_negative_control_non_monotonic_fails():
    bad = ["#101010", "#808080", "#404040", "#c0c0c0", "#ffffff"]
    assert "luminance must strictly increase" in ramp_problems(bad)
    assert ramp_problems(["#101010", "#404040", "#808080", "#c0c0c0", "#303030"])
    assert ramp_problems(["#000000", "#111111", "#222222", "#333333", "#444444"])  # dim hot
    assert ramp_problems(["#000000", "#111111"])  # wrong length
    assert ramp_problems(["#000000", "#111111", "#222222", "#333333", "red"])  # bad hex


def test_no_identical_ramps():
    seen = {}
    for e in ELEMENTS:
        for eid, key, r in all_ramps(e):
            k = tuple(c.lower() for c in r)
            assert k not in seen, (eid, key, seen[k])
            seen[k] = (eid, key)
