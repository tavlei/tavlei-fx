"""Weekly consolidation: merge duplicates, archive stale state, keep the index under its cap.

Nothing is deleted: merged articles become `status: superseded` + `superseded_by`,
stale ones `status: archived`; both leave the index.
"""

from __future__ import annotations

from . import search
from .agent import run_claude
from .agents_md import INDEX_CAP_CHARS
from .common import now
from .compile import DEFAULT_MODEL, PRESET, TOOLS, _read, catalogue, commit, sync_agents_md
from .paths import Paths


def prompt(paths: Paths, stale_days: int, index_len: int) -> str:
    return f"""You consolidate the tavlei-fx team's shared memory ({paths.memory}). Today is {now():%Y-%m-%d}.

## Schema and rules
{_read(paths.schema)}

## Knowledge articles
{catalogue(paths)}

## Task (Read/Grep/Glob/Edit/Write; only edit files under {paths.knowledge})
1. Duplicates: merge articles that cover the same thing into the better one (keep sources, History),
   set the other `status: superseded`, `superseded_by: "[[...]]"`. Never delete files.
2. Stale: `updated` older than {stale_days} days AND about transient state (a PR in flight, a passed
   deadline, an executed or dropped plan) -> `status: archived` with a History line. Durable design,
   decisions and gotchas are never stale.
3. Contradictions between active articles: SUPERSEDE the older claim.
4. Broken [[links]]: fix them (Glob for the right target).
5. Rewrite {paths.index} with ACTIVE articles and pages only. It is {index_len} characters now and MUST end
   under {INDEX_CAP_CHARS}: shorten summaries, group minor articles into one row per topic.
6. Append to {paths.log}: `## [{now().isoformat(timespec="seconds")}] consolidate`, then one line per change
   (`- MERGE a -> b`, `- ARCHIVE x — reason`, `- SUPERSEDE ...`, `- FIXLINK ...`).
End with one line: CONSOLIDATED: {{"MERGE": 0, "ARCHIVE": 0, "SUPERSEDE": 0, "FIXLINK": 0}}
"""


def consolidate(paths: Paths, *, model: str = DEFAULT_MODEL, stale_days: int = 45, do_commit: bool = False) -> str:
    summary = "no change"
    for attempt in (1, 2):  # a second pass only if the index is still over its cap
        index_len = len(_read(paths.index, ""))
        text, cost, error = run_claude(
            prompt(paths, stale_days, index_len),
            cwd=paths.repo,
            model=model,
            tools=TOOLS,
            max_turns=120,
            system_prompt=PRESET,
        )
        if error:
            raise SystemExit(f"consolidate failed: {error}")
        summary = next(
            (line.split(":", 1)[1].strip() for line in text.splitlines() if line.startswith("CONSOLIDATED:")), summary
        )
        print(f"pass {attempt}: {summary} (${cost:.2f})")
        if len(_read(paths.index, "")) <= INDEX_CAP_CHARS:
            break
    sync_agents_md(paths)
    search.build(paths, force=True)
    if do_commit:
        sha = commit(paths, f"memory: consolidate {summary}; index {len(_read(paths.index, ''))}/{INDEX_CAP_CHARS}")
        print(f"commit {sha}" if sha else "nothing to commit")
    return summary
