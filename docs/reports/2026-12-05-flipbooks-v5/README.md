# Generated flipbooks v5: 9 library effects from video-gen round 5 (2026-12-05)

Source: the 105 round-5 Kandinsky 6 Lite atlases (`C:/tavlei-gen/atlases/kandinsky6-lite/`, PR #219, report
`docs/reports/2026-12-video-gen-r5/`). Every atlas was looked at on grey and dark (contact sheets, 8 frames), then the
candidates in the 3D preview (web render, dark and light background, default element and neutral recolour). Jev
"usable" was only the first filter. Nothing new was generated; no cloud service was used.

## Round 5 loop atlases also fade out at their end

As in rounds 2 and 3 (v3, v4 reports), the round-5 loops were cut with `--tail-fade 0.5` next to `--loop`, so they
fade to nothing in their last frames. The three loops used here are recut from the mp4s
(`C:/tavlei-gen/clips/kandinsky6-lite/`) with the same settings minus `--tail-fade`
(`--start 2 --end 55 --loop --crossfade 8`, into `C:/tavlei-gen/atlases/v5/k6lite/`, outside the repo; the `post`
line of each provenance has the command). Seam after the crossfade (`clip_to_flipbook` seam_abs, 0-255): 2.6
(magic trail), 2.5 (void), 6.5 (smoke column; its median frame step is 3.9).

## New: luma ramp on a flipbook

Several round-5 clips are saturated (neon green sparkles, pure blue rings, blue-cast smoke). Four effects therefore
use the material stack `flipbook` + `ramp` (input `luma`, an authored gradient): the clip's brightness picks colours
from a softer ramp for its own element too, and other elements retint that ramp through the usual tint fallback.
Before this PR no effect used this pair; it renders on web (below). Unity was not run (see weak spots).

## Effects (all in cells with no effect in main, in an open PR, or in the b021/b022 manifests and briefs)

| Effect | Atlas (library name) | Source atlas | Notes |
|---|---|---|---|
| heal/burst realistic (nature) | heal_sparkle_r5_s705 | heal_sparkle_burst_r5g25s_s705 | luma ramp (soft green); additive + alpha copy for light backgrounds; rises feet to chest |
| status/regen realistic (nature) | heal_sparkle_r5_s705 (shared) | same | compound: small sparkle blooms in random spots, motes, proc bloom |
| nova/ring realistic (ice) | ring_glow_r5_s702 | shockwave_ring_r5v1_s702 | flat on the ground, luma ramp maps the clip's blue haze to black so only the ring adds light |
| splash/ripple realistic (water) | ring_ripple_r5_s702 | shockwave_ring_r5v2_s702 | flat water ripples, own colour |
| level_up/ring realistic (holy) | ring_ellipse_r5_s701 | shockwave_ring_r5v4_s701 | three rings rising and slowing; billboard of the clip's own ellipse, side view; luma ramp (holy) |
| movement/swim realistic (water) | water_splash_r5_s702 | water_splash_burst_r5g25s_s702 | the clip's water patch is the waterline; alpha blend |
| projectile/lance realistic (lightning) | magic_trail_r5_s704 | magic_projectile_trail_loop_r5g1_s704 (recut loop) | rides the projectile, turned 180 degrees for the left-to-right flight |
| vortex/black_hole realistic (void) | void_tendrils_r5_s705 | void_tendrils_loop_r5g1_s705 (recut loop) | loop copies with triangle fade; authored black core over the clip's centre |
| smoke_cloud/column realistic (neutral) | smoke_column_r5_s704 | dark_smoke_column_loop_r5g25m_s704 (recut loop) | monochrome wording; luma ramp to grey; alpha blend; rises as it rolls |

Library tier as in v3/v4: 8x8 at 128 px, colour 6 bits (5 bits for the water splash, to stay under the 1 MB per-atlas guess). Weight: 8 new atlases, 4.8 MB in `textures/flipbooks/k6lite/`
and the same in Unity Resources (about 10 MB in the repo, plus effect JSON). One atlas is shared by two effects.

