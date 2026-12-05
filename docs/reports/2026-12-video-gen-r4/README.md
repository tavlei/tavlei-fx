# Video gen round 4: guidance + negative prompt for the weak groups, more seeds of the strong ones (2026-12-05)

Kandinsky 6 Lite distill (MIT), local 4090 in WSL, 576x320, 65 frames, no audio, Sage1, 10 steps; 162 new clips, all
Jev-judged (clip-v2). Round 3 (PR #207) left steam, snow, leaves, smoke and the shockwave ring weak and never tested
guidance or a negative prompt, because resident mode ran at guidance 1.

**Change:** `k6_generate.py` now reads per-job `"guidance"` and `"negative"`. Guidance above 1 runs classifier-free
guidance with that negative prompt (or the Kandinsky 6 default). This works **inside resident mode**: the negative is
encoded together with the prompt before Qwen is freed. So the A/B ran at the round-3 settings and size, 17 s per clip
against 11 s. Normal (offload) mode would take about 89 s per clip at 864x480. Normal mode now also accepts the
negative prompt (`"negative"` key). `meta.json` and the atlas `.provenance.json` record the guidance and negative prompt.
The distilled checkpoint's docs say "run with guidance 1"; it still works at 2-5 (see below).

## Stage A: guidance x negative prompt on the weak subjects (paired seeds)
Same prompt as round 3 (variant a, the long particle-sheet prompt), same seeds. The control g1 is the round-3 clip
with the same seed. Arms: g2d = guidance 2 + default K6 negative; g2n / g3n / g5n = guidance 2 / 3 / 5 + our negative
`NEG` (camera motion, zoom, background, ground, floor, horizon, scenery, text, watermark, blur, single blob, solid
mass, smooth featureless shape, scene cut, low quality; full text in `build_jobs.py`).

| Weak subjects, Jev usable / clips (mean) | g1 (r3) | g2d | g2n | g3n | g5n |
|---|---|---|---|---|---|
| Seeds 701-702 (7 subjects) | 4/14 (6.4) | 5/14 (6.6) | 4/14 (6.7) | **8/14 (6.9)** | 5/14 (6.8) |
| Fresh seeds 703-706, g3n only | 5/28 (6.5) | | | **14/28 (6.9)** | |

g3n was picked on seeds 701-702, then tested on 4 fresh seeds. On those fresh seeds it gets **50% usable against 18% at guidance 1**.

| Group, seeds 701-706 | g1 usable | g3n usable |
|---|---|---|
| Steam (jet, puff) | 2/12 | **9/12** |
| Snow (puff) | 1/6 | **6/6** |
| Smoke (puff, column loop) | 4/12 | 4/12 |
| Shockwave ring | 1/6 | 3/6 |
| Leaves (gust) | 1/6 | 0/6 |
| **All weak** | **9/42 (21%)** | **22/42 (52%)** |
Per-subject numbers in `tally.md`. Cells are small: one or two clips of difference is noise. The steam and snow jumps are not.

Observed (my eye, `g1_vs_g3n.jpg`):
- g3n keeps the element inside the frame with a clean black margin. At g1 the snow fills the frame as grey fog, and the
  steam grows past the frame edge.
- Cost: colours get **more saturated**. The "faint blue tint" of steam turns strong blue, and snow turns blue-white.
  That is fine for magic or frost; for neutral steam, desaturate the atlas or drop "blue tint" from the prompt (not tested).
- The shockwave ring is still a soft glowing disc, not a ring, even when Jev rates it usable. A human should check
  those 3 before use; a ring still needs a procedural or Blender source.
- Leaves stay unusable at every setting. The smoke column loop did not improve either.
- g5n is too strong: it over-saturates and scores lower than g3n.

## Stage B: more seeds of the strong subjects, five new families (guidance 1, long prompt)
| Subject | usable / clips (Jev mean) |
|---|---|
| electric_arc_loop (8 new seeds) | 7/8 (7.3) |
| magic_rune_loop (8) | 8/8 (7.9) |
| toon_fire_loop (8) | 5/8 (7.1) |
| candle_flame_loop (8) | 3/8 (6.8) |
| fire_torch_loop (8) | 2/8 (6.8) |
| campfire_loop (8) | 1/8 (6.5) |
| new: portal_swirl_loop (6) | 6/6 (7.6) |
| new: holy_rays_loop (6) | 6/6 (7.7) |
| new: ice_shards_burst (6) | 4/6 (7.1) |
| new: heal_sparkles_loop (6) | 2/6 (6.6) |
| new: poison_bubbles_loop (6) | 2/6 (6.8) |
| **Total** | **46/78 (59%)** |
- Electric, rune, portal and holy rays are close to certain: about 1 usable clip per seed.
- Fire loops regressed against round-3 stage 2 (11/32 here against 7/16 there). Campfire and torch are about 1 in 4 or
  worse. These fire loops are the next candidates for g3n; that was not tested this round.

## Usable rate, all of round 4
| Part | clips | usable | rate |
|---|---|---|---|
| Stage A, all arms (701-702) | 56 | 22 | 39% |
| Stage A2, g3n (703-706) | 28 | 14 | 50% |
| Stage B, strong + new (g1) | 78 | 46 | 59% |
| **Round 4** | **162** | **82** | **51%** |
Round 3 for comparison: 190 clips, 45 usable (24%).

## Atlases
- All 82 usable clips are now 8x8 atlases with `--key soft` and a `.provenance.json`, in `C:/tavlei-gen/atlases/kandinsky6-lite/`.
  The settings are the round-2/3 `atlas_batch.py` ones. Raw frames were deleted; the mp4s stay in `C:/tavlei-gen/clips/kandinsky6-lite/`.
- **Bug fixed:** `atlas_batch.py` only cut ids *ending* in `_loop` as loops. Every round-3 id carries a variant suffix
  (`electric_arc_loop_a`), so all **31 round-3 loop atlases were cut as one-shot bursts**: no crossfade, a seam jump at
  the wrap. Now any `_loop` token counts as a loop, and the tool falls back to the gallery mp4 when the frames are gone.
  The 31 atlases were re-cut from the mp4s as loops; for example, electric_arc_loop_a_s701 had seam ratio 2.96 and now has 1.00.
  The old files are in `C:/tavlei-gen/atlases/_r3_loops_cut_as_bursts/`; delete them once checked.
  `test_atlas_batch.py` covers this; it fails on the old `atlas_batch.py`.

## Memory and runtime
- `ram_guard.py` (15 GB, 2 s) ran the whole session and never fired; free RAM at the start was 85 GB.
- Every WSL job ran under `systemd-run --user --scope -p MemoryMax=40G`.
- VRAM peak was 12.6 GiB for both g1 and CFG. GPU time per clip: 11.2 s at g1, 17.2 s with CFG.
- Encoding the 28 stage-A prompts and negatives took about 15 min. Strata was not running.
- C: stayed above 65 GB free.
- At the end the guard was stopped and `wsl --shutdown` was run.

## Files and how to run
- `build_jobs.py` writes `jobs_r4_cfg.json`, `jobs_r4_mass.json` and `subjects.json`; `build_jobs.py stage2 g3n` writes `jobs_r4_cfg2.json`.
- `run_r4.sh <jobs>` is the WSL launcher (paths are this PC's). `judge_r4.sh <abs path to jobs>` runs the Jev judge;
  the key is read from `OPENROUTER_KEY_FILE`.
- `tally.py` writes `tally.md`.
- Then `atlas_batch.py --raw C:/tavlei-gen/raw/k6_r4 ... --rm-frames`.

The guidance values 2/3/5 and the negative-prompt wording are first tries, not tuned targets.

## Next (not done)
- g3n + NEG for the fire loops, dust/debris and sand.
- A desaturated or neutral-colour steam prompt at g3n.
- A guidance 2.5-4 sweep on more seeds.
- A procedural or Blender source for the ring shockwave and the leaves.
