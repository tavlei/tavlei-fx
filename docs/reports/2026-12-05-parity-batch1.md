# Parity report

Thresholds (guess): iou >= 0.5, colorDelta <= 40, centroidPx <= 16. Events must match exactly.

| variant | result | min iou | max colorDelta | max centroidPx | failures |
|---|---|---|---|---|---|
| environment_loop/torch/toon/fire | FAIL | 0.006 | 72.0 | 234.9 | 35 |
| environment_loop/torch/toon/neutral | FAIL | 0.007 | 269.9 | 210.4 | 35 |
| pickup/coin/toon/neutral | PASS | 0.578 | 30.1 | 13.5 | 0 |
| projectile/orb/toon/fire | FAIL | 0.000 | - | - | 5 |
| projectile/orb/toon/ice | FAIL | 0.000 | - | - | 5 |
| projectile/orb/toon/neutral | FAIL | 0.000 | - | - | 8 |
| status/burn/toon/fire | PASS | 0.510 | 39.9 | 12.9 | 0 |
| status/burn/toon/neutral | FAIL | 0.243 | 72.5 | 20.4 | 9 |

## Failures

### environment_loop/torch/toon/fire

- frame_00.png: iou 0.138 < 0.5
- frame_00.png: colorDelta 65.0 > 40
- frame_00.png: centroidPx 46.2 > 16
- frame_01.png: iou 0.103 < 0.5
- frame_01.png: colorDelta 62.8 > 40
- frame_01.png: centroidPx 91.5 > 16
- frame_02.png: iou 0.130 < 0.5
- frame_02.png: colorDelta 62.6 > 40
- frame_02.png: centroidPx 94.8 > 16
- frame_03.png: iou 0.126 < 0.5
- frame_03.png: colorDelta 62.6 > 40
- frame_03.png: centroidPx 94.8 > 16
- frame_04.png: iou 0.127 < 0.5
- frame_04.png: colorDelta 60.8 > 40
- frame_04.png: centroidPx 94.6 > 16
- frame_05.png: iou 0.126 < 0.5
- frame_05.png: colorDelta 62.9 > 40
- frame_05.png: centroidPx 96.3 > 16
- frame_06.png: iou 0.116 < 0.5
- frame_06.png: colorDelta 63.3 > 40
- frame_06.png: centroidPx 100.7 > 16
- frame_07.png: iou 0.116 < 0.5
- frame_07.png: colorDelta 63.3 > 40
- frame_07.png: centroidPx 100.3 > 16
- frame_08.png: iou 0.125 < 0.5
- frame_08.png: colorDelta 62.9 > 40
- frame_08.png: centroidPx 94.1 > 16
- frame_09.png: iou 0.124 < 0.5
- frame_09.png: colorDelta 63.0 > 40
- frame_09.png: centroidPx 95.8 > 16
- frame_10.png: iou 0.048 < 0.5
- frame_10.png: colorDelta 72.0 > 40
- frame_10.png: centroidPx 165.4 > 16
- frame_11.png: iou 0.006 < 0.5
- frame_11.png: centroidPx 234.9 > 16

### environment_loop/torch/toon/neutral

- frame_00.png: iou 0.109 < 0.5
- frame_00.png: centroidPx 52.2 > 16
- frame_01.png: iou 0.088 < 0.5
- frame_01.png: colorDelta 41.7 > 40
- frame_01.png: centroidPx 103.6 > 16
- frame_02.png: iou 0.113 < 0.5
- frame_02.png: colorDelta 56.9 > 40
- frame_02.png: centroidPx 105.8 > 16
- frame_03.png: iou 0.108 < 0.5
- frame_03.png: colorDelta 47.8 > 40
- frame_03.png: centroidPx 100.0 > 16
- frame_04.png: iou 0.107 < 0.5
- frame_04.png: colorDelta 47.1 > 40
- frame_04.png: centroidPx 98.1 > 16
- frame_05.png: iou 0.108 < 0.5
- frame_05.png: colorDelta 52.1 > 40
- frame_05.png: centroidPx 99.3 > 16
- frame_06.png: iou 0.100 < 0.5
- frame_06.png: colorDelta 53.1 > 40
- frame_06.png: centroidPx 102.4 > 16
- frame_07.png: iou 0.100 < 0.5
- frame_07.png: colorDelta 52.9 > 40
- frame_07.png: centroidPx 102.9 > 16
- frame_08.png: iou 0.110 < 0.5
- frame_08.png: colorDelta 47.0 > 40
- frame_08.png: centroidPx 97.3 > 16
- frame_09.png: iou 0.106 < 0.5
- frame_09.png: colorDelta 51.0 > 40
- frame_09.png: centroidPx 98.1 > 16
- frame_10.png: iou 0.047 < 0.5
- frame_10.png: colorDelta 62.8 > 40
- frame_10.png: centroidPx 155.9 > 16
- frame_11.png: iou 0.007 < 0.5
- frame_11.png: colorDelta 269.9 > 40
- frame_11.png: centroidPx 210.4 > 16

### projectile/orb/toon/fire

