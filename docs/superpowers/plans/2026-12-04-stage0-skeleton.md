# Stage 0 — Skeleton Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** one effect (`projectile/orb`, toon, elements fire and ice) defined once in FXIR, rendered deterministically
in three.js and in Unity URP, with a contact sheet, a GIF and a parity report.

**Architecture:** npm workspaces hold the TypeScript side: `spec` (FXIR zod schema, DSL, taxonomy loader, shared
timeline/motion/texture semantics), `runtimes/web` (FXIR → three.quarks), `tools/render` (Playwright headless
Chromium → PNG frames, sheet, GIF) and `tools/parity`. The Unity side is a UPM package whose logic lives in a pure C#
assembly `Tavlei.Fx.Core` (tested with `dotnet test`, no Unity) and a thin `Tavlei.Fx` adapter that builds
`ParticleSystem`s; a testbed Unity project renders frames in batchmode. Both sides share `spec/test-vectors/*.json`, so
the same numbers are asserted in TypeScript and C#.

**Tech Stack:** Node 22, npm 10 workspaces, TypeScript 5, vitest, zod 4 (`z.toJSONSchema`), js-yaml, tsx, three.js +
three.quarks (exact versions pinned at T1, no `^`), Playwright Chromium, pngjs, gifenc; .NET 10 SDK, xUnit,
Newtonsoft.Json; Unity 6000.3.26f1 URP with `com.unity.nuget.newtonsoft-json`.

**Spec:** `docs/superpowers/specs/2026-12-04-tavlei-fx-design.md`; taxonomy `taxonomy/README.md`; roadmap
`docs/superpowers/plans/2026-12-04-tavlei-fx-roadmap.md`.

## Global Constraints
- Units: metres, seconds. Colours are sRGB hex `#rrggbb`; both runtimes convert to linear. Unity testbed in Linear
  colour space; three.js with ColorManagement on and `outputColorSpace = SRGBColorSpace`. No tonemapping, no bloom
  in parity renders.
- Coordinates: FXIR uses three.js axes (right-handed, +Y up, +Z toward the camera). Unity = `(x, y, -z)`.
- Render rig (shared, `spec/render-rig.json`): 512×512, background `#101014`, perspective FOV 40° vertical, camera at
  `[0, 1.5, 6]` looking at `[0, 1, 0]`, from `[-2, 1, 0]`, to `[2, 1, 0]`, 12 frames at `t_i = duration·(i+0.5)/12`.
- Stepping protocol (both engines): restart, then repeat fixed steps of `1/60` s: move anchors to their position at the
  step's start time, advance the particle simulation by `1/60`. Capture when the clock reaches a frame time (frame times
  are rounded down to whole steps).
- Determinism: same effect + seed + element → byte-identical PNGs in the same engine. Web seeds `Math.random` with
  mulberry32(`seed`) for the whole simulation; Unity sets `useAutoRandomSeed = false`,
  `randomSeed = seed + emitterIndex`.
- Effect id `<role>/<variant>`; file `effects/<role>/<variant>/<style>.fx.ts` → sibling `.fx.json` (generated; never
  hand-edited).
- Taxonomy ids are validated against `taxonomy/*.yaml`; the taxonomy is data and is not edited in this stage.
- Unity runs: `-batchmode` (no `-nographics`: rendering needs the GPU), audio disabled in the testbed
  (`ProjectSettings/AudioManager.asset` `m_DisableAudio: 1`), no windows. ≤ 1 Unity process per agent.
- Parity thresholds are **guesses** to calibrate on the first 20 effects; store them in
  `tools/parity/thresholds.json` with `"status": "guess"`.
- Commits without Claude co-author lines.

## Review Focus
1. A typo in a taxonomy id or element (`"role": "projectle"`, `element: "fyre"`) → a validation error naming the
   field, the bad value and the valid choices; never a crash deep in a runtime. (Tests in T2, T3, T6, T8.)
2. `from == to` (zero distance) → the effect plays, `hit` fires exactly once at `impact.start`, no NaN positions.
   (Vectors in T4; asserted in T6 and T8.)
3. Playing an element the effect does not define → error listing the defined elements (tint fallback arrives in
   stage 1). (T6, T8.)
