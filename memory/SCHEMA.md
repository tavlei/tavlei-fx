# tavlei-fx shared memory — schema and rules

Read by `mem compile` / `mem consolidate` on every run and by any agent that writes here.
Markdown + git is the source of truth. Files are in English; quote Russian verbatim when wording matters.

## Layout

```
memory/inbox/            pending captures, one new uniquely named file per item (never edited)
memory/daily/YYYY-MM-DD/ processed captures (compile moves inbox items here; never edited)
memory/syncs/            one note per meeting: YYYY-MM-DD-<who>-<topic>.md
memory/research/         one card per reference: <slug>.md
memory/knowledge/
  decisions/             one decision per file
  design/                game-design topics (one topic per file: epochs, mutations, online, …)
  tuning/                balance numbers per system, with dated history
  gotchas/               technical traps per area (engine, netcode, steamworks, tooling, …)
  playtests/             feedback per build/session, plus recurring themes
  glossary.md            our terms
  index.md               compiled index (copied into AGENTS.md)
  log.md                 every compile/consolidate decision
memory/pages/            standing questions whose answers compile rewrites
docs/                    authored documents (specs, research reports): link them, never copy
```

## Ownership (why parallel writers never conflict)

| Writer | May create | May edit |
|---|---|---|
| capture (hooks, skill, `mem capture`) — anyone, any branch | new files in `inbox/`, `syncs/`, `research/` (published to the `memory-inbox` branch) | nothing |
| compile / consolidate — CI on `main` | anything in `knowledge/`, `pages/`; brings captures from `memory-inbox` into `main` | `knowledge/`, `pages/`, the AGENTS.md index block, frontmatter of `syncs/` and `research/`; moves `inbox/*` to `daily/` |
| people | `docs/`, code, `SCHEMA.md`, scripts | same, plus the hand-written part of `AGENTS.md` |

## Inbox item

`memory/inbox/<YYYYMMDD-HHMMSS>-<kind>-<slug>-<author>-<6hex>.md`, kind one of
`note | fact | decision | design | playtest | tuning | gotcha | session | sync | research | source`.

```markdown
---
kind: decision
captured: 2026-09-26T21:40:00+02:00
by: skill | cli | claude-session-end | codex-pre-compact | ...
author: aleksandr-boriskin        # git user.name, slugified
session: <agent session id, optional>
refs: [docs/superpowers/specs/2026-12-04-tavlei-fx-design.md]   # optional
---
<the fact / decision / session summary>
```

## Sync note (`memory/syncs/YYYY-MM-DD-<who>-<topic>.md`)

```markdown
---
type: sync
date: 2026-09-26
title: "Aleksandr + <colleague> — epochs and camera"
participants: [Aleksandr Boriskin, ...]
source: call | chat | transcript | notes
related: []
---
# <title>
## Decisions
## Positions
Who argued what; verbatim where the wording is the rule.
## Open
## Actions
Owner: action (status if known).
```

## Research card (`memory/research/<slug>.md`)

```markdown
---
type: research
title: "Lethal Company — why friendslop works"
url: https://...
kind: game | article | video | data | tool
captured: 2026-09-26
related: []
---
# <title>
## What it is
## Key points
Numbers where there are numbers.
## What we take from it
Concrete consequences for tavlei-fx, or "nothing direct".
```

## Knowledge article (`memory/knowledge/<folder>/<slug>.md`)

```markdown
---
title: "Room size and matchmaking"
kind: decision | design | tuning | gotcha | playtest | glossary
status: active | superseded | archived
superseded_by: null              # "[[memory/knowledge/...]]" when superseded
owner: null                      # who drives it, when known
sources: [memory/daily/2026-09-26/<item>.md, memory/syncs/..., docs/...]
created: 2026-09-26
updated: 2026-09-26
---
# Title
<one paragraph: current state>
## Details
Decisions: rationale + rejected alternatives. Tuning: a table of parameter | value | since | why.
Gotchas: symptom / cause / fix. Playtests: observations with quotes, then themes.
## History
Dated lines, newest last: what changed and why (UPDATE / SUPERSEDE trail).
## Related
- [[memory/knowledge/...]] · [[docs/...]]
```

## Compile decisions (per fact in each inbox item)

- **ADD** — new knowledge: a new article, or a new section in the right article.
- **UPDATE** — refines knowledge that is still true: edit in place, add the source, append a History line.
- **SUPERSEDE** — contradicts/replaces existing knowledge: never delete; mark the old article or section
  superseded with a link to the new state; History lines on both sides.
- **NOOP** — already known, or not worth keeping (chit-chat, routine tool use).

Every decision is logged in `knowledge/log.md` as `- <DECISION> <target> — <one line> (<source>)`.

## Pages (standing questions)

Each `memory/pages/*.md` has frontmatter `question:`; compile rewrites the body to the current best answer
with `[[path]]` citations. Rewrite the answer; keep the question.

## Index

`knowledge/index.md`: one table per section (Decisions, Design, Tuning, Gotchas, Playtests, Glossary, Pages),
rows `| [[path]] | one-line summary | updated |`, active articles only, **≤ 8,000 characters** — it is
copied into AGENTS.md and loaded into every agent session.
