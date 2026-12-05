# Jev as the factory's first-filter critic: probe (2026-12-05)

Model `typesafe/jev-1.14` on OpenRouter, Decisions API (`POST https://openrouter.ai/api/alpha/decisions`). Code: `tools/factory/src/critic-jev.ts`
(effects), `tools/factory/src/clip-judge.ts` (video clips). Raw results: `docs/research/jev-critic-probe/raw/` and `.../clips/`.
Every number below is read from those files; numbers the owner did not set are guesses and marked so.
**Update:** the questions were tuned against the Opus reference; see "Tuning against the Opus reference" at the end. The default is now `visual-tuned-light2-1024`.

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

## Tuning against the Opus reference (2026-12-05, branch `jev-tuning`)
**Reference:** the 14 Opus verdicts of PR #150 (branch `critic-reference`, `docs/reports/2026-12-05-critic-reference/`, its own sheets).
**The set has no Opus pass:** all 14 are revise (means 4.3 to 6.8). So "pass/revise agreement" and "false rejects of Opus passes"
cannot be measured directly. Used instead (rule of the orchestrator): Spearman and MAE against the Opus means and per-criterion scores;
**false reject = the Jev filter rejects a variant with Opus mean >= 6.5** (5 variants: torch fire, slash physical, slash neutral, burn fire,
shield arcane; a proxy, not an Opus pass); "filter agrees" = Jev filter verdict equals the same filter rule (mean < 5 or a criterion <= 3)
applied to the Opus scores; light_bg agreement with Opus `light_bg_ok` (Opus fails 10 of 14 on the light sheet).

**Method.** Split by whole effect so sibling elements do not leak: tune = beam (2), orb (3), slash (2), burn (2) = 9 variants; hold-out =
torch (2), shield (2), coin (1) = 5 variants. Every choice (penalty weights, gates, filter cut) was made on the tune split; hold-out is reported.
2 runs per variant and set (28 calls per set). Harness: `npx tsx docs/research/jev-critic-probe/tune.mts run <set> <refDir>` and
`... score <refDir>`; raw responses in `docs/research/jev-critic-probe/tuning/<set>/` (re-scoring is offline and free). One change per set:

| set | what changed (vs the row above it) |
|---|---|
| `rubric-v1` | the first adapter: ten levels per criterion from the rubric 3/6/9 anchors, full style guide, both sheets at 1568 px |
| `visual-levels` | five levels per criterion that describe what the sheet looks like (no numbers, no counts); defect `noul` flags added |
| `visual-facts` | full style guide replaced by 2 to 4 short style facts (no layer recipes, no timing numbers) |
| `visual-facts-dark` | dark sheet only |
| `visual-facts-1024` | both sheets at 1024 px instead of 1568 |
| `visual-four` | four score questions (readability, value/colour, style, technical); timing and layering take their mean |
| `visual-tuned` | `visual-facts` + tuned defect weights and gates (below); the frame-edge flag no longer lowers technical |
| `visual-tuned-light2` | + a sharper light-background pair: "above the dark ground, does the effect stand out against the pale sky?" |
| `visual-tuned-light2-1024` | + both sheets at 1024 px (**new default**) |

Results (expected value of the level probabilities, penalties on; "cut" is the filter cut fitted on the tune split, a guess):

