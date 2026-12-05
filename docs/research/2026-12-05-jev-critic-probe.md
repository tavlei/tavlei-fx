# Jev as the factory's first-filter critic: probe (2026-12-05)

Model `typesafe/jev-1.14` on OpenRouter, Decisions API (`POST https://openrouter.ai/api/alpha/decisions`). Code: `tools/factory/src/critic-jev.ts`
(effects), `tools/factory/src/clip-judge.ts` (video clips). Raw results: `docs/research/jev-critic-probe/raw/` and `.../clips/`.
Every number below is read from those files; numbers the owner did not set are guesses and marked so.

## Does Jev take images? Yes
Format from the OpenRouter "Multimodal Decisions" guide (read 2026-12-05): images are `{"type":"image_url","image_url":{"url":"data:image/png;base64,..."}}`
parts in the top-level `state` array, next to text strings. Jev takes only PNG/JPEG, 256..1568 px per side, at most 2,458,624 px in total;
images run in long-context mode. Our contact sheets are 2051x1538 (3.15 MP), so the adapter scales them down (area average) to 1568x1176 before sending.
Jev takes **no video** (video input is listed for other models only), so clips are judged from keyframes.
Negative control: two blank dark sheets for `beam/pillar` gave mean 1.7 and 1.5 (a real sheet gave 5.3 and 5.7), so the answers depend on the pixels.

## How the critic maps to the rubric
- One `score` question per criterion (readability, value_colour, timing_weight, layering_richness, style_fidelity, technical), ten levels, each level a
  described situation built from the rubric's 3/6/9 anchors (Jev never sees level numbers). The probability-weighted position (0..9) becomes a 1..10 score;
  the probabilities of every level are kept in the review (`detail.scoreProbabilities`).
- `noul` questions: the rubric's per-style checks (+ one "primary still brightest") and `light_bg_ok`; yes at probability >= 0.5 (guess).
- Style guide and effect brief in `state`, dark and light sheets as images. Filter rule (plan T7): revise if mean < `rejectBelowMean` (5, guess) or any criterion <= 3, else hand to Opus.
  **A Jev pass never makes a variant reviewed**; only an Opus pass does. Reviews: `round-<n>-jev.json`, `-local.json`, `-opus.json`.
- Jev returns no text: `fixes` for a revise lists the three lowest criteria without advice.

## Stage 1 effects: Jev against the recorded critic (not Opus)
**Opus reference verdicts did not exist when this ran** (another agent is producing them on branch `critic-reference`, `docs/reports/2026-12-05-critic-reference/*.opus.json`).
The table below compares Jev with the scores written in the stage 1 PR bodies, which came from a Sonnet critic. Those are recorded text, not Opus verdicts.
When the reference PR is merged, run `npx tsx docs/research/jev-critic-probe/agree.mts` (one command; matches by effect_id and style, prints the Opus agreement table) and
paste it here. The script was only tested on a hand-made one-file reference, not on the real files.

