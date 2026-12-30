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


# ---- launch target (owner 07.12.2026: about 500 S+A effects in toon and realistic) ----
LAUNCH_STYLES = ("toon", "realistic")


def launch_jobs(cells):
    """Factory jobs (id + style) in the launch styles."""
    return {(c["id"], c["style"]) for c in cells if c["style"] in LAUNCH_STYLES}


def two_style_gaps(cells, ids):
    """Ids from `ids` that miss a toon or a realistic job."""
    jobs = launch_jobs(cells)
    return sorted(i for i in ids if not all((i, s) in jobs for s in LAUNCH_STYLES))


def batch2_ids(tax):
    return sorted({f"{r}/{v}" for r, v in bc.TWO_STYLE} | {f"status/{s}" for s in bc.BATCH2_STATUSES})


def test_catalog_has_450_launch_jobs_and_240_two_style_ids(cells):
    jobs = launch_jobs(cells)
    assert len(jobs) >= 450
    ids = {i for i, _ in jobs}
    assert len(two_style_gaps(cells, ids)) <= len(ids) - 240


def test_batch2_ids_have_both_styles(cells, tax):
    ids = batch2_ids(tax)
    assert len(ids) >= 150
    assert two_style_gaps(cells, ids) == []


def batch3_ids():
    return sorted({f"{r}/{v}" for r, v in bc.BATCH3} | {f"status/{s}" for s in bc.BATCH3_STATUSES})


def test_batch2_negative_control_toon_only_fails(cells, tax):
    toon_only = [c for c in cells if c["style"] != "realistic"]
    assert two_style_gaps(toon_only, batch2_ids(tax)) == batch2_ids(tax)
    # This control models the catalog before launch batches 2 and 3.
    # Later opt-in studies cannot contribute to that historical count.
    later = set(batch2_ids(tax)) | set(batch3_ids()) | set(opt_in_jobs(tax))
    old = [c for c in cells if c["id"] not in later]
    assert 0 < len(launch_jobs(old)) < 450


def opt_in_jobs(tax):
    return {
        f"{role}/{variant}": (style, element, intensity)
        for role, data in tax["roles"].items()
        for variant, (style, element, intensity) in data.get("variant_specs", {}).items()
    }


def test_opt_in_studies_are_separate_and_have_exactly_their_authored_cell(cells, tax):
    studies = opt_in_jobs(tax)
    assert studies
    assert set(studies).isdisjoint(set(batch2_ids(tax)) | set(batch3_ids()))
    assert set(studies).isdisjoint(key.split(":")[0] for key in tax["core"])
    assert {c["key"] for c in cells if c["id"] in studies} == {
        f"{name}:{element}:{style}:{intensity}"
        for name, (style, element, intensity) in studies.items()
    }


def test_tied_scene_variants_follow_generic_effects(cells, tax):
    studies = opt_in_jobs(tax)
    seen = set()
    for cell in cells:
        if cell["id"] in studies:
            seen.add(cell["demand"])
            assert ".. Element look" not in cell["brief"]
        else:
            assert cell["demand"] not in seen, cell["key"]


def test_batch2_ids_are_new_and_briefed(cells, tax):
    for (role, v), (elems, _, _) in bc.TWO_STYLE.items():
        assert tax["roles"][role]["variants"].count(v) == 1
        brief = tax["roles"][role]["variant_briefs"][v]
        mine = [c for c in cells if c["id"] == f"{role}/{v}"]
        assert mine and all(brief[:20].lower() in c["brief"].lower() for c in mine)
        assert any(e in bc.REAL_ELEMENTS for e in elems)
    for role, r in tax["roles"].items():
        vs = r.get("variants", [])
        assert len(vs) == len(set(vs)), role
        assert set(r.get("variant_briefs", {})) <= set(vs), role


def test_batch2_flipbook_flags(cells):
    by = {(c["id"], c["style"]): c for c in cells}
    assert by[("muzzle/shotgun", "realistic")].get("needs") == ["flipbook"]
    assert by[("cast/ground_gather", "realistic")].get("needs") == ["flipbook"]
    assert "needs" not in by[("slash/whip", "realistic")]
    assert "needs" not in by[("world_ui/range_ring", "realistic")]


def test_batch2_ranks_after_established_ids_at_equal_demand(cells, tax):
    rest = cells[60:]
    new_ids = {f"{r}/{v}" for r, v in bc.TWO_STYLE} | {f"status/{s}" for s in bc.BATCH2_STATUSES} | set(batch3_ids()) | set(opt_in_jobs(tax))
    for a, b in zip(rest, rest[1:]):
        if a["demand"] == b["demand"]:
            assert not (a["id"] in new_ids and b["id"] not in new_ids), (a["key"], b["key"])


# ---- launch batch 3 (owner 07.12.2026: toon queue ran empty; expand toward ~500 S+A effects) ----
def test_batch3_size_and_no_overlap_with_batch2(tax):
    ids = batch3_ids()
    assert 120 <= len(ids) <= 150
    assert not set(ids) & set(batch2_ids(tax))
    assert not set(bc.BATCH3_STATUSES) & set(bc.BATCH2_STATUSES)


def test_batch3_ids_are_new_briefed_and_toon(cells, tax):
    toon = {c["id"] for c in cells if c["style"] == "toon"}
    assert set(batch3_ids()) <= toon
    for (role, v), (elems, _, _) in bc.BATCH3.items():
        assert tax["roles"][role]["variants"].count(v) == 1
        brief = tax["roles"][role]["variant_briefs"][v]
        mine = [c for c in cells if c["id"] == f"{role}/{v}"]
        assert mine and all(brief[:20].lower() in c["brief"].lower() for c in mine)
        assert [c["element"] for c in mine if c["style"] == "toon"] != []
        assert {c["element"] for c in mine} <= set(elems)
    for s in bc.BATCH3_STATUSES:
        assert s in tax["statuses"] and s not in bc.REAL_STATUSES


def test_batch3_role_ids_have_both_styles(cells):
    ids = sorted(f"{r}/{v}" for r, v in bc.BATCH3)
    assert two_style_gaps(cells, ids) == []
    toon_only = [c for c in cells if c["style"] != "realistic"]
    assert two_style_gaps(toon_only, ids) == ids  # negative control


def test_batch3_ranks_after_batch2_at_equal_demand(cells, tax):
    b2, b3 = set(batch2_ids(tax)), set(batch3_ids())
    rest = cells[60:]
    for a, b in zip(rest, rest[1:]):
        if a["demand"] == b["demand"]:
            assert not (a["id"] in b3 and b["id"] in b2), (a["key"], b["key"])
    assert any(c["id"] in b3 for c in rest) and any(c["id"] in b2 for c in rest)


def test_spell_lab_toon_contract(cells, tax):
    spells = {
        "nova/solar_flare": "fire", "nova/time_fracture": "arcane",
        "sky_strike/eclipse": "dark", "line_wave/crystal_spine": "ice",
        "aoe/lotus": "nature", "vortex/fire_whirl": "fire",
    }
    assert {c["key"] for c in cells if c["id"] in spells} == {
        f"{name}:{element}:toon:damage" for name, element in spells.items()
    }
    for name in spells:
        role, variant = name.split("/")
        assert tax["roles"][role]["variant_briefs"][variant]