4. Paths with spaces or Cyrillic (`C:\Users\Данила\My Game\`) for render CLIs and the build → they work.
   (T5 and T7 tests use a temp dir named `тест dir`.)
5. Rendering the same effect twice → identical PNG bytes; a different seed → different bytes (negative control).
   (T7, T9.)

## File Structure
```
package.json                    npm workspaces: spec, runtimes/web, tools/render, tools/parity
tsconfig.base.json
spec/
  src/fxir.ts                   zod schema + TS types (FXIR v0)
  src/validate.ts               validateFxir(json) with readable errors
  src/taxonomy.ts               loadTaxonomy(dir), checkTaxonomyRefs(fx, tax)
  src/semantics/timeline.ts     phaseAt, hitTime
  src/semantics/motion.ts       anchorPosition
  src/semantics/textures.ts     proceduralTexture(name, size) -> Uint8Array alpha
  src/dsl.ts                    defineEffect(...)
  src/build.ts                  buildEffects(rootDir) .fx.ts -> .fx.json
  fxir.schema.json              generated from zod (checked in)
  render-rig.json
  test-vectors/semantics.json   shared TS/C# vectors
  test/*.test.ts
effects/projectile/orb/toon.fx.ts (+ .fx.json)
runtimes/web/                   npm package "tavlei-fx"
  src/effect.ts  src/quarks-map.ts  src/textures.ts  src/index.ts  test/*.test.ts
tools/render/                   src/harness.ts (browser), src/cli.ts, src/sheet.ts, src/gif.ts, test/
tools/parity/                   src/compare.ts, src/cli.ts, thresholds.json, test/
runtimes/unity/                 UPM package com.tavlei.fx
  package.json
  Runtime/Core/                 Tavlei.Fx.Core.asmdef (noEngineReferences) — Fxir.cs, FxirParser.cs,
                                Timeline.cs, Motion.cs, ProceduralTextures.cs, Coords.cs
  Runtime/Unity/                Tavlei.Fx.asmdef — FxBuilder.cs, FxPlayer.cs, FxHandle.cs
  Tests~/Core.Tests/            xUnit project compiling Runtime/Core/**/*.cs
runtimes/unity-testbed/         Unity project (Library/ ignored) referencing file:../unity
  Assets/Editor/RenderCli.cs  Assets/Tests/EditMode/*.cs
scripts/check                   + node, dotnet; `scripts/check unity` for the Unity lane
```

---

### Task 1: Monorepo tooling and checks (`lane:no-unity`, card #13 prerequisite)

**Files:** Create `package.json`, `tsconfig.base.json`, `spec/package.json`, `spec/tsconfig.json`,
`spec/test/smoke.test.ts`, `.gitattributes` (`*.fx.json linguist-generated`). Modify `scripts/check`, `.gitignore`
(`out/`, `runtimes/unity-testbed/{Library,Temp,Logs,UserSettings,obj}/`, `**/bin/`, `**/obj/`).

**Interfaces:** Produces root scripts `npm test` (vitest in all workspaces), `npm run typecheck` (`tsc -b`),
`npm run fx:build`, `npm run fx:check` (defined in T5; until then a stub that exits 0 with a message).

- [ ] **Step 1:** Write `spec/test/smoke.test.ts`: `expect(1 + 1).toBe(2)`.
- [ ] **Step 2:** Run `npm test` → FAIL (no package.json yet).
- [ ] **Step 3:** Create the workspace files; pin every dependency to an exact version (no `^`/`~`).
- [ ] **Step 4:** Extend `scripts/check`: `all` = lint + memory tests + `npm ci --silent` + `npm run typecheck` +
  `npm test` + `npm run fx:check` + `dotnet test runtimes/unity/Tests~/Core.Tests` (skip with a message until T8
  creates it); new mode `unity` runs testbed EditMode tests (T9). Keep shellcheck clean.
- [ ] **Step 5:** Run `scripts/check` → all green; paste the tail of the output in the PR.
- [ ] **Step 6:** Commit `chore: npm workspaces, typescript, vitest, extended scripts/check`.

### Task 2: FXIR v0 schema and validation (`lane:no-unity`, card #13)

**Files:** Create `spec/src/fxir.ts`, `spec/src/validate.ts`, `spec/src/index.ts`, `spec/fxir.schema.json`,
`spec/scripts/export-schema.ts`, `spec/test/fxir.test.ts`, `spec/test/fixtures/orb-min.json`.

**Interfaces — Produces** (exported from `spec`):
```ts
type Range = number | [number, number];               // [min, max], min <= max
type Curve = [number, number][];                      // [t in 0..1, value], t ascending, >= 1 key
type Gradient = { t: number; color: string; a: number }[]; // color '#rrggbb', a 0..1, t ascending
type PhaseName = 'charge' | 'travel' | 'impact' | 'linger';
type Phase = { name: PhaseName; start: number; end: number };
type Motion = { kind: 'none' } | { kind: 'straight' } | { kind: 'arc'; height: number };
type Shape = { type: 'point' } | { type: 'sphere'; radius: number }
           | { type: 'cone'; angle: number; radius: number } | { type: 'circle'; radius: number };
type Emitter = {
  id: string; phase: PhaseName; anchor: 'source' | 'projectile' | 'target';
  loop: boolean; maxParticles: number;                 // int 1..5000
  lifetime: Range; speed: Range; size: Range; rotation?: Range;
  rate: number; bursts: { time: number; count: number }[];   // time relative to phase start
  shape: Shape; space: 'local' | 'world';
  colorOverLifetime: Gradient; sizeOverLifetime?: Curve;
  velocity?: [number, number, number]; gravity?: number;
  render: { mode: 'billboard' | 'stretched'; stretch?: number;
            texture: 'soft_circle' | 'ring'; blend: 'additive' | 'alpha'; intensity: number };
};
type Fxir = {
  fxir: '0.1'; id: string;                             // '<role>/<variant>', snake_case segments
  style: string;
  taxonomy: { role: string; attach: string[]; lifecycle: string; intensity: string; perf: string };
  duration: number; seed: number;                      // seed int >= 0
  phases: Phase[];                                     // non-overlapping, ascending, within [0, duration]
  motion: Motion;
  defaultElement: string;
  elements: Record<string, { gradients: Record<string, Gradient> }>; // element -> emitterId -> colorOverLifetime
  emitters: Emitter[];
};
const FxirSchema: z.ZodType<Fxir>;
function validateFxir(json: unknown): { ok: true; fx: Fxir } | { ok: false; errors: string[] };
```
Each error string reads `<json path>: <problem>` (e.g. `emitters[0].render.blend: expected "additive" | "alpha", got "add"`).

- [ ] **Step 1: Failing tests** in `spec/test/fxir.test.ts`:
  `validates the minimal orb fixture` (ok true); `rejects overlapping phases` (error mentions `phases`);
  `rejects gradient keys out of order` (path `emitters[0].colorOverLifetime`); `rejects Range with min > max`;
  `rejects elements override for unknown emitter id` (path `elements.ice.gradients.nope`);
  `rejects defaultElement missing from elements`; `error names path and allowed values for bad blend`;
  `exported JSON schema equals z.toJSONSchema(FxirSchema)` (reads `spec/fxir.schema.json`).
- [ ] **Step 2:** `npx vitest run spec/test/fxir.test.ts` → FAIL.
- [ ] **Step 3:** Implement the schema with zod refinements for the cross-field rules; `export-schema.ts` writes
  `fxir.schema.json` (npm script `schema:export`).
- [ ] **Step 4:** Run the tests → PASS.
- [ ] **Step 5:** Commit `feat(spec): FXIR v0 schema and validation`.

### Task 3: Taxonomy loader and reference check (`lane:no-unity`)

**Files:** Create `spec/src/taxonomy.ts`, `spec/test/taxonomy.test.ts`.

**Interfaces:** Consumes `Fxir` (T2). Produces
```ts
type Taxonomy = { axes: Record<string, { values: Map<string, unknown> }>; statuses: Map<string, unknown> };
function loadTaxonomy(dir: string): Taxonomy;          // reads taxonomy/*.yaml (axes.yaml + one file per axis)
function checkTaxonomyRefs(fx: Fxir, tax: Taxonomy): string[]; // [] when every ref exists
```
Checks: `taxonomy.role|lifecycle|intensity|perf` and each `attach` exist in their axes; `style` exists in `style`;
`defaultElement` and every `elements` key exist in `element`; the id's role segment equals `taxonomy.role`.

- [ ] **Step 1: Failing tests:** `loads the real taxonomy` (axes include role, element, attach, lifecycle, style,
  intensity, camera, perf, genre; role has `projectile`; element has `fire` and `ice`);
  `value ids are unique within each axis` (on the real files); `flags unknown role with suggestions`
  (`projectle` → message contains `projectile`); `flags unknown element key`; `flags id role mismatch`
  (`id: 'slash/arc'` with role `projectile`).
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement (js-yaml; suggestions = up to 3 ids by Levenshtein ≤ 3).
- [ ] **Step 4:** Run → PASS. **Step 5:** Commit `feat(spec): taxonomy loader and FXIR reference check`.

### Task 4: Shared semantics and test vectors (`lane:no-unity`)

**Files:** Create `spec/src/semantics/{timeline,motion,textures}.ts`, `spec/render-rig.json`,
`spec/test-vectors/semantics.json`, `spec/test/semantics.test.ts`.

**Interfaces:** Produces
```ts
function phaseAt(fx: Fxir, t: number): PhaseName | null;   // phase with start <= t < end; null if none or t >= duration
function hitTime(fx: Fxir): number;                       // start of 'impact'; throws if the effect has no impact phase
type Vec3 = [number, number, number];
function anchorPosition(fx: Fxir, anchor: 'source'|'projectile'|'target', from: Vec3, to: Vec3, t: number): Vec3;
function proceduralTexture(name: 'soft_circle' | 'ring', size: number): Uint8Array; // alpha, row-major, y down
```
Rules: `source` = from, `target` = to. `projectile`: `s = clamp((t - travel.start) / (travel.end - travel.start), 0, 1)`,
position `lerp(from, to, s)`; `arc` adds `height · 4s(1 - s)` to Y; motion `none` = from. No travel phase → `s = 0`.
Textures: pixel centre `(x + 0.5, y + 0.5)`, `r = distance(centre, (size/2, size/2)) / (size/2)`;
`soft_circle a = clamp(1 - r, 0, 1)²`; `ring a = clamp(1 - |r - 0.8| / 0.2, 0, 1)²`; byte = `round(a · 255)`.

`semantics.json` holds the vectors below (fixture effect: phases charge 0–0.3, travel 0.3–1.1, impact 1.1–1.4,
linger 1.4–2.0, duration 2.0; from `[-2,1,0]`, to `[2,1,0]`):

| case | expected |
|---|---|
| straight t=0 | `[-2,1,0]` |
| straight t=0.5 | `[-1,1,0]` |
| straight t=0.7 | `[0,1,0]` |
| arc h=1 t=0.5 | `[-1,1.75,0]` |
| arc h=1 t=0.7 | `[0,2,0]` |
| straight t=1.5 | `[2,1,0]` |
| zero distance (from=to=`[0,0,0]`) arc h=1 t=0.7 | `[0,1,0]` |
| phaseAt 0.3 / 1.1 / 1.99 / 2.0 | travel / impact / linger / null |
| hitTime | 1.1 |
| soft_circle 128 at (63,63) / (96,63) / (0,0) | 249 / 62 / 0 |
| ring 128 at (63,63) | 0 |

Positions compare with tolerance 1e-6.

- [ ] **Step 1:** Write `semantics.test.ts` that loads `semantics.json` and asserts every case. **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement. **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat(spec): shared timeline, motion and texture semantics with test vectors`.

### Task 5: DSL, effect build and the first effect (`lane:no-unity`)

**Files:** Create `spec/src/dsl.ts`, `spec/src/build.ts`, `spec/bin/fx-build.ts`, `spec/test/build.test.ts`,
`effects/projectile/orb/toon.fx.ts` (+ generated `toon.fx.json`). Modify root `package.json` scripts
`fx:build` (`tsx spec/bin/fx-build.ts effects`) and `fx:check` (build to a temp dir, byte-compare with checked-in JSON,
exit 1 listing stale files).

**Interfaces:** Consumes T2, T3. Produces
```ts
function defineEffect(fx: Omit<Fxir, 'fxir'>): Fxir;        // adds fxir:'0.1'; typed authoring
function buildEffects(rootDir: string, outDir?: string): { written: string[]; errors: string[] };
// imports every **/*.fx.ts default export, validates (T2) and checks taxonomy (T3), writes sibling .fx.json
// with 2-space indent, sorted keys, trailing newline
```
The effect `projectile/orb` toon: role `projectile`, attach `["from_to"]`, lifecycle `one_shot`, intensity `damage`,
perf `pc`, phases as the T4 fixture, motion `arc` height 0.4, defaultElement `fire`, elements `fire` and `ice`
(ice overrides every emitter gradient with blues/whites). Emitters: `charge_glow` (source, sphere 0.15, burst),
`core` (projectile, additive soft_circle, loop during travel), `trail` (projectile, world space, rate 120),
`impact_flash` (target, burst, ring texture), `impact_sparks` (target, cone, burst 40, gravity), `linger_smoke`
(target, alpha blend, slow rise). Exact numbers are the author's call; they are art, tuned by eye in T11.

- [ ] **Step 1: Failing tests:** `builds the orb effect and output validates`;
  `build is byte-stable across two runs`; `reports taxonomy errors with file path`
  (temp `.fx.ts` with role `projectle`); `works in a path with spaces and Cyrillic` (temp dir `тест dir`).
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement; write the effect; run `npm run fx:build`.
- [ ] **Step 4:** Tests PASS; `npm run fx:check` exits 0; edit one number in the `.fx.json` by hand → `fx:check` exits 1
  (negative control; revert).
- [ ] **Step 5:** Commit `feat: effect DSL and build; first effect projectile/orb (toon)`.

### Task 6: Web runtime v0 on three.quarks (`lane:no-unity`, card #14)

**Files:** Create `runtimes/web/package.json` (name `tavlei-fx`), `runtimes/web/src/{index,effect,quarks-map,textures}.ts`,
`runtimes/web/test/{effect,quarks-map}.test.ts`.

**Interfaces:** Consumes T2, T4. Produces
```ts
type PlayOptions = { element?: string; from: Vec3; to: Vec3; seed?: number };
interface FxInstance {
  readonly object: THREE.Object3D;   // add to the scene
  readonly time: number; readonly done: boolean;
  step(dt: number): void;            // advances anchors then particles (stepping protocol)
  onHit(cb: () => void): FxInstance; // fires once when time crosses hitTime(fx)
}
function playFx(fx: Fxir, opts: PlayOptions): FxInstance;  // throws Error('element "x" not in effect; has: fire, ice')
function toQuarksConfig(em: Emitter, gradient: Gradient, textures: TextureSet): QuarksSystemParams; // pure mapping
```
`textures.ts` turns `proceduralTexture` into `THREE.DataTexture` (white RGB, alpha from the mask), cached per name.
Gradient/Curve map to quarks `ColorOverLife`/`SizeOverLife` with linear keys; Range → `ConstantValue`/`IntervalValue`.
WebGL renderer in this stage (WebGPU is stage 1).

- [ ] **Step 1: Failing tests:** `maps blend additive/alpha to quarks blending`; `maps Range tuple to IntervalValue`;
  `onHit fires exactly once at t=1.1 when stepping 1/60` (count = 1 after stepping to 2.0);
  `zero distance: no NaN in anchor positions, hit fires once`; `unknown element throws listing fire, ice`;
  `done after duration`. Tests run in Node with three's objects (no WebGL context needed for mapping and timeline).
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat(web): FXIR v0 runtime on three.quarks`.

### Task 7: Headless render, contact sheet and GIF (`lane:no-unity`, card #17)

**Files:** Create `tools/render/src/{harness,cli,sheet,gif}.ts`, `tools/render/test/render.test.ts`.

**Interfaces:** Consumes T6, `spec/render-rig.json`. Produces CLI
`npm run render -- <effect.fx.json> --element fire --seed 1 --out <dir>` writing `frame_00.png … frame_11.png`,
`sheet.png` (4×3 grid, 1 px `#000000` gutters, frame time printed is not required) and `anim.gif` (all 12 frames,
100 ms each). Harness: esbuild-bundled page loaded by Playwright Chromium (`--use-gl=swiftshader`), seeds
`Math.random` with mulberry32(seed), follows the stepping protocol, returns PNG data URLs via `page.evaluate`.