Reference scores are the last critic round recorded in the stage 1 PR bodies (#106, #107, #120). `projectile/orb` has no recorded scores. `nova/ring` is not on main (parked branch): its sheets are the committed ones in
`docs/reports/2026-12-s1-t17-effects-b/`, which may predate round 3. All other sheets were re-rendered from main with `render:all --checks`. Jev: 2 runs per effect (mean of the runs).

| effect | Jev mean (runs) | recorded Sonnet mean | recorded verdict | Jev filter | Jev full rubric rule | agree on pass/revise |
|---|---|---|---|---|---|---|
| beam/pillar toon | 5.5 (5.3, 5.7) | 7.7 | pass | revise | revise | no (filter false reject) |
| environment_loop/torch toon | 6.8 (6.8, 6.8) | 7.3 | pass | hand to Opus | revise | filter yes, full rule no |
| pickup/coin toon | 6.4 (6.3, 6.5) | 7.3 | pass | hand to Opus | revise | filter yes, full rule no |
| shield/dome toon | 5.6 (5.7, 5.5) | 7.0 | pass | hand to Opus | revise | filter yes, full rule no |
| slash/arc realistic | 6.7 (6.7, 6.7) | 7.0 | pass | hand to Opus | revise | filter yes, full rule no |
| status/burn toon | 7.3 (7.3, 7.3) | 7.0 | pass | hand to Opus | revise | filter yes, full rule no |
| nova/ring toon | 6.2 (6.2, 6.2) | 6.7 | escalate | hand to Opus | revise | filter yes, full rule yes |
| projectile/orb toon | 5.3 (5.3, 5.3) | none | none | revise | revise | no reference |

Findings:
- Jev scores lower than the recorded critic on 6 of 7 effects (by 0.3 to 2.2 points) and never reaches the rubric pass rule (technical and style_fidelity are the low ones: style_fidelity 3 to 7, technical 4 to 6).
  So Jev **cannot replace** the rubric pass; it can only filter.
- Ranking does not agree: Spearman rho between the two means over the 7 effects with a reference is -0.19 (with ties, n = 7; not significant). The best recorded effect (beam/pillar, 7.7) is the one Jev rejects.
- As a first filter at the guessed cut: 1 false reject of 7 recorded-pass effects (beam/pillar: style_fidelity 3, technical 4). Nothing was a false hand-over except possibly nova/ring, which the recorded critic escalated at 6.7 and Jev handed on at 6.2 (the filter is lenient by design).
- Run to run: identical means for 5 of 8 effects, a spread of 0.4 (beam/pillar), 0.2 (coin, dome). The two Jev verdicts agreed on all 8 effects.
- With a 2-run, 7-effect sample these are indications, not statistics. The recorded critic is also a different model with different information (it wrote notes and saw only what it saw then).

## Latency and cost (from the API usage fields)
- 18 effect calls (16 effects + 2 blank controls): median 3.3 s, min 0.8 s, max 22.5 s (an outlier; 17.6 s and 10.7 s also seen). Input about 8,000 tokens per call, output 0.
- Cost per call USD 0.000564 (`usage.cost`), 18 calls USD 0.0101.
- 8 clip calls (below): USD 0.00027 each, USD 0.0021; one call took 54 s, the rest 0.4 to 2.6 s.
- **Total spent in this task: about USD 0.013** (cap given: 3, later raised to 10; both are guesses of the owner).

## Failure cases seen
- No HTTP errors, no malformed answers, no retries in the real runs. Latency outliers only (up to 54 s on a clip, 22 s on a sheet).
- First attempts at the code used `.ts` for a top-level-await probe script (our bug, not the API).
- Not tested for real: HTTP 413 on images above the limits (the adapter prevents it by scaling), the 429 path (covered by a fake server).

## Clip judge (video)
`npm run factory -- clip-judge <clip|dir> [--force]` writes `<clip>.jev.json` beside each clip. Because Jev takes images, a clip is judged from 12 evenly spaced
keyframes as one 4x3 contact sheet plus the first and the last frame as separate images. Questions: 4 score questions (isolation on black, VFX usefulness,
readability, artefact-freeness; 5 described levels each) and noul flags (person or character, text or logo, scene background, cut off by the frame, camera moves,
one-shot ends empty, loops seamlessly, matches the prompt). Verdict rule (guess): reject if mean < 5, isolation <= 2 or a person/text/scene flag >= 0.5;
usable if mean >= 7 (1..10 scale, five levels doubled); else maybe.
`C:/tavlei-gen/clips/` was empty when this ran, so the clips judged are the 4 Wan 2.2 clips in `C:/tavlei-gen/raw/wan_a|wan_b` and the 4 Kandinsky Lite clips
committed under `docs/reports/2026-12-kandinsky6-probe/clips/` (sidecars are next to them; the Wan sidecars are copied to `docs/research/jev-critic-probe/clips/`).

| clip | isolation | usefulness | readability | artefact-free | mean /10 | verdict | notable flags (noul) |
|---|---|---|---|---|---|---|---|
| wan_a fire_explosion s11 | 2 | 3 | 4 | 2 | 5.5 | reject | scene background 0.96, does not match prompt 0.01 |
| wan_a fire_explosion s12 | 2 | 3 | 4 | 2 | 5.5 | reject | scene background 0.93 |
| wan_b fire_explosion s11 | 2 | 2 | 4 | 1 | 4.5 | reject | scene background 0.99 |
| wan_b fire_explosion s12 | 2 | 3 | 4 | 2 | 5.5 | reject | scene background 0.91 |
| kandinsky lite fire_explosion_small s13 | 4 | 4 | 4 | 2 | 7.0 | usable | one-shot ends empty 0.65 |
| kandinsky lite fire_loop_v2 s33 | 4 | 4 | 4 | 3 | 7.5 | usable | cut off by frame 0.64; loops 0.17 |
| kandinsky lite lightning_impact s62 | 5 | 4 | 4 | 2 | 7.5 | usable | cut off by frame 0.90 |
| kandinsky lite toon_fire_burst s71 | 4 | 4 | 4 | 2 | 7.0 | usable | loops 0.72 |

Plausibility check by eye: the Wan contact sheet (`C:/tavlei-gen/raw/wan_a_s11_contact.jpg`) shows a textured fabric-like backdrop and a floor line in the early frames, so "scene background" is right; the Kandinsky
fire loop is an isolated flame on black. Weak spots: `loops_seamlessly` rated the fire loop at 0.17 although a flame loop was the target (one clip, no human reference, so it is unverified); artefact-free is 2 for 3 of 4
Kandinsky clips, which I did not verify. No human verdicts exist for these clips, so agreement with a human is not measured.

## Deviations
- The reference critic is Sonnet, not Opus (see above). `nova/ring` sheets are the committed ones, not re-rendered.
- The plan wanted `local` reviews in `round-<n>.json`; they go to `round-<n>-local.json` now (the old plain name is still read). `loadReviews`, `nextStep` and `nextRound` understand `jev`, and
  filter reviews decide by their `verdict` only (a filter pass hands to Opus, whatever the pass rule says).
- Fix found on the way: after a revise the author fixes and the job returns to state `critic`, but `planCriticBriefs` skipped it (`nextStep` said `author-fix`). It now plans round n+1 (test added).
