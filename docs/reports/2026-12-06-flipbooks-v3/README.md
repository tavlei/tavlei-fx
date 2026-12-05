# Generated flipbooks v3: 13 library effects from video-gen round 2 (2026-12-06)

Source: the round 2 Kandinsky 6 Lite atlases (`C:/tavlei-gen/atlases/kandinsky6-lite/`, PR #201). Each candidate was
looked at frame by frame on a dark and a light background (Jev "usable" was only the first filter).

## Found: every round 2 loop atlas fades out at its end

The round 2 batch cut loops with `--tail-fade 0.5` as well as `--loop --crossfade 8`, so the last frames of every loop
atlas fade to nothing and the loop pops back at the seam (seam stats were measured before the fade, so they look
fine). The loops used here are recut from the clips with the same settings minus `--tail-fade`
(`C:/tavlei-gen/atlases/v3/k6lite/`, outside the repo; the `post` line in each provenance has the command). The two
ice one-shots are recut shorter (`--end 62` / `--end 60`, `--tail-fade 0.4`) to drop a late square vapour haze.

## Effects (all in unclaimed catalog cells)

| Effect | Atlas | Notes |
|---|---|---|
| portal/vertical realistic (tech) | portal_swirl_s621 (recut loop) | additive |
| portal/ground realistic (arcane) | portal_swirl_violet_s633 (recut loop) | flat, elevated view |
| magic_circle/summon stylized_realistic (tech) | toon_magic_s703 (recut loop) | flat, elevated view |
| cast/channel stylized_realistic (tech) | toon_magic_s702 (recut loop) | |
| cast/charge realistic (lightning) | plasma_ball_s573 (recut loop) | |
| projectile/orb realistic (lightning) | plasma_ball_s571 (recut loop) | rides the projectile |
| status/shock realistic (lightning) | electric_arc_s562 (recut loop) | compound: loop/outro/proc |
| environment_loop/torch realistic (fire) | fire_torch_s644 (recut loop) | alpha blend |
| nova/pulse realistic (ice) | frost_bloom_s502 (recut, 4x4) | flat frost, elevated view |
| impact/magic realistic (ice) | ice_shard_burst_s502 (recut, 5-bit colour) | |
| splash/splash realistic (water) | water_splash_s404 (5-bit colour) | |
| splash/splash stylized_realistic (water) | toon_water_splash_s713 | |
| impact/spark realistic (physical) | sparks_shower_s423 | |

Loops with no restart: a copy of the clip starts every clip length (64 / fps) and lives two, with a triangle alpha
fade. The two live copies then show the same frame and (additive) their alphas sum to 1, so no restart or cross-fade
shows. These emitters use rate only, no burst at 0: the runtime spawns the first rate particle one step in, so a
burst at 0 would put two copies on top of each other for the first two clip lengths.
Glowing loops sit on an alpha-blended dark backing disc so they still read on a light background.

Renders: `new_effects_web.jpg` (frames 2, 5, 8 on dark, frame 5 on the light background).

## Rejected (looked at, not used)

- Visible square edge or block of colour: portal_swirl s622-s624, portal_swirl_violet s631/s632/s634, lava_bubble
  s601, acid_bubble s592/s593, poison_bubble s584, holy_light_burst s461/s463, holy_light_rays s612/s614,
  water_swirl s552, toon_water_splash s712, toon_electric s732, sparks_shower s421, hit_flash_spark s483/s484,
  ice_shatter s501-s503, ice_shard_burst s501/s503/s504, frost_bloom s501/s504, dark_smoke_puff s473, snow_puff
  s502, rock_debris_ring s453, fire_torch s642.
- Jumps or broken frames: toon_portal s741/s742, toon_magic s701.
- Straight cut edge: water_swirl s554 (flat left side), toon_fire s683/s684 (flat cut base).
- Loop seam pop: dark_smoke_column s674 (seam ratio 2.46), magic_orb s312/s314 (round 1, 2.11 / 1.55).
- Over the 1 MiB size guess even at 5-bit colour: hit_flash_spark s482 (1.24 MiB), water_splash s401 (1.17 MiB).
- Borderline, left for later: holy_light_burst s464, toon_portal s744, toon_magic s704, sparks_shower s424.

## Known weak spots

- Additive energy effects still read weakly on the light background (the backing disc helps, it does not fix it).
- Authored layers (sparks, rings, backing) keep the default element's colours under other elements; only the
  flipbook is recoloured (as in v2).
- Web/Unity parity for these effects is not measured.
