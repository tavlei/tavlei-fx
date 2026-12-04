# tavlei-fx Roadmap (all stages)

> **For agentic workers:** this is the master plan. Each stage gets its own detailed TDD plan
> (`docs/superpowers/plans/YYYY-MM-DD-stageN-<name>.md`) written at the start of that stage, because its interfaces
> depend on what the previous stage shipped. Stage 0's detailed plan exists:
> [2026-12-04-stage0-skeleton.md](2026-12-04-stage0-skeleton.md). Execute detailed plans with
> superpowers:subagent-driven-development.

**Goal:** ship a private-until-launch, MIT library of 3D game VFX for Unity and three.js (Godot second release), found
and embedded by AI agents from one phrase, launched loudly for GitHub stars.

**Spec:** `docs/superpowers/specs/2026-12-04-tavlei-fx-design.md` (approved 04.12.2026, rev 2). Taxonomy:
`taxonomy/README.md`.

## Global constraints (all stages)
- Launch engines: Unity 6 URP (installed editor 6000.3.26f1) and three.js; Godot 4.4+ only in stage 6.
- One FXIR file per effect style variant: `effects/<role>/<variant>/<style>.fx.json`, authored as `.fx.ts`.
- Effect id `<role>/<variant>`; element and style are parameters; short form `role/variant:element`.
- Launch styles: toon + realistic + 1–2 picked by Danila after the style probe (candidates anime, sci_fi_holo).
- No sound at launch: callbacks only (`OnHit`, phase events).
- Parity reference is three.js; Unity renders in batches and is compared to it.
- GPU work on the local RTX 4090 only (no H100); stop the local LLM first (Desktop shortcut «Остановить локальную модель»).
- Licences: code MIT; effects/textures MIT/CC0 from licence-checked sources; `.provenance.json` beside every AI texture.
- Repo private until launch. No secrets, no studio game assets.
- Numbers the owner did not set are guesses and are labelled so (launch size, parity thresholds, budgets).
- Lanes: `lane:no-unity`, `lane:unity`, `lane:blender`, `lane:owner`. ≤ 4 Unity processes, ≤ 6 agents, silent and
  windowless runs; budget CPU while Danila plays.
- Commits without Claude co-author lines. Branch + PR, squash-merge, `scripts/check` before merge.

## Owner gates (Danila)
| Gate | Needed before | Card |
|---|---|---|
| Final name: **`tavlei-fx`** (decided 04.12) | — | #8 (closed) |
| Critic deadlock: an effect fails the critic 3 rounds, or < half of a batch passes (guess) → stop that cell/style, Studio Inbox item with frames and scores | any factory run | per case |
| Look of the first effect in both engines | stage 1 start | stage 0 T11 |
| Style probe pick (which 1–2 extra styles) and texture generators that pass | stage 2 style guides | stage 1b |
| Who picks effects; who runs video and X | stage 2 step 7 (human pick) | #11 |
| Launch count (top of catalog by demand; number set by factory speed) | stage 4 end | #10 (closed: rule set) |
| Go for public + launch day | stage 5 | new |

## Stages

### Stage 0 — Skeleton (detailed plan ready)
Monorepo tooling, FXIR v0 schema + DSL, taxonomy validator, shared timeline/motion/texture semantics with test vectors,
first effect `projectile/orb` (toon, fire + ice) in three.js and Unity, headless render + contact sheet + GIF, Unity
batchmode render, parity report.
**Exit:** both engines render the same effect from one `.fx.json`; parity report exists; Danila has seen the sheets.

### Stage 1 — Compiler and runtimes
1. Material node set v1 (noise, ramp, fresnel, dissolve-by-mask, flipbook, distortion, soft particles, additive/alpha,
   emissive) and compiler to TSL and URP HLSL/ShaderLab, with golden-output tests per node.
2. FXIR v1: sub-emitters, trails, texture-sheet animation, noise, simple collision, lights, camera shake, hitstop,
   phase events, homing motion, effect meshes (procedural ring/cone/crescent + glTF).
3. Element palettes as hex ramps in `taxonomy/element.yaml`; tint fallback when an effect has no element override.
4. Effect registry and loader by id in both runtimes; Unity API `Fx.Play/Status/Loop`, pooling; web `fx.play`.
5. three.js on both renderers: classic `WebGLRenderer` (GLSL) and `WebGPURenderer` (TSL); решение Claude 05.12.
6. Unity editor window «effect browser» and bake-to-prefab.
7. 10 reference effects across roles (projectile, slash, aoe/nova, beam, shield, status, explosion, impact, pickup,
   environment loop), toon and realistic where 1b allows; parity on all 10; calibrate thresholds.
8. Performance budget measurement per perf tier (mobile/pc), labelled guesses until measured.
**Exit:** 10 effects pass parity; API usable from a fresh Unity project and a fresh Vite project.