- [ ] **Step 1: Failing tests:** `renders 12 frames of 512x512`; `same seed twice → identical bytes for every frame`;
  `seed 1 vs seed 2 → at least one frame differs` (negative control); `frame 0 is not all background`
  (some pixel brighter than `#101014` by > 30 in any channel); `output dir with spaces and Cyrillic works`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS; open `sheet.png` and attach it to the PR.
- [ ] **Step 5:** Commit `feat(tools): headless three.js render, contact sheet, GIF`.

### Task 8: Unity Core in pure C# (`lane:no-unity`)

**Files:** Create `runtimes/unity/package.json` (`com.tavlei.fx`, `"unity": "6000.0"`, dependency
`com.unity.nuget.newtonsoft-json`), `Runtime/Core/Tavlei.Fx.Core.asmdef` (`noEngineReferences: true`,
references Newtonsoft), `Runtime/Core/{Fxir,FxirParser,Timeline,Motion,ProceduralTextures,Coords}.cs`,
`Tests~/Core.Tests/Core.Tests.csproj` (net10.0, xUnit, Newtonsoft.Json; `<Compile Include="../../Runtime/Core/**/*.cs" />`),
`Tests~/Core.Tests/{SemanticsTests,ParserTests}.cs`.

**Interfaces:** Produces (namespace `Tavlei.Fx.Core`)
```csharp
public sealed class FxirEffect { /* mirrors Fxir (T2): Id, Style, Duration, Seed, Phases, Motion, DefaultElement,
                                   Elements, Emitters */ }
public static class FxirParser { public static FxirEffect Parse(string json); }   // throws FxirException(path: message)
public static class Timeline { public static string PhaseAt(FxirEffect fx, double t); public static double HitTime(FxirEffect fx); }
public static class Motion { public static (double x, double y, double z) AnchorPosition(FxirEffect fx, string anchor,
                               (double,double,double) from, (double,double,double) to, double t); }
public static class ProceduralTextures { public static byte[] Alpha(string name, int size); }
public static class Coords { public static (double x, double y, double z) ToUnity((double x, double y, double z) p); } // (x, y, -z)
public sealed class FxGradient { /* keys: (t, r, g, b, a) */ } // not UnityEngine.Gradient: Core has no engine refs
public static class Elements { public static FxGradient GradientFor(FxirEffect fx, string emitterId, string element); } // throws listing defined elements
```
Parsing trusts files built by T5 but still rejects unknown enum values with the JSON path.

