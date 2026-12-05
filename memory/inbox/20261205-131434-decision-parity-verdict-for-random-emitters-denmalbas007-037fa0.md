---
kind: decision
captured: '2026-12-05T13:14:34+03:00'
by: cli
author: denmalbas007
---
Unity parity 8. Option (a), the same PRNG and draw order in both runtimes, is out: Shuriken's random generator and draw order are internal to Unity. Chosen (b): each engine renders seeds 1..16 (thresholds.json seeded.seeds) into <variant>/seed-<s>; per frame tools/parity compares the mean masks over the seeds (meanIou of blurred mean masks, areaRatio, centroid, mean colour). The noise reference is the same 32 renders split half web, half unity per side (mixed); a frame fails when cross is worse than mixed by more than margin + 0.5 x (1 - mixed) (meanIou, areaRatio: margin 0.08) or centroid by more than 8 px, judged where both mean coverages reach 1%; colorDelta <= 40 absolute; one engine empty fails only if the other drew 2x the floor. All numbers are guesses picked on batch b001 (in-sample); T12 recalibrates. Real-render negative control: the pre-#176 0.71 horizontal size injected fails all 8 variants where it is visible. Per-element seeds: all elements keep the same seeds 1..N on purpose (each element is judged on its own mean), so not a bug.
