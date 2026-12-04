import json
import os
import time
from pathlib import Path

from conftest import run

from game_memory import sessions


def claude_line(role, text, cwd="/x"):
    return json.dumps({"type": role, "sessionId": "s1", "cwd": cwd, "message": {"role": role, "content": text}})


def write_transcript(path: Path, turns: list[tuple[str, str]], cwd="/x"):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("\n".join(claude_line(r, t, cwd) for r, t in turns) + "\n")


def test_capture_is_incremental(paths, tmp_path):
    t = tmp_path / "t.jsonl"
    write_transcript(t, [("user", "a"), ("assistant", "b")])
    first = sessions.capture_session(paths, "claude", "s1", t, "pre-compact", "/x", spawn=False)
    assert first and "**User:** a" in first.read_text()
    write_transcript(t, [("user", "a"), ("assistant", "b"), ("user", "c")])
    assert sessions.capture_session(paths, "claude", "s1", t, "session-end", "/x", spawn=False) is None
    write_transcript(t, [("user", "a"), ("assistant", "b"), ("user", "c"), ("assistant", "d")])
    second = sessions.capture_session(paths, "claude", "s1", t, "session-end", "/x", spawn=False)
    text = second.read_text()
    assert "**User:** c" in text and "**Assistant:** d" in text and "**User:** a" not in text


def test_private_marker_stops_capture_for_good(paths, tmp_path):
    t = tmp_path / "t.jsonl"
    write_transcript(t, [("user", "secret stuff #private"), ("assistant", "ok")])
    assert sessions.capture_session(paths, "claude", "s2", t, "session-end", "/x", spawn=False) is None
    write_transcript(t, [("user", "secret stuff #private"), ("assistant", "ok"), ("user", "more"), ("assistant", "x")])
    assert sessions.capture_session(paths, "claude", "s2", t, "session-end", "/x", spawn=False) is None


def test_belongs_to_repo(paths, tmp_path):
    assert sessions.belongs_to_repo(paths, str(paths.repo))
    assert sessions.belongs_to_repo(paths, str(paths.repo / "memory"))
    wt = tmp_path / "wt"
    run(paths.repo, "git", "worktree", "add", "-q", str(wt), "-b", "wt-branch")
    assert sessions.belongs_to_repo(paths, str(wt))
    other = tmp_path / "other"
    other.mkdir()
    run(other, "git", "init", "-q")
    assert not sessions.belongs_to_repo(paths, str(other))
    assert not sessions.belongs_to_repo(paths, None)


def test_sweep_captures_idle_sessions_of_this_repo_only(paths, tmp_path):
    claude_dir, codex_dir = tmp_path / "claude", tmp_path / "codex"
    old = time.time() - 3600
    mine = claude_dir / "proj" / "mine.jsonl"
    write_transcript(mine, [("user", "q"), ("assistant", "a")], cwd=str(paths.repo))
    fresh = claude_dir / "proj" / "fresh.jsonl"
    write_transcript(fresh, [("user", "q"), ("assistant", "a")], cwd=str(paths.repo))
    foreign = claude_dir / "proj" / "foreign.jsonl"
    write_transcript(foreign, [("user", "q"), ("assistant", "a")], cwd=str(tmp_path))
    codex = codex_dir / "2026" / "09" / "26" / "rollout-2026-09-26T10-00-00-cx1.jsonl"
    codex.parent.mkdir(parents=True)
    codex.write_text(
        "\n".join(
            json.dumps(x)
            for x in [
                {"type": "session_meta", "payload": {"session_id": "cx1", "cwd": str(paths.repo)}},
                {
                    "type": "response_item",
                    "payload": {"type": "message", "role": "user", "content": [{"type": "input_text", "text": "hi"}]},
                },
                {
                    "type": "response_item",
                    "payload": {
                        "type": "message",
                        "role": "assistant",
                        "content": [{"type": "output_text", "text": "hello"}],
                    },
                },
            ]
        )
        + "\n"
    )
    for p in (mine, foreign, codex):
        os.utime(p, (old, old))
    # claude sessionId comes from the lines ("s1"); both claude files share it, only `mine` qualifies
    queued = sessions.sweep(paths, spawn=False, claude_dir=claude_dir, codex_dir=codex_dir)
    assert sorted(queued) == ["claude:s1", "codex:cx1"]
    assert sessions.sweep(paths, spawn=False, claude_dir=claude_dir, codex_dir=codex_dir) == []


def test_hook_never_raises(paths, monkeypatch):
    monkeypatch.delenv("GAME_MEMORY_CHILD", raising=False)
    assert sessions.handle_hook(paths, "claude", "session-end", {"transcript_path": "/nope"}) == "no transcript"
    assert sessions.handle_hook(paths, "claude", "weird", {}) == "ignored event weird"
    monkeypatch.setenv("GAME_MEMORY_CHILD", "1")
    assert sessions.handle_hook(paths, "claude", "session-end", {}).startswith("skipped")
