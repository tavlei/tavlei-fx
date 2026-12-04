import io
import json
import os
import subprocess
import sys
from pathlib import Path

import pytest
from conftest import run

from game_memory import cli


def test_capture_note_publishes(paths, origin, monkeypatch, capsys):
    monkeypatch.setenv("GAME_MEMORY_REPO", str(paths.repo))
    assert cli.main(["capture", "--by", "skill", "note", "--kind", "decision", "Steam P2P, host is a player"]) == 0
    out = json.loads(capsys.readouterr().out)
    assert out["error"] is None and len(out["published"]) == 1
    assert "host is a player" in run(origin, "git", "show", f"memory-inbox:{out['published'][0]}")


def test_capture_sync_note_with_pointer_item(paths, origin, monkeypatch, capsys, tmp_path):
    monkeypatch.setenv("GAME_MEMORY_REPO", str(paths.repo))
    draft = tmp_path / "draft.md"
    draft.write_text("---\ntype: sync\n---\n# Alice/Bob\n## Decisions\n- 2.5D camera\n")
    assert cli.main(["capture", "sync", str(draft), "--name", "2026-09-26-alice-bob-camera.md"]) == 0
    out = json.loads(capsys.readouterr().out)
    assert "memory/syncs/2026-09-26-alice-bob-camera.md" in out["published"]
    assert any(p.startswith("memory/inbox/") and "-sync-" in p for p in out["published"])


def test_hook_survives_garbage(paths, monkeypatch):
    monkeypatch.setenv("GAME_MEMORY_REPO", str(paths.repo))
    monkeypatch.setattr(sys, "stdin", io.StringIO("not json"))
    assert cli.main(["hook", "claude", "session-end"]) == 0


def _bash_is_wsl() -> bool:
    # On Windows, CreateProcess finds the WSL launcher System32/bash.exe before any bash on PATH.
    root = os.environ.get("SYSTEMROOT", "")
    return sys.platform == "win32" and bool(root) and (Path(root) / "System32" / "bash.exe").exists()


@pytest.mark.skipif(_bash_is_wsl(), reason="bash on PATH is WSL bash (System32), which cannot run the wrapper")
def test_bin_wrapper_hook_exits_zero_without_payload(paths):
    done = subprocess.run(
        ["bash", (Path(cli.__file__).resolve().parent.parent / "bin" / "mem").as_posix(), "hook", "claude", "nonsense"],
        input="",
        capture_output=True,
        text=True,
    )
    assert done.returncode == 0 and done.stdout == ""


def test_refs_do_not_swallow_text_and_errors_are_clean(paths, origin, monkeypatch, capsys):
    monkeypatch.setenv("GAME_MEMORY_REPO", str(paths.repo))
    assert cli.main(["capture", "note", "--ref", "docs/a.md", "--ref", "docs/b.md", "--kind", "fact", "text here"]) == 0
    out = json.loads(capsys.readouterr().out)
    shown = run(origin, "git", "show", f"memory-inbox:{out['published'][0]}")
    assert "text here" in shown and "docs/a.md" in shown and "docs/b.md" in shown
    assert cli.main(["capture", "note", "--kind", "fact", "   "]) == 2
    assert "empty inbox item" in capsys.readouterr().err
