# tavlei-fx

**Ready 3D game effects for three.js and Unity, written once and placed in your game by your coding agent from one phrase.**

<p align="center">
  <img src="docs/media/arena.gif" width="800" alt="A small arena: torches, a shield dome, a fireball that sets the enemy on fire, a holy beam, a frost orb, a sword slash and a coin pickup, all from tavlei-fx">
</p>

```ts
fx.play('projectile/orb:fire', { from: hand, to: enemy })
  .onHit(() => fx.status(enemy, 'status/burn', { seconds: 3 }));
```

```csharp
Fx.Play("projectile/orb", element: "fire", from: hand, to: enemy).OnHit(e => enemy.Damage(10));
```

> **Status: private pre-release, stage 1 of 6.** 7 effects work today; the goal at launch is hundreds. The engine
> plumbing (one source file → three.js and Unity, phrase search, agent skill) already works end to end. See
> [Where it stands](#where-it-stands) for the honest numbers and [Why it can matter](#why-it-can-matter) for the bet.

---

## What it is

- **A library of game VFX**: projectiles, beams, slashes, shields, statuses, pickups, ambient loops, and later
  explosions, novas, portals, weather. MIT code, MIT/CC0 assets.
- **One source, many engines.** Each effect is one declarative file (`effects/<role>/<variant>/<style>.fx.json`,
  authored as `.fx.ts`). The three.js runtime and the Unity runtime both build the effect from that same file, and a
  parity check renders both and compares the frames. Godot follows in the second release.
- **Made for AI coding agents.** Effects have short ids (`projectile/orb:fire`), a typed API with one meaning per name,
  phrase search in any language (`npx tavlei-fx find "ледяная волна вокруг игрока"` → `nova/ring:ice`), an MCP tool and
  a Claude Code skill that installs the package and embeds the call.
- **Gameplay hooks, not just visuals.** Every effect has timed phases (anticipation → travel → impact → linger), a `hit`
  event, statuses that refresh on re-apply, loops that stop with an outro, camera shake and hitstop.

## The effects today

Recorded from [`examples/showcase`](examples/showcase) in headless Chromium (three.js `WebGLRenderer`). Every element
variant comes from the same file: the id after `:` is a palette and a set of overrides, not a copy.

| | | |
|:-:|:-:|:-:|
| <img src="docs/media/fireball.gif" width="260"><br>`projectile/orb:fire` → `status/burn` | <img src="docs/media/frost.gif" width="260"><br>`projectile/orb:ice` | <img src="docs/media/beam.gif" width="260"><br>`beam/pillar:holy` |
| <img src="docs/media/shield.gif" width="260"><br>`shield/dome:arcane` (loop) | <img src="docs/media/torch.gif" width="260"><br>`environment_loop/torch:fire` (loop) | <img src="docs/media/coin.gif" width="260"><br>`pickup/coin` |
| <img src="docs/media/slash.gif" width="260"><br>`slash/arc` (realistic style) | | |

**Same file, two engines.** Left: Unity 6 URP (batchmode render). Right: three.js. Both built from
`effects/projectile/orb/toon.fx.json`:

<p align="center">
  <img src="docs/reports/2026-12-stage0/unity-fire.gif" width="300" alt="Fire orb rendered in Unity">
  <img src="docs/reports/2026-12-stage0/web-fire.gif" width="300" alt="The same fire orb rendered in three.js">
</p>

## Use it

The repo is private until launch, so packages are not on npm or OpenUPM yet. Install from a checkout.

### three.js (WebGLRenderer or WebGPURenderer)

```bash
npm ci && npm run build -w tavlei-fx          # in this repo: builds runtimes/web (code + assets)
npm i three /path/to/tavlei-fx/runtimes/web   # in your game (after launch: npm i tavlei-fx)
```

```ts
import * as THREE from 'three';
import { createFx } from 'tavlei-fx';

const fx = createFx({ scene, renderer, camera });   // renderer: WebGLRenderer or WebGPURenderer
fx.shakeCamera = camera;                             // optional: effects with camera shake move it

// travels from A to B, fires onHit on arrival
fx.play('projectile/orb:fire', { from: [-3, 1, 0], to: enemy }).onHit(() => {
  fx.status(enemy, 'status/burn', { seconds: 3 });   // overlay on a body; re-applying refreshes it
});
fx.play('pickup/coin', { at: [0, 1, 0] });            // one-shot at a point
const shield = fx.loop('shield/dome:arcane', [0, 0, 0]);  // runs until shield.stop()

renderer.setAnimationLoop(() => {
  fx.update(clock.getDelta());                       // required: steps every effect
  renderer.render(scene, camera);
});
```

Targets are `[x, y, z]` or any `Object3D` (followed while the effect plays). Ids, elements and styles are TypeScript
types, so the editor and the agent see the valid values. A wrong id throws with "did you mean".

### Unity 6 (URP)

```json
// Packages/manifest.json (after launch: openupm add com.tavlei.fx)
"com.tavlei.fx": "https://github.com/tavlei/tavlei-fx.git?path=runtimes/unity"
```

```csharp
using Tavlei.Fx;

Fx.Play("projectile/orb", element: "fire", from: hand, to: enemy).OnHit(e => enemy.Damage(10));
Fx.Status(enemy, "status/burn", seconds: 3);
var torch = Fx.Loop("environment_loop/torch", torchSocket);   // torch.Stop()
Fx.Play("pickup/coin", coin.position);
```

The runtime builds a regular `ParticleSystem` (Shuriken) from the effect file, so it works on every URP target,
including mobile and WebGL. No VFX Graph assets.

### From a coding agent

```bash
npx tavlei-fx find "fireball" --json        # → projectile/orb:fire, with the call to embed
npx tavlei-fx find "冰霜新星"                  # any language: en, ru, zh, ja synonyms
npx tavlei-fx show projectile/orb --json    # styles and elements that exist
```

The skill in [`skills/tavlei-fx`](skills/tavlei-fx/SKILL.md) tells Claude Code (and other agents) to detect the
engine, install the package, search by the user's own words and embed the one-line call, instead of hand-writing a
particle system. The same search is exposed as an MCP tool (`npx tavlei-fx mcp`, tool `find_effect`).

## Run the examples

```bash
npm ci
npm run build -w tavlei-fx
```

| Example | What you see | Run |
|---|---|---|
| [`examples/showcase`](examples/showcase) | The arena above: every effect on keys 1–7, autoplay, the call on screen | `cd examples/showcase && npm i && npm run dev` |
| [`examples/vite`](examples/vite) | The minimum: a fresh Vite project, one fireball, ~40 lines | `cd examples/vite && npm i && npm run dev` |
| Gallery (`tools/gallery`) | Every effect file on a grid, element switcher, live reload while you edit `.fx.ts` | `npm run gallery` → http://localhost:4800 |
| Render rig | Deterministic frames, contact sheet and GIF per effect, budgets | `npm run render:all -- --engine web --out out/` |

Add `?renderer=webgpu` to the showcase or the Vite example to draw with `WebGPURenderer`.

## How it works

```
effects/projectile/orb/toon.fx.ts        authored in a TypeScript DSL (spec/src/dsl.ts)
        │  npm run fx:build
        ▼
effects/projectile/orb/toon.fx.json      FXIR: emitters (Shuriken-like modules), material nodes, phases, events, feel
        │
        ├──► runtimes/web     three.quarks particles + GLSL (WebGL) / TSL (WebGPU) materials generated by compiler/
        ├──► runtimes/unity   C# builds ParticleSystem + URP shaders generated by compiler/
        └──► (stage 6) Godot  GPUParticles3D + .gdshader
                 │
                 ▼
tools/render (headless Chromium) + Unity batchmode → same frames → tools/parity compares silhouette, colour, timing
```

- **FXIR** ([`spec/`](spec)) is a JSON Schema plus a DSL. Particle modules mirror Unity Shuriken (emission, shape,
  velocity, colour/size over lifetime, noise, trails, sub-emitters, texture sheet), because every Unity developer knows
  them and three.quarks maps to them.
- **Materials** are a small node set (noise, ramp, fresnel, dissolve, flipbook, distortion, soft particles,
  additive/alpha, emissive). The compiler emits GLSL, TSL and HLSL from one graph, with golden tests per node.
- **Taxonomy** ([`taxonomy/`](taxonomy)) is the map of the library: 9 axes (41 roles, 20 elements, 10 styles, attach,
  lifecycle, intensity, camera, perf, genre), 27 statuses, 15 element reactions, synonyms in en/ru/zh/ja and demand
  weights. [`catalog.yaml`](catalog.yaml) ranks 835 cells to build, most wanted first.
- **The factory** (stage 2) turns a catalog cell into an effect: an author agent writes `.fx.ts` from a brief and a style
  guide, the rig renders it, automatic checks (budget, loop seam, determinism, silhouette) and a critic score it, the
  author fixes the worst, Unity parity runs, and a human picks what ships.

## Where it stands

Measured on `main`, 05.12.2026.

| | Today | At launch (plan) |
|---|---|---|
| Effects (style variants) | **7 effects, 10 element variants**, 2 styles (toon, realistic) | top of the 835-cell catalog; count set by factory speed |
| three.js | works: `WebGLRenderer` and `WebGPURenderer`, shared batching (100 plays: 4–16 ms/frame on an RTX 4090) | same |
| Unity 6 URP | runtime, `Fx.Play/Status/Loop`, batchmode renders | effect browser window, bake to prefab |
| Parity three.js ↔ Unity | stage 0 orb matches by eye; first automatic batch: **2 of 8 variants pass** (thresholds still guesses) | every shipped effect passes for every engine it ships for |
| Phrase search | CLI + MCP over taxonomy synonyms, en/ru/zh/ja | same, plus per-effect pages |
| Agent skill | written ([`skills/tavlei-fx`](skills/tavlei-fx)) | `/plugin marketplace add`, `npx skills add` |
| Realistic textures | Blender flipbook probe done (fire, smoke, explosion) | flipbooks in the factory |
| Godot | — | second release |

Roadmap ([full plan](docs/superpowers/plans/2026-12-04-tavlei-fx-roadmap.md)): **0 skeleton** (done) → **1 compiler and
runtimes, 10 reference effects** (in progress) → 2 factory, first 100 picked → 3 skills and gallery → 4 scale →
5 launch → 6 Godot.

Honest gaps: the visual bar is "good prototype", not yet "I would ship this in my game" for every effect (the beam,
burn and shield are the strongest; the slash and coin are plain). Parity fails on most variants of the first batch.
The library is 7 effects, so most phrases find a planned cell, not a playable effect.

## Why it can matter

**The gap is real.** For 3D game VFX today you pick between paid Unity packs, VFX Graph assets that agents cannot
generate reliably, and scattered three.js demos. Nobody ships a large free library where one effect plays the same in
Unity and in the browser, and nobody is built for the way games are now written: by asking an agent.

**The demand is proven next door.** pixelfx did this for 2D sprites with an agent skill and reached about 11k GitHub stars
in its first five weeks. 3D is harder to make, which is the moat: the compiler, the parity rig and the factory are the
part that is hard to copy, and they already work.

**The agent angle compounds.** Coding agents write particle code by hand today, and it looks bad. An agent that knows
`npx tavlei-fx find` replaces fifty lines of tuning with one call that looks better. Every agent session that discovers
the library is a distribution channel that costs nothing.

**What has to go right:**
1. **Look.** Effects must be good enough that artists do not call them slop. That is the human pick and the critic loop.
2. **Count.** A launch with 7 effects will not trend; the factory has to produce hundreds of picked effects.
3. **Parity.** "Same effect in Unity and the browser" is the headline, so the parity pass rate must go from 2/8 to ~all.
4. **Discovery.** Agents must find and prefer it (skills catalogs, MCP registry, llms.txt, per-effect pages).

If the factory reaches a few effects per day at the visual bar, this is a credible top-of-category open-source project
for 3D game VFX. If it does not, it is still a solid three.js/Unity effect runtime with a small curated set.

## Repository map

| Path | What |
|---|---|
| [`effects/`](effects) | effect sources: `.fx.ts` (edit) → `.fx.json` (generated) |
| [`spec/`](spec) | FXIR schema, DSL, render rig, shared semantics and test vectors |
| [`compiler/`](compiler) | material graph → GLSL / TSL / HLSL |
| [`runtimes/web`](runtimes/web) | npm package `tavlei-fx` (three.js) |
| [`runtimes/unity`](runtimes/unity) | UPM package `com.tavlei.fx` |
| [`taxonomy/`](taxonomy), [`catalog.yaml`](catalog.yaml) | axes, synonyms, demand; ranked cells to build |
| [`skills/`](skills) | agent skill (product code) |
| [`tools/`](tools) | render rig, parity, budget, gallery, CLI + MCP, textures, progress page |
| [`examples/`](examples) | runnable projects |
| [`docs/`](docs) | design, roadmap, reports, style guides, launch plan |

Contributing rules for agents and humans: [AGENTS.md](AGENTS.md). Run `scripts/check` before every merge.

## License

MIT for code. Effects and textures are MIT or CC0, from licence-checked sources only; every AI-made texture carries a
`.provenance.json`.
