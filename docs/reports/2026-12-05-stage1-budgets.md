# Stage 1 budgets: measured numbers (S1 T22, part 1)

All numbers are measured on `main` at 3f729e5 (all 7 effect files, 10 variants of style x element). Budgets in
`tools/budget/budgets.json` keep `"status": "guess"` and are **not changed** here. Mobile has no device: its budget is
the proxy numbers (guess, Claude's call 05.12).

## Per variant (render rig, 512x512, peak frame of the 12 rig frames)

`npm run render:all -- --engine web --out <dir>` (and `--renderer webgpu`), then `npm run budget -- <dir>`. The
metrics do not depend on the element (same particles), so one row per effect style. Draw calls: WebGL (GLSL) / WebGPU
(TSL, WebGL2 backend; one more than WebGL: the output pass is not subtracted there).

| effect | tier | peakParticles | drawCalls (webgl / webgpu) | overdraw | budget |
|---|---|---|---|---|---|
| beam/pillar/toon | pc | 45 | 11 / 12 | 1.04 | ok |
| environment_loop/torch/toon | pc | 93 | 5 / 6 | 0.41 | ok |
| pickup/coin/toon | mobile | 18 | 2 / 3 | 0.06 | ok |
| projectile/orb/toon | pc | 61 | 2 / 3 | 0.01 | ok |
| shield/dome/toon | pc | 33 | 11 / 12 | 0.98 | ok |
| slash/arc/realistic | pc | 51 | 10 / 11 | 0.35 | ok |
| status/burn/toon | pc | 134 | 6 / 7 | 0.75 | ok |

- Worst against the pc budget (2000 particles, 16 draw calls, overdraw 6): particles 134 (7%), draw calls 11-12 (beam,
  shield; 75%), overdraw 1.04 (17%). Against the mobile budget (300 / 6 / 2) the one mobile-tier effect (coin) uses
  18 / 2 / 0.06.
- Overdraw here is the rig's own metric (`overdrawOf` in the harness: summed particle quad area over the frame area, at
  the peak-particle frame), so it is a proxy for fill, not a GPU counter.
- Unity numbers are not part of this report (Unity was not run; no Unity code touched).
- Draw calls are dominated by lights, meshes and ribbons, not particles: the three high-draw-call effects are the ones with
  mesh or ribbon emitters (beam, shield, slash).

## Web frame time, 100 simultaneous plays (this PC)

Hardware: NVIDIA GeForce RTX 4090 (Lovelace), driver 621.24, Windows 11, installed Chrome 158 headless, WebGPU backend
(not SwiftShader, not the WebGL2 fallback). `npm run bench:web` (`tools/render/src/bench.ts`).

Method: 100 `playFx` instances of one effect (default element, kind `tsl`) in one scene on `WebGPURenderer`, 512x512,
pixel ratio 1, all at the rig position (worst case for overdraw). Starts are staggered across the effect's duration and a
finished play is `reset()` (pooling), so 100 plays are alive during the whole measurement. 60 warm-up frames, then the
mean of 300 frames. Each frame = step all 100 instances (dt 1/60) + `render` + wait for `queue.onSubmittedWorkDone`; it
runs unpaced (not vsync-limited), so it is a cost per frame, not a frame rate.

| effect | mean frame ms | of it CPU (step + render call) | p95 ms | peak particles (100 plays) |
|---|---|---|---|---|
| pickup/coin/toon | 8.5 | 4.7 | 10.1 | 1212 |
| projectile/orb/toon | 12.1 | 8.3 | 13.6 | 2725 |
| environment_loop/torch/toon | 18.5 | 12.8 | 25.6 | 9682 |
| status/burn/toon | 27.5 | 20.8 | 34.9 | 13644 |
| beam/pillar/toon | 38.6 | 29.1 | 46.7 | 2701 |
| shield/dome/toon | 50.9 | 43.4 | 59.2 | 1845 |
| slash/arc/realistic | 52.3 | 40.8 | 66.1 | 2511 |

Reading (facts, no target set by the owner): 100 simultaneous plays cost 8.5 to 52 ms per frame; 4 of 7 effects stay
under 30 ms. The cost is mostly CPU: each `playFx` instance owns a `BatchedRenderer`, so 100 plays are 100 batch sets
and hundreds of draw calls (beam, shield and slash are the heaviest because they have the most draw calls per play), and
the particle simulation runs on the CPU. The GPU part (mean frame minus CPU) is 3.8 to 11.5 ms. 100 plays at once is a
stress case, not a typical scene; the number to compare against future runtime changes (e.g. sharing one batched renderer
between instances) is this table. Single run on one machine; run-to-run noise was not measured (guess: a few percent).

Mobile: no frame time was measured (no device). The mobile budget stays the proxy (300 particles, 6 draw calls, overdraw
2; guess).

## After shared batching (#130)

`createFx` now draws every play in one `FxBatch` (one quarks batched renderer per `Fx`; equal materials and meshes of
many plays share a batch). Same bench, same PC, same method; `--batching own` runs the old per-play batches on the new
code. Before = `main` at 7a4c253 (this report's run was 3f729e5).

| effect | before ms (main) | own ms / draw calls | shared ms / draw calls | shared CPU ms |
|---|---|---|---|---|
| beam/pillar/toon | 36.0 | 32.6 / 784 | 9.0 / 14 | 4.5 |
| environment_loop/torch/toon | 19.5 | 17.1 / 402 | 13.0 / 6 | 9.4 |
| pickup/coin/toon | 9.0 | 8.6 / 201 | 3.8 / 6 | 1.0 |
| projectile/orb/toon | 15.7 | 14.2 / 134 | 4.0 / 5 | 1.3 |
| shield/dome/toon | 67.7 | 51.7 / 602 | 8.9 / 8 | 4.5 |
| slash/arc/realistic | 66.1 | 52.1 / 438 | 8.3 / 16 | 4.3 |
| status/burn/toon | 30.0 | 27.2 / 401 | 15.9 / 5 | 12.6 |

- Profile before (shield, Chrome CPU profile): 67% of the time in `renderer.render`: per-batch instance buffer uploads
  (`updateAttribute`, 25% self) and node material builds for ~1100 batch materials (16%); the particle step was 8%.
- Profile after (status/burn, the slowest): about half is the quarks particle simulation (behaviours, noise), 17% the
  batch buffer fill; rendering is no longer the top cost.
- Draw calls are WebGPURenderer `info.render.drawCalls` of the last frame (output pass included).
- Run-to-run noise is large on this PC (main shield: 50.9 ms in the run above, 52.0 and 67.7 ms in two runs today); single runs.
