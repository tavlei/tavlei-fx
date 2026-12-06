# PR #213 visual review: before/after on 23 changed effects

Independent reviewer pass; no code or effect files changed.

- **Before:** `origin/main` @ 744b5ca (temporary detached worktree, removed after the run).
- **After:** `web-subemitters` @ f092eb9.
- **Render:** `tools/render/src/cli.ts <effect>.fx.json --out <dir>` (seed 1, WebGL, rig default view, dark background),
  12 frames per effect. Judged on the full 4x3 sheets and on frames 1, 3, 5, 8 side by side.
- **Sample (23 of 157):** 5 hero effects (realistic / stylized_realistic) and 18 critic-passed toon effects from
  b005-b016, with aoe, nova, explosion, aura, environment loop, weather, heal, smoke, zone, level-up and vortex.

`meanDiff` is the mean absolute RGB difference per pixel over 12 frames (0-255). `cover` is the after/before ratio of
non-background pixels.

| Effect | Batch | meanDiff | cover | Verdict | Reason |
|---|---|---|---|---|---|
| aoe/eruption/realistic | hero | 0.37 | 1.02 | same | Burst, ground ring and smoke puffs unchanged. |
| explosion/magic/stylized_realistic | hero | 0.18 | 1.00 | same | Ray burst and ring identical; sparks spread a little wider. |
| explosion/large/stylized_realistic | hero | 0.40 | 1.01 | same | Fireball core and debris unchanged; smoke puffs slightly shifted. |
| portal/ground/realistic | hero | 0.12 | 1.00 | same | Disc and rings identical; motes a little more spread. |
| magic_circle/summon/stylized_realistic | hero | 0.19 | 1.00 | same | Circle identical; rising streaks spread over the full disc. |
| aoe/eruption/toon | b008 | 3.15 | 1.03 | same | Flame spikes fill the ring slightly wider; core column still reads. |
| aoe/spikes/toon | b009 | 3.85 | 1.02 | better | Spikes cover the whole rune disc instead of a centre clump; stronger AoE read. |
| nova/pulse/toon | b009 | 0.56 | 1.00 | better | Smoke puffs sit on the expanding ring edge, not inside it; clearer ring. |
| nova/shockwave/toon | b009 | 0.60 | 0.99 | same | Ring and smoke arc unchanged in read. |
| heal/ring/toon | b009 | 0.35 | 1.00 | same | Rings identical; sparkles a touch more even. |
| explosion/implosion/toon | b008 | 0.83 | 1.04 | same | Star flash and smoke mass unchanged; smoke slightly wider. |
| explosion/plasma/toon | b008 | 0.78 | 1.05 | same | Core, ring, smoke the same. |
| explosion/nuke/toon | b005 | 0.75 | 1.04 | same | Fireball and mushroom smoke the same. |
| aura/ring/toon | b007 | 0.37 | 1.00 | same | Rings identical; sparkles move toward the rim. |
| aura/power/toon | b007 | 3.79 | 1.03 | same | Ice shards spread across the oval instead of the middle; neither clearly better. |
| environment_loop/brazier/toon | b008 | 0.76 | 1.08 | same | Flame body and smoke unchanged; flame a bit fuller. |
| environment_loop/campfire/toon | b008 | 0.71 | 1.07 | same | Flame a bit fuller; read unchanged. |
| environment_loop/fireflies/toon | b013 | 3.85 | 1.05 | better | Fireflies fill the volume instead of a central knot; more natural swarm. |
| smoke_cloud/dust/toon | b013 | 1.00 | 1.07 | same | Puff a little wider; same shape. |
| zone/puddle/toon | b011 | 0.02 | 1.00 | same | Visually identical. |
| weather/ash/toon | b012 | 10.60 | 1.10 | better | Ash fills the area evenly; before it was a dense ball in the middle, wrong for weather. |
| level_up/pillar/toon | b016 | 1.60 | 1.01 | same | Pillar and ring identical; sparkle debris slightly re-placed. |
| vortex/black_hole/toon | b016 | 0.41 | 1.01 | same | Rings identical; spark streaks re-placed. |

**Counts:** better 4, same 19, worse 0.

No pair lost its focal core, turned a ring into a disc, or went sparse: non-background coverage is 0.99-1.10 of
before in every pair, and the big shapes (rings, discs, cores, pillars) come from mesh or single-particle layers that
the shape fix does not touch. The change shows up only in scattered secondary layers (sparks, shards, puffs, motes),
and where it is visible (weather, fireflies, spikes, nova smoke) it reads better.

**Recommendation:** merge as is. No follow-up author fixes needed for this sample; the 134 effects not sampled have
the same structure (shape change only on secondary layers), so a full re-critique is not needed before merge.

## Side by side (top row before, bottom row after; frames 1, 3, 5, 8)

![black_hole and weather_ash](review-black_hole-weather_ash.png)
![campfire and fireflies](review-campfire-fireflies.png)
![aoe_spikes and aura_power](review-aoe_spikes-aura_power.png)
![nova_pulse and nova_shockwave](review-nova_pulse-nova_shockwave.png)
