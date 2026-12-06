# Video gen round 3: prompt variants for the weak groups, Kandinsky 6 Lite (2026-12-05)

Goal: raise the usable rate of the groups that were weak in round 2 (PR #201). Same setup as round 2: Lite distill,
`--resident` (576x320, 65 frames, no audio, Sage1), 4090 in WSL. Resident mode runs at guidance 1, so **a negative prompt
and guidance have no effect in this mode; all steering is positive wording** (checked in `k6_generate.py`: resident
requires guidance 1, no negative branch). Settings were not varied; wording was.

Method: 19 subjects x 3 prompt variants x 2 seeds (701, 702) = 114 clips, Jev clip-judge on every clip; the best variant per subject
(usable count, then Jev mean; `pick_best.py`) got 4 more seeds (703-706) = 76 clips. 190 clips in total.
Subjects: the weak r2 subjects plus two new families (`shockwave_ring`, `magic_rune_loop`).
Every usable clip became an 8x8 atlas (`atlas_batch.py` of #201, `clip_to_flipbook.py --key soft`, loops with crossfade)
in `C:/tavlei-gen/atlases/kandinsky6-lite/` (png, json, .provenance.json); 45 atlases. Raw frames were deleted after the
atlas; the mp4s stay in `C:/tavlei-gen/clips/kandinsky6-lite/`.
Memory safety: `ram_guard.py` (15 GB, 2 s) ran the whole session and never fired; WSL jobs ran under
`systemd-run --user --scope -p MemoryMax=40G`; guard stopped and `wsl --shutdown` at the end.

Files: `build_jobs.py` (all 57 prompts, three variants per subject), `pick_best.py`, `tally.py`, `tally.md` (full table),
`run_r3.sh` (WSL launcher, paths are this PC's), `judge_r3.sh`, `jobs_r3_stage1.json`, `jobs_r3_stage2.json`.

## Variants
- **a, particle sheet** (long, ~110 words): style first ("Photorealistic volumetric simulation, high-speed footage"), one
  substance described as many *separate* pieces ("separate rolling curls", "each chunk clearly shaped", "tiny separate
  flakes"), framing "middle third of a large empty frame with wide black margins", events in order (first, then, finally),
  "dark gaps between them", "empty dark centre", the ending "disappears completely into the black" (loops: "repeats
  steadily at constant size, the last second looks like the first"), closing "pure black, a featureless void".
- **b, short** (~30 words): substance, one motion sentence, "ends by thinning out into the black" / "seamless endless loop",
  "pure black background, static camera".
- **c, element plate** (~70 words): "Slow-motion VFX element plate on a pure black background", closer framing ("fills the
  middle half"), different motion verbs, loops "a steady stream, the same shape throughout".

## Results (Jev usable of clips; before = round 2 same group, 4 seeds per prompt)
| Group | r2 usable | r3 stage 1 variant a / b / c | r3 stage 2 (picked, 4 seeds each) |
|---|---|---|---|
| Smoke, steam | 2/20 (10%) | 2/10, 1/10, 0/10 | 4/20 (20%) |
| Dust, debris, sand | 1/16 (6%) | 1/8, 0/8, 0/8 | 4/16 (25%) |
| Fire loops | 4/16 (25%) | 4/8, 0/8, 2/8 | 7/16 (44%) |
| Leaves, snow | 1/8 (12%) | 1/4, 0/4, 0/4 | 1/8 (12%) |
| Electric | 2/8 (25%) | 2/4, 0/4, 2/4 | 5/8 (62%) |
| New: shockwave ring, magic rune loop | n/a | 3/4, 2/4, 1/4 | 3/8 (38%) |
Per subject in `tally.md`. Small numbers (4-20 clips per cell): treat differences of one or two clips as noise. Picking the best
variant on 2 seeds also biases stage 2 slightly upward (a best-of-three pick); the stage-2 seeds are fresh, so the
stage-2 column is the fairer estimate.

## What works (observed; the causes are guesses)
1. **Long beats short, clearly.** The short variant b was the worst almost everywhere (usable 3 of 38 clips overall; smoke,
   dust, snow and sand 0 of 2 each; Jev means 3.6-5 against 6-6.5 for a). Do not shorten prompts for VFX; the framing and
   ending sentences carry the isolation. The exception is the magic rune loop, where b was equal to a (2/2 both).
2. **Variant a (particle-sheet wording) won 14 of 19 subjects**, c won 2 (rock ring, toon electric), b won 1 (toon smoke).
   Use a as the default template. Words that recur in the winners: "separate", "distinct", "dark gaps between", "empty dark
   centre", "disappears completely into the black", "constant size, the last second looks like the first".
3. **Loops are the reliable groups**: flame loops (candle, torch, toon flame 50%+ with a), electric arc loop (a: 6 of 6 usable over
   both stages: 2/2 and 4/4), magic rune loop (5 of 6 usable over both stages). Write loops as loops, with "constant height/size".
4. **Still weak: steam, snow, shockwave ring, leaves** (0-1 usable of 8). Wording did not fix them; they look like model limits.
   Next ideas (not tested): procedural or Blender source for steam and ring shockwave; image-conditioned start frame; more
   seeds (a usable clip appears at roughly 1 in 6 for these).
5. **Not tested, because resident mode forbids it**: negative prompt, guidance above 1, other step counts. If someone
   wants those levers, run normal mode (as the ice clips in r2: 89 s per clip against 11 s).

## Usage
`python build_jobs.py` then `bash run_r3.sh jobs_r3_stage1.json` in WSL (see the memory-safety line above), `judge_r3.sh`,
`python pick_best.py`, `python build_jobs.py stage2 picks.json`, run and judge again, `atlas_batch.py` from #201.
Numbers in prompts and atlas settings are starting points, not goals.