- frame_07.png: iou 0.399 < 0.5
- frame_08.png: iou 0.244 < 0.5
- frame_10.png: iou 0.000 < 0.5
- frame_10.png: colorDelta Infinity > 40
- frame_10.png: centroidPx Infinity > 16

### projectile/orb/toon/ice

- frame_07.png: iou 0.400 < 0.5
- frame_08.png: iou 0.243 < 0.5
- frame_10.png: iou 0.000 < 0.5
- frame_10.png: colorDelta Infinity > 40
- frame_10.png: centroidPx Infinity > 16

### projectile/orb/toon/neutral

- frame_01.png: iou 0.000 < 0.5
- frame_01.png: colorDelta Infinity > 40
- frame_01.png: centroidPx Infinity > 16
- frame_07.png: iou 0.380 < 0.5
- frame_08.png: iou 0.376 < 0.5
- frame_10.png: iou 0.000 < 0.5
- frame_10.png: colorDelta Infinity > 40
- frame_10.png: centroidPx Infinity > 16

### status/burn/toon/neutral

- frame_01.png: iou 0.324 < 0.5
- frame_01.png: colorDelta 72.5 > 40
- frame_08.png: centroidPx 20.4 > 16
- frame_09.png: centroidPx 16.6 > 16
- frame_10.png: iou 0.462 < 0.5
- frame_10.png: colorDelta 66.2 > 40
- frame_10.png: centroidPx 20.1 > 16
- frame_11.png: iou 0.243 < 0.5
- frame_11.png: colorDelta 72.2 > 40


2/8 variants pass.

---

# Diagnosis (T21 batch 1)

Run: `render:list` (8 variants, 4 effects) -> `scripts/check unity-render` (one batchmode launch, no audio) -> `render:all --renderer webgl` (reference) -> `parity:batch`. Thresholds untouched (labelled guesses; T22 calibrates). Worst frames: `2026-12-05-parity-batch1-worst.png` (per effect pair of rows: web on top, Unity below; columns are the frames named below). Full renders stay in ignored `out/ref/`.

No effect in `effects/` declares `rigView`, so no elevated renders in this batch (all rendered `side`).

Common finding: per-frame particle counts and event lists agree between web and Unity (e.g. torch 6/53|50/89, orb 4/4/15|16/36|38), so simulation and spawning match. Failures are in what the pixels look like.

| effect | result | key metric (worst frame) |
|---|---|---|
| pickup/coin/toon/neutral | PASS | min iou 0.578, colorDelta 30.1, centroid 13.5 px |
| status/burn/toon/fire | PASS | min iou 0.510, colorDelta 39.9, centroid 12.9 px (marginal) |
| status/burn/toon/neutral | FAIL | min iou 0.243 (f11), colorDelta 72.5 (f01), centroid 20.4 px (f08) |
| projectile/orb/toon/{fire,ice,neutral} | FAIL | iou 0.000 on f10 (f01 for neutral), colorDelta Infinity; iou 0.24-0.40 on f07-f08 |
| environment_loop/torch/toon/{fire,neutral} | FAIL | iou 0.006-0.14 on all 12 frames, centroid up to 235 px, colorDelta up to 270 |

Frame evidence and causes (diagnosed from the sheet, not yet from code):
- **torch (all frames fail)**: Unity's ground/background differs from web (neutral: brighter blue-grey floor in Unity, darker floor on web), so the foreground mask covers the floor and centroid/iou collapse. Flame shape and size look comparable. Likely harness/adapter lighting or clear-colour/ground difference, not the effect.
- **orb**: the Infinity frames (f01, f10) are near-empty on one side: the mask of a very faint frame is empty in one engine (iou 0, colorDelta Infinity is a metric edge case on faint content). f07/f08 are the spark burst; Unity streaks are longer/thinner than web. Not NaN-like.
- **burn neutral**: ring and flame are visibly larger/brighter in Unity (f01, f10-f11); burn fire is only marginally under threshold with the same trend.
- **coin**: passes, but Unity's ring is a bit larger and the centre flash differs at f01. On main without PR #117 only coin frame_01 differs (a few centre-flash pixels): that is the band-edge NaN, **fixed by #117**, no card.
- Unity log also prints `Script error (FxDriver): Start() can not take parameters` four times (private `FxRun Start(...)` in FxDriver.cs is treated as a MonoBehaviour message). Harmless warning but noisy.

## Proposed cards (no runtime code changed in this task)
1. **Unity harness: match web ground and background in render scene** - torch floor/clear colour differ from web and dominate the mask.
2. **Parity metric: define behaviour for empty/faint frames** - mask empty on one side gives iou 0 / Infinity (orb f01, f10); decide pass rule (T22 calibration input).
3. **Unity adapter: orb spark streak length/width differs from web** - stretched-billboard mapping vs quarks streaks (orb f07-f08).
4. **Unity adapter: burn ring/flame scale and brightness exceed web** - ring size and additive intensity too high (burn neutral f01, f10-f11).
5. **Unity: rename FxDriver.Start(...)** - Unity treats it as a message with parameters; log noise.