| set | split | Spearman (mean) | MAE mean | bias | MAE per criterion | cut (guess) | false rejects (Opus >= 6.5) | filter agrees | light_bg agrees | stable verdicts | run spread |
|---|---|---|---|---|---|---|---|---|---|---|---|
| rubric-v1 | tune | 0.80 | 0.45 | +0.25 | 0.85 | < 6.1 | 0/6 | 14/18 | 6/18 | 9/9 | 0.04 |
| rubric-v1 | hold-out | 0.20 | 0.89 | +0.28 | 1.23 | < 6.1 | 2/4 | 4/10 | 4/10 | 5/5 | 0.04 |
| rubric-v1 | all | 0.58 | 0.61 | +0.26 | 0.98 | < 6.1 | 2/10 | 18/28 | 10/28 | 14/14 | 0.04 |
| visual-levels | hold-out | 0.90 | 0.76 | +0.73 | 1.01 | < 5.5 | 0/4 | 6/10 | 4/10 | 5/5 | 0.02 |
| visual-levels | all | 0.63 | 0.60 | +0.37 | 1.10 | < 5.5 | 0/10 | 20/28 | 10/28 | 14/14 | 0.02 |
| visual-facts | hold-out | 0.90 | 0.72 | +0.71 | 1.02 | < 5.6 | 0/4 | 6/10 | 4/10 | 5/5 | 0.05 |
| visual-facts | all | 0.69 | 0.56 | +0.35 | 1.14 | < 5.6 | 0/10 | 20/28 | 10/28 | 14/14 | 0.04 |
| visual-facts-dark | hold-out | 0.90 | 0.73 | +0.73 | 1.10 | < 5.5 | 0/4 | 7/10 | n/a | 4/5 | 0.07 |
| visual-facts-dark | all | 0.64 | 0.57 | +0.33 | 1.18 | < 5.5 | 0/10 | 19/28 | n/a | 13/14 | 0.05 |
| visual-facts-1024 | hold-out | 1.00 | 0.71 | +0.69 | 0.98 | < 5.7 | 0/4 | 6/10 | 4/10 | 5/5 | 0.04 |
| visual-facts-1024 | all | 0.78 | 0.52 | +0.33 | 1.12 | < 5.7 | 0/10 | 21/28 | 10/28 | 13/14 | 0.05 |
| visual-four | hold-out | 0.90 | 0.41 | +0.21 | 0.76 | < 5.0 | 0/4 | 7/10 | 4/10 | 4/5 | 0.06 |
| visual-four | all | 0.67 | 0.61 | -0.24 | 0.98 | < 5.0 | 0/10 | 21/28 | 10/28 | 13/14 | 0.05 |
| visual-tuned | hold-out | 0.90 | 0.59 | +0.52 | 1.15 | < 5.6 | 0/4 | 10/10 | 4/10 | 5/5 | 0.04 |
| visual-tuned | all | 0.84 | 0.45 | +0.24 | 1.24 | < 5.6 | 0/10 | 26/28 | 10/28 | 14/14 | 0.05 |
| visual-tuned-light2 | hold-out | 0.90 | 0.53 | +0.40 | 1.11 | < 5.6 | 0/4 | 9/10 | 10/10 | 4/5 | 0.04 |
| visual-tuned-light2 | all | 0.81 | 0.44 | +0.10 | 1.24 | < 5.6 | 0/10 | 25/28 | 24/28 | 13/14 | 0.04 |
| **visual-tuned-light2-1024** | tune | 0.87 | 0.40 | -0.09 | 1.28 | < 5.7 | 0/6 | 16/18 | 14/18 | 9/9 | 0.05 |
| **visual-tuned-light2-1024** | **hold-out** | **0.90** | 0.51 | +0.37 | 1.07 | < 5.7 | **0/4** | 8/10 | **10/10** | 5/5 | 0.04 |
| **visual-tuned-light2-1024** | all | **0.82** | 0.44 | +0.07 | 1.20 | < 5.7 | 0/10 | 24/28 | 24/28 | 14/14 | 0.04 |

All criteria use a "criterion <= 3" floor except where the fit gave lower (2.0 to 2.7). With the thresholds the old config actually
used for `rubric-v1` (mean < 5, any <= 3) the old set has 0/10 false rejects and agrees 20/28; the new default with its configured
cut (mean < 5.7, any <= 3, gates) has 0/10 and 24/28. Hold-out n = 5, so one swap moves its Spearman by 0.1 to 0.4: read the "all" rows too.

Per variant, default set against Opus (mean of 2 runs): beam holy 5.9 (Opus 6.2), beam neutral 5.0 (5.3), orb fire 4.8 (4.8), orb ice 4.7
(4.8), orb neutral 4.0 (4.5), slash physical 6.4 (6.8), slash neutral 6.0 (6.7), burn fire 7.2 (6.7), burn neutral 5.6 (4.7); hold-out:
torch fire 7.0 (6.8), torch neutral 5.3 (4.3), coin 5.7 (4.8), shield arcane 6.2 (6.5), shield neutral 5.6 (5.5).
`beam/pillar` holy, the old false reject, now gets 5.9 with no criterion near 3 and is handed on.

**What helped (measured):**
- **Defect flags (`noul`) for concrete faults beat numeric scores.** "Flat white or light-grey main body with no coloured band" is 0.88 to 0.96
  on all five neutral-fallback variants and 0.04 to 0.05 on the clean fire ones; "soft blurry blob" is 0.89 to 0.92 on the three orbs (Opus style 3).
  As penalties (value/colour -3 x p, style -3 x p) and gates (p >= 0.8 rejects; guesses fitted on tune), they lift Spearman on all 14 from
  0.69 to 0.84 and filter agreement from 20/28 to 26/28, and the hold-out (torch neutral, coin) agrees 10/10.
- **The sharper light-background question.** The old one ("still clearly readable") said yes on almost everything (agreement 10/28).
  Asking about contrast against the pale sky above the dark ground agrees 24/28, 10/10 on hold-out. It errs on the two slashes (Opus: the dark
  blade body still reads).
- **1024 px instead of 1568:** same quality (Spearman 0.82 vs 0.81 on all), half the input tokens (6.5k vs 11.8k), USD 0.00027 per call vs 0.00049.
- **Expected value over argmax:** argmax is worse or equal on hold-out in every set (default: 0.90 vs 0.90 Spearman but MAE per criterion
  1.37 vs 1.07, run spread 0.18 vs 0.04). Expected value stays the default.

