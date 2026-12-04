# Kandinsky 6.0 Video probe for VFX flipbooks (1b.2, #32)

Date: 2026-12-04/05. Machine: RTX 4090 24 GB, Windows 11, diffusers 0.43.0, torch 2.11.0+cu128, plain SDPA (no
SageAttention or FlashAttention on Windows). Model licence: MIT. Our outputs: CC0 (see each `.provenance.json`).

## What ran
- **Lite distill** (`kandinskylab/Kandinsky-6.0-Lite-distill-5s-Diffusers@4c487e8b`): 21 clips. That is 8 prompts × 2
  seeds (`jobs.json`) plus 5 framing-fix clips (`jobs_r2.json`). Each clip is 480×864, 121 frames, 10 steps,
  guidance 1.0, with model CPU offload.
  **103–111 s per clip (first clip 123 s), peak 16.4 GiB VRAM reserved.** Load takes 39 s. The vendor quotes 68 s
  with SageAttention.
- **Pro distill** (`...Pro-distill-5s-Diffusers@80d5e6c7`, 76 GB on disk): **no finished clip.** With diffusers block
  group offload on Windows, a step took **~178 s** (≈30 min per clip, against 235 s per clip in the vendor's 4090
  table), and VRAM sat at 23.8 GB, so it was probably spilling into shared memory. After 10 steps the run crashed
  in the VAE decode, because `vae.decode` bypasses the group-offload hooks. Fixed in `k6_generate.py` (VAEs and
  vocoder stay resident, plus an optional `--mem-fraction` cap), but there was no time left to rerun.
  `jobs_pro.json` holds the 4 Pro prompts ready to run. **Pro verdict: not measured.** The next try should use the
  official native pipeline (`just`, block offload) in WSL rather than diffusers on Windows.

Contact sheets of every clip are in `contact/` (8 frames, #101014).

## Per-prompt verdicts (Lite)
| Prompt | Verdict |
|---|---|
| fire_explosion (r1) | Convincing fireball → smoke, real sim look. But it overflows the frame and drifts off-centre. Not usable as an atlas. |
| fire_explosion_small s13 (r2) | Stays centred and contained. Flash, then fire, then grey smoke, then black. The black floor is lifted (~19/255) and a glow halo needs `--black 0.10 --edge-fade`. **Best realistic one-shot.** Smoke is soft and low-detail. |
| smoke_puff | Nice rolling curls (s21 forms a ring), but it fills the frame by mid-clip. The "small" variant stays contained but looks blobby and re-puffs. Mediocre. |
| fire_loop (campfire) | Ignores "no logs": logs and ground appear every time. Fail. |
| fire_loop_v2 s33 | A single free-floating flame column, no fuel. **Best clip**: loops with a seam ratio of 1.61 → 0.91 after a 12-frame crossfade. Faint yellow-green fringes in thin flame after un-premultiply. |
| arcane_burst | Pretty purple energy. But s41 has scene jumps (ring → black → new burst) and s42 is a near-static glow. Not a clean one-shot. |
| ice_shatter | s52 is a graphic shard starburst that fills the frame. s51 looks like cotton or flakes. Not ice-like enough. |
| lightning_impact | s62 makes good radial arcs after the strike and works with an edge fade. s61 has gaps and a full-white frame. Arcs reach the frame edge. |
| toon_fire_burst | s71 has real cel bands (yellow / orange / red) and is centred, but it **wobbles in place rather than bursting**, so it is usable as a toon fire *loop*. Its grey background (18/255) needs `--black 0.09`. s72 is a sun on a light-grey cloud. Fail. |
| anime_slash | Fail. s82 draws a knife, s81 is messy white blobs with hard cuts. |

## Problems seen
- **Framing:** almost every clip touches the frame border (`frames_border>10` is 93–121 of 121). Without "shot from
  far away… occupies only the central third… wide black margins that it never touches", the model fills the frame.
- **Black level:** the p5 floor is 2–8/255 on realistic clips and 12–19/255 on toon and lightning. A clamp is
  needed, and glow halos then need a radial edge fade (`--edge-fade 0.55–0.85`).
- **Cuts and flashes:** stylised and magic prompts produce editing cuts and full-white frames (arcane s41,
  lightning s61, anime).
- **Looping:** only the flame column loops well. One-shots end on black, which is good.
- **Stylised:** weak. Toon gets the colour bands but not toon timing (no pop or overshoot). Anime slash fails.

## "Truly beautiful" bar
Would pass after a human look: `lite_fire_loop` (flame column) and maybe `lite_fire_explosion` as a small,
distant explosion. Does not pass: smoke (soft), ice, arcane, anime slash, campfire. Lightning and toon fire loop
are borderline (usable secondary layers, not hero effects).

## Recommended prompt pattern
"Visual effects stock footage on a pure black background, shot from far away: a small <element> floating in the
middle of a large empty black frame … occupies only the central third … wide empty black margins that it never
touches … Static locked-off tripod camera … No ground, no fuel/logs, no environment … Audio: …". Name what is
missing ("no fuel, no logs") explicitly. Avoid "campfire", which brings logs. Avoid "sword", which draws a
weapon.

## Factory?
**Yes for Lite, for realistic fire, flame and explosion elements**, as one generator next to Blender sims: ~105 s
per clip, MIT, clean provenance. The pass rate is low (≈2 good out of 21 clips), so it needs over-generation and
an automated filter (border luma, cut detector, black floor; the stats are in each atlas sidecar). **No for
stylised (toon/anime) effects.** Pro is undecided until it runs on the native pipeline.

## Audio (not listened to; silent run, metrics only)
44.1 kHz, 5.06 s. Explosion: peak −1.4 dBFS, its envelope peaks with the flash and then decays. Fire loop:
steady −40 dB crackle (centroid 5.3 kHz). Lightning: hits 0 dBFS (clipping risk). Envelopes follow the picture,
which is plausible for placeholder SFX. Needs a human listen. Samples are in `audio/`.

## Files
- `atlases/`: 8×8 atlases at 256 px cells (straight alpha) with `.json` sidecar and `.provenance.json`;
  `*_ongrey.jpg` shows each atlas over grey.
- `clips/`: 4 source mp4s (<1 MB each). `audio/`: 3 wavs. `contact/`: 21 contact sheets.
- Tools: `tools/textures/video/k6_generate.py` (generation, needs `.venv-k6`) and
  `tools/textures/video/clip_to_flipbook.py` (uv script, tested in `test_clip_to_flipbook.py`).