- [ ] **Step 1: Failing tests:** `SemanticsTests` loads `spec/test-vectors/semantics.json` (path relative to the test
  project) and asserts every case (same tolerance 1e-6); `ParserTests`: parses `effects/projectile/orb/toon.fx.json`;
  `unknown blend value → FxirException with path emitters[0].render.blend`; `unknown element → message lists fire, ice`;
  `Coords.ToUnity([1,2,3]) == (1,2,-3)`.
- [ ] **Step 2:** `dotnet test runtimes/unity/Tests~/Core.Tests` → FAIL. **Step 3:** Implement.
- [ ] **Step 4:** Run → PASS; `scripts/check` now runs it. **Step 5:** Commit `feat(unity): pure C# core with shared vectors`.

### Task 9: Unity runtime, testbed and batchmode render (`lane:unity`, card #16)

**Files:** Create `runtimes/unity/Runtime/Unity/Tavlei.Fx.asmdef`, `Runtime/Unity/{FxBuilder,FxPlayer,FxHandle,FxTextures}.cs`;
Unity project `runtimes/unity-testbed/` (URP, Linear, audio disabled, `Packages/manifest.json` with
`"com.tavlei.fx": "file:../../unity"`), `Assets/Editor/RenderCli.cs`, `Assets/Tests/EditMode/{BuilderTests,DeterminismTests}.cs`.
Create the project with `Unity.exe -batchmode -createProject <path> -quit`, then add URP and a pipeline asset through an
editor script; commit `Assets/`, `Packages/`, `ProjectSettings/` only.

