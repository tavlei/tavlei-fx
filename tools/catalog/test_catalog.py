import re
import copy
import subprocess
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_catalog as bc  # noqa: E402


@pytest.fixture(scope="module")
def tax():
    return bc.load_taxonomy()


@pytest.fixture(scope="module")
def cells(tax):
    return bc.build(tax)


def test_keys_unique(cells):
    keys = [c["key"] for c in cells]
    assert len(keys) == len(set(keys))


def test_all_refs_exist_in_taxonomy(cells, tax):
    assert bc.validate_cells(cells, tax) == []


def test_core_set_complete_first_in_order(cells, tax):
    assert len(tax["core"]) == 60
    assert [c["key"] for c in cells[:60]] == tax["core"]
    assert all(c.get("core") for c in cells[:60])
    assert not any(c.get("core") for c in cells[60:])
    assert [c["rank"] for c in cells] == list(range(1, len(cells) + 1))


def test_rest_sorted_by_demand_desc(cells):
    rest = [c["demand"] for c in cells[60:]]
    assert rest == sorted(rest, reverse=True)


def test_realistic_flipbook_marked(cells):
    assert any(c.get("needs") == ["flipbook"] for c in cells if c["style"] == "realistic")
    assert not any("needs" in c for c in cells if c["style"] != "realistic")


def test_cell_fields(cells):
    for c in cells:
        assert "status" not in c and c["demand_source"] and c["brief"]
        assert 2 <= len(c["brief"].splitlines()) <= 3


def test_byte_identical_two_runs(tmp_path):
    script = Path(bc.__file__)
    outs = []
    for n in (1, 2):
        out = tmp_path / f"c{n}.yaml"
        subprocess.run([sys.executable, str(script), "--out", str(out)], check=True, capture_output=True)
        outs.append(out.read_bytes())
    assert outs[0] == outs[1]


def test_negative_control_unknown_element(cells, tax):
    bad = copy.deepcopy(cells[0])
    bad["key"] = "impact/spark:unobtainium:toon:basic"
    bad["element"] = "unobtainium"
    errs = bc.validate_cells([bad], tax)
    assert any("unknown element" in e for e in errs)


def test_brief_grammar_has_no_in_play_it_noun(cells):
    bad = [c["key"] for c in cells if re.search(r"In play it an? ", c["brief"])]
    assert bad == []
    assert any("In play, a " in c["brief"] or "In play, an " in c["brief"] for c in cells)
