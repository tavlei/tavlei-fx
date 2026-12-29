---
name: project-memory
metadata:
  internal: "true"
description: Use in the tavlei-fx repo to save or look up shared team memory — "запомни", "запиши в память (проекта)", "запиши решение", "зафиксируй", "запиши синк/созвон", "запиши плейтест/фидбек", "сохрани ссылку/референс", "что мы решили про X", "что в памяти про X", "remember this for the team", "log this decision". Captures are shared with the whole team at once (memory-inbox branch); CI compiles them into main daily.
---

# project-memory — the tavlei-fx team's shared memory

CLI: `memory/bin/mem` (run from the repo root or any worktree). Formats and rules: `memory/SCHEMA.md`.
Captures only create new files and publish them at once to the `memory-inbox` branch (not to `main`, not to
your branch), whatever branch you are on; `mem search` already sees them. CI compiles them into `main` daily.
Never edit `memory/knowledge/`, `memory/pages/` or the AGENTS.md index block — CI compile owns them.

Personal facts (about one person, not the project) do not belong here; if the user has a personal
memory skill (e.g. `remember`), use that for those.

## Look something up
1. Read the index in AGENTS.md and the pages: `memory/pages/current-state.md`, `open-questions.md`,
   `how-we-work.md`.
2. `memory/bin/mem search "query" [--kind knowledge|pages|syncs|research|docs|inbox|daily]`, then Read hits.
   `inbox/` and `daily/` hold raw, not-yet-compiled captures — newest facts may be only there.
3. Answer with the paths you used.

## Save a fact, decision, number, gotcha, feedback
`memory/bin/mem capture --by skill note --kind <kind> "<self-contained statement>"`

| kind | when |
|---|---|
| decision | something was decided: what, why, which alternatives were rejected, who decided |
| design | game-design change or idea worth keeping (epochs, mutations, online, UI …) |
| tuning | a number was set/changed: before -> after, why |
| gotcha | a technical trap: symptom, root cause, fix |
| playtest | what players/testers said or did (quote them) |
| fact | any other durable fact |
| note | looser context |

One item per distinct fact; write it so it makes sense with no conversation around it (names, dates,
numbers, paths). Add `--ref <path>` (repeatable) when it is about specific files.

## Save a meeting / sync
1. Write a draft (anywhere, e.g. `/tmp/sync.md`) in the sync format from `memory/SCHEMA.md`:
   frontmatter `type: sync, date, title, participants, source`; sections Decisions / Positions / Open / Actions.
2. `memory/bin/mem capture --by skill sync /tmp/sync.md --name YYYY-MM-DD-<who>-<topic>.md`

## Save a reference (game, article, video, market data)
1. Draft a card in the research format from `memory/SCHEMA.md` (url, what it is, what we take from it).
2. `memory/bin/mem capture --by skill research /tmp/card.md --name <slug>.md`

## Report back
Say (in the user's language) what was captured, the published paths, and that it will be compiled into
knowledge by the next daily CI run. If publishing failed (offline), say it is queued and `mem sync` retries.
