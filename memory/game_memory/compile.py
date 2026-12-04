"""Compile memory/inbox/ into memory/knowledge/ and memory/pages/ (CI on main only).

Flow:
  1. take the inbox items present now
  2. per batch, an agent decides ADD / UPDATE / SUPERSEDE / NOOP for every fact and edits
     memory/knowledge/, logging each decision in memory/knowledge/log.md
  3. move the batch's items to memory/daily/<capture date>/
  4. one agent pass rewrites memory/pages/
  5. copy memory/knowledge/index.md into the AGENTS.md block, rebuild search, one commit
"""

from __future__ import annotations

import json
import os
import re
from pathlib import Path

from . import publish, search
from .agent import run_claude
from .agents_md import INDEX_CAP_CHARS, update_agents_md
from .common import git, log, now, split_frontmatter
from .paths import Paths

DEFAULT_MODEL = os.environ.get("MEMORY_COMPILE_MODEL", "sonnet")
BATCH_CHARS = 30_000
TOOLS = ["Read", "Write", "Edit", "Glob", "Grep"]
DECISIONS_RE = re.compile(r"DECISIONS:\s*(\{.*?\})", re.S)
PRESET = {"type": "preset", "preset": "claude_code"}


class NotInCI(SystemExit):
    pass


def require_ci(local: bool) -> None:
    if not (local or os.environ.get("CI")):
        raise NotInCI("compile/consolidate run in CI on main (single writer). Pass --local to override.")


def list_inbox(paths: Paths) -> list[Path]:
    return sorted(p for p in paths.inbox.glob("*.md"))


def item_payload(paths: Paths, item: Path) -> str:
    text = item.read_text(encoding="utf-8")
    meta, _ = split_frontmatter(text)
    parts = [f"### memory/inbox/{item.name}\n{text}"]
    for ref in meta.get("refs") or []:
        ref_path = paths.repo / ref
        if ref_path.is_file() and ref_path.suffix == ".md":
            parts.append(f"#### referenced file: {ref}\n{ref_path.read_text(encoding='utf-8')[:20_000]}")
    return "\n".join(parts)


def batches(sizes: list[tuple[Path, int]], limit: int = BATCH_CHARS) -> list[list[Path]]:
    out, current, size = [], [], 0
    for item, n in sizes:
        if current and size + n > limit:
            out.append(current)
            current, size = [], 0
        current.append(item)
        size += n
    return out + ([current] if current else [])


def parse_decisions(text: str) -> dict | None:
    matches = DECISIONS_RE.findall(text)
    if not matches:
        return None
    try:
        return {k: int(v) for k, v in json.loads(matches[-1]).items()}
    except (ValueError, TypeError):
        return None


def catalogue(paths: Paths) -> str:
    lines = []
    for path in sorted(paths.knowledge.rglob("*.md")):
        if path.name in ("index.md", "log.md"):
            continue
        meta, _ = split_frontmatter(path.read_text(encoding="utf-8"))
        lines.append(
            f"- {path.relative_to(paths.repo).as_posix()} — {meta.get('title', path.stem)} "
            f"[{meta.get('status', 'active')}]"
        )
    return "\n".join(lines) or "(no knowledge articles yet)"


def related_hints(paths: Paths, payload: str) -> str:
    words = " ".join(re.findall(r"\w{5,}", payload)[:60])
    hits = [
        h
        for h in search.search(paths, words, None, 25)
        if h["path"].startswith(("memory/knowledge/", "memory/pages/", "docs/"))
    ][:10]
    return "\n".join(f"- {h['path']} — {h['title']}" for h in hits) or "(none found by search)"


def _read(path: Path, default: str = "(empty)") -> str:
    return path.read_text(encoding="utf-8") if path.exists() else default


def compile_prompt(paths: Paths, batch: list[Path], number: int, total: int) -> str:
    payload = "\n\n".join(item_payload(paths, i) for i in batch)
    return f"""You are the compiler of the tavlei-fx team's shared memory (repository root: {paths.repo}).
tavlei-fx is an open-source (MIT) library of 3D game VFX for Unity, Godot and three.js, built for AI agents.
Batch {number}/{total}. Work only inside {paths.memory}. Write in English (quote Russian verbatim when the
wording matters, e.g. a player's feedback).

## Schema and rules (memory/SCHEMA.md)
{_read(paths.schema)}

## Existing knowledge articles
{catalogue(paths)}

## Possibly related (full-text search over this batch)
{related_hints(paths, payload)}

## Current index (memory/knowledge/index.md)
{_read(paths.index)}

## Inbox items to compile
{payload}

## Your task
1. For every distinct fact, decision, design change, tuning number, gotcha, playtest observation or open
   question in the items, choose ADD / UPDATE / SUPERSEDE / NOOP against existing knowledge (Read candidate
   articles first; Grep {paths.knowledge} and {paths.repo / "docs"} for names and terms). Apply it in the
   folder the schema assigns (decisions/, design/, playtests/, tuning/, gotchas/, glossary.md). Prefer
   updating a broad existing article over creating a narrow new one. Decisions keep their rationale and the
   rejected alternatives. Tuning keeps a dated before -> after history. Never delete: SUPERSEDE marks old
   state `status: superseded` + `superseded_by`, with History lines on both sides.
   Link authored docs as [[docs/...]] instead of copying them.
2. Rewrite {paths.index}: one table per section (Decisions, Design, Tuning, Gotchas, Playtests, Glossary,
   Pages), rows `| [[path]] | one-line summary | updated |`, ACTIVE articles only, under
   {INDEX_CAP_CHARS} characters in total (short summaries). Pages rows are `[[memory/pages/<name>]]`.
3. Append one line per decision to {paths.log} under the batch heading already written there:
   `- ADD memory/knowledge/design/x.md — <one line> (<source>)` (same for UPDATE/SUPERSEDE/NOOP).
4. Do not edit or move inbox files, memory/daily/, memory/pages/, AGENTS.md or anything outside memory/.
5. End your reply with one line exactly like:
   DECISIONS: {{"ADD": 0, "UPDATE": 0, "SUPERSEDE": 0, "NOOP": 0}}
"""


