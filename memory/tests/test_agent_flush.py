import os
import time

from conftest import run

from game_memory import flush
from game_memory.agent import provider_env


def test_provider_env_variants():
    assert provider_env({}) == {}
    assert provider_env({"MEMORY_API_KEY": "sk-ant"}) == {"ANTHROPIC_API_KEY": "sk-ant"}
    env = provider_env({"MEMORY_API_KEY": "sk-or", "MEMORY_API_BASE_URL": "https://openrouter.ai/api"})
    assert env == {
        "ANTHROPIC_BASE_URL": "https://openrouter.ai/api",
        "ANTHROPIC_AUTH_TOKEN": "sk-or",
        "ANTHROPIC_API_KEY": "",
        "ANTHROPIC_DEFAULT_SONNET_MODEL": "anthropic/claude-haiku-5.5",
        "ANTHROPIC_DEFAULT_HAIKU_MODEL": "anthropic/claude-haiku-5.5",
    }
    env = provider_env(
        {
            "MEMORY_API_KEY": "k",
            "MEMORY_API_BASE_URL": "https://openrouter.ai/api",
            "MEMORY_SONNET_MODEL": "anthropic/claude-sonnet-4.6",
        }
    )
    assert env["ANTHROPIC_DEFAULT_SONNET_MODEL"] == "anthropic/claude-sonnet-4.6"


def queue_context(paths, text="**User:** q\n\n**Assistant:** a"):
    f = paths.flush_dir / "claude-s1-x.md"
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text(text)
    return f


def test_flush_writes_and_publishes_session_item(paths, origin, monkeypatch):
    monkeypatch.setitem(flush.RUNNERS, "claude", lambda p: ("**Decisions:** rooms of 4-8", None))
    ctx = queue_context(paths)
    item = flush.flush(paths, ctx, "claude", "s1", "session-end")
    assert not ctx.exists() and not item.exists(), "published items leave the outbox"
    shown = run(origin, "git", "show", f"memory-inbox:memory/inbox/{item.name}")
    assert "rooms of 4-8" in shown and "kind: session" in shown


def test_flush_ok_writes_nothing(paths, monkeypatch):
    monkeypatch.setitem(flush.RUNNERS, "claude", lambda p: ("FLUSH_OK", None))
    assert flush.flush(paths, queue_context(paths), "claude", "s1", "session-end") is None


def test_flush_falls_back_then_keeps_context_on_total_failure(paths, monkeypatch):
    monkeypatch.setitem(flush.RUNNERS, "codex", lambda p: ("", "codex CLI not found"))
    monkeypatch.setitem(flush.RUNNERS, "claude", lambda p: ("**Gotchas:** x", None))
    assert flush.summarize("codex", "p") == ("**Gotchas:** x", None)
    monkeypatch.setitem(flush.RUNNERS, "claude", lambda p: ("", "boom"))
    ctx = queue_context(paths)
    assert flush.flush(paths, ctx, "codex", "s1", "sweep") is None
    assert ctx.exists(), "context must stay queued for a retry"
    old = time.time() - 2 * 3600
    os.utime(ctx, (old, old))
    assert flush.stale_contexts(paths) == [ctx]