Renders: `new_effects_web.jpg` (rows in table order, default element; frames 1, 3, 5, 7, 9, 11 on dark, then frames 5
and 9 on the light background).

## Rejected (looked at, not used)

- **Grows into a square or cell-filling plate** (reads as a tile): all steam_jet (16) and steam_puff (11), every arm
  including g25m; snow_puff s701/s703/s704 (8, every arm); all dark_smoke_puff (6; g25m s704 opens into a square);
  all dust_burst (16, the round-4 g3n controls included: orange square plate; g25m s702 ends as a donut);
  poison_gas_puff s702/s703 (fills the cell, as the round-5 report says); fireball_explosion s704 (a square of fire on
  a floor); heal_sparkle s703 and s704 (square glow; s704 starts as a hard star); void_tendrils s704 (square glitter);
  shockwave_ring v4 s702 (blue haze plate); wind_gust s704 (rectangle of streaks).
- **Colour cast:** dark_smoke_column g3s/g25s/g25n (5) are bright blue; g25m s701 starts as a thin leaning jet and grows into a mound (not a steady loop).
- **Not what was asked:** blood_burst s701/s702/s705 (red sparks and a red ring, not liquid); leaves_gust v3/v4 s702
  (dense carpet of leaves filling the cell).
- **Tried in 3D and cut:** void_tendrils s702 in status/curse (a fuzzy violet puffball on the body: reads as a ball, not
  a curse; the round-5 warning holds), void_tendrils s703 in vortex/black_hole (its hole is off-centre and the haze
  is a square), shockwave_ring v2 s701 in splash/ripple (the water surface ends in straight cell edges on the ground).
- **Grows from a dot / not steady:** void_tendrils s701, magic_projectile_trail s701 and s703.
- **Good, but no free cell or not needed** (weight): the five snow_puff s702 atlases (oval puffs that stay inside the
  cell; g25m is the least blue; no free realistic cell fits a snow burst), heal_sparkle s701/s702 (s705 is shared instead), magic_projectile_trail s702, shockwave_ring v1
  s701 (ragged and cloudy next to s702), v3 s701 (crisp white toon circles; the toon ring cells are taken), wind_gust
  s703 (toon streaks; the toon cells are taken), water_splash s701/s703/s704/s705 (s701 and s704 grow past the cell
  top; s703 and s705 are wide plates on a floor).

## Known weak spots

- Additive effects (nova/ring, splash/ripple, level_up/ring, projectile/lance, vortex/black_hole, the heal sparkles)
  wash out on the light background; the backings help only a little (same as v3/v4).
- `npm run factory -- check` on the new effects: [silhouette] fails on the light background for every additive one
  (guess threshold, as in v3/v4); [bounds] fails by 1 px for nova/ring, level_up/ring and projectile/lance (ground
  light or a spark reaching the frame edge; margin 2 px, a guess). heal/burst (nature), status/regen, movement/swim
  and smoke_cloud/column pass.
- The void clip is still a fuzzy ball; in vortex/black_hole the black core makes it read as a hole, but the ball's
  hair shows. Pick by eye.
- projectile/lance is a camera-facing billboard: its long axis stays horizontal on screen, not along the flight.
- level_up/ring shows the clip's own ellipse; from high cameras the rings look too flat.
- Splash, swim and smoke rise a little over their life (velocity slowed to a stop) so their base sits near the ground,
  as in splash/splash realistic.
- Unity: the `.meta` files were written by hand from existing ones (new GUIDs, same importer settings);
  `GeneratedFlipbookTests` has the 9 new cases, but `scripts/check unity` was not run (Unity lane), so the
  flipbook + luma ramp stack is untested in Unity. Web/Unity parity for these effects is not measured.
