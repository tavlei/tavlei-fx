# Generated flipbooks v6: six textures the realistic authors kept missing (2026-12-06)

Kandinsky 6 Lite distill (MIT), local RTX 4090 in WSL, resident mode, 576x320, 65 frames, Sage1, 10 steps, same
launcher settings as round 5. 42 new clips (6 targets x 2 wordings x 3 seeds, plus a second fire pass of 2 wordings x
3 seeds), all Jev-judged (clip-v2) and all cut to atlases so every clip could be looked at, not only the Jev-usable
ones. No cloud generation; only the Jev judge call went out, as in rounds 2-5.

Library: 6 atlases in `textures/flipbooks/k6lite/` (8x8 at 128 px, colour 6 bits, **greyscale**), 2.4 MB in all.
No effect uses them yet; they are inputs for the realistic authors. `contact_sheet.jpg`: the six atlases on grey and
dark, frames 1, 10, 19, 28, 37, 46, 55, 64.

| Target | Library atlas | Source clip (Jev) | Notes |
|---|---|---|---|
| Fire burst | fire_burst_r6_s801 | fire_burst_r6c_s801 (usable 7.7) | pass 2 wording; round, stays in the cell, white-hot core cools outward, no halo in early frames; empty after frame ~53 |
| Directional spark spray | spark_spray_r6_s801 | spark_spray_r6a_s801 (maybe 6.3) | dense cone of streaks from the left edge to the right; source point sits at the cell's left edge |
| Smoke puff | smoke_puff_r6_s802 | smoke_puff_r6a_s802 (usable 7.4) | grows from a small curl, alpha falls in even steps to 0 (58, 56, 53 ... 3, 2, 1, 0 mean alpha over the last 24 frames): no pop |
| Water splash | water_splash_r6_s802 | water_splash_r6a_s802 (usable 7.1) | crown of jets and drops on a thin waterline, stays inside the cell |
| Dust kick-up | dust_kick_r6_s802 | dust_kick_r6a_s802 (maybe 6.4) | low wide band along the ground, settles and thins out |
| Flamethrower / breath loop | flame_stream_r6_s801 | flame_stream_loop_r6b_s801 (maybe 6.8) | steady jet left to right; loop seam after crossfade 3.5 (0-255), 1.04x a normal frame step |

Jev was the first filter only: no kept clip was a Jev reject; the pick is by eye on grey and dark.

## Pipeline changes
- `clip_to_flipbook.py --crop N` with N larger than the clip's short side now pads with black (transparent after the
  key). All six atlases use `--crop 576` (the clip width): the effects are wider than the 320 px square crop, which
  cut them into square plates (the r5 "grows into a square" failure). Test with a negative control (failed before).
- `atlas_to_library.py --grey` stores brightness only (Rec. 709 weights, alpha untouched), recorded in
  `library_post`. The neutral clips carried a blue cast (round-5 saturation issue) and the rule here is white or grey
  atlases with the colour in the engine. Test added (failed before).
- Loops cut without `--tail-fade` (v5 lesson). Bursts keep `--tail-fade 0.5`, which is what makes the smoke end smooth.

## Files
`build_jobs.py` (writes `jobs_v6_k6.json`, `jobs_v6_k6_fire2.json`, `jobs_v6_wan.json`), `atlas_v6.py` (atlas every
clip, optional padded crop), `judge_v6.sh` (Jev, key from `OPENROUTER_KEY_FILE`). Clips:
`C:/tavlei-gen/clips/kandinsky6-lite/*_r6[a-d]_s80[1-3].mp4`; all atlases (square and padded crops):
`C:/tavlei-gen/atlases/v6/`; review sheets: `C:/tavlei-gen/previews/v6/`.

## Rejected (looked at, not used)
- **Fire pass 1 (r6a, r6b, 6 clips):** every burst filled the frame; square crop = square plate, padded crop = flat
  cut top and bottom; none reached soot. Pass 2 (`SMALLER` sentence) fixed the size for r6c; r6c_s802 is the runner-up
  (starts as a tiny white-yellow point, nicer birth, but a straight cut edge at its peak); r6d s801/s803 Jev rejects.
- **Sparks:** r6b (all) spray in every direction, not one; r6a_s802/s803 fill the cell height (hard top and bottom).
- **Smoke:** r6a_s803 is a donut; r6a_s801, r6b s801/s803 fill the frame; r6b_s802 is fine (runner-up, a white cloud).
- **Water:** r6a_s801/s803 and r6b_s801/s803 are big ripple discs or plates seen from above; r6b_s802 is a dome
  splash (runner-up).
- **Dust:** r6a_s803 and r6b_s803 fill the frame (a floor of dust); r6a_s801 and r6b_s801 end as a flat mirror disc;
  r6b_s802 is a mound that rises from a flat base (runner-up).
- **Flame stream:** r6a_s802/s803 and r6b_s802/s803 swell and shrink (not steady); r6a_s801 is good too (seam 1.27).
- **Wan 2.2 A14B:** the 4 planned fire clips did not run. The job was killed while loading the experts under the
  40 GB cgroup cap (exit 137), with host free RAM already at 24 GB from WSL's page cache; not retried, to keep the
  20 GB floor.

## Weak spots
- **Fire has no soot stage in the atlas.** The clips fade through dark red; the soft key treats dark grey-brown soot
  as background. Soot needs its own smoke layer (e.g. smoke_puff_r6) in the effect.
- **Greyscale fire:** on alpha blend the cool red edges become a dark rim (red has low luma). Use additive blend or a
  luma ramp (the v5 `flipbook` + `ramp` stack) to get white-yellow, orange, dark red back from brightness.
- Dust reads as soft smoke; the grit and pebbles asked for are barely there.
- The spark and flame sources sit at the cell's left edge and are softened by the border fade.
- The water splash sits on a thin waterline (part of the clip).
- Not run: 3D preview renders, Unity, `factory check` (no effect uses the atlases yet).
