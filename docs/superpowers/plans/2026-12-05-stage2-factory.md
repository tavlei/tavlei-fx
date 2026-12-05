# Stage 2 — Factory Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
> Tooling tasks (wave 0–1) may start while stage 1 finishes (T16 PR #115, T22, T23); the factory runs (T15) start
> after the stage 1 exit (card #99).

**Goal:** a factory that takes a catalog cell to a picked effect with as little orchestrator work as possible: queue →
author brief → build and render → automated checks → local VLM filter → Opus critic (≤ 3 rounds) → Unity parity →
human pick; then the first 100 picked effects through it, with measured speed and pass rate.

**Architecture:** One new TypeScript workspace, `tools/factory`, holds the factory logic as pure functions over repo
files plus thin commands (`npm run factory -- <command>`). The factory is data-in, data-out: committed records under
`factory/` (batch manifests, critic reviews, parity records, texture orders) and `picks/` are the source of truth for a
cell's status; nothing writes back into the generated `catalog.yaml`. Agents (authors, critics, texture makers) are
dispatched by the orchestrator from briefs the factory renders; the factory never spawns an AI itself.

**Tech Stack:** as stage 1 (Node 22, npm workspaces, TypeScript 5.9, vitest 5, zod 4, tsx, Playwright Chromium,
`pngjs` as in `tools/parity`, Python 3 + uv for `tools/catalog` and `tools/progress`, Unity 6000.3.26f1 for parity).
New, pinned exactly at first use: `yaml` (ISC, read/write manifests and picks). The local VLM server and model are
chosen by R1 (below), not here.

**Spec:** `docs/superpowers/specs/2026-12-04-tavlei-fx-design.md` (s.3 catalog, s.4.1б, s.4.3 parity, s.6 factory, s.6.1
textures, s.10 critic deadlock); roadmap stage 2 `docs/superpowers/plans/2026-12-04-tavlei-fx-roadmap.md`; stage 1
plan `docs/superpowers/plans/2026-12-05-stage1-compiler-runtimes.md`; style guides and rubric `docs/style/*.md`; VLM
candidates `docs/research/2026-12-04-open-models-for-vfx.md` s.3.

## What already ships (reference, do not re-plan)

| Roadmap stage 2 step | Shipped | Gap this plan closes |
|---|---|---|
| 1. Catalog | `tools/catalog/build_catalog.py` → `catalog.yaml` (835 cells, demand-ranked, one brief per cell, `needs: [flipbook]`), `catalog.json` (`npm run catalog:json`, checked by `catalog:check`), `taxonomy/core-set.md` | Cell status lives in the generated file (`status: todo`) → derived from records instead (T2); jobs per effect style variant and a claim-safe queue (T2); launch styles after the owner pick (T3) |
| 2. Style guides, critic rubrics | `docs/style/{toon,realistic,anime,sci_fi_holo}.md`, `docs/style/critic-rubric.md` (6 criteria, per-style checks, pass rule, output JSON) | Rubric as code: output schema and pass rule (T1); extra styles enter only after the owner pick (O1 → T3) |
| 3. Author brief, batch runner | Stage 1 effect-task steps (render, look, ≤ 3 rounds), gallery worktree listing (`tools/gallery/src/listing.ts`) | Brief template, batch manifest, one worktree per batch, run command (T6) |
| 4. Automated checks | Schema (`spec/src/validate.ts` via `fx:build`), budget report (`tools/budget`, report only), `events.json`/`counts.json`/`metrics.json` per render (`tools/render`) | Budget as a gate, phases + `hit`, determinism, loop seam, bounds, light-background silhouette (T4, T5) |
| 5. Critic | Rubric; VLM candidate list (research s.3, not chosen) | R1 picks candidates + licence check; local adapter (T7); Opus critic brief, rounds, escalation (T8) |
| 6. Unity parity in batches | `render:list`, `scripts/check unity-render`, `parity:batch`, `parity:calibrate`, `tools/parity/thresholds.json` (guess, stage 1 calibration on 10) | Pending-variant lane with parity records (T10, T11); the final calibration on 20 (T12, deferred from stage 1 Decision 12) |
| 7. Human pick page | `tools/gallery` (live review page, blind SBS page `sbs.html` with votes), `tools/progress/server.py count_picks` | Pick page writing `picks/<batch>.yaml`; progress counts `yes` only (T13) |
| 8. First 100 | — | Batch runs (T15), stats report (T14), owner sets the launch count (O4) |
| spec s.6.1 texture pipeline | `tools/textures/blender/flipbook.py`, `tools/textures/video/clip_to_flipbook.py` (+ provenance) | Texture orders from authors to `lane:blender` (T9) |

## Global Constraints
- Everything in the stage 0 and stage 1 Global Constraints still holds (FXIR `"1.0"`, ids `<role>/<variant>`, files
  `effects/<role>/<variant>/<style>.fx.ts`, render rig, 1/60 s stepping, determinism, generated files never hand-edited,
  provenance beside every texture, agent-facing errors as one "what is wrong" line + one "what to do" line).
- **Unit of work = one effect style variant** (`<id>/<style>`, one `.fx.ts`): it covers every catalog cell with that id
  and style (elements are overrides or tint, intensity is the cell's brief). Spec s.4.1б counts each style variant; so
  "100 effects" = 100 style variants picked `yes`.
- Launch styles: toon + realistic now; anime / sci_fi_holo only after O1. Stylized (toon) first (spec s.6); realistic
  jobs whose cells `need: [flipbook]` wait for a generator that passed 1b (O1, T9).
- Critic: at most **3 rounds** per effect (spec s.10, owner-set). A batch where fewer than half pass stops that style
  (half = **guess**, spec s.10). Both cases go to the owner (O3); the factory does not decide them.
- Every number the owner did not set is a **guess** and says so in code comments and JSON (`"status": "guess"`):
  batch size, thresholds of every check, the light background colour, the local-filter cut, parity thresholds, budgets.
  Never tune effects toward a guessed number as if it were a goal; a guessed check that misfires is reported, not obeyed.
- GPU: the local VLM runs on the 4090; stop the local LLM first (Desktop shortcut «Остановить локальную модель»); stop
  GPU jobs when Danila asks. Silent, windowless runs. ≤ 6 agents, ≤ 4 Unity processes (studio), ≤ 2 for this stage.
- `.gitignore` has `**/bin/`: put no new code under a `bin/` folder (CLI lives in `tools/factory/src/cli.ts`); run
  `git status --ignored` before every merge.
- Records are committed and public later: no secrets, no studio game data, no absolute local paths in `factory/` or
  `picks/` (repo-relative only).
- Commits without Claude co-author lines. Branch + PR, squash-merge, `scripts/check` before merge. Scratch output under
  `out/factory/<batch-or-branch>/` (gitignored by `out/`).

## Decisions taken here (Claude; the owner may overrule)
1. **Status is derived, not stored.** `catalog.yaml` drops its `status` field (it is generated, and parallel batch
   branches would conflict on it). `cellStatus` reads `effects/`, `factory/` and `picks/`.
2. **Records carry the effect hash.** Reviews, parity records and picks store `fxHash` (sha256 of the `.fx.json`).
   A record whose hash no longer matches the file is stale: the variant falls back to `authored`.
3. **A critic round = local VLM filter, then the Opus critic if the filter passes.** A filter reject ends the round with
   its fixes; it counts toward the 3 rounds. If no local model is chosen yet (R1 open), rounds are Opus-only and the
   batch manifest says `localFilter: "off"`.
4. **Human `rework` returns the job to the queue** with the picker's note; critic rounds restart at 1 for that variant
   (a human verdict is not a critic round). A second `rework` on the same variant goes to the owner as a question.
5. **Claims live in a gitignored file in the main checkout** (`out/factory/claims.json`), written only by
   `factory batch new` run by the orchestrator. The committed record of a batch is its manifest in the batch PR.
6. **Commands load by file name** (`tools/factory/src/commands/<name>.ts`), so tasks adding commands share no file.
7. **Jev filters, Opus decides** (Claude, 06.12; orchestrator ruling). Only an Opus critic pass makes a variant reviewed,
   and only an Opus failure in the final round (`maxRounds`, 3) escalates it. Jev and the local critic are filters: before
   the last round a reject sends the job back to the author; in the final round a filtered-out job still gets an Opus
   brief and goes to the Opus critic. One escalated cell pauses only itself: the batch gate lists escalated cells for
   the owner and keeps the batch going (the whole-batch stop needs two or more escalated cells below the pass
   threshold). `factory reopen <batch> [<variant> ...]` re-opens jobs the old rule escalated on a filter reject alone.

## Review Focus
1. **Two batches claim the same variant** (two `batch new` calls before either PR merges) → the second call skips the
   claimed variants; a claim older than its batch's merged or closed PR is released by `factory claims prune`. (T2.)
2. **The effect changes after a pass, a parity record or a pick** (a later fix, a rebase that regenerates the
   `.fx.json`) → every record with the old `fxHash` is stale; status falls back to `authored`, the pick page hides the old
   verdict and shows the variant again. (T2, T10, T13.)
3. **The local VLM misbehaves** (server down, GPU taken by the local LLM, non-JSON answer, scores out of range) → the
   round is `error`, never `pass`; one line says what to start or stop. (T7.)
4. **Checks that cannot apply** (loop seam on a one-shot, phases on a compound effect without `hit`, light-background
   silhouette on an additive-only effect that is meant to vanish on white) → the check reports `n/a` with the reason, not
   `fail`; a guessed threshold that fails a variant the critic passed is logged for recalibration. (T5.)
5. **Determinism flakes** (wall-clock time, `Math.random` without seed, async texture load order) → two renders with the
   same seed must be byte-identical; the negative control (different seed) must differ. (T5.)

## File Structure
```
tools/factory/                    @tavlei-fx/factory workspace
  package.json, tsconfig.json
  rules.json                      check, critic and batch numbers (all "status": "guess" except maxRounds)
  critic-local.json               local VLM endpoint, model, licence (model null until R1 is decided)
  generators.json                 texture generators that passed 1b (empty until O1)
  templates/{author-brief,critic-brief,texture-brief}.md
  src/cli.ts                      `npm run factory -- <command> ...` → src/commands/<command>.ts
  src/records.ts                  zod schemas + read/write of every record below
  src/repo.ts                     fxHash, paths, effect listing (reuses spec / gallery listing rules)
  src/queue.ts                    jobs, status, claims
  src/brief.ts, src/batch.ts      briefs and batch runner
  src/checks/{index,schema,budget,phases,determinism,seam,bounds,silhouette}.ts
  src/critic-local.ts, src/critic.ts, src/escalate.ts
  src/textures.ts, src/parity-lane.ts, src/stats.ts
  src/commands/*.ts               one file per command
  test/**                         vitest, fixtures under test/fixtures/
factory/                          committed records
  batches/<batch>.yaml            manifest per batch
  reviews/<role>/<variant>/<style>/round-<n>.json
  parity/<role>/<variant>/<style>.json
  texture-orders/<name>.yaml
picks/<batch>.yaml                human verdicts
tools/render/src/{render,harness,all,output}.ts   light background + seam frames (T4)
tools/gallery/{pick.html,src/pick-core.ts,src/pick-server.ts,src/pick-page.ts}   pick page (T13)
tools/catalog/build_catalog.py    drop status (T2), styles after O1 (T3)
tools/progress/server.py          count_picks counts yes only (T13)
```

---

### Task R1: Local VLM critic — candidates and licence check (`lane:no-unity`, research; uses the 4090)

Research only: **do not pick the model.** The orchestrator chooses from the report at stage start and logs it with
`memory/bin/mem capture`; the owner may overrule.

**Files:** Create `docs/research/2026-12-<dd>-critic-vlm.md`, `docs/research/critic-vlm-probe/` (prompt, inputs list,
raw answers as JSON, scoring script output; no model weights).

- [ ] **Step 1: Candidates.** Start from research s.3 (Qwen3-VL 8B / 30B-A3B / 32B, Gemma 4 12B / 26B-A4B / 31B,
  MiniCPM-V 4.5, the newer Qwen3.5 / 3.8 VL models) and add anything newer found with Keenable search. Per candidate:
  VRAM at the quantisation that fits 24 GB beside nothing else, and beside one image/video generator; context needed for
  two 1536×2048 sheets (the 4×3 sheet of 512 px frames, dark + light); serving stack (llama.cpp server, vLLM, Ollama)
  with an OpenAI-compatible `/v1/chat/completions` image input.
- [ ] **Step 2: Licence check from primary sources.** For each candidate and each serving stack: the LICENSE file in
  the weights repo at a named commit (quote the licence name and the commit), any use-policy flow-down, EU/regional
  carve-outs, and whether it may be run by downstream users of our public scripts. Reject non-commercial or
  region-restricted ones, with the clause quoted.
- [ ] **Step 3: Probe.** On the stage 1 reference sheets (10 variants, plus rejected drafts from stage 1 PRs as
  negatives), run 2–3 licence-clean candidates with the rubric prompt and the `CriticResult` JSON schema (T1; until T1
  merges, use the JSON in `docs/style/critic-rubric.md`). Report per candidate: valid-JSON rate, seconds per effect,
  VRAM peak, agreement with the Opus/human verdicts (pass vs revise), and the worst disagreement with frame numbers.
  Stop the local LLM first; stop the probe if Danila asks for the GPU.
- [ ] **Step 4:** Report table + a short recommendation **as options with trade-offs**, not a decision. Commit
  `docs(research): local VLM critic candidates and licences`.

### Task T1: Factory workspace and record schemas (`lane:no-unity`)

**Files:** Create `tools/factory/{package.json,tsconfig.json,rules.json}`, `tools/factory/src/{cli.ts,records.ts,
repo.ts}`, `tools/factory/test/{records,cli,repo}.test.ts`, fixtures under `tools/factory/test/fixtures/`. Modify root
`package.json` (workspace `tools/factory`, script `"factory": "tsx tools/factory/src/cli.ts"`, add to `typecheck`).

**Interfaces — Produces** (exported from `tools/factory/src/records.ts`; every record has `"v": 1`):
```ts
type VariantKey = { id: string; style: string };            // id = role/variant
type CriticScores = { readability: number; value_colour: number; timing_weight: number;
  layering_richness: number; style_fidelity: number; technical: number };
type CriticResult = { effect_id: string; style: string; round: 1|2|3; scores: CriticScores; mean: number;
  style_checks: { check: string; ok: boolean }[]; light_bg_ok: boolean; verdict: 'pass'|'revise'|'escalate';
  fixes: { criterion: string; layer: string|null; change: string }[]; notes: string };   // = critic-rubric.md JSON
type Review = { v: 1; key: VariantKey; fxHash: string; round: 1|2|3; critic: 'local'|'opus';
  model: string; at: string; result: CriticResult | { error: string } };
type CheckName = 'schema'|'budget'|'phases'|'determinism'|'seam'|'bounds'|'silhouette';
type CheckResult = { name: CheckName; status: 'pass'|'fail'|'n/a'; detail: string };
type CheckReport = { v: 1; key: VariantKey; fxHash: string; element: string; results: CheckResult[] };
type BatchJob = { key: VariantKey; cells: string[]; state: 'briefed'|'authored'|'checked'|'critic'|'passed'
  |'escalated'|'skipped'; rounds: number; checks?: CheckResult[]; note?: string };
type BatchManifest = { v: 1; batch: string; style: string; created: string; branch: string;
  localFilter: 'on'|'off'; jobs: BatchJob[] };
type ParityRecord = { v: 1; key: VariantKey; fxHash: string; at: string; thresholds: string;
  engines: { web: 'pass'; unity: 'pass'|'fail' }; failures: string[] };
type Pick = { effect: string; style: string; fxHash: string; verdict: 'yes'|'no'|'rework'; note?: string; at: string };
type PickFile = { v: 1; batch: string; picker: string; picks: Pick[] };
type TextureOrder = { v: 1; name: string; kind: 'flipbook'|'sprite'|'mask'; for: VariantKey[]; prompt: string;
  size: [number, number]; grid?: [number, number]; loop: boolean; generator: string|null;
  state: 'open'|'done'|'rejected'; file?: string };
```
- `readRecord<T>(path, schema): T` (throws `"<path>: <zod issue>"` + what to do), `writeRecord(path, value)` (stable key
  order, 2-space JSON or YAML by extension, trailing newline).
- `rules.json`: `{ "status": "guess", "maxRounds": 3, "maxRoundsSource": "spec s.10 (owner)", "batchPassMin": 0.5,
  "batchSize": 10, "critic": { "minEach": 6, "minReadabilityTechnical": 7, "minMean": 7.0 } }` (critic numbers copied
  from `docs/style/critic-rubric.md`, guesses there too).
- `criticPasses(r: CriticResult, rules): boolean` — the rubric pass rule as code.
- `repo.ts`: `fxHash(fxJsonPath): string`, `variantPath(key): string` (`effects/<id>/<style>.fx.json`),
  `reviewPath(key, round)`, `parityPath(key)`, `repoRoot()`.
- `cli.ts`: `npm run factory -- <name> [args]` imports `./commands/<name>.ts` (`export async function run(args:
  string[]): Promise<number>`); unknown name → `unknown command "<x>". Did you mean "<y>"?` / `List: npm run factory --
  help`.

- [ ] **Step 1: Failing tests:** `CriticResult rejects a score of 11 and a mean that is not the average to one decimal`;
  `criticPasses: readability 6 fails, all 7 passes, one criterion 5 fails` (rubric pass rule); `writeRecord then
  readRecord round-trips every schema`; `fxHash changes when one byte of the .fx.json changes`; `cli unknown command
  suggests the nearest`; `records contain no absolute paths` (a path matching `^[A-Za-z]:|^/` in any string field is a
  schema error).
- [ ] **Step 2:** Run `npm test -w @tavlei-fx/factory` → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS;
  `npm run typecheck` green.
- [ ] **Step 5:** Commit `feat(factory): workspace, record schemas, rubric pass rule`.

### Task T2: Derived cell status, jobs and claims (`lane:no-unity`)

**Files:** Modify `tools/catalog/build_catalog.py` (drop `status` from cells and the header comment line about it),
`tools/catalog/test_catalog.py:51`, regenerate `catalog.yaml` (+ `npm run catalog:json`). Create
`tools/factory/src/queue.ts`, `tools/factory/src/commands/{queue,status,claims}.ts`, `tools/factory/test/queue.test.ts`.

**Interfaces — Consumes:** T1 records, `repo.ts`. **Produces:**
```ts
type Job = { key: VariantKey; cells: CatalogCell[]; rank: number; needs: string[] };   // rank = min cell rank
type Status = 'todo'|'claimed'|'authored'|'reviewed'|'parity'|'picked'|'rejected'|'rework';
function jobsFromCatalog(cells: CatalogCell[]): Job[];          // grouped by id+style, sorted by rank
function variantStatus(key: VariantKey, repo: string, claims: Claims): Status;
function nextJobs(n: number, opts: { style?: string; skipNeeds?: string[]; repo: string }): Job[];
function claim(batch: string, keys: VariantKey[]): void;       // out/factory/claims.json in the main checkout
function pruneClaims(isOpen: (batch: string) => boolean): string[];
```
Status rules: picked/rejected/rework from the latest current-hash pick; else `parity` if a current-hash parity record
exists; else `reviewed` if the latest current-hash review passes; else `authored` if the `.fx.json` exists; else
`claimed` if claimed; else `todo`. Commands: `factory queue [--style toon] [-n 20]`, `factory status <id>[/<style>]`,
`factory claims prune` (asks `gh pr view` for each batch branch).

- [ ] **Step 1: Failing tests:** `835 cells group into 307 jobs` (today's catalog); `job rank is the min cell rank and
  order is stable`; `realistic job with needs flipbook is skipped when skipNeeds has flipbook`; `a claimed job is not
  returned by nextJobs` (Review Focus 1); `review with an old fxHash → status authored` (Review Focus 2); `rework pick →
  status rework and the job is back in nextJobs`; `test_catalog: cells have no status field`.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS; `npm run catalog:check` and `uv run --with pytest
  pytest tools/catalog` green.
- [ ] **Step 5:** Commit `feat(factory): derived cell status, job queue and claims`.

### Task T3: Launch styles in the catalog (`lane:no-unity`; blocked by O1)

**Files:** Modify `tools/catalog/build_catalog.py` (`STYLES` gets the styles O1 picks; their element sets and brief
lines from `docs/style/<style>.md`), `tools/catalog/test_catalog.py`, regenerate `catalog.yaml` and `catalog.json`.
- [ ] **Step 1: Failing tests:** `every O1-picked style has at least one cell, and only for roles and elements its
  style guide lists`; `each of its briefs contains that style's shape / shading / motion line from the guide`;
  `toon and realistic cells are byte-identical to before` (regression control).
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS; `catalog:check` green; the PR lists the new cell
  count per style. **Step 5:** Commit `feat(catalog): launch styles <names>`.
- If O1 picks no extra style, close the card with that note.

### Task T4: Render passes for checks: light background and loop seam frames (`lane:no-unity`)

**Files:** Modify `spec/render-rig.json` (add `"lightBackground": "#e8e8ec"` with an `about` saying guess, and
`"seamFrames": "loop.start + 0.5 * period and the same + one period"`), `tools/render/src/{render,harness,all,output}.ts`,
tests in `tools/render/test/`.

**Interfaces — Produces:** `RenderOptions` gains `background?: string` and `seam?: boolean`; `render:all ... --checks`
also writes, per variant dir, `light/frame_NN.png` + `light/sheet.png` (same frames on the light background) and, for
`loop` and `compound` lifecycles only, `seam/a.png`, `seam/b.png` (frames one loop period apart). Without `--checks`
the output is byte-identical to today's (stage 1 parity reports stay comparable).

- [ ] **Step 1: Failing tests:** `--checks writes light/ with 12 frames whose corner pixel is the light background`;
  `seam/ exists for environment_loop/torch and not for projectile/orb`; `without --checks the dir listing equals the
  stage 1 listing` (regression control).
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS. **Step 5:** Commit
  `feat(render): light-background and loop-seam passes for factory checks`.

### Task T5: Automated checks (`lane:no-unity`)

**Files:** Create `tools/factory/src/checks/{index,schema,budget,phases,determinism,seam,bounds,silhouette}.ts`,
`tools/factory/src/commands/check.ts`, `tools/factory/test/checks/*.test.ts`, fixture render dirs (tiny 64×64 PNGs made
in the test). Modify `tools/factory/rules.json` (add a `checks` block, all guess).

**Interfaces — Consumes:** T1 `CheckReport`; T4 dir layout; `tools/budget` `checkVariant`; `tools/parity`
`compareAggregate` + aggregate thresholds; `spec` `validate`. **Produces:**
`runChecks(variantDir: string, fxPath: string, opts: { rerunDir?: string }): CheckReport`; command
`factory check <outRoot> [--only <id>]` writes `check.json` per variant dir and prints one line per failure.
- `schema`: `validate` on the `.fx.json` (errors verbatim). `budget`: `checkVariant` against the `taxonomy.perf` tier;
  over → `fail` (now a gate). `phases`: every phase in the FXIR timeline appears in `events.json`; one-shots with a
  `travel` or `impact` phase have exactly one `hit`; loop/compound → `hit` `n/a`.
- `determinism`: `rerunDir` (same seed) byte-identical frames → pass; the test also renders seed 2 and expects a
  difference (negative control).
- `seam`: `compareAggregate(seam/a, seam/b)` within `rules.checks.seam` (guess, start from parity aggregate thresholds);
  one-shot → `n/a`.
- `bounds`: no non-background pixel within `rules.checks.boundsMarginPx` (guess) of the frame edge in any frame.
- `silhouette`: coverage on light ≥ `rules.checks.silhouetteLightRatio` (guess) × coverage on dark, at the peak frame;
  effects whose material is additive-only with no alpha layer → `n/a` with reason "additive-only fades on white;
  rubric criterion 1 judges it".

- [ ] **Step 1: Failing tests:** one pass and one fail fixture per check; `one-shot → seam n/a`;
  `compound without hit → phases pass with hit n/a`; `seed 1 twice identical, seed 2 differs`; `budget over tier →
  fail naming the metric`; `check.json validates as CheckReport`.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS, then run `factory check` over the stage 1 effects
  rendered with `--checks`; list every `fail` on a reference effect in the PR (a guess that fails a picked reference
  effect is a calibration note, not an effect bug).
- [ ] **Step 5:** Commit `feat(factory): automated checks`.

### Task T6: Author brief and batch runner (`lane:no-unity`)

**Files:** Create `tools/factory/templates/author-brief.md`, `tools/factory/src/{brief,batch}.ts`,
`tools/factory/src/commands/batch.ts`, `tools/factory/test/{brief,batch}.test.ts`.

**Interfaces — Consumes:** T2 `nextJobs`, `claim`; T5 `runChecks`; T1 `BatchManifest`. **Produces:**
- `renderAuthorBrief(job: Job, ctx: { batch: string; worktree: string; style: string }): string`. The brief names:
  every cell brief of the job (verbatim), `docs/style/<style>.md`, element ramps from `taxonomy/element.yaml` for the
  job's elements, the closest shipped effect of the same role (path) or of the same style, the perf tier budget (says
  guess), the exact commands (`npm run fx:build`, `npm run render:all -- --engine web --only <id> --checks --out
  out/factory/<batch>/r<round>`, `npm run factory -- check ...`), how to order a texture (T9), the rules (git -C, branch
  check before commit, silent runs, no Claude co-author lines, scratch under `out/factory/<batch>/`, report ≤ 15 lines).
- `newBatch(opts: { style: string; size?: number }): BatchManifest` — takes `nextJobs` (size default `rules.batchSize`,
  guess), claims them, creates `.claude/worktrees/fx-<batch>` on branch `fx/<batch>` from `origin/main` via `git -C`,
  writes `factory/batches/<batch>.yaml` in the worktree and briefs in `out/factory/<batch>/briefs/<role>_<variant>.md`.
  Batch id `b<NNN>-<style>` (next free number from `factory/batches/`).
- `runBatch(batch: string): BatchManifest` — per job with an `.fx.json`: build, render with `--checks` twice (second as
  `rerunDir`), `runChecks`, update `state`/`checks`, print the next action per job (`fix: <failed checks>` /
  `critic: round <n>`).
- Commands: `factory batch new --style toon [--size 10]`, `factory batch run <batch>`, `factory batch status <batch>`.

- [ ] **Step 1: Failing tests:** `brief contains every cell brief of the job and the style guide path`; `brief says
  budgets are guesses`; `newBatch claims exactly size jobs and a second newBatch gets the next ones`; `batch id
  increments`; `runBatch marks a job with a failing check as authored with the check named` (with a stubbed renderer);
  `worktree path and branch are printed, git called with -C` (stubbed git).
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS; dry run `factory batch new --style toon --size 2`
  on a scratch clone and show the brief in the PR; remove that worktree.
- [ ] **Step 5:** Commit `feat(factory): author brief and batch runner`.

### Task T7: Local VLM critic adapter (`lane:no-unity`; model config after R1)

**Files:** Create `tools/factory/critic-local.json` (`{ "endpoint": "http://127.0.0.1:8090/v1", "model": null,
"licence": null, "licenceSource": null, "filter": { "status": "guess", "rejectBelowMean": 5 } }`),
`tools/factory/src/critic-local.ts`, `tools/factory/src/commands/critic-local.ts`, `tools/factory/test/critic-local.test.ts`.

**Interfaces — Consumes:** T1 `CriticResult`, `Review`; rubric text from `docs/style/critic-rubric.md` and the style guide.
**Produces:** `localCritique(input: { key: VariantKey; round: number; darkSheet: string; lightSheet: string;
checks: CheckReport }, cfg): Promise<Review>` — OpenAI-compatible chat call with both sheets as images, the rubric and
the style guide as text, JSON-only answer validated as `CriticResult`; one retry on invalid JSON, then
`{ error }`. Filter verdict: `revise` if `mean < filter.rejectBelowMean` (guess) or any criterion ≤ 3, else hand to the
Opus critic. Command `factory critic-local <batch>` writes `factory/reviews/.../round-<n>.json` with `critic: "local"`.

- [ ] **Step 1: Failing tests** (fake HTTP server in the test): `valid answer → Review with critic local`; `non-JSON
  twice → error, never pass` (Review Focus 3); `score 12 → error`; `endpoint refused → error line "local critic not
  running at <endpoint>" and "Start it, or stop the local LLM first if the GPU is full"`; `model null → error naming R1`.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS.
- [ ] **Step 5:** Commit `feat(factory): local VLM critic adapter`.
- [ ] **Step 6 (after the R1 choice):** set `model`, `licence`, `licenceSource` (URL + commit) in
  `critic-local.json`; run it on the stage 1 sheets; commit `chore(factory): local critic <model>`.

### Task T8: Opus critic brief, rounds and escalation (`lane:no-unity`)

**Files:** Create `tools/factory/templates/critic-brief.md`, `tools/factory/src/{critic,escalate}.ts`,
`tools/factory/src/commands/{critic,review,escalate}.ts`, `tools/factory/test/{critic,escalate}.test.ts`.

**Interfaces — Consumes:** T1 records and `criticPasses`; T6 manifest. **Produces:**
- `renderCriticBrief(key, round, paths: { darkSheet; lightSheet; gif; checkJson }): string` — for a **fresh Opus
  agent** with no author context: the rubric, the style guide, the files to look at, "output exactly the rubric JSON",
  and "judge only what the frames show". `factory critic <batch>` writes briefs for every job in state `critic`.
- `recordReview(jsonPath: string, key: VariantKey, critic: 'opus'): Review` — validates, stamps `fxHash` and round,
  writes the review (`factory review <batch> <id>/<style> <json>`).
- `nextStep(reviews: Review[], rules): 'author-fix'|'opus'|'pass'|'escalate'` — local `revise` → `author-fix`; local
  pass → `opus`; Opus pass → `pass`; any `revise` at round 3 → `escalate`; never a round 4.
- `batchGate(m: BatchManifest, rules): { passRate: number; stop: boolean }` — counted over jobs that finished their
  rounds; `stop` when `passRate < rules.batchPassMin` (guess).
- `escalation(kind: 'effect'|'batch', ...): { title: string; body: string; files: string[] }` — the Studio Inbox item
  (frames, scores per round, question "edit the rubric, edit the style guide, or accept"); `factory escalate` writes it
  to `out/factory/inbox/<name>.json` and, if `STUDIO_INBOX_BIN` is set, calls `"$STUDIO_INBOX_BIN" add <file>`.

- [ ] **Step 1: Failing tests:** `three revise rounds → escalate and no fourth brief`; `local reject counts as a round`;
  `4 of 10 pass → batch stop` (guess threshold read from rules.json); `review JSON with wrong effect_id → rejected`;
  `escalation body lists scores of every round and the sheet paths`.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS.
- [ ] **Step 5:** Commit `feat(factory): critic brief, rounds and escalation`.

### Task T9: Texture orders (`lane:no-unity`; orders are filled in `lane:blender`)

**Files:** Create `tools/factory/generators.json` (`{ "picked": [], "source": "O1 (owner, stage 1b.5)" }`),
`tools/factory/templates/texture-brief.md`, `tools/factory/src/textures.ts`, `tools/factory/src/commands/texture.ts`,
`tools/factory/test/textures.test.ts`.

**Interfaces — Consumes:** T1 `TextureOrder`. **Produces:** `orderTexture(o: Omit<TextureOrder,'v'|'state'>): string`
(writes `factory/texture-orders/<name>.yaml`); `pendingOrders(): TextureOrder[]`; `renderTextureBrief(o): string` (for a
`lane:blender` or GPU agent: the generator from `generators.json`, the tool `tools/textures/blender/flipbook.py` or
`tools/textures/video/clip_to_flipbook.py`, the output path under `textures/`, provenance required, stop the local LLM
first); `completeOrder(name, file)` → `done` only if `<file>.provenance.json` exists. Commands `factory texture order|
pending|brief|done`.
- [ ] **Step 1: Failing tests:** `order with a generator not in generators.json → error listing the picked ones`;
  `done without provenance → error`; `pending lists open orders by the rank of their best job`.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS. **Step 5:** Commit `feat(factory): texture orders`.
- [ ] **Step 6 (after O1):** fill `generators.json` with the generators the owner passed; commit.

### Task T10: Unity parity lane script (`lane:no-unity`)

**Files:** Create `tools/factory/src/parity-lane.ts`, `tools/factory/src/commands/parity.ts`,
`tools/factory/test/parity-lane.test.ts`.

**Interfaces — Consumes:** T1 `ParityRecord`; `tools/render` `listJobs` / `render:list`; `tools/parity` `batchCompare`.
**Produces:** `pendingParity(repo): VariantKey[]` (variants with a passing current-hash review and no current-hash
parity record); `writeParityRecords(rows: Row[], keys, thresholdsVersion): ParityRecord[]` (a variant passes only if all
its element dirs pass); `factory parity plan` writes `out/factory/parity/list.json` for the pending set;
`factory parity record <webRoot> <unityRoot>` writes records and `docs/reports/<date>-parity-<n>.md`.
A Unity `fail` keeps the variant web-only (spec s.4.3) and opens no automatic fix.
- [ ] **Step 1: Failing tests:** `pending excludes variants with a current parity record and includes stale ones`;
  `one failing element dir → variant unity fail with the failure named`; `thresholds version = git hash of
  thresholds.json is stored`.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS. **Step 5:** Commit `feat(factory): parity lane`.

### Task T11: Unity parity runs (`lane:unity`, one run per merged batch or per ~N reviewed variants)

Recurring, like stage 1 T21. One Unity launch per run; at most one parity run at a time.
- [ ] **Step 1:** On `main`: `npm run factory -- parity plan`; `npm run render:all -- --engine web --out out/factory/parity/web`
  for the plan; `scripts/check unity-render out/factory/parity/list.json out/factory/parity/unity`.
- [ ] **Step 2:** `npm run factory -- parity record out/factory/parity/web out/factory/parity/unity`.
- [ ] **Step 3:** For each Unity `fail`: a card for the runtime (adapter bug) or the effect; fixes go to their lanes.
- [ ] **Step 4:** Commit records + report (`chore(parity): run <n>`). Close Unity; remove the Library worktree.

### Task T12: Final threshold calibration on 20 effects (`lane:no-unity`; after ≥ 20 variants have Unity renders)

Deferred here by stage 1 Decision 12. **Files:** `tools/parity/thresholds.json`, `docs/reports/<date>-stage2-calibration.md`.
- [ ] **Step 1:** `npm run parity:calibrate` over the ≥ 20 variants × elements; quantiles per metric.
- [ ] **Step 2:** Per metric, set the threshold just outside the worst variant a human judged "looks the same" on the
  side-by-side sheets; reasoning per metric. Keep `"status": "guess"`, set `"calibratedOn": <n>`.
- [ ] **Step 3:** Re-run `parity:batch`; T10 marks every parity record with the old thresholds version stale, the next
  T11 run redoes them. Commit `chore(parity): calibration on <n> variants`.

### Task T13: Human pick page (`lane:no-unity`)

**Files:** Create `tools/gallery/pick.html`, `tools/gallery/src/{pick-core,pick-server,pick-page}.ts`,
`tools/gallery/test/pick-core.test.ts`. Modify `tools/gallery/vite.config.ts` (route `/pick`, API `/api/pick`),
`tools/progress/server.py` (`count_picks` counts `verdict: yes` only; plain string entries still count, for old files),
`tools/progress/test_progress.py`.

**Interfaces — Consumes:** T1 `PickFile`, `Review`, `ParityRecord`; T2 `variantStatus`. **Produces:**
`pickCandidates(repo, outRoot): Candidate[]` (status `reviewed` or `parity`, no current-hash pick), where
`Candidate = { key; fxHash; webSheet; unitySheet|null; gif; scores: CriticScores; parity: 'pass'|'fail'|'pending' }`;
`applyVerdict(file: string, pick: Pick): PickFile` (append; a later verdict for the same key and hash replaces the
earlier). Page: one candidate at a time, web sheet | Unity sheet side by side (Unity "pending" if no record), GIF, critic
scores and notes, keys `y` / `n` / `r` (rework asks for a note), counter "n left". `picker` comes from
`PICKER` env (set by whoever O2 names). Writes `picks/<batch>.yaml`; the orchestrator commits it in a PR.
- [ ] **Step 1: Failing tests:** `candidate list excludes picked current-hash variants and includes stale-picked ones`
  (Review Focus 2); `rework without note → 400 "note required"`; `second verdict replaces the first`; `pick file has no
  absolute paths`; `count_picks ignores no and rework` (pytest).
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS; screenshot of the page with two stage 1 effects in
  the PR. **Step 5:** Commit `feat(gallery): human pick page`.

### Task T14: Factory stats (`lane:no-unity`)

**Files:** Create `tools/factory/src/stats.ts`, `tools/factory/src/commands/stats.ts`, `tools/factory/test/stats.test.ts`.

**Interfaces — Produces:** `factoryStats(repo): Stats` with `Stats = { picked: number; perDay: number;
byStyle: Record<string, { authored: number; passed: number; picked: number }>; criticPassByRound: [number, number,
number]; escalated: number; checkFails: Record<CheckName, number>; unityParityPass: number; pickYesRate: number;
hoursPerVariant: { p50: number; p90: number } }`, from record timestamps (batch `created` → pick `at`);
`factory stats --md <file>` writes a report that states its window and that no number in it is a target.
- [ ] **Step 1: Failing tests** on a fixture repo: `perDay = picked / calendar days spanned`; `round pass rates sum
  over finished jobs`; `stale records are not counted`.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS. **Step 5:** Commit `feat(factory): stats`.

### Task T15: First 100 effects (`lane:no-unity` batches; parity `lane:unity` via T11; picks `lane:owner`)

Each batch is one card and one PR; the orchestrator runs it with the commands above. Batch size `rules.batchSize`
(10, guess). Order: toon batches first (spec s.6); a realistic batch once its jobs' textures exist.
- [ ] **Step 1:** `npm run factory -- batch new --style toon` (main checkout) → worktree + briefs.
- [ ] **Step 2:** One Sonnet author agent per 2–3 jobs (spec s.6: Sonnet by default), in the batch worktree, from the
  briefs; textures through T9 orders.
- [ ] **Step 3:** `factory batch run <batch>` until every job passes checks; then rounds: `factory critic-local`
  (if R1/T7 done) → `factory critic` → fresh Opus critic agents → `factory review`; author fixes the worst; ≤ 3 rounds.
- [ ] **Step 4:** `batchGate`: `stop` or any `escalate` → `factory escalate` → O3; that style pauses, other styles go on.
- [ ] **Step 5:** PR with manifest, reviews, sheets; `scripts/check`; merge. Then T11 parity on `main`, then a pick
  session (O2) on the pick page; picks PR.
- [ ] **Step 6:** Repeat until `factory stats` shows 100 `yes` picks. Then `factory stats --md
  docs/reports/<date>-factory-100.md`; commit.

### Owner gates (`lane:owner`)

| Gate | What Danila decides | Blocks | Card |
|---|---|---|---|
| **O1** Style probe pick (1b.5) | Which 1–2 extra styles (anime, sci_fi_holo) and which texture generators pass | T3, T9 step 6, realistic batches needing flipbooks | stage 1b |
| **O2** Who picks effects (step 7) | The picker(s); the pick page's `PICKER` | first pick session in T15 | #11 |
| **O3** Critic deadlock (spec s.10) | Per Studio Inbox item: edit the rubric, edit the style guide, or accept | the stopped cell/style | per case |
| **O4** Launch count | The number, from the T15 stats report | stage 4 | #10 |

The orchestrator does not answer O1–O4 itself; it prepares the item (frames, numbers) and keeps other work moving.

---

## Order and parallelism

| Wave | Start when | Tasks (parallel: no shared files) | Notes |
|---|---|---|---|
| 0 | now | **R1**, **T1**, **T4** | R1 touches only `docs/research/`; T1 only `tools/factory/` + root `package.json`; T4 only `tools/render/` + `spec/render-rig.json` |
| 1 | T1 merged | **T2**, **T7**, **T8**, **T9**, **T10**, **T13**, **T14** (start ≤ 4–5 at once, ≤ 6 agents) | each adds its own `src/*.ts`, `src/commands/*.ts` and tests (Decision 6); T13 is in `tools/gallery/` + `tools/progress/` |
| 1b | T1 + T4 merged | **T5** | needs T4's dir layout |
| 2 | T2 + T5 merged | **T6** | |
| 3 | T6 + T8 + T13 merged, stage 1 exit | **T15** batch 1 (T7 optional: `localFilter: off` until R1 + T7 step 6) | O2 before the first pick session |
| 3+ | each batch merged | **T11** (Unity, one at a time), next batch | |
| 4 | ≥ 20 variants with Unity renders | **T12** | then T11 re-runs stale records |
| gated | O1 | **T3**, T9 step 6 | |
| end | 100 `yes` picks | T15 step 6 → **O4** | |

- **Shared files (serialize or rebase):** T2 and T3 both edit `tools/catalog/build_catalog.py`, its test and the
  generated `catalog.yaml`/`catalog.json` (T3 after T2). `tools/factory/rules.json` is created by T1 and edited only by
  T5 (adds `checks`); T7 and T9 own their own config files; T8 only reads `rules.json`. Batch PRs (T15) touch only their own `effects/<id>/<style>.*`, `factory/batches/<batch>.yaml`, their reviews and
  regenerated runtime copies (regenerate on rebase).
- **Critical path:** T1 → T2 + T5 (after T4) → T6 → T15 batch 1 → T11 → pick → … → 100 picks → O4.
- **Models:** Sonnet for T1–T6, T9–T11, T13, T14, R1 and the T15 authors; Opus for the critic agents in T15 (fresh
  per round), T7 and T8 (prompting and the round logic decide the factory's bar), and the final branch review.
- **Board:** one card per task (R1, T1–T15, O1–O4) with its `lane:*` label, Stage 2, and «blocked by» from the table;
  T15 gets one card per batch. 20 cards: 15 `lane:no-unity` (R1, T1–T10, T12–T15), 1 `lane:unity` (T11, recurring),
  4 `lane:owner` (O1–O4); texture orders appear as `lane:blender` cards created by T15 when an order is opened.

## Self-review notes
- Roadmap stage 2 → tasks: 1 → shipped + T2, T3; 2 → shipped + T1 (rubric as code), O1 → T3; 3 → T6; 4 → T4, T5;
  5 → R1, T7, T8, O3; 6 → T10, T11, T12; 7 → T13, O2; 8 → T14, T15, O4. Spec s.6.1 texture pipeline → T9.
  Spec s.6 step 8 (publication: gallery and packages update) is already automatic through `fx:build` publishing and
  stage 3's gallery; not re-planned.
- Guesses named as such: batch size 10, batch pass 0.5, critic thresholds, local filter cut, every check threshold,
  light background colour, parity thresholds, budgets. Owner-set: 3 rounds, 100 effects, launch styles toon +
  realistic, owner gates O1–O4.
- Types: `VariantKey`, `CriticResult`, `Review`, `CheckReport`, `BatchManifest`, `ParityRecord`, `PickFile`,
  `TextureOrder` are defined once in T1 and only consumed later; `variantStatus` / `nextJobs` from T2 are used by T6,
  T10, T13 with the same names.
