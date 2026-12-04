from pathlib import Path

import pytest

from game_memory import compile as comp
from game_memory.agents_md import END, START, update_agents_md


def test_agents_md_block_is_replaced_idempotently(tmp_path):
    f = tmp_path / "AGENTS.md"
    f.write_text(f"# Rules\nkeep me\n\n{START}\nold\n{END}\n\n## After\nkeep too\n")
    assert update_agents_md(f, "| [[a]] | alpha | 2026-09-26 |")
    text = f.read_text()
    assert "keep me" in text and "keep too" in text and "alpha" in text and "old" not in text
    assert not update_agents_md(f, "| [[a]] | alpha | 2026-09-26 |")


def test_agents_md_cap_and_missing_markers(tmp_path):
    f = tmp_path / "AGENTS.md"
    f.write_text(f"{START}\n{END}\n")
    update_agents_md(f, "\n".join(f"| row {i} | {'x' * 50} |" for i in range(200)), cap=1000)
    assert "index over cap" in f.read_text() and len(f.read_text()) < 1400
    f.write_text("no markers")
    with pytest.raises(ValueError):
        update_agents_md(f, "x")


def test_parse_decisions_takes_last_line():
    text = 'thinking DECISIONS: {"ADD": 9}\nfinal\nDECISIONS: {"ADD": 1, "UPDATE": 2, "SUPERSEDE": 0, "NOOP": 3}'
    assert comp.parse_decisions(text) == {"ADD": 1, "UPDATE": 2, "SUPERSEDE": 0, "NOOP": 3}
    assert comp.parse_decisions("no line") is None


def test_batches_split_by_size():
    items = [(Path(f"{i}.md"), 12_000) for i in range(5)]
    assert [len(b) for b in comp.batches(items, limit=30_000)] == [2, 2, 1]


def test_dry_run_lists_items_without_agent(paths, monkeypatch):
    (paths.inbox / "20260926-100000-fact-x-alice-abc123.md").write_text("---\nkind: fact\n---\nx\n")
    monkeypatch.setattr(comp, "run_claude", lambda *a, **k: pytest.fail("agent must not run on dry-run"))
    result = comp.compile_inbox(paths, dry_run=True)
    assert result["items"] == 1 and result["batches"] == [["20260926-100000-fact-x-alice-abc123.md"]]


def test_compile_archives_items_updates_agents_md_and_commits(paths, monkeypatch):
    item = paths.inbox / "20260926-100000-decision-rooms-alice-abc123.md"
    item.write_text("---\nkind: decision\n---\nRooms hold 4-8 players\n")

    def fake_agent(prompt, **kw):
        if "compiler" in prompt:
            (paths.knowledge / "decisions").mkdir(exist_ok=True)
            (paths.knowledge / "decisions" / "room-size.md").write_text("# Room size\n4-8 players\n")
            paths.index.write_text("| [[memory/knowledge/decisions/room-size]] | rooms 4-8 | 2026-09-26 |\n")
            return 'DECISIONS: {"ADD": 1, "UPDATE": 0, "SUPERSEDE": 0, "NOOP": 0}', 0.1, None
        return "pages done", 0.05, None

    monkeypatch.setattr(comp, "run_claude", fake_agent)
    result = comp.compile_inbox(paths, do_commit=True)
    assert result["totals"]["ADD"] == 1 and result["commit"]
    assert not item.exists() and (paths.daily / "2026-09-26" / item.name).exists()
    assert "rooms 4-8" in paths.agents_md.read_text()


def test_require_ci(monkeypatch):
    monkeypatch.delenv("CI", raising=False)
    with pytest.raises(SystemExit):
        comp.require_ci(local=False)
    comp.require_ci(local=True)
    monkeypatch.setenv("CI", "true")
    comp.require_ci(local=False)
