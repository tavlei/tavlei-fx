# Stage 0 parity report: projectile/orb, toon, seed 1

Rig: spec/render-rig.json (512x512, 12 frames, from [-1.4,1,0] to [1.4,1,0]; the old +-2 put the charge and the impact on the frame edge). Both engines render the same effect file with the same rig.
Thresholds are labelled **guess** (tools/parity/thresholds.json): IoU >= 0.5, colour delta <= 40, centroid <= 16 px. Nobody set them as goals.

## fire

| web | unity |
|---|---|
| ![web fire](2026-12-stage0/web-fire-sheet.png) | ![unity fire](2026-12-stage0/unity-fire-sheet.png) |

GIFs: [web](2026-12-stage0/web-fire.gif), [unity](2026-12-stage0/unity-fire.gif).

Mean IoU 0.449 over 12 frames (frame 11 counts as 1.0 because both are empty). Worst: frames 1 and 10, IoU 0.000, where only one engine has pixels above the mask (colour and centroid then undefined, n/a). Worst frame with both present: frame 7.

| frame | IoU | colour delta | centroid px | vs guess thresholds |
|---|---|---|---|---|
| 0 | 0.505 | 31.8 | 2.3 | pass |
| 1 | 0.000 | n/a | n/a | fail |
| 2 | 0.641 | 37.3 | 4.2 | pass |
| 3 | 0.692 | 18.3 | 7.1 | pass |
| 4 | 0.631 | 39.0 | 3.1 | pass |
| 5 | 0.750 | 37.1 | 4.3 | pass |
| 6 | 0.711 | 15.2 | 6.8 | pass |
| 7 | 0.074 | 118.2 | 34.7 | fail |
| 8 | 0.126 | 63.2 | 38.7 | fail |
| 9 | 0.254 | 29.5 | 9.8 | fail |
| 10 | 0.000 | n/a | n/a | fail |
| 11 | 1.000 | 0.0 | 0.0 | pass |

## ice

| web | unity |
|---|---|
| ![web ice](2026-12-stage0/web-ice-sheet.png) | ![unity ice](2026-12-stage0/unity-ice-sheet.png) |

GIFs: [web](2026-12-stage0/web-ice.gif), [unity](2026-12-stage0/unity-ice.gif).

Mean IoU 0.455 over 12 frames (frame 11 counts as 1.0 because both are empty). Worst: frames 1 and 10, IoU 0.000, where only one engine has pixels above the mask (colour and centroid then undefined, n/a). Worst frame with both present: frame 7.

| frame | IoU | colour delta | centroid px | vs guess thresholds |
|---|---|---|---|---|
| 0 | 0.526 | 38.5 | 2.2 | pass |
| 1 | 0.000 | n/a | n/a | fail |
| 2 | 0.651 | 13.2 | 4.4 | pass |
| 3 | 0.706 | 16.2 | 7.2 | pass |
| 4 | 0.642 | 18.5 | 3.8 | pass |
| 5 | 0.774 | 24.6 | 4.6 | pass |
| 6 | 0.726 | 14.6 | 6.8 | pass |
| 7 | 0.075 | 107.5 | 34.6 | fail |
| 8 | 0.120 | 81.0 | 38.8 | fail |
| 9 | 0.243 | 39.7 | 9.9 | fail |
| 10 | 0.000 | n/a | n/a | fail |
| 11 | 1.000 | 0.0 | 0.0 | pass |

## Verdict

Overall: FAIL against the guess thresholds for both elements; fire and ice behave alike.

- Flight (frames 2-6): the engines agree. Same path, same head position (centroid 3-7 px), same size, similar colour. IoU 0.63-0.77. The Unity trail is a little longer and yellower, with chunkier dots; the web trail is thinner and redder.
- Impact (frames 7-9): the engines differ most. Unity draws a large burst of long streak sparks (reaching past the frame edge in frame 8) and a bigger smoke puff. Web draws only a few small dots and a dim glow. Centroids are 35-39 px apart and IoU is 0.07-0.25. This looks like different spark size/stretch handling (stretched billboards in Unity vs small points in web): a real engine gap, not noise.
- Charge and fade (frames 0, 1, 10): the Unity glow is brighter and bigger than web; the web glow falls under the mask margin (IoU 0 in frames 1 and 10). Partly a mask-margin artefact, partly Unity being brighter.
- Frame 11: both empty.
- Note: the compare tool also reads sheet.png in each dir as a 13th "frame" (not counted above).
