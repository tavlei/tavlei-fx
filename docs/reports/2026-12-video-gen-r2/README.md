# Video gen round 2: Kandinsky 6 Lite, 152 clips, 61 atlases (2026-12-05)

Lite distill (MIT), local 4090 in WSL, 35 new prompts x 4 seeds with `--resident` (576x320, 65 frames, no audio, Sage1)
plus 3 ice prompts x 4 seeds in normal mode (864x480, 121 frames, model offload). Prompts follow template v2 of
`docs/reports/2026-12-06-video-speed-prompts.md` (style first, one substance, positive wording, loops written as loops).
`build_jobs.py` writes `jobs_lite_r2.json` and `jobs_ice_r2.json`; `run_r2_*.sh` are the WSL launchers (paths are this
PC's), `judge_r2.sh` runs Jev on new clips. Atlases: `tools/textures/video/atlas_batch.py` (8x8, `--key soft --black 0.09
--knee 0.3 --shade 0.3 --border-fade 0.4 --follow 1.0 --tail-fade 0.5`; loops `--loop --crossfade 8`, cells 2..55). Settings
are starting points, not goals. They need `clip_to_flipbook.py --key soft` from PR #192 (flipbooks-v2).
Output (outside the repo): clips `C:/tavlei-gen/clips/kandinsky6-lite/`, atlases `C:/tavlei-gen/atlases/kandinsky6-lite/`
(png + json + .provenance.json).

Memory safety: `ram_guard.py` (15 GB, 2 s) ran the whole time and never fired; every WSL job ran under
`systemd-run --user --scope -p MemoryMax=40G`; host free RAM was 27-56 GB during runs; `wsl --shutdown` at the end.
Speed: resident 11.3 s GPU time per clip (about 15 s wall with PNG write and 720p copy, 140 clips in 40 min; prompt encoding
of 35 prompts took about 10 min once); ice normal mode 89 s per clip.

## Jev verdicts (usable / maybe / reject, 4 seeds each)
| Group | Prompt: usable/maybe/reject (Jev mean) |
|---|---|
| Water | water_splash 3/1/0 (6.97); water_droplet_crown 0/4/0 (6.55); water_swirl_loop 2/1/1 (7.20); toon_water_splash 2/1/1 (6.82) |
| Sparks, hit | sparks_shower 3/1/0 (7.28); hit_flash_spark 3/1/0 (7.20); hit_impact_ring 0/3/1 (5.95); toon_sparks_burst 0/1/3 (5.40) |
| Dust, debris, sand | dust_burst 0/3/1; debris_burst 0/1/3 (5.03); rock_debris_ring 1/2/1; sand_burst 0/3/1 |
| Smoke, steam | dark_smoke_puff 1/2/1; dark_smoke_column_loop 1/2/1; steam_jet 0/2/2 (5.55); steam_puff 0/2/2; toon_smoke_puff 0/3/1 |
| Electric, plasma, portal | electric_arc_loop 1/2/1; plasma_ball_loop 4/0/0 (7.88); portal_swirl_loop 4/0/0 (7.75); portal_swirl_violet_loop 4/0/0 (7.83); toon_portal_loop 3/0/1; toon_electric_loop 1/1/2 |
| Liquids (bubbles, lava) | poison_bubble_loop 1/3/0; acid_bubble_loop 2/1/1; lava_bubble_loop 1/1/2 |
| Light | holy_light_burst 3/0/1; holy_light_rays_loop 2/2/0 |
| Fire loops | fire_torch_loop 2/0/2; candle_flame_loop 0/3/1; campfire_loop 0/1/3 (6.12); toon_fire_loop 2/0/2; toon_magic_loop 4/0/0 (8.00) |
| Weather, nature | snow_puff 1/3/0; leaves_gust 0/1/3 (5.67) |
| Ice (normal mode) | ice_shatter 3/1/0 (7.12); frost_bloom 3/1/0 (7.38); ice_shard_burst 4/0/0 (7.35) |
| **Total (152)** | **61 usable / 53 maybe / 38 reject** |

Findings (observed, causes are guesses): loops of glowing energy (plasma, portal, magic) and ice in normal mode are the
reliable ones (all or nearly all usable). Hard-to-isolate substances fail: leaves, debris, steam, campfire, toon sparks
(mostly rejects). Ice in normal mode scored 10/12 usable against 3 of 8 in the earlier resident A/B. Not retried: prompts
with 0 usable (droplet crown, dust, hit ring, sand, steam, candle, toon smoke, leaves, debris, campfire); a rewrite with
"separate hard-edged particles" and more seeds is the next step. The 53 maybes were not atlased.