### Stage 1b — Texture and style probe (parallel to stage 1, `lane:blender` + no-unity)
1. Blender smoke/fire/explosion simulations → looping flipbook atlases (8×8), seam check, provenance.
2. Licence check, then 1–2 open video models on the 4090 (candidates Wan, LTX-Video, HunyuanVideo): short clips on
   black → flipbook tool (cut, loop, alpha from luminance).
3. Open image model (candidate FLUX schnell) for masks, trails, painted toon sprites.
4. Style probes: 2–3 effects each in anime and sci_fi_holo.
5. Owner review: which generators and which extra styles enter the factory.
**Exit:** written pick by Danila; generators that passed have a tool in `tools/textures/`.

### Stage 2 — Factory
1. `catalog.yaml` built from taxonomy + `core-set.md`, ranked by demand, one brief per cell.
2. Style guides and critic rubrics per launch style.
3. Author-agent brief template and batch runner (effects are data: one worktree per batch).
4. Automated checks: schema, particle and draw-call budget, loop seam, seed determinism, bounds, silhouette on light and
   dark backgrounds, phases and `hit` present.
5. Critic: local vision model on the 4090 as first filter (model and licence chosen at stage start), then a fresh Opus
   critic by style rubric; author fixes, ≤ 3 rounds.
6. Unity parity in batches through the merge lane.
7. Human pick page (local): contact sheets of both engines, yes / no / rework, writes `picks/*.yaml`.
8. First 100 effects through the whole factory; measure speed and pass rate.
**Exit:** 100 picked effects; measured effects/day; Danila sets the launch count from it.

### Stage 3 — Skills and gallery
1. Search index from taxonomy synonyms (en/ru/zh/ja); phrase → id fixtures as tests.
2. Skill `tavlei-fx` (detect engine, install, find, embed, adapt colour/scale/style) and skill `tavlei-fx-author`
   (factory loop for a new effect); `.claude-plugin` marketplace and `npx skills add`.
3. Gallery site: all effects playing in the browser, phrase search, facet filters, recolour, copy code for Unity/three.js.
   Built locally while the repo is private; deployed at launch.
4. Flipbook export (PNG atlas + JSON) for any engine.
**Exit:** a fresh Claude Code session embeds a named effect into a fresh Unity project from one phrase.

### Discoverability and agent DX (runs beside stages 1–5)
Plan: `docs/discoverability/2026-12-discoverability-plan.md`. Key product tasks: one taxonomy search function wrapped as an
MCP server, CLI `npx tavlei-fx` and `catalog.json`; "Did you mean" errors; effect ids as TS/C# types; `llms.txt`;
a page per effect on our own domain (HTML text, poster, video, .md copy, hreflang en/ru/zh/ja); README/topics/keywords
tuned to real queries; launch-day submissions (Search Consoles, Bing+IndexNow, Yandex, Brave, Baidu, Context7, DeepWiki,
MCP Registry, skills.sh); a weekly probe that asks AIs and coding agents and records whether they cite or install us
(first run before launch). Main risk: the agent writes its own ParticleSystem instead of using a library. Competitor
in agent search: NixieFX (three.js).

### Stage 4 — Scale
Run the factory down the catalog; weekly owner pick batches; coverage report by axis; recount the schedule after stage 2.
**Exit:** launch count reached with both launch styles present.

### Stage 5 — Launch
README (GIF collage, number in the title, one-line installs, honest pick/reject numbers), 15–30 s video (one effect in
Unity and browser side by side; Claude embeds an effect from one phrase), gallery deploy, npm + OpenUPM publish under
the final name, posts (X, Show HN, Reddit, Habr, zh/ja accounts), catalog listings, repo goes public.
**Exit:** public repo, packages installable, posts out.

### Stage 6 — Godot (second release)
Godot addon (`GPUParticles3D` from FXIR), `.gdshader` compiler target, Godot headless render and parity, Godot Asset
Library listing, second announcement; Hugging Face dataset «brief ↔ FXIR ↔ frames» as a further news hook.

## Parallel from day one
Danila 04.12: parallelism matters. Beside the stage 0 chain, start now what does not depend on it: the live progress
page, the model licence/selection research for 1b and the critic, then the Blender flipbook probe (1b.1) and style
guides research (2.2). Keep 3–4 agents busy; after every report start the next independent card.

## Live progress page
`tools/progress/` on http://localhost:4799: overall bar, a bar per stage (from board 4 cards), a bar per library
category (taxonomy roles: picked effects vs. core-set/catalog cells), the current stage and the running agents
(from a local state file the orchestrator updates at every event).

## Board sync
Cards per stage task go on board 4 with Stage, Area, Priority and lane labels; card #15 (Godot addon) moves to stage 6;
epic #2 drops Godot from its title. The orchestrator creates cards for a stage when its detailed plan is written.