**Interfaces:** Consumes T8. Produces
```csharp
namespace Tavlei.Fx {
  public static class FxBuilder { public static GameObject Build(FxirEffect fx, string element); } // one child ParticleSystem per emitter, URP Particles/Unlit materials
  public sealed class FxHandle { public FxHandle OnHit(System.Action cb); public bool Done { get; } public void Step(float dt); }
  public static class FxPlayer { public static FxHandle Play(FxirEffect fx, Vector3 from, Vector3 to, string element = null); }
}
// Editor: Tavlei.Fx.Testbed.RenderCli.Run() — args: -fx <path> -element <id> -seed <n> -out <dir>
```
Mapping notes: Range → `MinMaxCurve(min, max)`; Gradient → `MinMaxGradient` (Unity supports 8 keys: more keys in FXIR
is a build error in this stage); `space` → `simulationSpace`; textures from `ProceduralTextures.Alpha` into
`Texture2D` (RGBA32, white RGB); additive vs alpha via URP particle material keywords; render rig from
`spec/render-rig.json` converted with `Coords.ToUnity`; capture with `Camera.Render` into a 512×512 RenderTexture.

- [ ] **Step 1: Failing EditMode tests:** `Build creates one ParticleSystem per emitter with names = emitter ids`;
  `useAutoRandomSeed is false and randomSeed = seed + index`; `OnHit fires once at 1.1 s when stepping 1/60`;
  `unknown element throws listing fire, ice`; `gradient with 9 keys → error naming the emitter`.
