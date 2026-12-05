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


def test_count_picks_ignores_no_and_rework(tmp_path):
    root = make_root(tmp_path)
    (root / "picks").mkdir()
    rows = [
        "v: 1", "batch: b", "picker: p", "picks:",
        "  - {effect: impact/spark, style: toon, fxHash: a, verdict: yes, at: t}",
        "  - {effect: impact/boom, style: toon, fxHash: b, verdict: no, at: t}",
        "  - {effect: shield/dome, style: toon, fxHash: c, verdict: rework, note: slow, at: t}",
        "  - {effect: shield/wall, style: toon, fxHash: d, verdict: yes, at: t}",
    ]
    (root / "picks" / "b.yaml").write_text(chr(10).join(rows) + chr(10))
    assert server.count_picks(root) == {"impact": 1, "shield": 1}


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


# ---------- board polling: slow TTL, back-off, forced refresh (gh is mocked) ----------

class FakeClock:
    def __init__(self):
        self.t = 1000.0

    def __call__(self):
        return self.t


def _setup(monkeypatch, results):
    """results: list of item lists or Exceptions, consumed one per gh call."""
    clock = FakeClock()
    calls = []

    def fake_gh():
        calls.append(clock.t)
        r = results[min(len(calls) - 1, len(results) - 1)]
        if isinstance(r, Exception):
            raise r
        return [dict(i) for i in r]

    monkeypatch.setattr(server.time, "time", clock)
    monkeypatch.setattr(server, "_run_gh", fake_gh)
    server._board.update(t=0, items=None, error=None, fails=0, next=0, forced=0)
    return clock, calls


def test_ttl_is_five_minutes(monkeypatch):
    clock, calls = _setup(monkeypatch, [ITEMS])
    server.fetch_board()
    clock.t += 299
    server.fetch_board()
    assert len(calls) == 1  # negative control: old BOARD_TTL=60 refetches here
    clock.t += 2
    server.fetch_board()
    assert len(calls) == 2


def test_backoff_grows_resets_and_keeps_last_good(monkeypatch):
    boom = RuntimeError("API rate limit exceeded")
    clock, calls = _setup(monkeypatch, [ITEMS, boom, boom, boom, boom, boom, boom, boom, ITEMS])
    good, _ = server.fetch_board()
    clock.t += 301
    items, err = server.fetch_board()  # first failure
    assert err and items == good  # last good board still served
    delays = []
    for _ in range(5):
        n = len(calls)
        step = 0
        while len(calls) == n and step < 1000:
            clock.t += 1
            step += 1
            items, err = server.fetch_board()
        delays.append(step)
        assert items == good
    assert delays == [60, 120, 240, 480, 600]  # negative control: old code retried every 10 s
    while len(calls) < 9:
        clock.t += 10
        server.fetch_board()
    assert server._board["fails"] == 0 and server._board["error"] is None
    assert server._board["next"] - clock.t > 200  # back to the normal TTL


def test_forced_refresh_rate_limited(monkeypatch):
    clock, calls = _setup(monkeypatch, [ITEMS])
    server.fetch_board()
    clock.t += 5
    server.fetch_board(force=True)
    assert len(calls) == 2
    clock.t += 10
    server.fetch_board(force=True)
    assert len(calls) == 2  # within 30 s of the last forced refresh: served from cache
    clock.t += 31
    server.fetch_board(force=True)
    assert len(calls) == 3
