# Stage 1 — Compiler and Runtimes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
> Execution starts after the stage 0 owner look (card #24, stage 0 T11).

**Goal:** FXIR v1 with a material node set compiled to TSL, GLSL and URP HLSL, both runtimes with a usable public API
(`Fx.Play/Status/Loop`, `fx.play/loop/status`), 10 reference effects that pass parity, and thresholds and budgets
measured (still labelled guess).

**Architecture:** Everything that can be pure stays pure. `spec` owns FXIR v1, the shared semantics (clock, motion,
shake, textures, meshes, tint, id suggestions) and the vectors that pin them. A new workspace `compiler` holds one
expression IR for material nodes; from it come a CPU reference evaluator, the TSL node builder for three.js
`WebGPURenderer`, the GLSL builder for the classic three.js `WebGLRenderer` and one generated URP uber-shader for Unity. Effects pick nodes per material; a pure `planMaterial` turns a material into
keywords and parameters, the same in TS and C#, so no per-effect shader is ever generated. The C# `Tavlei.Fx.Core`
assembly ports every rule against the same vectors with `dotnet test`; `Tavlei.Fx` (Unity) stays a thin adapter.

**Tech Stack:** as stage 0 (Node 22, npm workspaces, TypeScript 5.9, vitest, zod 4, three 0.187 + three.quarks 0.18,
Playwright Chromium, .NET 10 + xUnit, Unity 6000.3.26f1 URP). New, pinned exactly at first use: `@gltf-transform/core`
(MIT, glTF → mesh JSON at build time), `tsup` (web package build), `vite` (fresh-project example only).

**Spec:** `docs/superpowers/specs/2026-12-04-tavlei-fx-design.md`; roadmap stage 1
`docs/superpowers/plans/2026-12-04-tavlei-fx-roadmap.md`; agent DX `docs/discoverability/2026-12-discoverability-plan.md`
(T6 errors, T7 id types); style guides `docs/style/{toon,realistic,critic-rubric}.md`.

## Global Constraints
- Everything in the stage 0 Global Constraints still holds (units, colours sRGB → linear, coordinates `(x, y, -z)` in
  Unity, render rig, stepping protocol 1/60 s, determinism, silent windowless runs, no Claude co-author lines).
- FXIR version `"1.0"`. Stage 0's `"0.1"` is not read by v1 runtimes; the one v0 effect is migrated in T1.
- Effect id `<role>/<variant>`; short form `role/variant:element`; files `effects/<role>/<variant>/<style>.fx.ts`.
- Phase names = the 12 taxonomy phases in `taxonomy/lifecycle.yaml`; `taxonomy.lifecycle` (`one_shot | loop |
  compound`) decides the clock and the API call (`play` / `loop` / `status`).
- No sound: events and callbacks only (`hit`, phase enter, `done`, `hitstop`).
- Gameplay is minimal and the same in both engines: straight / arc / homing travel with a fixed travel time; `hit` at
  `impact.start`; no physics collision for gameplay. Statuses: duration; re-apply extends.
- Parity reference is three.js on the classic `WebGLRenderer`, as in stage 0 (`tools/render/src/harness.ts`), so stage 0
  numbers stay comparable. `WebGPURenderer` is checked against it, not the other way round. Unity renders in batches (one Unity launch renders many effects).
- Unity: at most **2 Unity processes** at a time for this stage; each Unity task's worktree holds its own `Library/`
  (~5 GB) and is removed after merge. Agents stop below 5 GB free disk.
- Generated files (`*.g.cs`, `runtimes/*/…/generated/**`, `runtimes/unity/Shaders/TavleiFxParticle.shader`, package
  copies of effects and textures) are never hand-edited; `npm run fx:check` fails when any is stale.
- Every number the owner did not set is a **guess** and says so in code comments and JSON (`"status": "guess"`):
  parity thresholds, budgets, pool size, pixel tolerances.
- Texture files used by effects carry a sibling `.provenance.json` (build error otherwise).
- Errors for agents: one line "what is wrong", one line "what to do", English, e.g.
  `unknown effect "projectil/orb". Did you mean "projectile/orb"?` / `Search: npx tavlei-fx search "<phrase>"`.

## Decisions taken here (Claude; the owner may overrule)
1. **Material nodes are a fixed-order stack, not a free graph:** `flipbook → distortion → (sample base) → noise → ramp
   → dissolve → fresnel → soft → emissive`, each at most once. One uber-shader per engine covers every combination.
   Agents author effects without regenerating shaders.
2. **Travel time is authored, not speed-based.** Homing re-aims at the live target each step and still arrives at
   `travel.end`; `hit` stays at `impact.start`.
3. **Status re-apply sets the remaining time to `max(remaining, seconds)`** and fires a proc.
4. **Tint fallback:** an element with no override in the effect gets every emitter gradient recoloured by luminance onto
   the element's 5-stop ramp (`ramp_realistic` for style `realistic`).
5. **`EffectId` types list authored effects only** (what can play), not every catalog cell.
6. **Hitstop and camera shake are opt-in:** the library calls `OnHitstop(seconds)` and shakes only a camera the game
   registers. Parity renders ignore both; their maths is pinned by vectors.
7. **glTF meshes are converted at build time** to `.mesh.json` (positions, normals, uvs, indices), so neither runtime
   needs a glTF loader.
8. **Pools never steal an instance whose `hit` has not fired** (gameplay damage hangs on it); past the cap they allocate.
9. **Distortion v1 warps the effect's own texture UVs** (no screen-space refraction yet).
10. Lit parity renders get a ground disc only when the effect has lights.
11. **Both three.js renderers are supported (Claude, 05.12; the owner may overrule).** Most three.js and
    react-three-fiber projects, and most code agents write, use the classic `WebGLRenderer`; three.quarks renders
    natively there. So the compiler has a third target, `emit-glsl`, from the same expression IR, and `createFx` takes
    either renderer and picks GLSL or TSL by renderer type. The parity reference stays the stage 0 `WebGLRenderer`.
    **Fallback:** if the T3 spike shows quarks cannot carry per-particle data into TSL, the WebGPU path may ship after
    launch; GLSL on `WebGLRenderer` is then the launch path (and `createFx` with a `WebGPURenderer` says so in one line).
12. **Owner gaps taken as Claude's calls (05.12; the owner may overrule):** mobile perf is proxy numbers only, labelled
    guess (no device); calibration runs on 10 effects now, the final calibration on 20 is stage 2; travel time stays
    fixed (Decision 2); realistic `explosion/small` waits on the owner's verdict on the Blender atlases and is the only
    effect that does (T19).

## Review Focus
1. **The target dies mid-flight** (Transform destroyed / Object3D removed while a homing projectile travels) → the
   projectile flies to the last known position, `hit` fires once, no exception. (T8 and T15 tests.)
2. **Status and loop lifecycle edges:** re-apply before expiry extends without a second overlay; `Stop()` during the
   intro jumps to the outro; `Stop()` twice is a no-op; the unit is destroyed → the status ends silently.
   (T5 vectors; T14 and T15 tests.)
3. **Element typos vs. untinted elements:** `"fyre"` → error with `Did you mean "fire"?`; a real taxonomy element the
   effect does not override (`poison` on `projectile/orb`) → tint fallback, never an error. (T2, T14, T15.)
4. **Rapid fire:** 100 `play` calls of one effect in one frame → 100 `hit` callbacks, none lost to pooling, pool
   retains ≤ cap afterwards. (T10, T14, T15.)
5. **Missing capabilities:** no WebGPU → WebGL2 backend with one console line; URP depth texture off → soft particles
   degrade to no fade with one warning; URP missing → error naming the package to install. (T3, T13, T14, T15.)
6. **Two renderers, one look:** the same effect renders on the classic `WebGLRenderer` and on `WebGPURenderer`, and
   parity holds between them (guess thresholds). (T3 hooks, T9 per-node quads on both, T14 same-effect test.)

## File Structure
```
spec/src/fxir.ts                 FXIR v1 (replaces v0 types)            spec/src/material.ts  material stack schema
spec/src/palettes.ts             element ramps, tintGradient            spec/src/suggest.ts   suggestIds, notFound
spec/src/semantics/clock.ts      lifecycle clock, events, proc, status  semantics/motion.ts   + homing
spec/src/semantics/shake.ts      shakeOffset, mulberry32                semantics/textures.ts + spark, noise
spec/src/semantics/meshes.ts     procedural ring/cone/crescent/dome/quad
spec/src/publish.ts              generated runtime data (ids, palettes, effect/texture/mesh copies)
spec/test-vectors/{semantics-v1,tint,suggest,meshes,shake}.json
compiler/                        @tavlei-fx/compiler: src/{ir,nodes,eval,emit-tsl,emit-glsl,emit-hlsl,plan}.ts,
                                 test/golden/, test-vectors/{nodes,plans}.json, bin/{gen-shaders,gen-glsl}.ts
tools/meshes/gltf-to-mesh.ts     glTF → .mesh.json
tools/budget/                    budgets.json (guess), src/budget.ts
runtimes/web/src/                renderer.ts, material.ts (TSL + GLSL), modules/*.ts, clock-driver.ts, api.ts,
                                 registry.ts, generated/{ids,palettes,effects,tfx-nodes,tfx-glsl}.ts
runtimes/unity/Runtime/Core/     + Clock.cs, Shake.cs, Meshes.cs, Tint.cs, Suggest.cs, Registry.cs, Pool.cs,
                                 StatusBook.cs, MaterialPlanner.cs, Generated/{FxIds,Palettes}.g.cs
runtimes/unity/Runtime/Unity/    + Fx.cs, FxDriver.cs, FxPlay.cs, Modules/*.cs, FxMaterials.cs, FxMeshes.cs,
                                 Resources/TavleiFx/{Effects,Textures,Meshes}/ (generated copies)
runtimes/unity/Shaders/TavleiFxParticle.shader  (generated)
runtimes/unity/Editor/           Tavlei.Fx.Editor.asmdef, EffectBrowser.cs, PrefabBaker.cs
runtimes/unity-testbed/Assets/   Editor/RenderCli.cs (batch), Tests/EditMode/*
examples/vite/                   fresh Vite project (smoke test)
scripts/fresh-unity-project      creates a temp Unity project with the package and runs a test in it
effects/<10 roles>/…             reference effects
```

---

### Task 1: FXIR v1 schema and material stack schema (`lane:no-unity`)

**Files:** Modify `spec/src/fxir.ts`, `spec/src/validate.ts`, `spec/src/dsl.ts`, `spec/src/taxonomy.ts`
(`checkTaxonomyRefs` also checks phase names against `taxonomy/lifecycle.yaml` phases), `spec/fxir.schema.json`,
`effects/projectile/orb/toon.fx.ts` (+ `.fx.json`: `charge` → `anticipation`, `fxir: '1.0'`). Create
`spec/src/material.ts`, `spec/test/fxir-v1.test.ts`, `spec/test/fixtures/{loop-min,compound-min,mesh-min}.json`.
Update `runtimes/web` and `runtimes/unity` Core only as far as needed to keep them green on the migrated orb
(phase rename; full v1 support comes in T7/T8).

**Interfaces — Produces** (exported from `spec`; v0 fields not listed keep their v0 meaning):
```ts
type PhaseName = 'telegraph'|'anticipation'|'release'|'travel'|'impact'|'hold'|'linger'|'dissipation'
               | 'intro'|'loop'|'outro'|'proc';
type Lifecycle = 'one_shot' | 'loop' | 'compound';
type Motion = { kind: 'none' } | { kind: 'straight' } | { kind: 'arc'; height: number }
            | { kind: 'homing'; height?: number };
type ProceduralTexture = 'soft_circle' | 'ring' | 'spark' | 'noise';
type TextureRef = ProceduralTexture | { file: string };          // repo-relative under textures/, needs .provenance.json
type ProceduralMesh =
  | { procedural: 'quad' }
  | { procedural: 'ring'; inner: number; outer: number; segments: number }
  | { procedural: 'cone'; radiusBottom: number; radiusTop: number; height: number; segments: number }
  | { procedural: 'crescent'; radius: number; width: number; arc: number; segments: number }   // arc in degrees
  | { procedural: 'dome'; radius: number; segments: number };
type MeshRef = ProceduralMesh | { file: string };                 // repo-relative .mesh.json (T5 converter)
type Emitter = {
  id: string; phase?: PhaseName;                 // required unless sub
  sub?: boolean;                                  // emits only through a parent's subEmitters
  anchor: 'source' | 'projectile' | 'target'; aim?: boolean;      // aim: local +X yawed toward (to - from)
  loop: boolean; maxParticles: number; lifetime: Range; speed: Range; size: Range;
  rotation?: Range; rotation3d?: [Range, Range, Range];           // degrees; mesh mode only
  rate: number; bursts: { time: number; count: number }[];
  shape: Shape; space: 'local' | 'world';
  colorOverLifetime: Gradient; sizeOverLifetime?: Curve; velocity?: Vec3; gravity?: number;
  textureSheet?: { cols: number; rows: number; frames?: number; mode: 'lifetime' | 'fps'; fps?: number;
                   cycles?: number; startFrame?: Range };
  noise?: { strength: number; frequency: number; scrollSpeed: number; octaves: 1 | 2 | 3 | 4 };
  collision?: { plane: 'ground'; bounce: number; dampen: number; lifetimeLoss: number };   // world y = 0; 0..1 each
  trail?: { lifetime: number; width: Curve; colorOverTrail: Gradient; minVertexDistance: number }; // lifetime 0..1 ratio
  subEmitters?: { trigger: 'birth' | 'death'; emitter: string }[];
  render: { mode: 'billboard' | 'stretched' | 'horizontal' | 'mesh'; stretch?: number; mesh?: MeshRef;
            texture: TextureRef; blend: 'additive' | 'alpha' | 'premultiplied'; intensity: number;
            material?: string };                                   // key into Fxir.materials
};
type Light = { id: string; anchor: Emitter['anchor']; phase: PhaseName; color: string | 'element';
               intensity: Curve; range: number };                  // intensity curve over the phase, 0..1 time
type Shake = { phase: PhaseName; amplitude: number; frequency: number; seconds: number };
type Fxir = {
  fxir: '1.0'; id; style; taxonomy: { role; attach: string[]; lifecycle: Lifecycle; intensity; perf };
  duration; seed; phases: Phase[]; motion: Motion; defaultElement; elements; emitters: Emitter[];
  materials?: Record<string, MaterialStack>; lights?: Light[];
  feel?: { shake?: Shake[]; hitstop?: { seconds: number } };
};
// spec/src/material.ts
type MaterialNode =
  | { node: 'flipbook'; blend: boolean }                                   // needs emitter.textureSheet
  | { node: 'distortion'; strength: number; scale: number; scroll: [number, number] }
  | { node: 'noise'; scale: number; scroll: [number, number]; octaves: 1 | 2 | 3 | 4; seed: number }
  | { node: 'ramp'; input: 'mask' | 'alpha' | 'luma'; gradient: Gradient | 'element' }
  | { node: 'dissolve'; from: number; to: number; edge: number; edgeColor: string }  // threshold over particle age
  | { node: 'fresnel'; power: number; bias: number }
  | { node: 'soft'; distance: number }
  | { node: 'emissive'; intensity: number };
type MaterialStack = { nodes: MaterialNode[] };
const NODE_ORDER = ['flipbook','distortion','noise','ramp','dissolve','fresnel','soft','emissive'] as const;
```
Cross-field rules (each a path-named error): phases ascending and non-overlapping except `proc`, which must start at 0;
`one_shot` has no `intro|loop|outro|proc`; `loop` has a `loop` phase and no `proc`/`impact`; `compound` has `loop` and
`proc`; non-`sub` emitters need `phase`, `sub` emitters must not have one and must be referenced by some
`subEmitters` entry; sub-emitter chains are one level deep; `render.mode: 'mesh'` needs `mesh`; `render.material` exists
in `materials`; nodes appear in `NODE_ORDER`, each at most once; `ramp.input: 'mask'` and `dissolve` need `noise`
earlier; `flipbook` needs the emitter to have `textureSheet`; `rotation3d` only with mesh mode; gradients ≤ 8 keys
(Unity limit, now a schema rule instead of a Unity-only error); a `{ file }` texture or mesh exists and has a sibling
`.provenance.json` (checked in `buildEffects`, not in the pure schema).

- [ ] **Step 1: Failing tests** in `spec/test/fxir-v1.test.ts`: `validates loop-min, compound-min, mesh-min`;
  `rejects v0 file with a message naming fxir "0.1" and "1.0"`; `rejects proc not starting at 0`;
  `rejects one_shot with a loop phase`; `rejects sub emitter with a phase`; `rejects unreferenced sub emitter`;
  `rejects nested sub emitter`; `rejects nodes out of order (message lists NODE_ORDER)`; `rejects dissolve without noise`;
  `rejects flipbook without textureSheet`; `rejects gradient with 9 keys (path names the emitter)`;
  `rejects unknown material key`; `buildEffects rejects file texture without provenance`;
  `rejects phase "charge" with suggestion "anticipation"` (taxonomy check, uses the phase synonyms);
  `exported schema equals z.toJSONSchema(FxirSchema)`.
- [ ] **Step 2:** `npx vitest run spec/test/fxir-v1.test.ts` → FAIL.
- [ ] **Step 3:** Implement; migrate the orb; `npm run fx:build`; `npm run schema:export -w @tavlei-fx/spec`.
- [ ] **Step 4:** `scripts/check` → green (v0 tests updated to v1 where they asserted v0 shapes; list each changed
  assertion in the PR body).
- [ ] **Step 5:** Commit `feat(spec): FXIR v1 schema and material stack`.

### Task 2: Palettes, tint fallback, id suggestions and generated runtime data (`lane:no-unity`)

**Files:** Create `spec/src/palettes.ts`, `spec/src/suggest.ts`, `spec/src/publish.ts`,
`spec/test-vectors/{tint,suggest}.json`, `spec/test/{palettes,suggest,publish}.test.ts`. Modify
`spec/src/search/index.ts` (`suggest` reuses `suggestIds`), `spec/src/build.ts` (`buildEffects` then `publish`),
`spec/bin/fx-build.ts` (`--check` also compares published files).

**Interfaces — Produces:**
```ts
type ElementRamp = { ramp: string[]; rampRealistic?: string[] };    // 5 sRGB stops, dark → hot (taxonomy/element.yaml)
function loadPalettes(tax: Taxonomy): Record<string, ElementRamp>;
function rampFor(p: Record<string, ElementRamp>, element: string, style: string): string[];
function tintGradient(g: Gradient, ramp: string[]): Gradient;
function suggestIds(unknown: string, known: readonly string[]): string[];   // stage 0 `suggest` rule, ≤ 3 results
function notFound(kind: 'effect' | 'element' | 'style', got: string, known: readonly string[]): string;
function publish(rootDir: string, outRoot?: string): { written: string[] };
```
`tintGradient`: per key, linear relative luminance `L`; `u = (L − Lmin)/(Lmax − Lmin)` over the gradient's keys
(`u = 1` for all keys when `Lmax − Lmin < 1e-6`); position `p = 4u` on the ramp, interpolate the two neighbouring stops
in linear space, back to sRGB, round to `#rrggbb`; alpha and `t` unchanged.
`notFound` text: `unknown <kind> "<got>". Did you mean "<s1>"?` (or `Known: a, b, c` when there is no suggestion)
`\nSearch: npx tavlei-fx search "<got>"` (the search line only for `effect`).
`publish` writes, sorted and byte-stable: `runtimes/web/src/generated/{ids,palettes,effects}.ts`
(`export type EffectId = 'projectile/orb' | …; export type Element = …; export type Style = …;` from authored effects
and the taxonomy), `runtimes/unity/Runtime/Core/Generated/{FxIds,Palettes}.g.cs` (`FxIds.Projectile.Orb =
"projectile/orb"`, `FxIds.All`), and copies of every effect JSON, every referenced texture (with provenance) and mesh
to `runtimes/unity/Runtime/Resources/TavleiFx/{Effects,Textures,Meshes}/…` and `runtimes/web/assets/…`.

- [ ] **Step 1: Failing tests:** `tint.json` vectors (fire ramp on the orb's ice gradient; flat gradient; single key);
  `suggest.json` vectors (`projectil/orb` → `projectile/orb`; `orb` → `projectile/orb`; `fyre` against elements →
  `fire`; `zzzz` → `[]`); `notFound text matches exactly`; `loadPalettes reads all 20 elements, fire has
  rampRealistic`; `publish is byte-stable across two runs`; `fx:check fails when a published copy is edited`
  (negative control); `tsc rejects an unknown EffectId` (a `// @ts-expect-error` fixture compiled by `tsc --noEmit`).
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS; `scripts/check` green.
- [ ] **Step 5:** Commit `feat(spec): palettes, tint fallback, id suggestions, generated runtime data`.

### Task 3: Renderers (WebGPU and classic WebGL) and the particle material hooks (`lane:no-unity`, spike first)

**Files:** Create `runtimes/web/src/renderer.ts`, `runtimes/web/src/material-hook.ts`,
`runtimes/web/test/renderer.test.ts`, `docs/reports/2026-12-webgpu-spike.md`. Modify `tools/render/src/harness.ts`
(new option `renderer: 'webgl' | 'webgpu'`, default `'webgl'` = the stage 0 `WebGLRenderer`, unchanged; `'webgpu'` uses
`WebGPURenderer` with `forceWebGL: true` under SwiftShader), `runtimes/web/src/effect.ts`.

**Interfaces — Produces:**
```ts
function createRenderer(canvas: HTMLCanvasElement, o?: { backend?: 'auto' | 'webgpu' | 'webgl2' })
  : Promise<import('three/webgpu').WebGPURenderer>;      // 'auto': WebGPU, else WebGL2 backend + one console.info line
type FxRenderer = THREE.WebGLRenderer | import('three/webgpu').WebGPURenderer;
function rendererKind(r: FxRenderer): 'glsl' | 'tsl';    // picks the material path by renderer type
type ParticleInputs = { uv: Node; uv2: Node; frameBlend: Node; color: Node; age: Node; ndotv: Node; depthFade: Node };
function particleNodeMaterial(build: (inp: ParticleInputs) => { color: Node; alpha: Node },
                              blend: 'additive' | 'alpha' | 'premultiplied'): THREE.Material;          // WebGPURenderer
function particleShaderMaterial(glsl: { vertexExtra: string; fragment: string; uniforms: Record<string, unknown> },
                                blend: 'additive' | 'alpha' | 'premultiplied'): THREE.ShaderMaterial; // WebGLRenderer, quarks-compatible
```
- [ ] **Step 1: Spike (time-boxed, 1 agent-day guess):** find how a node/shader material reaches per-particle `color`,
  `uv`, normalised `age`, flipbook `uv2`/`frameBlend` inside three.quarks 0.18's `BatchedRenderer`, on both renderers:
  (a) classic `WebGLRenderer` with a quarks-compatible `ShaderMaterial` (GLSL, the launch-critical path, quarks is native
  there); (b) TSL on `WebGPURenderer`. Write the findings and the chosen hooks in the report. **Fallback:** if quarks
  cannot carry per-particle data into TSL, the WebGPU path ships after launch and GLSL on `WebGLRenderer` is the launch
  path (Decision 11); the report lists the options for WebGPU (patch quarks, fork, own instanced renderer per spec
  risk §9) as a post-launch card, and T3 finishes with the GLSL hook only. If quarks cannot carry them in GLSL either,
  the task stops for an orchestrator ruling. `ParticleInputs` stays the contract either way.
- [ ] **Step 2: Failing tests:** `particleNodeMaterial outputs vertex colour × texture on a quarks system` (render
  harness: one red particle → centre pixel red within 4/255, tolerance a guess); `age reaches the material` (material
  outputs `age` as grey; two captures at 25 % and 75 % of lifetime differ by > 100/255);
  `stage 0 orb renders identical bytes twice and differs for seed 2` (determinism holds on both renderers);
  `particleShaderMaterial outputs vertex colour × texture on a quarks system under WebGLRenderer`
  (same pixel check) and `age reaches the GLSL material` (same two captures); `rendererKind returns 'glsl' for
  WebGLRenderer and 'tsl' for WebGPURenderer`; `backend 'auto' without navigator.gpu logs one line and uses WebGL2`.
  (Skipped with a recorded note when the spike's fallback applies: the TSL tests.)
- [ ] **Step 3:** Implement. **Step 4:** Run → PASS; regenerate `docs/reports/2026-12-stage0/web-*` sheets with the
  default harness (still `WebGLRenderer`; must be byte-identical to stage 0) and attach before/after in the PR; render
  the orb once with `renderer: 'webgpu'` and put the parity metrics against the `WebGLRenderer` render in the PR.
- [ ] **Step 5:** Commit `feat(web): both renderers, WebGPU with WebGL2 fallback, TSL and GLSL particle material hooks`.

### Task 4: Unity testbed v1: batch render, depth texture, fresh-project script (`lane:unity`)

**Files:** Modify `runtimes/unity-testbed/Assets/Editor/RenderCli.cs`, `Assets/Settings/URP.asset`
(Depth Texture and Opaque Texture on), `scripts/check` (mode `unity-render <list.json> <outRoot>`). Create
`scripts/fresh-unity-project`, `Assets/Tests/EditMode/BatchRenderTests.cs`.

**Interfaces — Produces:** `RenderCli.RunBatch()` — args `-batch <list.json>`; list =
`[{ "fx": "<path>", "element": "fire", "seed": 1, "out": "<dir>" }]`; per item writes `frame_NN.png`,
`events.json` (`[{ "kind": "hit", "step": 66 }, …]`, step index of each event) and `counts.json`
(`{ "frames": [{ "particles": n, "systems": n }] }`). `scripts/fresh-unity-project <dir> <testFile.cs>`: creates a
project in batchmode, adds `"com.tavlei.fx": "file:<abs path to runtimes/unity>"` and URP, copies the test file into
`Assets/Tests/`, runs EditMode tests, prints the result line, deletes the project unless `--keep`.

- [ ] **Step 1: Failing EditMode tests:** `batch of two items renders both dirs`; `events.json records hit at step 66
  for the orb` (1.1 s at 1/60, rounded down to whole steps); `URP asset has depth texture on`.
- [ ] **Step 2:** `scripts/check unity` → FAIL. **Step 3:** Implement.
- [ ] **Step 4:** Tests PASS; `scripts/fresh-unity-project` with a trivial test (`Assert.Pass()`) prints `passed=1`.
- [ ] **Step 5:** Commit `feat(unity): batch render, events and counts, fresh-project script`. Close Unity.

### Task 5: Shared semantics v1 with vectors (`lane:no-unity`)

**Files:** Create `spec/src/semantics/{clock,shake,meshes}.ts`, `spec/test-vectors/{semantics-v1,meshes,shake}.json`,
`spec/test/semantics-v1.test.ts`, `tools/meshes/gltf-to-mesh.ts` (+ test). Modify `spec/src/semantics/{motion,
textures,timeline}.ts`.

**Interfaces — Produces:**
```ts
type FxEvent = { kind: 'phase'; phase: PhaseName } | { kind: 'hit' } | { kind: 'hitstop'; seconds: number }
             | { kind: 'shake'; index: number } | { kind: 'done' };
type ClockState = { t: number; proc: number | null; stopping: boolean; done: boolean };
function startClock(fx: Fxir): { s: ClockState; events: FxEvent[] };     // enters the first phase; compound: proc at 0
function advanceClock(fx: Fxir, s: ClockState, dt: number): { s: ClockState; events: FxEvent[] };
function requestStop(fx: Fxir, s: ClockState): ClockState;               // loop/compound → outro.start (or done)
function triggerProc(fx: Fxir, s: ClockState): ClockState;               // compound only; restarts proc time at 0
function phaseActive(fx: Fxir, s: ClockState, phase: PhaseName): boolean;
type StatusState = { remaining: number };
function applyStatus(s: StatusState | null, seconds: number): { s: StatusState; started: boolean; proc: true };
function hitTime(fx: Fxir): number | null;                               // null when no impact phase (was: throw)
function anchorPosition(fx, anchor, from: Vec3, to: Vec3, t): Vec3;      // unchanged; homing = arc/straight on live `to`
function mulberry32(seed: number): () => number;
function shakeOffset(sh: Shake, tau: number, seed: number): Vec3;
function proceduralTexture(name: ProceduralTexture, size: number): Uint8Array;
function proceduralMesh(m: ProceduralMesh): MeshData;
type MeshData = { positions: number[]; normals: number[]; uvs: number[]; indices: number[] };
```
Rules: loop wrap — when `t` reaches `loop.end` and not `stopping`, `t −= loop.end − loop.start` and a `phase: loop`
event fires again; emitters in `loop` are not restarted. `requestStop` on `one_shot` is a no-op. `done` fires once at
`duration` (one_shot) or at the end of the outro. `hit` (+ `hitstop` when `feel.hitstop`) fires once when `t` crosses
`impact.start`. `shake` fires when its phase is entered.
`shakeOffset`: `u = tau / seconds` (≥ 1 → `[0,0,0]`), `env = (1 − u)²`, `r1, r2` = first two `mulberry32(seed)` values,
`x = A·env·sin(2π f tau + 2π r1)`, `y = A·env·sin(2π f 1.37 tau + 2π r2)`, `z = 0` (camera-local).
Textures: `spark a = clamp01(1 − |nx|)·clamp01(1 − 4|ny|)²` (streak along u); `noise` = tileable value noise,
period 8 cells, smoothstep bilinear between lattice values `ihash(i mod 8, j mod 8, 0)`, where
`ihash(x, y, seed)`: `h = (x·374761393 + y·668265263 + seed·2246822519) mod 2³²`, `h = (h ^ (h >>> 13))·1274126177
mod 2³²`, `h ^= h >>> 16`, result `h / 2³²` (32-bit unsigned maths; the shader nodes in T6 use the same hash).
Meshes lie in FXIR axes: `ring`, `crescent` in the XZ plane, normal +Y; `cone` and `dome` along +Y from y = 0;
`quad` in XY facing +Z; `crescent` spans `arc` degrees centred on +X with width tapering to 0 at both tips; uvs: u
around, v across (ring/crescent) or up (cone/dome).

- [ ] **Step 1: Failing tests** reading the vector files: clock sequences for a one-shot (orb), a loop (intro 0–0.3,
  loop 0.3–1.3, outro 1.3–1.8, stop requested at 2.0 s → outro at 2.0, done at 2.5), a compound (proc 0–0.4, re-proc at
  1.0), `requestStop during intro`, `stop twice`; status `apply 3 then apply 1 at 1 s → remaining 2`, `apply 1 then
  apply 3 → 3`; homing with `to` moving from `[2,1,0]` to `[2,1,2]` mid-travel arrives at `[2,1,2]` at `travel.end`;
  `zero distance homing has no NaN`; shake vectors at τ = 0, 0.05, `seconds` (→ zero); `spark`/`noise` byte vectors
  at fixed pixels; `noise tiles: column 0 equals column size` (period check); mesh vertex counts, bounds and two uvs
  per kind; `gltf-to-mesh` on a 1-triangle fixture glTF.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat(spec): lifecycle clock, homing, shake, textures and meshes v1 with vectors`.

### Task 6: Material compiler: expression IR, node library, CPU evaluator, TSL and HLSL (`lane:no-unity`; T6b adds GLSL beside it)

**Files:** Create workspace `compiler/` (`@tavlei-fx/compiler`): `src/{ir,nodes,eval,emit-tsl,emit-hlsl,plan}.ts`,
`bin/gen-shaders.ts`, `test/{ir,nodes,plan,golden}.test.ts`, `test/golden/<node>.{hlsl,tsl.ts}`,
`test-vectors/{nodes,plans}.json`. Generated outputs: `runtimes/web/src/generated/tfx-nodes.ts`,
`runtimes/unity/Shaders/TavleiFxParticle.shader`. Root scripts `shaders:gen`, and `fx:check` also checks both outputs.
**Split commit:** the first commit (`src/{ir,nodes,eval,plan}.ts` and their tests) is pushed early so T6b can start on
the IR while T6 writes the TSL and HLSL emitters.

**Interfaces — Produces:**
```ts
type Expr =                                     // a small typed expression language, float/vec2/vec3/vec4
  | { op: 'const'; v: number[] } | { op: 'input'; name: keyof ParticleInputs | 'time' }
  | { op: 'param'; name: string; type: 'float' | 'vec2' | 'vec4' } | { op: 'sample'; tex: 'base' | 'ramp'; uv: Expr }
  | { op: 'add'|'sub'|'mul'|'div'|'min'|'max'|'pow'|'step'|'dot'; a: Expr; b: Expr }
  | { op: 'saturate'|'abs'|'fract'|'floor'|'length'|'luma'; a: Expr } | { op: 'lerp'; a: Expr; b: Expr; t: Expr }
  | { op: 'smoothstep'; e0: Expr; e1: Expr; x: Expr } | { op: 'swizzle'; a: Expr; s: string }
  | { op: 'vec'; parts: Expr[] } | { op: 'valueNoise'; uv: Expr; octaves: Expr; seed: Expr };
type ShadeState = { uv: Expr; uv2: Expr; rgb: Expr; alpha: Expr; mask: Expr };
type NodeDef = { node: MaterialNode['node']; keyword: string; params: { name: string; type: 'float'|'vec2'|'vec4' }[];
                 apply(s: ShadeState): ShadeState };
const NODES: Record<MaterialNode['node'], NodeDef>;
function evalMaterial(stack: MaterialStack | undefined, inp: CpuInputs, tex: CpuTextures): [number, number, number, number];
function emitTsl(): string;           // whole tfx-nodes.ts: buildTfx(inp, params, keywords) → { color, alpha }
function emitHlsl(): string;          // whole TavleiFxParticle.shader
type MaterialPlan = { shader: 'Tavlei/FX/Particle'; blend: 'additive'|'alpha'|'premultiplied'; keywords: string[];
                      floats: Record<string, number>; vectors: Record<string, [number, number, number, number]>;
                      ramp: Uint8Array | null };      // 256×1 RGBA8 sRGB when a ramp node is present
function planMaterial(stack: MaterialStack | undefined, elementRamp: string[]): MaterialPlan;
```
Keywords `_TFX_FLIPBOOK … _TFX_EMISSIVE` (one per node); parameter names `_Tfx<Node><Param>` in PascalCase, e.g.
`_TfxNoiseScale`, `_TfxNoiseScroll` (vec4 xy), `_TfxDissolveFrom`, `_TfxDissolveEdgeColor` (vec4, linear). Base sample
is bilinear, clamp; noise and distortion use `valueNoise` (T5 hash, `repeat`). Node maths:
`distortion uv += (valueNoise(uv·scale + time·scroll) − 0.5)·strength`; `noise mask = fbm(uv·scale + time·scroll)`;
`ramp rgb = sample(ramp, (input, 0.5)).rgb`; `dissolve thr = lerp(from, to, age)`, `alpha *= step(thr, mask)`,
`rgb = lerp(rgb, edgeColor, 1 − smoothstep(thr, thr + edge, mask))`; `fresnel alpha *= bias + (1 − bias)·(1 − ndotv)^power`;
`soft alpha *= saturate(depthFade / distance)`; `emissive rgb *= intensity`; `flipbook (blend)` samples base at
`uv` and `uv2` and mixes by `frameBlend`. Blend `premultiplied`: `One, OneMinusSrcAlpha`.

- [ ] **Step 1: Failing tests:** per node, `golden HLSL and TSL snippet unchanged` (golden files written once by hand
  review, then locked); `evalMaterial` matches `nodes.json` per node at 5 sample inputs each (tolerance 1e-4);
  `planMaterial` matches `plans.json` (3 stacks incl. `ramp: 'element'` with the fire ramp); `generated files are
  current` (negative control: edit one char → fx:check fails); `valueNoise CPU equals the T5 noise texture bytes at
  lattice points`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement; `npm run shaders:gen`. **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat(compiler): material node IR, CPU evaluator, TSL and URP HLSL generation`.

### Task 6b: GLSL emitter for the classic `WebGLRenderer` (`lane:no-unity`, Opus; parallel with T6's emitters)

**Files:** Create `compiler/src/emit-glsl.ts`, `compiler/bin/gen-glsl.ts`, `compiler/test/glsl.test.ts`,
`compiler/test/golden/<node>.glsl`. Generated output: `runtimes/web/src/generated/tfx-glsl.ts`. Modify root script
`shaders:gen` (also runs `gen-glsl`) and `fx:check` (checks the GLSL output). Starts when T6's first commit
(IR, nodes, evaluator, plan) is merged or pushed; rebases on T6 for the scripts.

**Interfaces — Consumes:** T6 `Expr`, `NODES`, `MaterialPlan`. **Produces:**
```ts
function emitGlsl(): string;     // whole tfx-glsl.ts: GLSL ES 3.00 fragment + vertex chunks, one #define per keyword
                                 // (_TFX_FLIPBOOK … _TFX_EMISSIVE), uniform names `_Tfx<Node><Param>` as in the plan,
                                 // inputs from quarks' attributes/varyings (uv, uv2, frameBlend, color, age, ndotv, depthFade)
```
The emitter walks the same `Expr` tree as `emit-tsl` and `emit-hlsl` (no per-node special cases outside `NODES`); the T5
integer hash and `valueNoise` use 32-bit unsigned maths with `uint` in GLSL ES 3.00.

- [ ] **Step 1: Failing tests:** per node, `golden GLSL snippet unchanged` (written once by hand review, then locked);
  `every keyword combination compiles` (three.js `WebGLRenderer` under SwiftShader, no shader errors, 2⁸ combinations
  sampled by a fixed list of 12); `GLSL valueNoise equals the CPU evaluator at 8 lattice points` (quad render, ≤ 4/255,
  **guess**); `generated file is current` (negative control: edit one char → fx:check fails).
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement; `npm run shaders:gen`. **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat(compiler): GLSL emitter for the classic three.js renderer`.

### Task 7: C# Core v1: parser and semantics ports (`lane:no-unity`)

**Files:** Modify `runtimes/unity/Runtime/Core/{Fxir,FxirParser,Timeline,Motion,ProceduralTextures}.cs`. Create
`Runtime/Core/{Clock,Shake,Meshes,Tint,Suggest}.cs`, `Tests~/Core.Tests/{ClockTests,V1ParserTests,MeshTests,
TintTests,SuggestTests}.cs`.

**Interfaces — Produces** (namespace `Tavlei.Fx.Core`, mirroring T1/T2/T5 one to one):
```csharp
public sealed class FxirEffect { /* + Lifecycle, Materials, Lights, Feel; emitter + Sub, Aim, Rotation3d,
    TextureSheet, Noise, Collision, Trail, SubEmitters; render + Mesh, Texture (FxTextureRef), Material */ }
public struct ClockState { public double T; public double? Proc; public bool Stopping, Done; }
public static class Clock { Start, Advance(fx, s, dt, List<FxEvent> events), RequestStop, TriggerProc, PhaseActive }
public static class Status { public static (double remaining, bool started) Apply(double? remaining, double seconds); }
public static class Shake { public static (double x, double y, double z) Offset(FxShake sh, double tau, int seed); }
public static class Rng { public static Func<double> Mulberry32(int seed); }
public static class Meshes { public static MeshData Procedural(FxMeshRef m); public static MeshData FromJson(string json); }
public static class Tint { public static FxGradient Apply(FxGradient g, IReadOnlyList<string> ramp); }
public static class Suggest { public static string[] Ids(string unknown, IReadOnlyList<string> known);
                              public static string NotFound(string kind, string got, IReadOnlyList<string> known); }
```
- [ ] **Step 1: Failing tests** load `spec/test-vectors/{semantics-v1,meshes,shake,tint,suggest}.json` and assert every
  case (tolerance 1e-6; texture bytes exact); `V1ParserTests`: parses every `effects/**/*.fx.json`; `rejects fxir 0.1
  with the same message as TS`; unknown node → `FxirException` with path `materials.<k>.nodes[i].node`.
- [ ] **Step 2:** `dotnet test runtimes/unity/Tests~/Core.Tests` → FAIL. **Step 3:** Implement. **Step 4:** PASS.
- [ ] **Step 5:** Commit `feat(unity-core): FXIR v1 parser and shared semantics ports`.

### Task 8: Web runtime v1 modules (`lane:no-unity`)

**Files:** Create `runtimes/web/src/modules/{texture-sheet,noise,collision,trail,sub-emitters,mesh,lights}.ts`,
`runtimes/web/src/clock-driver.ts`, `runtimes/web/test/modules.test.ts`. Modify `runtimes/web/src/{effect,quarks-map,
textures}.ts`.

**Interfaces — Consumes:** T1 types, T3 renderers/hooks, T5 clock/meshes/textures. **Produces:**
```ts
type Target = Vec3 | THREE.Object3D;
type PlayOptions = { element?: string; from: Target; to: Target; seed?: number; palettes?: Record<string, ElementRamp> };
interface FxInstance {            // stage 0 + below
  readonly object: THREE.Object3D; readonly time: number; readonly done: boolean;
  step(dt: number): FxEvent[];    // returns the events of this step (also dispatched to listeners)
  on(kind: FxEvent['kind'], cb: (e: FxEvent) => void): FxInstance; onHit(cb: () => void): FxInstance;
  stop(): void; proc(): void;     // loop/compound only; one_shot: no-op
  lights(): THREE.PointLight[];   // effect lights, already parented to anchors
}
function playFx(fx: Fxir, opts: PlayOptions): FxInstance;
```
Mapping: `textureSheet` → quarks `FrameOverLife` + tile counts; `noise` → quarks `Noise` (strength → power); `collision`
→ custom behaviour (ground plane y = 0, bounce/dampen/lifetimeLoss, same formulas as Unity's planes collision:
reflect velocity, scale by `bounce`, multiply speed by `1 − dampen`, lifetime by `1 − lifetimeLoss`); `trail` → quarks
`RenderMode.Trail` with width/colour curves; `subEmitters` → `EmitSubParticleSystem` birth/death; `horizontal` →
`HorizontalBillBoard`; `mesh` → `RenderMode.Mesh` with `proceduralMesh` geometry; `{file}` textures load from
`runtimes/web/assets` via `new URL(…, import.meta.url)`; `aim` yaws the emitter object toward `to`; lights are
`PointLight`s with intensity from the curve over their phase. Element without override → `tintGradient` with
`rampFor(element, fx.style)`; unknown element → `notFound('element', …, all taxonomy elements)`.
Homing reads the live position of an `Object3D` target each step; if the target is removed from the scene, the last
known position is kept (Review Focus 1); straight/arc freeze `to` at play time.

- [ ] **Step 1: Failing tests** (Node, no GL context): one test per module checking the quarks object it builds
  (e.g. `textureSheet 8×8 lifetime → FrameOverLife over 64 frames`); `collision bounce: particle dropped from y=1 with
  bounce 0.5 has y ≥ 0 at every step and a positive vy after contact`; `loop effect: stop() → outro emitters active,
  done after outro`; `compound: proc() restarts proc emitters`; `homing to a moved Object3D ends at its new position`;
  `target removed mid-flight → hit fires once, last position used`; `element poison on the orb tints, no error`;
  `element "fyre" → Did you mean "fire"`; `events order for the orb: phase anticipation, phase travel, phase impact,
  hit, phase linger, done`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat(web): FXIR v1 modules, lifecycle clock, homing, lights, tint fallback`.

### Task 9: Web materials on TSL and GLSL, per-node quad tests on both renderers (`lane:no-unity`)

**Files:** Create `runtimes/web/src/material.ts`, `tools/render/src/quad-harness.ts`,
`tools/render/test/nodes.test.ts`. Modify `runtimes/web/src/quarks-map.ts` (use the plan when `render.material` is set;
otherwise the stage 0 look through the same uber path with no keywords; GLSL material on `WebGLRenderer`, TSL on
`WebGPURenderer`, chosen by `rendererKind`).

**Interfaces — Consumes:** T3 `particleNodeMaterial`, `particleShaderMaterial`, `rendererKind`, T6 `planMaterial`,
`buildTfx` (generated, TSL), T6b `tfx-glsl.ts` (generated, GLSL). **Produces:**
`materialFor(plan: MaterialPlan, base: THREE.Texture, kind: 'glsl' | 'tsl'): THREE.Material` (cached by plan JSON +
texture id + kind); `renderNodeQuad(stack, inputs, renderer: 'webgl' | 'webgpu', size = 64): Promise<Uint8Array>` (test
helper: full-screen quad, `age`/`time` as uniforms, uv across pixels).

- [ ] **Step 1: Failing tests:** for each node, quad render vs `evalMaterial` at 8 fixed pixels on **both** renderers
  (`WebGLRenderer` with GLSL, `WebGPURenderer` with TSL), ≤ 4/255 per channel
  (**guess**, recorded in `compiler/test-vectors/nodes.json` as `"tolerance": { "status": "guess", "webgl": 4, "webgpu": 4 }`);
  `the two renderers agree per node` (same 8 pixels, ≤ 4/255 between them);
  `soft without a depth texture → alpha unchanged and one console.warn` (both renderers); `no-material emitter renders
  the same bytes as before this task` (orb, frame 6, `WebGLRenderer`). If T3's fallback applies, the TSL half is
  skipped with a recorded note.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat(web): GLSL and TSL particle materials from material plans`.

### Task 10: C# Core API logic: registry, pool, statuses, material planner (`lane:no-unity`)

**Files:** Create `runtimes/unity/Runtime/Core/{Registry,Pool,StatusBook,MaterialPlanner,EffectRef}.cs`,
`Tests~/Core.Tests/{RegistryTests,PoolTests,StatusBookTests,MaterialPlannerTests}.cs`.

**Interfaces — Produces** (namespace `Tavlei.Fx.Core`):
```csharp
public readonly struct EffectRef { public readonly string Id, Element; public static EffectRef Parse(string idOrShort); }
public sealed class FxNotFoundException : Exception { public IReadOnlyList<string> Suggestions { get; } }
public sealed class FxRegistry {
  public FxRegistry(IReadOnlyList<string> keys /* "role/variant/style" */, Func<string, string> loadJson);
  public FxirEffect Get(string id, string style = null);   // style null → "toon", else the first of the effect's styles
  public IReadOnlyList<string> Styles(string id);
}
public sealed class FxPool<T> where T : class {
  public FxPool(int retainPerKey);                            // 8 per key — guess
  public T Rent(string key, Func<T> create); public void Return(string key, T item); public int Retained(string key);
}
public sealed class StatusBook<TTarget> where TTarget : class {
  public StatusChange Apply(TTarget target, string id, double seconds);   // Started | Extended (fires proc)
  public IReadOnlyList<(TTarget target, string id)> Tick(double dt);      // expired → caller stops the loop
  public void Remove(TTarget target, string id); public double Remaining(TTarget target, string id);
}
public enum StatusChange { Started, Extended }
public sealed class MaterialPlan { public string Shader, Blend; public List<string> Keywords;
  public Dictionary<string, float> Floats; public Dictionary<string, float[]> Vectors; public byte[] Ramp; }
public static class MaterialPlanner { public static MaterialPlan Plan(FxMaterialStack stack, IReadOnlyList<string> ramp); }
```
Errors use `Suggest.NotFound` (same text as TS). The pool never hands out an item still rented (Decision 8).

- [ ] **Step 1: Failing tests:** `Get("projectil/orb")` → message equals the TS `notFound` vector; `Parse("projectile/orb:fire")`;
  `Styles` order; pool: `rent 100 without return → 100 distinct items`, `return 100 → Retained == 8`;
  status: the T5 status vectors through `StatusBook`; `MaterialPlanner` matches `compiler/test-vectors/plans.json`
  byte for byte (ramp bytes included).
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat(unity-core): registry, pool, status book, material planner`.

### Task 11: Render and parity tooling v1, perf metrics (`lane:no-unity`)

**Files:** Modify `spec/render-rig.json` (add `"point": [0, 1, 0]`, `"ground": { "y": 0, "radius": 4,
"color": "#3a3a40", "whenLit": true }`), `tools/render/src/{harness,render,cli}.ts`, `tools/parity/src/{compare,cli}.ts`.
Create `tools/render/src/all.ts` (`npm run render:all`), `tools/parity/src/{batch,calibrate}.ts`, `tools/budget/
{budgets.json,src/budget.ts,test/budget.test.ts}`, tests beside each.

**Interfaces — Produces:**
- Rig v1: `one_shot` uses from/to as stage 0; `loop` plays at `point` (from = to = point) and requests stop when the
  clock first reaches `loop.end`; `compound` plays at `point`, proc at t = 0, stop at `loop.end`. Frames stay 12 over
  `duration`.
- `npm run render:all -- --engine web [--renderer webgl|webgpu] --out out/ref [--only <id>]` (default `webgl`, the
  reference) renders every authored style variant for its
  `defaultElement`, each override element and one tint-fallback element (`neutral`), writing per dir the stage 0 files
  plus `events.json` and `counts.json` in the T4 format, and `metrics.json`:
  `{ "peakParticles": n, "drawCalls": n, "overdraw": x }` (overdraw = Σ projected particle quad area / screen area at
  the peak frame).
- `npm run render:list -- --out out/ref > list.json` writes the T4 batch list for the same set (Unity side).
- `compareDirs` also compares `events.json`: every event step equal in both engines (exact) → `failures` otherwise.
- `npm run parity:batch -- out/ref/web out/ref/unity --md docs/reports/<date>-parity.md` (table per variant).
- `npm run parity:calibrate -- out/ref/web out/ref/unity` prints per-metric quantiles (min, p10, p50, p90, max).
- `budgets.json`: `{ "status": "guess", "mobile": { "peakParticles": 300, "drawCalls": 6, "overdraw": 2 },
  "pc": { "peakParticles": 2000, "drawCalls": 16, "overdraw": 6 } }`; `npm run budget -- out/ref/web` lists each
  variant against its `taxonomy.perf` tier (report only; not a gate in this stage).

- [ ] **Step 1: Failing tests:** `loop fixture renders 12 frames with stop at loop.end and events include done`;
  `compound fixture fires proc at step 0`; `ground appears only when the effect has lights` (pixel under the rig centre
  brighter than background only with lights); `events mismatch → parity FAIL naming the event` (negative control);
  `metrics.json peakParticles equals the max of counts.json`; `budget flags a variant over its tier`;
  `--renderer webgpu renders the same dir layout as webgl`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat(tools): lifecycle rig, batch render and parity, events parity, perf metrics`.

### Task 12: Unity adapter v1 modules (`lane:unity`)

**Files:** Create `runtimes/unity/Runtime/Unity/Modules/{TextureSheet,Noise,Collision,Trail,SubEmitters,Lights,
MeshRender}.cs`, `Runtime/Unity/FxMeshes.cs`. Modify `FxBuilder.cs`, `FxHandle.cs` (drive with `Core.Clock`),
`FxTextures.cs` (file textures from `Resources/TavleiFx/Textures`), `runtimes/unity-testbed/Assets/Editor/RenderCli.cs`
(rig v1 from T11), `Assets/Tests/EditMode/ModuleTests.cs`.

**Interfaces — Consumes:** T7 Core, T4 batch render. **Produces:** `FxHandle` gains `On(string kind, Action<FxEvent>)`,
`Stop()`, `Proc()`, `SetTargets(Func<Vector3> from, Func<Vector3> to)` (live homing). Module mapping mirrors T8:
TSA (`Grid`, `Lifetime`/`FPS`), Noise (`strength`, `frequency`, `scrollSpeed`, `octaveCount`), Collision `Planes` with a
hidden `tfx_ground` transform at world y = 0, Trails (ratio, `widthOverTrail`, `colorOverTrail`,
`minVertexDistance`), SubEmitters (Birth/Death, sub systems as children with emission off), `Light` components with
intensity from the curve, Mesh render mode with `Meshes.Procedural` / `FromJson` → `Mesh`, `HorizontalBillboard`,
`aim` → yaw toward `to`. Vertex streams set for the uber-shader: Position, Color, UV, UV2, AnimBlend, AgePercent.

- [ ] **Step 1: Failing EditMode tests:** one per module checking the built ParticleSystem module values against the
  FXIR fixture; `loop effect Stop() → outro`; `events order equals the T8 test for the orb`; `target destroyed
  mid-flight → hit once, no exception`.
- [ ] **Step 2:** `scripts/check unity` → FAIL. **Step 3:** Implement. **Step 4:** PASS; render the T1 fixtures with
  `scripts/check unity-render` and attach sheets.
- [ ] **Step 5:** Commit `feat(unity): FXIR v1 modules, lifecycle clock and lights`. Close Unity.

### Task 13: Unity uber-shader and per-node quad tests (`lane:unity`)

**Files:** Create `runtimes/unity/Runtime/Unity/FxMaterials.cs`, `runtimes/unity-testbed/Assets/Tests/EditMode/
NodeQuadTests.cs`. Modify `FxBuilder.cs` (every emitter uses `Tavlei/FX/Particle` through `FxMaterials`).

**Interfaces — Consumes:** T6 generated `TavleiFxParticle.shader`, T10 `MaterialPlanner`. **Produces:**
`FxMaterials.For(MaterialPlan plan, Texture baseTex): Material` (cached per plan + texture; ramp → 256×1 `Texture2D`
RGBA32 sRGB, clamp); `FxMaterials.CheckEnvironment(): string[]` (warnings: URP missing → error text naming
`com.unity.render-pipelines.universal`; depth texture off → soft-particle warning).

- [ ] **Step 1: Failing EditMode tests:** per node, render a full-screen quad with the node's vector inputs and compare 8
  pixels to `compiler/test-vectors/nodes.json`, ≤ 6/255 (**guess**, stored beside the web tolerance); `shader compiles
  with every keyword on` (no errors in `ShaderUtil.GetShaderMessages`); `depth texture off → warning text`;
  `no-material orb looks as before` (parity metrics vs the T12 render within thresholds).
- [ ] **Step 2:** `scripts/check unity` → FAIL. **Step 3:** Implement. **Step 4:** PASS.
- [ ] **Step 5:** Commit `feat(unity): uber-shader materials from material plans`. Close Unity.

### Task 14: Web public API, package build, fresh Vite project (`lane:no-unity`)

**Files:** Create `runtimes/web/src/{api,registry,pool}.ts`, `runtimes/web/test/api.test.ts`, `runtimes/web/tsup.config.ts`,
`examples/vite/` (`package.json` with `"tavlei-fx": "file:../../runtimes/web"`, `index.html`, `main.ts`,
`test/smoke.spec.ts`). Modify `runtimes/web/package.json` (`exports`, `types`, `files`, `peerDependencies: three`,
`build` script → `dist/`), `runtimes/web/src/index.ts`.

**Interfaces — Produces** (public, exported from `tavlei-fx`):
```ts
type EffectRef = EffectId | `${EffectId}:${Element}`;
function createFx(o: { scene: THREE.Object3D; renderer: THREE.WebGLRenderer | WebGPURenderer; camera?: THREE.Camera; style?: Style;
                       registry?: FxRegistry }): Fx;
interface Fx {
  play(id: EffectRef, o: { from?: Target; to?: Target; at?: Target; element?: Element; style?: Style; seed?: number }): FxPlay;
  loop(id: EffectRef, at: Target, o?: { element?: Element; style?: Style }): FxLoop;
  status(target: THREE.Object3D, id: EffectRef, o: { seconds: number; element?: Element; style?: Style }): FxStatus;
  update(dt: number): void;                 // steps every live effect, shake and statuses
  onHitstop: ((seconds: number) => void) | null;
  shakeCamera: THREE.Camera | null;         // null → no shake
  dispose(): void;
}
interface FxPlay { onHit(cb: (e: { position: Vec3; id: EffectId; element: string }) => void): FxPlay;
                   on(phase: PhaseName, cb: () => void): FxPlay; onDone(cb: () => void): FxPlay;
                   stop(): void; readonly done: boolean }
interface FxLoop { stop(): void; readonly done: boolean }
interface FxStatus { remove(): void; readonly remaining: number }
function createRegistry(effects: Record<string /* role/variant/style */, Fxir>): FxRegistry;  // default: generated bundle
```
`play` with only `at` = from = to = at. Pool per `id/style/element` key, retain 8 (**guess**), never steals (Decision 8).
`createFx` accepts either renderer and picks GLSL or TSL materials by `rendererKind` (T3); there is no renderer error. If T3's fallback applies, a `WebGPURenderer` gets one line saying it ships after launch and to use `WebGLRenderer`.

- [ ] **Step 1: Failing tests:** `play('projectile/orb:fire', {from, to}).onHit` fires once; `play('projectil/orb')`
  throws the exact `notFound` text; `100 plays in one update → 100 hits, pool retains 8 after`; `status re-apply
  extends, one overlay object in the scene`; `status target removed from scene → ended, no throw`;
  `loop stop twice is a no-op`; `shake moves shakeCamera only while a shake runs and restores it`;
  `onHitstop receives feel.hitstop.seconds at hit`; `createFx works with WebGLRenderer and with WebGPURenderer`;
  `the same effect (orb, impact/spark) rendered through createFx on both renderers keeps parity metrics within the
  thresholds` (guess; skipped with a note under T3's fallback). Vite smoke (`examples/vite`, Playwright, headless): `npm i`,
  `vite build`, `vite preview`, page plays `projectile/orb:fire`, `window.__hits === 1` after 2 s, no console errors; run once with `WebGLRenderer` (the example's default) and once with `WebGPURenderer`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement; `npm run build -w tavlei-fx`.
- [ ] **Step 4:** Run → PASS. Note in the PR: the example installs from `file:` because the repo is private.
- [ ] **Step 5:** Commit `feat(web): public fx API, pooling, package build, Vite example`.

### Task 15: Unity `Fx` API, pooling, fresh Unity project (`lane:unity`)

**Files:** Create `runtimes/unity/Runtime/Unity/{Fx,FxDriver,FxPlay,FxLoop,FxStatus}.cs`,
`runtimes/unity-testbed/Assets/Tests/EditMode/ApiTests.cs`, `tests/fresh-unity/FreshProjectTest.cs`.

**Interfaces — Consumes:** T10 registry/pool/status book, T12 handle, T13 materials. **Produces** (namespace `Tavlei.Fx`):
```csharp
public static class Fx {
  public static FxPlay Play(string id, string element = null, Transform from = null, Transform to = null, string style = null);
  public static FxPlay Play(string id, Vector3 from, Vector3 to, string element = null, string style = null);
  public static FxPlay Play(string id, Vector3 at, string element = null, string style = null);
  public static FxStatus Status(Component target, string id, float seconds, string element = null, string style = null);
  public static FxLoop Loop(string id, Vector3 position, string element = null, string style = null);
  public static FxLoop Loop(string id, Transform parent, string element = null, string style = null);
  public static Camera ShakeCamera { get; set; }
  public static event Action<float> Hitstop;
  public static string DefaultStyle { get; set; }          // "toon"
}
public sealed class FxPlay { public FxPlay OnHit(Action<FxHitEvent> cb); public FxPlay On(string phase, Action cb);
                             public FxPlay OnDone(Action cb); public void Stop(); public bool Done { get; } }
public readonly struct FxHitEvent { public readonly Vector3 Position; public readonly string Id, Element; }
public sealed class FxLoop { public void Stop(); public bool Done { get; } }
public sealed class FxStatus { public void Remove(); public float Remaining { get; } }
```
`FxDriver`: hidden `DontDestroyOnLoad` MonoBehaviour created on first call; steps every effect with `Time.deltaTime`
in `Update`; effects load from `Resources/TavleiFx/Effects` through `FxRegistry`. `FxIds` constants (T2) work in every
overload. The spec's three calls compile and run as written.

- [ ] **Step 1: Failing EditMode tests** (stepping `FxDriver` manually): the spec examples
  (`Fx.Play("projectile/orb", element: "fire", from: a, to: b).OnHit(e => hits++)`, `Fx.Status(go.transform,
  "status/burn", seconds: 3)`, `Fx.Loop("environment_loop/torch", pos)`) once T16–T18 effects exist, the orb only
  before; `Fx.Play(FxIds.Projectile.Orb, …)` compiles; `"projectil/orb"` → exception message equals the TS text;
  100 plays → 100 hits; status re-apply extends; destroyed status target → ends silently; destroyed `to` mid-flight →
  hit once.
- [ ] **Step 2:** `scripts/check unity` → FAIL. **Step 3:** Implement. **Step 4:** PASS; then
  `scripts/fresh-unity-project <tmp> tests/fresh-unity/FreshProjectTest.cs` (plays the orb in a brand-new URP project,
  asserts one hit) prints `passed=1`; paste the line in the PR.
- [ ] **Step 5:** Commit `feat(unity): Fx.Play/Status/Loop API with pooling`. Close Unity; delete the temp project.

### Tasks 16–18: Reference effects (`lane:no-unity`, Opus: visual work)

Chosen from `catalog.yaml` by demand: the top **toon** cell of each role the roadmap names (`aoe/nova` → `nova/ring`,
which outranks `aoe/circle`; `beam/laser` at rank 41 is `sci_fi_holo`, not a launch style yet, so `beam/pillar`;
`environment_loop/campfire` at rank 22 is `stylized_realistic`, so `torch`). Each effect also exercises listed FXIR v1
features, so every feature ships in at least one reference effect.

| # | id (style toon) | catalog rank, element | lifecycle | features it must use |
|---|---|---|---|---|
| A1 | `impact/spark` | 1, physical | one_shot | `spark` stretched, collision bounce, sub-emitter on death, light flash, hitstop |
| A2 | `explosion/small` | 5, fire | one_shot | noise + ramp `element` + dissolve, shake, light, sub-emitters |
| A3 | `slash/arc` | 9, physical (+fire) | one_shot | `crescent` mesh, `aim`, rotation3d, dissolve, trail |
| A4 | `projectile/orb` | 13, fire (+ice) | one_shot | upgrade of stage 0: trail module, homing, light on projectile, emissive |
| B1 | `nova/ring` | 45, ice | one_shot | `ring` mesh + `horizontal`, distortion, dissolve |
| B2 | `beam/pillar` | 42, holy | one_shot | `cone` mesh (cylinder), distortion, emissive, light |
| B3 | `shield/dome` | 27, arcane | compound | `dome` mesh, fresnel, proc = hit ripple |
| C1 | `status/burn` | 24, fire | compound | loop overlay at the unit + proc burst, soft, textureSheet |
| C2 | `pickup/coin` | 46, neutral | compound | idle glint loop + collect proc |
| C3 | `environment_loop/torch` | 23, fire | loop | intro/loop/outro, textureSheet + flipbook blend, light flicker |

Realistic variants (Task 19) where 1b allows: `slash/arc` realistic (rank 123, needs no flipbook) and
`explosion/small` realistic (rank 114, needs the 1b explosion + smoke atlases).

**Per effect (each task does its rows):**
- [ ] **Step 1:** Write `effects/<id>/toon.fx.ts` from the catalog brief, `docs/style/toon.md` and the element ramp;
  overrides for the element in the row (a second element where listed).
- [ ] **Step 2:** `npm run fx:build`; `npm run render:all -- --engine web --only <id>`; look at every sheet; fix by
  the critic rubric (`docs/style/critic-rubric.md`), at most 3 rounds, scores in the PR.
- [ ] **Step 3:** `npm run budget -- out/ref/web` → within the tier's guessed budget, or the PR says why not.
- [ ] **Step 4:** Commit `feat(effects): <ids>` with sheets and GIFs attached to the PR.

Task 16 = A1–A4 (after T8, T9, T11). Task 17 = B1–B3 (after T8, T9, T11). Task 18 = C1–C3 (after T8, T9, T11).

### Task 19: Realistic variants (`lane:no-unity`; atlases `lane:blender` if 1b needs a re-render)

**Files:** `effects/slash/arc/realistic.fx.ts`, `effects/explosion/small/realistic.fx.ts`, `textures/flipbook/
{explosion,smoke_puff}_<n>.png` (+ `.provenance.json`, moved from the 1b probe or re-rendered).
- [ ] **Step 1:** `slash/arc` realistic by `docs/style/realistic.md` (no flipbook needed). Render, critic, budget.
- [ ] **Step 2:** (Claude's call 05.12: the only effect that waits on an owner verdict.) Only after the owner's 1b verdict on the Blender look (card in Studio Inbox): `explosion/small`
  realistic with premultiplied 8×8 atlases, `textureSheet`, `flipbook` blend, soft particles. Otherwise skip and say so.
- [ ] **Step 3:** Commit `feat(effects): realistic variants`.

### Task 20: Unity editor «effect browser» and bake to prefab (`lane:unity`)

**Files:** Create `runtimes/unity/Editor/{Tavlei.Fx.Editor.asmdef,EffectBrowser.cs,PrefabBaker.cs}`,
`runtimes/unity/Runtime/Core/BakePlan.cs` (+ `Tests~/Core.Tests/BakePlanTests.cs`),
`runtimes/unity-testbed/Assets/Tests/EditMode/BakerTests.cs`.

**Interfaces — Produces:** menu `Window/Tavlei FX/Effect Browser`: list of authored effects (filters role, element,
style; text filter on id and English synonyms), preview in the Scene view stepped by `EditorApplication.update`,
buttons `Copy code` (the `Fx.Play/Status/Loop` line for the lifecycle) and `Bake to prefab`.
`BakePlan.For(string id, string style, string element) → (string prefabPath, string[] assetPaths)` (pure: paths under
`Assets/TavleiFx/Baked/<role>_<variant>_<style>_<element>/`); `PrefabBaker.Bake(id, style, element): GameObject`
saves meshes, ramp textures and materials as assets, then the prefab, with an `FxBakedPlayer` component that replays
the clock and raises the same events.
- [ ] **Step 1: Failing tests:** `BakePlan` paths (pure, `dotnet test`); `Bake → prefab exists, has one ParticleSystem
  per emitter, no DontSave materials`; `baked prefab instantiated and stepped fires hit at step 66`;
  `copy code for a compound effect is an Fx.Status line`.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS; screenshot of the window in the PR.
- [ ] **Step 5:** Commit `feat(unity): effect browser window and bake to prefab`. Close Unity.

### Task 21: Unity parity runs (`lane:unity`, one run per effect batch)

- [ ] **Step 1:** `npm run render:list -- --out out/ref > out/ref/list.json`; `scripts/check unity-render
  out/ref/list.json out/ref/unity` (one Unity launch).
- [ ] **Step 2:** `npm run parity:batch -- out/ref/web out/ref/unity --md docs/reports/<date>-parity-<batch>.md`.
- [ ] **Step 3:** For each FAIL, a card for the runtime (adapter bug) or the effect (uses a feature one engine maps
  badly); fixes go to the owning task's lane, not into this run.
- [ ] **Step 4:** Commit the report. Close Unity.

### Task 22: Threshold calibration and performance budget report (`lane:no-unity`)

**Files:** Modify `tools/parity/thresholds.json`, `tools/budget/budgets.json`. Create
`docs/reports/<date>-stage1-calibration.md`.
- [ ] **Step 1:** `npm run parity:calibrate` over all 10 (+ realistic) variants × elements; write the quantiles. Also
  the WebGL-vs-WebGPU quantiles for the web-internal parity. Calibration on 10 effects is Claude's call (05.12); the
  final calibration on 20 stays in stage 2.
- [ ] **Step 2:** Set each threshold just outside the worst variant that a human judged "looks the same" in the side-by-
  side sheets, with the reasoning per metric. Keep `"status": "guess"` and add `"calibratedOn": <n variants>`; the
  spec's final calibration on 20 effects happens in stage 2.
- [ ] **Step 3:** Budgets: measured peakParticles / drawCalls / overdraw per variant and per tier; on this PC also the
  web frame time (WebGPU, real GPU, 100 simultaneous plays of each effect, mean of 300 frames). Mobile stays proxy
  numbers (no device; Claude's call 05.12, labelled guess). Budgets keep `"status": "guess"`.
- [ ] **Step 4:** Re-run `parity:batch` with the new thresholds → all PASS, or FAIL cards listed. Commit.

### Task 23: Owner look and stage exit (`lane:owner`)

- [ ] **Step 1:** Send Danila the side-by-side sheets and GIFs (web | Unity) of all reference variants, the parity and
  calibration reports, and the Vite and fresh-Unity smoke results.
- [ ] **Step 2:** Record his verdict per effect on the cards. Exit = all 10 pass parity, both smoke tests pass.

---

## Order and parallelism

Day one, four agents: **T1** (schema) ‖ **T2** (palettes, suggestions, generated data) ‖ **T3** (renderers spike) ‖
**T4** (Unity slot 1). Then, after every report, start the next card whose inputs are merged:

| Wave | Start when merged | No-Unity agents | Unity slots (≤ 2) |
|---|---|---|---|
| 0 | — | T1, T2, T3 | T4 |
| 1 | T1 | T5, T6 | — (T4 running) |
| 1b | T6 first commit (IR, nodes, eval, plan) | T6b (GLSL) beside T6's TSL and HLSL emitters | — |
| 2 | T5 (+T3 for T8, +T6 and T6b for T9) | T7, T8, T9 | — |
| 3 | T7 → T10; T8 → T11; T8+T2 → T14 | T10, T11, T14 | T12 (needs T7, T4) |
| 4 | T6+T10 → T13; T10+T12+T13 → T15; T11 → 16–18 | T16, T17, T18 (+T19 slash) | T13, then T15 |
| 5 | T15 → T20; each effect batch + T12 + T13 → T21 | T22 after the last T21 | T20, T21 (one at a time with T20) |
| 6 | T22 | T23 (owner) | — |

- **Critical path:** T1 → T5 → T8 → T11 → T16/T17/T18 → T21 → T22 → T23 (unchanged: T6b runs beside T6 and joins at
  T9, which is off the critical path). The Unity chain T1 → T5 → T7 → T12 → T21
  and the material chain T1 → T6 (+ T6b for the web half of T9) → T9 / T13 must land before the first T21 run; keep them moving first.
- **Conflicts (serialize):** T1 and T2 both touch `spec/src/index.ts` exports only (rebase, no logic conflict);
  T8 and T9 both edit `quarks-map.ts` (T9 rebases on T8); T12 and T13 both edit `FxBuilder.cs` (T13 after T12);
  T11 and T3 both edit `tools/render/src/harness.ts` (T11 after T3); T6 and T6b both touch the root `shaders:gen` and
  `fx:check` scripts (T6b rebases on T6); effect batches T16–T18 touch only their own
  `effects/` folders plus generated copies (regenerate on rebase).
- **Unity load:** at most two of T4, T12, T13, T15, T20, T21 at once; each in its own worktree; delete the worktree
  after merge (Library ~5 GB). Unity effect renders batch many variants per launch (T4).
- **Models:** Sonnet for T2, T4, T7, T10, T11, T14, T21, T22; Opus for T3 (spike), T6 and T6b (compiler), T8, T9, T12, T13
  (graphics mapping) and the effect tasks T16–T19 (visual bar); Opus for the final branch review.
- **Board:** one card per task with `lane:*`, Stage 1, and «blocked by» from the table; T3's spike outcome gates T8
  and T9 (and, under the Decision 11 fallback, drops their TSL halves to a post-launch card). 24 tasks: 17 `lane:no-unity`
  (T1, T2, T3, T5, T6, T6b, T7–T11, T14, T16–T19, T22; T19 has a `lane:blender` part), 6 `lane:unity` (T4, T12, T13, T15,
  T20, T21), 1 `lane:owner` (T23).

## Self-review notes
- Roadmap stage 1 items → tasks: 1 → T6, T6b, T9, T13; 2 → T1, T5, T7, T8, T12; 3 → T2 (ramps already exist in
  `taxonomy/element.yaml`; this stage adds the tint fallback), T8, T12; 4 → T10, T14, T15; 5 → T3 (both renderers); 6 → T20;
  7 → T16–T19, T21, T22; 8 → T11, T22. Exit → T14 (Vite), T15 (fresh Unity), T21–T23.
- Discoverability T6 (errors) → T2, T7, T10, T14, T15; T7 (id types) → T2 (`EffectId`, `FxIds`).