- [ ] **Step 2:** `scripts/check unity` → FAIL. **Step 3:** Implement.
- [ ] **Step 4:** Tests PASS; run `RenderCli` twice with seed 1 → identical bytes, seed 2 → differs; attach the Unity
  `sheet.png` (built with `tools/render` sheet code: `npm run sheet -- <dir>`) to the PR.
- [ ] **Step 5:** Commit `feat(unity): runtime builder, testbed and batchmode render`. Close Unity after the run
  (`ps`/Task Manager shows no Unity.exe from this worktree).

### Task 10: Parity comparison (`lane:no-unity`, card #18)

**Files:** Create `tools/parity/src/{compare,cli}.ts`, `tools/parity/thresholds.json`, `tools/parity/test/compare.test.ts`.

**Interfaces:** Produces
```ts
type FrameMetrics = { iou: number; colorDelta: number; centroidPx: number };
function compareFrames(a: PNG, b: PNG, bg: string): FrameMetrics;
// mask = pixel whose max channel exceeds bg's by > 25, after a 9x9 box blur of the mask;
// iou of masks; colorDelta = Euclidean RGB distance of mean colours inside each mask; centroidPx = distance of mask centroids
function compareDirs(webDir: string, unityDir: string): { frames: FrameMetrics[]; pass: boolean; failures: string[] };
```
CLI `npm run parity -- <webDir> <unityDir> --out report.json` prints one line per frame and PASS/FAIL.
`thresholds.json`: `{ "status": "guess", "iouMin": 0.5, "colorDeltaMax": 40, "centroidMaxPx": 16 }`.
Particles use different RNGs per engine, so parity is statistical by design; per-pixel equality is not a goal.

