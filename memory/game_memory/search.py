"""Full-text search over memory/ and docs/ (SQLite FTS5; the index is disposable).

The index at memory/.state/search.db is rebuilt whenever any file is newer than it,
so it can never drift from git.
"""

from __future__ import annotations

import re
import sqlite3
from pathlib import Path

from .common import git, split_frontmatter
from .paths import Paths

INBOX_REF = "refs/remotes/origin/memory-inbox"

MEMORY_DIRS = ("knowledge", "pages", "syncs", "research", "daily", "inbox")
SEARCH_KINDS = (*MEMORY_DIRS, "docs")


def _db(paths: Paths) -> Path:
    return paths.state / "search.db"


def corpus(paths: Paths) -> list[tuple[Path, str]]:
    files = [(p, d) for d in MEMORY_DIRS for p in (paths.memory / d).rglob("*.md")]
    files += [(p, "docs") for p in (paths.repo / "docs").rglob("*.md")]
    return sorted(files)


def branch_captures(paths: Paths) -> tuple[str, list[tuple[str, str]]]:
    """Not-yet-compiled captures on the memory-inbox branch (as of the last fetch): (sha, [(relpath, text)])."""
    sha = git(paths.repo, "rev-parse", "--verify", "-q", INBOX_REF, check=False).strip()
    if not sha:
        return "", []
    out = []
    for rel in git(paths.repo, "ls-tree", "-r", "--name-only", sha, "--", "memory/", check=False).splitlines():
        if rel.endswith(".md") and not (paths.repo / rel).exists():
            out.append((rel, git(paths.repo, "show", f"{sha}:{rel}", check=False)))
    return sha, out


def build(paths: Paths, force: bool = False) -> sqlite3.Connection:
    paths.state.mkdir(parents=True, exist_ok=True)
    db = _db(paths)
    files = corpus(paths)
    ref_file = paths.state / "search.inbox-ref"
    ref_sha = git(paths.repo, "rev-parse", "--verify", "-q", INBOX_REF, check=False).strip()
    stale = (
        force
        or not db.exists()
        or any(p.stat().st_mtime > db.stat().st_mtime for p, _ in files)
        or (ref_file.read_text() if ref_file.exists() else "") != ref_sha
    )
    conn = sqlite3.connect(db)
    if not stale:
        return conn
    conn.executescript(
        "drop table if exists docs; create virtual table docs using "
        "fts5(path unindexed, kind, title, status unindexed, body, tokenize='porter unicode61');"
    )
    docs = [
        (path.relative_to(paths.repo).as_posix(), kind, path.read_text(encoding="utf-8", errors="replace"))
        for path, kind in files
    ]
    docs += [(rel, rel.split("/")[1], text) for rel, text in branch_captures(paths)[1]]
    rows = []
    for rel, kind, text in docs:
        meta, body = split_frontmatter(text)
        title = str(
            meta.get("title")
            or next((line.lstrip("# ").strip() for line in body.splitlines() if line.startswith("# ")), Path(rel).stem)
        )
        extra = " ".join(str(meta.get(k, "")) for k in ("kind", "author", "participants", "keywords", "sources"))
        rows.append((rel, kind, title, str(meta.get("status") or ""), f"{extra}\n{body}"))
    conn.executemany("insert into docs values (?,?,?,?,?)", rows)
    conn.commit()
    db.touch()
    ref_file.write_text(ref_sha)
    return conn


def _fts_query(text: str, mode: str) -> str:
    tokens = [t for t in re.findall(r"\w+", text.lower()) if len(t) > 1]
    return f" {mode} ".join(f'"{t}"*' for t in tokens)


def search(paths: Paths, query: str, kind: str | None = None, limit: int = 10) -> list[dict]:
    conn = build(paths)
    where = "docs match ?" + (" and kind = ?" if kind else "")
    for mode in ("AND", "OR"):  # precise first, then broaden
        q = _fts_query(query, mode)
        if not q:
            return []
        params = [q] + ([kind] if kind else []) + [limit]
        rows = conn.execute(
            f"select path, title, status, snippet(docs, 4, '[', ']', ' … ', 18) from docs where {where} "
            f"order by bm25(docs, 0, 0, 4.0, 0, 1.0) limit ?",
            params,
        ).fetchall()
        if rows:
            return [{"path": r[0], "title": r[1], "status": r[2], "snippet": re.sub(r"\s+", " ", r[3])} for r in rows]
    return []
