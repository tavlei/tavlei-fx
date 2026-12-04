import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import server  # noqa: E402


def card(n, stage, status, title="T", kind="Feature"):
    return {"number": n, "stage": stage, "status": status, "title": title, "kind": kind}


ITEMS = [
    card(1, "0 Каркас", "Todo", "[Epic] x", "Epic"),
    card(2, "0 Каркас", "Done"),
    card(3, "0 Каркас", "In Progress"),
    card(4, "0 Каркас", "Backlog"),
    card(5, "1 Компилятор и рантаймы", "Done"),
    card(6, "0 Каркас", "Backlog", "[Этап 6] Godot"),
]


def test_overall_counts_done_cards_and_skips_epics():
    r = server.aggregate_board(ITEMS)
    assert r["overall"] == {"done": 2, "total": 5}  # negative control: fails if Done is not counted


def test_stage6_by_title_and_current_stage():
    r = server.aggregate_board(ITEMS)
    st = {s["key"]: s for s in r["stages"]}
    assert st["6"]["total"] == 1 and st["0"]["total"] == 3 and st["0"]["done"] == 1
    assert r["current_stage"] == "0"


def test_backlog_is_todo():
    r = server.aggregate_board([card(1, "2 Фабрика", "Backlog")])
    assert r["stages"][2]["cards"][0]["status"] == "Todo"


def make_root(tmp_path):
    t = tmp_path / "taxonomy"
    t.mkdir()
    (t / "role.yaml").write_text(
        "groups:\n  - {id: a, name: A}\n  - {id: b, name: B}\n"
        "values:\n  - {id: impact, group: a}\n  - {id: shield, group: b}\n", encoding="utf-8")
    (t / "core-set.md").write_text(
        "| # | Cell | Why |\n|---|---|---|\n"
        "| 1 | `impact/spark:p:toon:basic` | x |\n| 2 | `impact/magic:a:toon:damage` | x |\n"
        "| 3 | `shield/dome:a:toon:defensive` | x |\n", encoding="utf-8")
    return tmp_path


def test_category_progress_zero(tmp_path):
    root = make_root(tmp_path)
    g = {x["id"]: x for x in server.category_progress(root)}
    assert g["a"]["target"] == 2 and g["b"]["target"] == 1
    assert g["a"]["made"] == 0 and g["a"]["picked"] == 0


def test_category_progress_counts_files_and_picks(tmp_path):
    root = make_root(tmp_path)
    d = root / "effects" / "impact" / "spark"
    d.mkdir(parents=True)
    (d / "one.fx.json").write_text("{}")
    (d / "other.json").write_text("{}")
    (root / "picks").mkdir()
    (root / "picks" / "p.yaml").write_text("- impact/spark:p:toon:basic\n- {cell: shield/dome:a:toon:defensive}\n")
    g = {x["id"]: x for x in server.category_progress(root)}
    assert g["a"]["made"] == 1 and g["a"]["picked"] == 1 and g["b"]["picked"] == 1


def test_real_repo_has_groups():
    g = server.category_progress(server.ROOT)
    assert len(g) == 10 and sum(x["target"] for x in g) >= 50


def test_cli_state(tmp_path, monkeypatch):
    monkeypatch.setattr(server, "STATE", tmp_path / "state.json")
    server.cli(["now", "hello", "world"])
    server.cli(["agent", "a1", "name=X", "task=T", "state=running"])
    s = json.loads((tmp_path / "state.json").read_text(encoding="utf-8"))
    assert s["now"] == "hello world" and s["agents"]["a1"]["name"] == "X"
    server.cli(["agent-rm", "a1"])
    assert server.load_state()["agents"] == {}


def test_effects_by_role_merges_styles_and_ignores_other_files(tmp_path):
    for rel in ("pickup/coin/toon.fx.json", "pickup/coin/realistic.fx.json", "pickup/gem/toon.fx.json",
                "shield/dome/toon.fx.json", "shield/readme.md"):
        f = tmp_path / "effects" / rel
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text("{}")
    r = server.effects_by_role(tmp_path)
    assert r == {"pickup": ["pickup/coin", "pickup/gem"], "shield": ["shield/dome"]}


def _taxonomy(tmp_path):
    (tmp_path / "taxonomy").mkdir()
    (tmp_path / "taxonomy" / "role.yaml").write_text(
        "groups:\n  - {id: g1, name: One}\n  - {id: g2, name: Two}\n"
        "values:\n  - {id: pickup, group: g1}\n  - {id: shield, group: g1}\n  - {id: beam, group: g2}\n")


def test_category_effects_groups_roles_done_and_pending(tmp_path):
    _taxonomy(tmp_path)
    f = tmp_path / "effects" / "pickup" / "coin" / "toon.fx.json"
    f.parent.mkdir(parents=True)
    f.write_text("{}")
    gal = [{"id": "pickup/coin", "pending": False}, {"id": "shield/dome", "pending": True},
           {"id": "shield/dome", "pending": True}, {"id": "beam/ray", "pending": False}]
    r = server.category_effects(tmp_path, gal)
    assert r["g1"] == {"roles": ["pickup", "shield"], "done": ["pickup/coin"], "pending": ["shield/dome"]}
    assert r["g2"] == {"roles": ["beam"], "done": [], "pending": []}  # empty category -> UI says "no effects yet"


def test_category_effects_without_gallery_has_no_pending(tmp_path):
    _taxonomy(tmp_path)
    assert server.category_effects(tmp_path, None)["g1"]["pending"] == []


def test_fetch_gallery_returns_none_when_down():
    assert server.fetch_gallery(port=1, timeout=0.3) is None  # negative control: nothing listens on port 1
