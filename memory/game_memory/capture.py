"""Capture: create new, uniquely named files in the outbox (never edits anything).

Publishing them to origin/main is publish.sync()'s job.
"""

from __future__ import annotations

import secrets
from pathlib import Path

from .common import author, now, render_frontmatter, slugify, write_new
from .paths import Paths

INBOX_KINDS = (
    "note",
    "fact",
    "decision",
    "design",
    "playtest",
    "tuning",
    "gotcha",
    "session",
    "sync",
    "research",
    "source",
)
FILE_SECTIONS = ("syncs", "research")


def _outbox_target(paths: Paths, target: Path) -> Path:
    return paths.outbox / target.relative_to(paths.repo)


def new_item(
    paths: Paths,
    kind: str,
    body: str,
    *,
    by: str,
    title: str = "",
    refs: list[str] | None = None,
    session: str | None = None,
) -> Path:
    """Write one inbox item into the outbox; returns its outbox path."""
    if kind not in INBOX_KINDS:
        raise ValueError(f"unknown inbox kind {kind!r}; one of {', '.join(INBOX_KINDS)}")
    if not body.strip():
        raise ValueError("empty inbox item")
    ts = now()
    who = author(paths.repo)
    meta: dict = {"kind": kind, "captured": ts.isoformat(timespec="seconds"), "by": by, "author": who}
    if session:
        meta["session"] = session
    if refs:
        meta["refs"] = refs
    content = render_frontmatter(meta) + body.strip() + "\n"
    slug = slugify(title or body[:80], max_words=5)
    while True:
        name = f"{ts:%Y%m%d-%H%M%S}-{kind}-{slug}-{who}-{secrets.token_hex(3)}.md"
        path = _outbox_target(paths, paths.inbox / name)
        if write_new(path, content):
            return path


def new_file(paths: Paths, section: str, name: str, content: str) -> Path:
    """Queue a new note in memory/syncs/ or memory/research/; refuses to reuse a name."""
    if section not in FILE_SECTIONS:
        raise ValueError(f"section must be one of {FILE_SECTIONS}")
    if "/" in name or not name.endswith(".md"):
        raise ValueError("name must be a plain '<name>.md'")
    target = getattr(paths, section) / name
    if target.exists():
        raise FileExistsError(f"{target.relative_to(paths.repo)} already exists; pick another name")
    path = _outbox_target(paths, target)
    if not write_new(path, content):
        raise FileExistsError(f"{name} is already queued")
    return path
