# Stage 0 parity report: projectile/orb, toon, seed 1

Rig: spec/render-rig.json (512x512, 12 frames, from [-1.4,1,0] to [1.4,1,0]; the old +-2 put the charge and the impact on the frame edge). Both engines render the same effect file with the same rig.
Thresholds are labelled **guess** (tools/parity/thresholds.json): IoU >= 0.5, colour delta <= 40, centroid <= 16 px. Nobody set them as goals.

Update (#53): the impact and glow gaps had two semantic causes, now defined in `spec/src/semantics/render.ts` with
shared vectors in `spec/test-vectors/semantics.json` (checked by the TS and C# tests). Frames re-rendered after the fix.

## Root causes and fixes

1. **Stretched sparks (impact frames 7-9).** FXIR did not say what `render.stretch` means. Unity drew
   `size * lengthScale + speed * velocityScale` with lengthScale 0 (a 0.6 m streak for a 5 m/s spark); three.quarks
   draws `(speed * speedFactor + lengthFactor) * size` (0.04 m: a dot). Defined: a stretched quad is `size` wide and
   `size + speed * stretch` long (stretch in seconds), head at the particle. Unity: lengthScale 1, velocityScale stretch
   (`RenderSemantics.UnityStretchScales`). Web: speedFactor stretch, lengthFactor 1, plus a vertex patch of the quarks
   shader (`runtimes/web/src/quarks-patch.ts`) so the size term is not multiplied into the speed term.
2. **Dim web glow and smoke (frames 0, 1, 10).** FXIR did not say where blending happens. Unity (Linear colour space,
   sRGB target) blends in linear light. The web render drew straight to the sRGB canvas, and the quarks particle shader
   has no `colorspace_fragment`, so linear colours were written unencoded: every soft or faint pixel came out too dark,
   and darker channels made the trail redder. Defined: gradient hex is sRGB, intensity scales linear colour, blending
   is in linear light, output is sRGB-encoded. Web: the render harness draws into a linear half-float target with an
   OutputPass (the scene background replaces setClearColor, which three converts for the canvas), and the runtime
   patch adds `colorspace_fragment` so a direct-to-canvas setup at least encodes correctly.
3. **Parity tool** read `sheet.png` as a 13th frame. It now compares only `frame_NN.png`, ordered by number.

## Before and after (mean IoU over 12 frames; frame 11 is empty in both and counts 1.0)

| element | before | after |
|---|---|---|
| fire | 0.449 | 0.646 |
| ice | 0.455 | 0.646 |

Thresholds stay **guess** (IoU >= 0.5, colour delta <= 40, centroid <= 16 px); nothing was tuned toward them.

## fire (after)

| web | unity |
|---|---|
| ![web fire](2026-12-stage0/web-fire-sheet.png) | ![unity fire](2026-12-stage0/unity-fire-sheet.png) |

GIFs: [web](2026-12-stage0/web-fire.gif), [unity](2026-12-stage0/unity-fire.gif).

| frame | IoU | colour delta | centroid px | vs guess thresholds |
|---|---|---|---|---|
| 0 | 0.707 | 5.5 | 3.0 | pass |
| 1 | 0.728 | 5.6 | 1.5 | pass |
| 2 | 0.872 | 8.8 | 4.0 | pass |
| 3 | 0.795 | 13.5 | 7.4 | pass |
| 4 | 0.868 | 12.1 | 1.8 | pass |
| 5 | 0.794 | 26.8 | 2.0 | pass |
| 6 | 0.799 | 9.3 | 6.2 | pass |
| 7 | 0.399 | 17.4 | 3.1 | fail |
| 8 | 0.244 | 8.6 | 11.6 | fail |
| 9 | 0.543 | 3.1 | 7.5 | pass |
| 10 | 0.000 | n/a | n/a | fail |
| 11 | 1.000 | 0.0 | 0.0 | pass |

## ice (after)

| web | unity |
|---|---|
| ![web ice](2026-12-stage0/web-ice-sheet.png) | ![unity ice](2026-12-stage0/unity-ice-sheet.png) |

GIFs: [web](2026-12-stage0/web-ice.gif), [unity](2026-12-stage0/unity-ice.gif).

| frame | IoU | colour delta | centroid px | vs guess thresholds |
|---|---|---|---|---|
| 0 | 0.709 | 6.8 | 3.0 | pass |
| 1 | 0.720 | 7.9 | 1.6 | pass |
| 2 | 0.877 | 4.3 | 4.1 | pass |
| 3 | 0.794 | 14.2 | 7.6 | pass |
| 4 | 0.874 | 6.1 | 2.3 | pass |
| 5 | 0.790 | 32.9 | 1.9 | pass |
| 6 | 0.796 | 8.6 | 6.4 | pass |
| 7 | 0.400 | 7.1 | 3.1 | fail |
| 8 | 0.243 | 7.6 | 11.7 | fail |
| 9 | 0.543 | 4.0 | 7.4 | pass |
| 10 | 0.000 | n/a | n/a | fail |
| 11 | 1.000 | 0.0 | 0.0 | pass |

## Verdict (after)

Overall: still FAIL against the guess thresholds (frames 7, 8, 10), but both engines now draw the same effect:
streak sparks, same glow and smoke brightness, colour delta <= 33 in every frame with pixels in both.

- Flight (2-6): IoU 0.79-0.88 (was 0.63-0.77); the trail colour now matches (web was redder).
- Impact (7-8): same burst of streaks, centroids 3-12 px apart (were 35-39). IoU stays low because the sparks are thin
  streaks whose directions come from each engine's own random stream; two independent bursts overlap little. Not a
  semantic gap; matching it would need a shared particle RNG.
- Charge (0, 1): IoU 0.71-0.73 (were 0.51 and 0).
- Fade (10): only faint smoke is left. Peak red over the background is 28 (web) vs 35 (Unity), around the mask
  margin of 25, so only Unity has mask pixels. The smoke puffs sit at different random spots and overlap differently;
  Unity's frame holds ~25% more total red. Left open: the remaining gap is within random placement of 5 puffs, not a
  confirmed semantic difference.

## Before (stage 0, for reference)

Mean IoU fire 0.449, ice 0.455. Unity drew long streak sparks, web tiny dots; the Unity glow was brighter in frames 0,
1 and 10. Old sheets are in git history (commit e7bb4e3).

### fire (before)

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

### ice (before)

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
