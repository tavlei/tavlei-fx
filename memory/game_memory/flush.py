"""Summarise one queued session context into a `session` inbox item, then publish.

Runs detached from a hook. Uses the agent the session ran in, falling back to the
other one. On failure the context file stays queued and a later sweep retries it;
raw transcripts are never published (they may hold secrets).
"""

from __future__ import annotations

import os
import tempfile
import time
from pathlib import Path

from . import agent as agents
from . import publish
from .capture import new_item
from .common import log
from .paths import Paths

CLAUDE_FLUSH_MODEL = os.environ.get("MEMORY_FLUSH_MODEL", "haiku")
RETRY_AFTER_SECONDS = 3600
GIVE_UP_AFTER_SECONDS = 7 * 86400

PROMPT = """Below is the new part of an agent session in the tavlei-fx repository: an open-source library
of 3D game VFX for Unity, Godot and three.js, built for AI agents. Extract what the TEAM should remember
long-term. Do not use tools;
answer in plain markdown, ALWAYS in English, even when the session is in Russian or another language
(keep short verbatim quotes in the original language only where the exact wording matters).

Sections (only those with content):
**Context:** one line: which area of the project and what the session was about.
**Decisions:** what was decided and why; alternatives that were rejected.
**Design changes:** game design (epochs, mutations, online, catastrophes, UI, ...): what changed.
**Tuning:** numbers that were set or changed, as before -> after, with the reason.
**Gotchas:** non-obvious technical traps, root causes, workarounds.
**Playtest / feedback:** what players or teammates said.
**State of work:** done / in progress / blocked (branches, PRs, files).
**Open questions:** unresolved questions and follow-ups.

Skip routine tool calls, file reads and chit-chat. Cite specifics (names, numbers, paths, PRs).
Never include secrets, API keys, tokens, passwords, or personal matters unrelated to the project.
If nothing is worth keeping, answer exactly: FLUSH_OK

## Session ({event}, agent {agent})

{context}"""


def _claude(prompt: str) -> tuple[str, str | None]:
    with tempfile.TemporaryDirectory() as tmp:
        text, _cost, error = agents.run_claude(prompt, cwd=Path(tmp), model=CLAUDE_FLUSH_MODEL, max_turns=2)
    return text, error


def _codex(prompt: str) -> tuple[str, str | None]:
    return agents.run_codex(prompt, model=os.environ.get("MEMORY_CODEX_FLUSH_MODEL") or None)


RUNNERS = {"claude": _claude, "codex": _codex}


def summarize(agent: str, prompt: str) -> tuple[str | None, str | None]:
    order = [agent] + [b for b in RUNNERS if b != agent] if agent in RUNNERS else list(RUNNERS)
    errors = []
    for backend in order:
        text, error = RUNNERS[backend](prompt)
        if not error and text.strip():
            return text.strip(), None
        errors.append(f"{backend}: {error or 'empty answer'}")
    return None, "; ".join(errors)


def flush(paths: Paths, context_file: Path, agent: str, session_id: str, event: str) -> Path | None:
    context = context_file.read_text(encoding="utf-8").strip() if context_file.exists() else ""
    if not context:
        context_file.unlink(missing_ok=True)
        return None
    text, error = summarize(agent, PROMPT.format(event=event, agent=agent, context=context))
    if error:
        log(paths.state, f"flush {agent}:{session_id} failed, kept for retry: {error[:300]}")
        return None
    context_file.unlink(missing_ok=True)
    if "FLUSH_OK" in text and len(text) < 40:
        log(paths.state, f"flush {agent}:{session_id}: nothing worth keeping")
        return None
    item = new_item(
        paths, "session", text, by=f"{agent}-{event}", title=f"{agent} session {session_id[:8]}", session=session_id
    )
    result = publish.sync(paths)
    log(
        paths.state,
        f"flush {agent}:{session_id}: {item.name} (published {len(result['published'])}, error {result['error']})",
    )
    return item


def stale_contexts(paths: Paths) -> list[Path]:
    """Queued contexts whose flush failed long enough ago to retry; drops week-old ones."""
    if not paths.flush_dir.exists():
        return []
    retry = []
    for f in sorted(paths.flush_dir.glob("*.md")):
        age = time.time() - f.stat().st_mtime
        if age > GIVE_UP_AFTER_SECONDS:
            log(paths.state, f"flush gave up on {f.name}")
            f.unlink(missing_ok=True)
        elif age > RETRY_AFTER_SECONDS:
            retry.append(f)
    return retry
