# Kandinsky 6 on WSL2: fast Lite, Pro attempts (2026-12-05)

Machine: RTX 4090 24 GB, Windows 11 host, WSL2 Ubuntu 24.04 (CUDA through the Windows driver), torch 2.11.0+cu128,
diffusers 0.43.0, 94 GB RAM given to WSL. Licence of both models: MIT. Our outputs: CC0.

## Lite distill (`kandinskylab/Kandinsky-6.0-Lite-distill-5s-Diffusers@4c487e8b`)
- Settings: 480x864, 121 frames, 10 steps, guidance 1.0, model CPU offload, no audio, **SageAttention 1.x (Triton)**
  patched into the transformer's unmasked attention calls (`--attn sage1`).
- **32 clips (16 prompt entries x 2 seeds): median 77 s per clip (min 75, max 89), peak 16.4 GiB VRAM.**
  The Windows run without SageAttention was 103-111 s per clip, so about 27 % faster. The two changes (WSL, SageAttention 1)
  were not separated; no native-SDPA run was done in WSL.
- The weights must sit on the WSL ext4 disk (`K6_LITE_DIR`). Loading through `/mnt/c` (9p) is far too slow.
- SageAttention 2 (the CUDA build, `sageattention>=2.1.1`, which diffusers' own `sage` backend requires) was not
  installed: it needs `nvcc`, and the pip CUDA wheels in this env ship only `ptxas`. SageAttention 1.0.6 is pure
  Triton and works; Triton needs `Python.h`, so `C_INCLUDE_PATH` points at a `uv python install` build.
- Clips, sidecars and 720p web copies go to a gallery folder (`--gallery`, one folder per generator).
- Jev (`factory clip-judge`) on the 32 clips, black-background prompt: mean 7.1 of 10, 20 usable / 9 maybe / 3 reject,
  mean `has_scene_background` 0.20. The same prompts on Wan 2.2 (no CFG) scored 5.9 and 0.81; see
  `docs/reports/2026-12-wan22-probe`.

## Pro distill (`...Pro-distill-5s-Diffusers@80d5e6c7`, 29 B parameters, 57 GB transformer)
**Stopped by the owner, not used for now. No clip was produced.** What was measured:
- Windows diffusers, block group offload: about 178 s per step (earlier probe).
- WSL, weights on ext4, transformer stored as fp8 (layerwise casting) with block group offload and SageAttention 1:
  **617 s and 730 s per step** (10 steps per clip), VRAM at 23.9 GB, GPU at 100 %. That is worse than Windows. A likely
  cause is VRAM oversubscription (the driver pages to system RAM), not a transfer limit; it was not investigated further.
- Reading the 60 GB single-file transformer through `/mnt/c` mmap was I/O bound (process in `D` state); copying it to
  ext4 (about 75 min for 76 GB) fixed loading (86-159 s).
- Not tried: bitsandbytes nf4 resident in VRAM (about 15 GB, no streaming). `k6_generate.py --quant nf4` is wired for
  it for whoever picks Pro up again.

## `k6_generate.py` changes
`--fp8`, `--attn native|sage1|sage|flash`, `--compile`, `--quant none|nf4|int8`, `--accel` label, `--gen-name`,
`--gallery`, local weights through `K6_LITE_DIR` / `K6_PRO_DIR` (+ `K6_REVISION`), and meta fields for the accelerations.
