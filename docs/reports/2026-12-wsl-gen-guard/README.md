# WSL generation safety guard and fast Lite mode (2026-12-05)

- `tools/textures/video/ram_guard.py` (Windows python, stdlib only): every 2 s reads host free RAM, runs `wsl --shutdown`
  below 15 GB and logs a line. Test with `--min-free-gb 9999 --exit-after-fire`: with a WSL job (`sleep 300`) running,
  it fired in one poll and the distro was no longer running afterwards. Start it before any WSL job, stop it after.
- Each WSL job runs under `systemd-run --user --scope -p MemoryMax=...` (works on this distro).
  **Wan 2.2 A14B (two fp8 experts on CPU + umT5 + compile) does not fit under 40G**: the cgroup hit `max` about 1.7 M times,
  27 GB went to swap and clips took 250-630 s instead of 107 s. Kandinsky Lite fits easily (peak host use far below 40G).
- `k6_generate.py --resident`: encode all prompts once, free Qwen, keep DiT + VAE on the GPU (no model offload swaps).
  A/B on 3 v2 prompts x 2 seeds, same seeds, Jev mean of 4 scores:

| Config | s per clip | peak VRAM | Jev mean (6 clips) |
|---|---|---|---|
| 864x480, 121 frames, model offload | 83-106 | 16.4 GiB | 6.95 |
| 576x320, 65 frames, `--resident` | 11-14 | 12.6 GiB | 6.45 (arcane up, ice down 7.35 to 5.5) |

  Used for the batch of 14 prompts x 4 seeds (56 clips, about 12 min): 16 usable, 22 maybe, 18 reject.

## Wan 2.2 A14B, CFG 3.5 high-noise expert, `--framing` (12 clips, 4 prompts x 3 seeds)
arcane_burst 3 usable, fire_explosion 3 usable, magic_circle 3 usable, toon_fire_burst 3 maybe. Under the 40G cap clips took
250-630 s (first 3, compile + swapping); the rest about 410 s. Atlases: 16 Lite + 9 Wan in `C:/tavlei-gen/atlases/`.
