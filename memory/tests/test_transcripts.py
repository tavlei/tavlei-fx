from pathlib import Path

from game_memory.transcripts import claude_meta, claude_turns, codex_meta, codex_turns

FIX = Path(__file__).parent / "fixtures"


def test_claude_turns_keep_dialogue_only():
    assert claude_turns(FIX / "claude.jsonl") == [
        "**User:** Let's make epoch 2 shorter",
        "**Assistant:** Cut it to 35 minutes.",
    ]
    assert claude_meta(FIX / "claude.jsonl") == {"session_id": "s-claude-1", "cwd": "/work/evolve"}


def test_codex_turns_keep_dialogue_only():
    assert codex_turns(FIX / "codex.jsonl") == [
        "**User:** Which netcode library?",
        "**Assistant:** FishNet with FishySteamworks.",
    ]
    assert codex_meta(FIX / "codex.jsonl") == {"session_id": "s-codex-1", "cwd": "/work/evolve"}
