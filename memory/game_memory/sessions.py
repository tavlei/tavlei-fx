"""Session capture: hooks (Claude Code, Codex) and a sweep over recent transcripts.

Hooks must be fast and never fail a session: they only extract the new turns,
write a context file and spawn `flush` detached. Per-session markers record how
many turns were captured, so PreCompact + SessionEnd + sweep never capture twice.
"""

from __future__ import annotations

import json
import os
import subprocess
import sys
import time
from pathlib import Path

from .common import RECURSION_ENV, git, log, now
from .paths import Paths
from .transcripts import meta_for, turns_for

MAX_CONTEXT_CHARS = 30_000
MIN_NEW_TURNS = 2
PRIVATE_MARKER = "#private"
CAPTURE_EVENTS = ("pre-compact", "session-end", "stop", "sweep")
CLAUDE_PROJECTS = Path.home() / ".claude" / "projects"
CODEX_SESSIONS = Path.home() / ".codex" / "sessions"


def spawn_detached(paths: Paths, *args: str) -> None:
    env = {**os.environ, "GAME_MEMORY_REPO": str(paths.repo)}
    kwargs: dict = {
        "stdin": subprocess.DEVNULL,
        "stdout": subprocess.DEVNULL,
        "stderr": subprocess.DEVNULL,
        "cwd": str(paths.repo),
        "env": env,
    }
    if os.name == "nt":
        kwargs["creationflags"] = subprocess.DETACHED_PROCESS | subprocess.CREATE_NEW_PROCESS_GROUP
    else:
        kwargs["start_new_session"] = True
    subprocess.Popen([sys.executable, "-m", "game_memory.cli", *args], **kwargs)


def _marker(paths: Paths, agent: str, session_id: str) -> Path:
    return paths.sessions / f"{agent}-{session_id}.json"


def capture_session(
    paths: Paths, agent: str, session_id: str, transcript: Path, event: str, cwd: str | None, *, spawn: bool = True
) -> Path | None:
    """Queue the uncaptured turns of one session for flush; returns the context file or None."""
    marker = _marker(paths, agent, session_id)
    state = json.loads(marker.read_text()) if marker.exists() else {"turns": 0}
    turns = turns_for(agent, transcript)
    new = turns[state["turns"] :]
    if state.get("private") or any(t.startswith("**User:**") and PRIVATE_MARKER in t for t in new):
        marker.parent.mkdir(parents=True, exist_ok=True)
        marker.write_text(json.dumps({"turns": len(turns), "private": True}))
        log(paths.state, f"{event} {agent}:{session_id}: private, not captured")
        return None
    if len(new) < MIN_NEW_TURNS:
        return None
    context = "\n\n".join(new)
    if len(context) > MAX_CONTEXT_CHARS:
        context = "…" + context[-MAX_CONTEXT_CHARS:]
    context_file = paths.flush_dir / f"{agent}-{session_id}-{now():%Y%m%d-%H%M%S}.md"
    context_file.parent.mkdir(parents=True, exist_ok=True)
    context_file.write_text(f"agent: {agent}\ncwd: {cwd or ''}\n\n{context}", encoding="utf-8")
    marker.parent.mkdir(parents=True, exist_ok=True)
    marker.write_text(json.dumps({"turns": len(turns)}))
    if spawn:
        spawn_detached(paths, "flush", str(context_file), agent, session_id, event)
    log(paths.state, f"{event} {agent}:{session_id}: {len(new)} new turns queued")
    return context_file


def belongs_to_repo(paths: Paths, cwd: str | None, _cache: dict | None = None) -> bool:
    if not cwd:
        return False
    path = Path(cwd)
    repo = paths.repo.resolve()
    if path == repo or repo in path.parents:
        return True
    if not path.is_dir():
        return False
    cache = _cache if _cache is not None else {}
    if cwd not in cache:
        out = git(path, "rev-parse", "--path-format=absolute", "--git-common-dir", check=False).strip()
        cache[cwd] = bool(out) and Path(out).resolve() == paths.private.parent.resolve()
    return cache[cwd]


def _find_codex_transcript(session_id: str, codex_dir: Path) -> Path | None:
    hits = sorted(codex_dir.glob(f"**/rollout-*{session_id}.jsonl"))
    return hits[-1] if hits else None


def handle_hook(paths: Paths, agent: str, event: str, payload: dict, codex_dir: Path = CODEX_SESSIONS) -> str:
    """Entry point for both agents' hooks. Never raises."""
    try:
        if os.environ.get(RECURSION_ENV):
            return "skipped: memory child process"
        if event == "session-start":
            spawn_detached(paths, "sync", "--sweep")
            return "sync spawned"
        if event not in CAPTURE_EVENTS:
            return f"ignored event {event}"
        session_id = str(payload.get("session_id") or "unknown")
        transcript = Path(payload["transcript_path"]) if payload.get("transcript_path") else None
        if (transcript is None or not transcript.exists()) and agent == "codex":
            transcript = _find_codex_transcript(session_id, codex_dir)
        if transcript is None or not transcript.exists():
            log(paths.state, f"{event} {agent}:{session_id}: no transcript")
            return "no transcript"
        queued = capture_session(paths, agent, session_id, transcript, event, payload.get("cwd"))
        return f"queued {queued.name}" if queued else "nothing new"
    except Exception as exc:  # a hook must never break the session
        log(paths.state, f"hook {agent} {event} error: {type(exc).__name__}: {exc}")
        return f"error: {exc}"


def sweep(
    paths: Paths,
    *,
    idle_minutes: int = 30,
    days: int = 14,
    spawn: bool = True,
    claude_dir: Path = CLAUDE_PROJECTS,
    codex_dir: Path = CODEX_SESSIONS,
) -> list[str]:
    """Capture idle sessions of this repo that hooks missed (crash, Codex SessionEnd not firing)."""
    queued: list[str] = []
    cache: dict = {}
    now_ts = time.time()
    candidates = [("claude", p) for p in claude_dir.glob("*/*.jsonl")] + [
        ("codex", p) for p in codex_dir.glob("**/rollout-*.jsonl")
    ]
    for agent, transcript in candidates:
        try:
            age = now_ts - transcript.stat().st_mtime
            if age > days * 86400 or age < idle_minutes * 60:
                continue
            meta = meta_for(agent, transcript)
            marker = _marker(paths, agent, meta["session_id"])
            if marker.exists() and marker.stat().st_mtime >= transcript.stat().st_mtime:
                continue
            if not belongs_to_repo(paths, meta["cwd"], cache):
                continue
            if capture_session(paths, agent, meta["session_id"], transcript, "sweep", meta["cwd"], spawn=spawn):
                queued.append(f"{agent}:{meta['session_id']}")
            elif not marker.exists():
                # Too short to capture: remember that, so it is not re-read on every sweep.
                marker.parent.mkdir(parents=True, exist_ok=True)
                marker.write_text(json.dumps({"turns": 0}))
        except Exception as exc:
            log(paths.state, f"sweep {transcript.name}: {type(exc).__name__}: {exc}")
    return queued