**What did not help:**
- Concrete five-level descriptions alone (`visual-levels`): Spearman on all 0.58 -> 0.63, inside the noise; they mainly made the scale wider.
- Short style facts instead of the full guide: 0.63 -> 0.69, small; kept because the request is smaller and the levels refer to the facts.
- Dark sheet only: no gain in ranking and the light-background check is lost.
- Four questions instead of six: no gain (0.67 on all).
- The frame-edge flag: it fires on the slashes that Opus rates best (0.96), so as a penalty it lowered Spearman (0.84 -> 0.69); it carries no weight now.
- Per-criterion agreement did not improve: MAE per criterion 0.98 (v1) vs 1.20 (default). The tuned set ranks effects and catches named faults better,
  but its single criteria are not closer to Opus's.
- Not tried: levels as objects with example images (Jev accepts images in Score levels): with 9 tune variants the examples would be the
  test items themselves; worth a try once there are more Opus verdicts.
- Crops: a frame of the 2051x1538 sheet is 512 px; sending crops at full size would need 2 to 6 images per call and was skipped. 1024 px (256 px
  per frame) lost nothing measurable, so resolution is not the bottleneck on these sheets.

**Recommended filter threshold (a guess, fitted on 9 tune variants, no Opus pass in the set):** with `visual-tuned-light2-1024`, hand to Opus
unless the mean is below 5.7, any criterion is 3 or less, or the flat-white-mass or soft-blob flag is 0.8 or more. On this set (both runs the same)
that rejects 8 variants, the six neutral fallbacks and the fire and ice orbs (Opus 4.3 to 5.5), and hands on the other 6 (Opus 6.2 to 6.8). The
mean is computed on unrounded criteria; the record's `mean` is of the rounded scores and can differ by 0.1 to 0.2. The lowest proxy pass (slash neutral, 6.0) is 0.3 above the cut, which is thin: recheck the cut when the first
Opus passes exist. In `tools/factory/critic-jev.json` (`filters`), marked guess.

**Selecting a set:** `questionSet` in `tools/factory/critic-jev.json` (default `visual-tuned-light2-1024`), or per run
`npm run factory -- critic-local <batch> --backend jev --questions rubric-v1`. Sets live in `tools/factory/src/jev-question-sets.ts`.

### Clip judge
`clip-v2` (new default; `--questions clip-v1` keeps the old one): readability asks only about the shape (no longer "one-shot or loop"),
the background, person and loop flags get explicit true/false criteria, the loop flag asks about size, position and brightness of the first
and last frames, and the mean uses the probability-weighted positions. **No reference verdicts exist for clips**, so this is not measured
against anything; it shows verdicts and stability on the same 8 clips (2 runs each, `docs/research/jev-critic-probe/clip-tune.mts`,
raw in `tuning/clips/`):

| clip | v1 verdicts | v2 verdicts | v1 / v2 mean | scene bg v1 / v2 | loops v1 / v2 |
|---|---|---|---|---|---|
| wan_a s11 | reject, reject | reject, reject | 5.5 / 4.5 | 0.96 / 0.96 | 0.02 / 0.03 |
| wan_a s12 | reject, reject | reject, reject | 5.5 / 5.5 | 0.95 / 0.88 | 0.02 / 0.03 |
| wan_b s11 | reject, reject | reject, reject | 4.0-4.5 / 3.9 | 0.98 / 0.99 | 0.01 / 0.03 |
| wan_b s12 | reject, reject | reject, reject | 5.5 / 5.7 | 0.93 / 0.88 | 0.02 / 0.03 |
| kandinsky fire_explosion_small s13 | usable, usable | maybe, maybe | 7.5 / 6.6 | 0.13 / 0.05 | 0.21 / 0.06 |
| kandinsky fire_loop_v2 s33 | usable, usable | usable, usable | 7.5 / 7.7 | 0.14 / 0.15 | 0.20 / 0.84 |
| kandinsky lightning_impact s62 | usable, usable | usable, usable | 7.5-8.0 / 7.4 | 0.07 / 0.07 | 0.21 / 0.02 |
| kandinsky toon_fire_burst s71 | usable, usable | usable, usable | 7.0-7.5 / 7.3 | 0.10 / 0.04 | 0.71 / 0.35 |

The isolation and background answers did not change (they were already clear). The loop flag now says yes for the fire loop (0.84, was 0.17)
and no for the one-shots, which is what those clips were generated as. The small explosion drops to "maybe" because v2 readability calls its
shape soft (2.8 of 5); I did not check that by eye. Run-to-run mean spread is at most 0.1 with v2 (v1: up to 0.5, from rounding).

**Cost of the tuning:** 252 effect calls + 32 clip calls, USD 0.117 in total (cap given: 5, a guess). Effect call: USD 0.00056 (v1),
0.00027 (default); median latency 0.4 s, max 2.7 s.
