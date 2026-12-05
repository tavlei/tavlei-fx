# Wan 2.2 VFX probe vs Kandinsky 6 (2026-12-05, board card #34)

Machine: RTX 4090 24 GB, Windows 11 host, **WSL2 Ubuntu 24.04** (CUDA through the Windows driver), torch 2.11.0+cu128,
diffusers 0.43.0. Our outputs: CC0 (each clip sidecar says so). Kandinsky side: see `docs/reports/2026-12-kandinsky6-wsl`
(PR #170) and `docs/reports/2026-12-kandinsky6-probe`.

## Models and licences (read from the model cards, all public, no login)
| Repo | Revision | Licence |
|---|---|---|
| `Wan-AI/Wan2.2-T2V-A14B-Diffusers` (two 14 B experts, high/low noise) | `5be7df96` | Apache-2.0 |
| `lightx2v/Wan2.2-Lightning`, folder `Wan2.2-T2V-A14B-4steps-lora-250928` (high/low LoRA) | `18bccf88` | Apache-2.0 |
| `FastVideo/FastWan2.2-TI2V-5B-FullAttn-Diffusers` (downloaded, **not generated**: see "Not done") | `3e187042` | Apache-2.0 |

## Setup (the fastest practical one)
Step-distilled A14B: Lightning 4-step LoRAs fused into both experts, 4 steps, guidance 1.0 (the LoRA's design), fp8
weight storage (diffusers layerwise casting, bf16 compute), each expert CPU-offloaded as a whole (only one 14 GB expert
sits in VRAM at a time), 480x832, 81 frames, 16 fps (5 s). Tool: `tools/textures/video/wan_generate.py`.

### Accelerations tried (one prompt, `fire_explosion`, 2 seeds)
| Config | s per clip | Notes |
|---|---|---|
| Lightning 4 step + fp8 + SDPA | **115 s** (114.5, 115.2) | baseline for the distilled setup |
| + SageAttention 1 (Triton) + `torch.compile` of the repeated blocks | **91 s** warm (149 s for the first clip = compile) | worked |
| the same, full 32-clip batch, no CFG | **median 70.8 s** (68-210) | one process, model loaded once, 6-12 min load |
| + real CFG 3.5 on the high-noise expert only | **median 106.9 s** (48 clips) | see "Backdrop" |
Peak VRAM 18.4-18.5 GiB reserved in all configs. The 91 s and 70.8 s figures were measured on different runs; the
difference was not investigated (the batch ran after a warmed page cache).
- **SageAttention 2** (CUDA build) did not install: it needs `nvcc`, and the pip CUDA wheels here ship only `ptxas`
  (no passwordless sudo for `apt`). SageAttention 1.0.6 is pure Triton and works; it needs `Python.h`, so
  `C_INCLUDE_PATH` points at a `uv python install` build. diffusers' own `sage` backend wants >=2.1.1 and rejects
  masks, so the tool wraps the transformer's attention call (unmasked calls go to `sageattn`).
- **Not measured: the non-distilled A14B baseline** (40 steps + CFG, about 10x the transformer evaluations; not run).
- TeaCache / MagCache: not tried.

### Backdrop problem and the CFG fix
The first distilled batch (guidance 1) put a studio backdrop behind most effects (curtains, fabric, floor, star
speckle). The Jev critic (`factory clip-judge`, mean of 4 scores out of 10, `has_scene_background` 0-1):
| Set | clips | verdicts | mean | background |
|---|---|---|---|---|
| Wan, guidance 1 (negatives have no effect at CFG 1) | 32 | 5 usable, 27 reject | 5.9 | 0.81 |
| Wan, CFG 3.5 on the high-noise expert, 1.0 on the low-noise one | 48 | 19 usable, 20 maybe, 9 reject | 6.6 | 0.24 |
| Kandinsky 6 Lite (WSL, SageAttention 1) | 32 | 20 usable, 9 maybe, 3 reject | 7.1 | 0.20 |
Same prompts and seed, `fire_explosion_s11`: background 0.95 to 0.24, mean 6.0 to 8.0 (pair in `contact/cfgpair_*`;
mp4 pair in `C:/tavlei-gen/clips/wan22-cfg/`, not in the repo). Prompt also carries "isolated on a pure solid black
background, no backdrop, no fabric, no studio, no wall" and an extended negative prompt, but at CFG 1 alone these did
not remove the backdrop. Cost of the fix: 107 s instead of 71 s per clip, because diffusers also computes the unused
negative branch in the low-noise steps. NAG and a black first frame (I2V / TI2V) were not tried.

## Runs
- 16 prompt entries x 2 seeds at guidance 1: the 8 base prompts of `jobs.json` (audio sentence dropped) and the 8
  "_small" variants (small, central third, wide black margins). 32 clips. Then 48 CFG-3.5 clips (more seeds).
- Kandinsky 6 Lite, same 32 jobs: median **77 s** per clip (WSL + SageAttention 1, 16.4 GiB peak), 480x864, 121 frames, 24 fps.
- All clips, sidecars (`model, revision, licence, settings, seconds, steps, accel`) and `.jev.json` are in the gallery
  `C:/tavlei-gen/clips/{wan22,kandinsky6-lite}/`. In the repo: `contact/` (8-frame sheets of the 32 guidance-1 clips and
  the CFG pairs), `sbs/` (4 Kandinsky Lite vs Wan sheets, same prompt and seed), `atlases/` (3 atlases with grey
  previews, flipbook tool defaults plus `--black` and `--edge-fade`), `clips/` (4 small mp4s).

## Verdict per style (Jev means; my own look at the contact sheets)
| Style | Kandinsky Lite | Wan 2.2 A14B + Lightning |
|---|---|---|
| Realistic (24 clips per set, guidance-1 Wan) | mean 7.35, 18 usable | guidance 1: 5.96, 5 usable; **CFG 3.5 (36 clips): 6.81, 17 usable** |
| Toon / anime (8 clips; Wan CFG 3.5: 12) | mean 6.44, 2 usable. Toon fire is flat, one colour wobble | guidance 1: 5.62, all reject; CFG 3.5: 6.12, 2 usable |
- Arcane burst: Wan is the best result of the probe (clean purple burst, `wan_arcane_burst_s42`), but it reaches the frame edge.
- Fire explosion: both good; Wan at CFG 3.5 is usable 4 of 4 seeds, with more particle detail and fast turbulent smoke.
- Smoke puff and lightning: Lite is better and more reliable; Wan smoke shows a curtain backdrop at CFG 1.
- Toon fire: Wan has real toon timing (flame, pop, round flat dark smoke puffs, `wan_toon_fire_burst_s71`) that Lite does not, but with a speckled backdrop that needs the black clamp.
- Fire loop (flame column): weak on Wan (mostly maybe/reject); Lite's earlier best loop remains the better source.
- Anime slash: fail on both.
- Framing: neither keeps effects off the frame border without the "_small" wording; Wan arcane and explosion clips still touch it.

## Recommendation
- **Default generator for realistic elements: Kandinsky 6 Lite.** Cheaper (77 s), cleaner black, Jev 7.1.
- **Wan 2.2 A14B + Lightning with CFG 3.5 on the high-noise expert** for what Lite cannot do: arcane/energy bursts, detailed
  explosions with debris, toon timing. 107 s per clip. Always run it with the black-level clamp; generate several seeds and
  filter with Jev (about 40 % usable).
- Neither is a one-shot answer for stylised toon/anime hero effects. Keep a human pick in the loop.

## Not done
- **FastWan 2.2 TI2V-5B** (3-step DMD): weights downloaded (23 GB) but no clip. The first run hit "CUDA OOM, 122 GiB
  allocated" in the VAE decode and a debug rerun ballooned vmmemWSL to 92 GB (shared GPU memory spill counts in the VM),
  which probably caused the host crash that ended the night session (not proven). See the next section.
- Kandinsky 6 Pro: stopped by the owner (617-730 s per step in WSL, see PR #170).
- NAG, I2V black first frame, TurboWan, non-distilled baseline, TeaCache.

## Host-memory safety (WSL2)
WSL with `memory=96GB` starved the host. Lessons: keep `memory=64GB`, `autoMemoryReclaim=dropcache`; run one model per
process; `wan_generate.py` waits before each clip until the Windows host has `--min-host-free-gb` (default 20) free RAM.
A runaway GPU allocation spills into Windows shared memory and shows up as vmmemWSL growth: cap it with
`torch.cuda.set_per_process_memory_fraction` and keep a host-side watchdog that runs `wsl --shutdown`.

## Disk
WSL disk (`ext4.vhdx` on C:) 375 GB after the run (it does not shrink by itself; Pro weights were deleted afterwards).
Model caches inside it: Wan A14B bf16 + LoRAs ~120 GB, Kandinsky Lite 25 GB, FastWan 23 GB, venv ~11 GB.
Clips and raw frames: `C:/tavlei-gen` (28 GB with raw frames; atlases 39 MB).