def pages_prompt(paths: Paths) -> str:
    pages = "\n\n".join(
        f"### {p.relative_to(paths.repo).as_posix()}\n{p.read_text(encoding='utf-8')}"
        for p in sorted(paths.pages.glob("*.md"))
    )
    recent_log = _read(paths.log, "")[-12_000:]
    return f"""You maintain the "mental model" pages of the tavlei-fx team's shared memory ({paths.pages}).
Each page has a standing `question:` in its frontmatter. Rewrite each page's body so it is the current best
answer to its question, based on memory/knowledge/, memory/syncs/, memory/research/ and docs/ (use Grep, Glob,
Read; start from the index and the recent compile log). Rules:
- Keep the frontmatter `question:`; set `updated:` to {now():%Y-%m-%d}; keep a `sources:` list.
- Answer, don't narrate: short sections and bullets, newest state first, each claim cited with a [[path]].
  Say who owns what when known. Mark superseded positions as such.
- Keep each page under ~5,000 characters. English. Only edit files in {paths.pages}, plus the Pages table of
  {paths.index} (one row per page with a one-line gist of the current answer).
- If a question cannot be answered yet, say what is missing.

## Index
{_read(paths.index)}

## Recent compile log
{recent_log}

## Current pages
{pages}
"""


def archive(paths: Paths, item: Path) -> None:
    day = f"{item.name[0:4]}-{item.name[4:6]}-{item.name[6:8]}"
    target = paths.daily / day / item.name
    target.parent.mkdir(parents=True, exist_ok=True)
    item.rename(target)


def sync_agents_md(paths: Paths) -> bool:
    return update_agents_md(paths.agents_md, _read(paths.index, "(no compiled knowledge yet)"))


def commit(paths: Paths, message: str) -> str | None:
    git(paths.repo, "add", "-A", "memory", "AGENTS.md")
    if not git(paths.repo, "diff", "--cached", "--name-only").strip():
        return None
    git(paths.repo, "commit", "-q", "-m", message)
    return git(paths.repo, "rev-parse", "--short", "HEAD").strip()


def compile_inbox(
    paths: Paths,
    *,
    model: str = DEFAULT_MODEL,
    dry_run: bool = False,
    do_commit: bool = False,
    max_items: int = 0,
    pages_only: bool = False,
    pull: bool = False,
) -> dict:
    pulled = publish.pull_inbox(paths)["pulled"] if pull else []
    items = [] if pages_only else list_inbox(paths)
    if max_items:
        items = items[:max_items]
    plan = batches([(i, len(item_payload(paths, i))) for i in items])
    result = {
        "pulled": len(pulled),
        "items": len(items),
        "batches": [[i.name for i in b] for b in plan],
        "totals": {},
        "cost": 0.0,
        "failed": 0,
        "commit": None,
    }
    if dry_run or (not items and not pages_only):
        return result

    totals = {"ADD": 0, "UPDATE": 0, "SUPERSEDE": 0, "NOOP": 0}
    compiled: list[str] = []
    paths.log.parent.mkdir(parents=True, exist_ok=True)
    for n, batch in enumerate(plan, 1):
        with open(paths.log, "a", encoding="utf-8") as f:
            f.write(
                f"\n## [{now().isoformat(timespec='seconds')}] compile batch {n}/{len(plan)} ({len(batch)} items)\n"
            )
        print(f"batch {n}/{len(plan)}: {len(batch)} items …", flush=True)
        text, cost, error = run_claude(
            compile_prompt(paths, batch, n, len(plan)),
            cwd=paths.repo,
            model=model,
            tools=TOOLS,
            max_turns=150,
            system_prompt=PRESET,
        )
        result["cost"] += cost
        decisions = None if error else parse_decisions(text)
        if decisions is None:
            result["failed"] += 1
            print(f"  batch {n} FAILED ({error or 'no DECISIONS line'}); items stay in inbox")
            log(paths.state, f"compile batch {n} failed: {error or text[-300:]}")
            continue
        for key, value in decisions.items():
            totals[key] = totals.get(key, 0) + value
        for item in batch:
            compiled.append(item.name)
            archive(paths, item)
        print(f"  done: {decisions} (${cost:.2f})")

    pages_note = ""
    if compiled or pages_only:
        print("rewriting pages …", flush=True)
        _, cost, error = run_claude(
            pages_prompt(paths), cwd=paths.repo, model=model, tools=TOOLS, max_turns=80, system_prompt=PRESET
        )
        result["cost"] += cost
        pages_note = "pages FAILED" if error else "pages rewritten"
        print(f"  {pages_note} (${cost:.2f})")

    sync_agents_md(paths)
    search.build(paths, force=True)
    result["totals"] = totals
    summary = " · ".join(f"{k} {v}" for k, v in totals.items())
    subject = (
        f"memory: compile {len(compiled)} items ({summary}); {pages_note}"
        if compiled
        else f"memory: compile; {pages_note}"
    )
    body = "\n".join(f"- {name}" for name in compiled)
    if result["failed"]:
        body += f"\n\n{result['failed']} batch(es) failed; their items remain in memory/inbox/."
    body += f"\n\nmodel {model}, cost ${result['cost']:.2f}"
    if do_commit:
        result["commit"] = commit(paths, f"{subject}\n\n{body.strip()}")
    return result
