"""Read Claude Code and Codex session transcripts (JSONL) into plain dialogue turns.

Both formats are internal to their tools and may change, so parsing is tolerant:
unknown lines are skipped. Turns that start with "<" are injected context
(system reminders, plugin lists), not dialogue, and are skipped too.
"""

from __future__ import annotations

import json
from pathlib import Path


def _lines(path: Path):
    with open(path, encoding="utf-8", errors="replace") as f:
        for line in f:
            try:
                entry = json.loads(line)
            except json.JSONDecodeError:
                continue
            if isinstance(entry, dict):
                yield entry


def _turn(role: str, text: str) -> str | None:
    text = (text or "").strip()
    if not text or text.startswith("<"):
        return None
    return f"**{'User' if role == 'user' else 'Assistant'}:** {text}"


def claude_turns(path: Path) -> list[str]:
    turns = []
    for entry in _lines(path):
        if entry.get("isSidechain") or entry.get("isMeta"):
            continue
        msg = entry.get("message") if isinstance(entry.get("message"), dict) else entry
        role, content = msg.get("role"), msg.get("content")
        if role not in ("user", "assistant"):
            continue
        if isinstance(content, list):
            content = "\n".join(b.get("text", "") for b in content if isinstance(b, dict) and b.get("type") == "text")
        if isinstance(content, str) and (turn := _turn(role, content)):
            turns.append(turn)
    return turns


def claude_meta(path: Path) -> dict:
    for entry in _lines(path):
        if entry.get("cwd"):
            return {"session_id": entry.get("sessionId") or path.stem, "cwd": entry["cwd"]}
    return {"session_id": path.stem, "cwd": None}


def codex_turns(path: Path) -> list[str]:
    turns = []
    for entry in _lines(path):
        payload = entry.get("payload")
        if entry.get("type") != "response_item" or not isinstance(payload, dict) or payload.get("type") != "message":
            continue
        role = payload.get("role")
        if role not in ("user", "assistant"):
            continue
        parts = payload.get("content") or []
        text = "\n".join(
            p.get("text", "")
            for p in parts
            if isinstance(p, dict) and p.get("type") in ("input_text", "output_text", "text")
        )
        if turn := _turn(role, text):
            turns.append(turn)
    return turns


def codex_meta(path: Path) -> dict:
    for entry in _lines(path):
        if entry.get("type") == "session_meta" and isinstance(entry.get("payload"), dict):
            p = entry["payload"]
            return {"session_id": p.get("session_id") or p.get("id") or path.stem, "cwd": p.get("cwd")}
        break
    return {"session_id": path.stem, "cwd": None}


def turns_for(agent: str, path: Path) -> list[str]:
    return {"claude": claude_turns, "codex": codex_turns}[agent](path)


def meta_for(agent: str, path: Path) -> dict:
    return {"claude": claude_meta, "codex": codex_meta}[agent](path)
