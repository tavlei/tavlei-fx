# Generated flipbooks v4: 10 library effects from video-gen round 3 (2026-12-06)

Source: the round 3 Kandinsky 6 Lite atlases (`C:/tavlei-gen/atlases/kandinsky6-lite/`, the 45 `*_[abc]_s70x` atlases
of PR #207). Each was looked at frame by frame on grey and dark (contact sheets), then the candidates in the 3D preview
(web render, dark and light background, default element and neutral recolour). Jev "usable" was only the first filter.

## Round 3 loop atlases also fade out at their end

As in round 2 (see the v3 report), the round 3 batch cut every loop with `--tail-fade 0.5` and no `--loop`, so the
atlases fade to nothing in their last frames and would pop at the seam. The loops used here are recut from the mp4s
(`C:/tavlei-gen/clips/kandinsky6-lite/`; the raw frames were deleted) with the same key settings minus `--tail-fade`,
plus `--start 2 --end 55 --loop --crossfade 8` (`C:/tavlei-gen/atlases/v4/k6lite/`, outside the repo; the `post` line
in each provenance has the command). Seam check on the renders (mean abs difference of the two seam frames, 0-255):
0.2-1.2, like v3.

## Effects (all in cells with no effect in main or in an open PR)

| Effect | Atlas | Notes |
|---|---|---|
| environment_loop/candle realistic (fire) | candle_flame_a_s701 | alpha blend, snuff wisp in the outro |
| environment_loop/brazier realistic (fire) | fire_torch_a_s702 | alpha blend |
| environment_loop/torch stylized_realistic (fire) | toon_fire_c_s702 | painted flame, torch layers |
| status/burn realistic (fire) | fire_torch_a_s702 (shared with brazier) | compound: loop/outro/proc; random-frame tongues |
| status/burn stylized_realistic (fire) | toon_fire_a_s702 | same layers as realistic |
| projectile/bolt realistic (lightning) | electric_arc_c_s702 | rides the projectile |
| muzzle/magic realistic (lightning) | electric_arc_a_s702 | one-shot, a third of a second of the clip |
| nova/shockwave realistic (lightning) | electric_arc_a_s704 | one-shot starburst plus ground rings |
| zone/trap realistic (ice) | magic_rune_a_s701 | flat, elevated view; intro rune hands over to the loop (alphas sum to 1) |
| aoe/circle realistic (ice) | magic_rune_a_s701 (shared with zone/trap) | one-shot, flat, elevated view |

Library tier as in v3: 8x8 at 128 px, colour 6 bits (5 bits for the busier atlases). Weight: 8 new atlases,
4.8 MB in `textures/flipbooks/k6lite/` and the same in Unity Resources (about 9.6 MB in the repo, plus effect JSON).
Two atlases are shared by two effects each to keep the weight down.

Renders: `new_effects_web.jpg` (rows in table order; frames 1, 3, 5, 7, 9, 11 on dark, frame 5 on the light background).

## Rejected (looked at, not used)

- Square or cell-filling plate (reads as a tile or a blob): all smoke and steam (dark_smoke_column a_s704, dark_smoke_puff
  a_s702/s704/s706, steam_jet a_s702/s704, toon_smoke_puff b_s702, snow_puff a_s702), all dust and debris (debris_burst
  a_s706, dust_burst a_s702/s704, sand_burst a_s704, rock_debris_ring c_s704, leaves_gust a_s703, shockwave_ring a_s702;
  the orange dust is also saturated), fire_torch a_s704, toon_fire a_s703/s704, electric_arc a_s706, toon_electric
  c_s702 (dark square behind the bolt) and c_s704, magic_rune a_s703/s706/b_s702 (flat filled discs).
- Rune discs whose edge stays a rounded square even with a radial edge fade: magic_rune a_s704 and a_s702 (tried in
  aoe/circle), c_s702 (tried in zone/mine: a fuzzy glowing coin, the audit's "plate" fault).
- Flame touching the cell sides (straight cut edges in 3D): campfire a_s705 (tried in environment_loop/campfire; a
  radial edge fade made it a round blob).
- Blue root reads as a blue blob under each tongue on a body: candle_flame c_s702 (tried in status/burn).
- Grows from nothing (not a steady loop): campfire a_s701, electric_arc a_s701/s703/s705.
- Odd shape: candle_flame a_s703 (a dome), a_s705 (saturated blue base), magic_rune b_s701 (dark rings, plate-like).

## Known weak spots

- Additive effects (bolt, muzzle, nova, trap, aoe) wash out to white on the light background; the backings help only a
  little (same as v3).
- The muzzle flare is a camera-facing billboard: its wide axis is horizontal on screen, not along the firing line.
- Authored layers keep the default element's colours under other elements; only the flipbook is recoloured (as in v3).
- `npm run factory -- check` on the new effects: every additive one fails the [silhouette] guess on the light
  background (the same as the v3 effects, e.g. environment_loop/torch realistic); muzzle/magic and projectile/bolt
  fail [bounds] by 1 px where their ground light reaches the frame edge (margin 2 px, a guess). No other failures.
- Web/Unity parity for these effects is not measured; `scripts/check unity` was not run (Unity lane).