- [ ] **Step 1: Failing tests** on synthetic PNGs: `identical images → iou 1, delta 0, centroid 0`;
  `disc shifted by 40 px → centroidPx ≈ 40 and FAIL`; `same disc in red vs blue → colorDelta > 40 and FAIL`;
  `empty frame in both → iou defined as 1`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat(tools): engine parity comparison`.

### Task 11: First parity report and owner look (`lane:owner`, after T7, T9, T10)

- [ ] **Step 1:** Render `projectile/orb` toon, elements fire and ice, seed 1, in both engines into
  `out/stage0/<engine>/<element>/`.
- [ ] **Step 2:** `npm run parity` for fire and ice; save `docs/reports/2026-12-stage0-parity.md` with both sheets
  side by side, the per-frame table and the verdict. Thresholds stay labelled guess.
- [ ] **Step 3:** Send Danila the sheets and GIFs (SendUserFile). Record his verdict on the card; stage 1 starts after it.

---

## Order and parallelism
T1 → T2 → (T3 ‖ T4) → (T5 ‖ T6 ‖ T8 ‖ T10) → T7 (needs T5, T6) and T9 (needs T5, T8, Unity slot) → T11.
At most one Unity process (T9). Board: T2 ≈ #13, T6 = #14, T9 = #16, T7 = #17, T10 = #18; new cards for T1, T3, T4,
T5, T8, T11; #15 (Godot) moves to stage 6.
