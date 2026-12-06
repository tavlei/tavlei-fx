# Video generation: prompt guide for Kandinsky 6 Lite, and faster variants (2026-12-06)

Research only. Nothing was generated and the GPU was not used. Sources are web pages read on 2026-12-05 (links inline).
Our own numbers come from `C:/tavlei-gen/clips/kandinsky6-lite/*.jev.json` and the `*.json` sidecars (32 clips: 8
prompts, plain and "_small" wording, 2 seeds each) and from `docs/reports/2026-12-kandinsky6-probe` and
`docs/reports/2026-12-wan22-probe`. **Numbers marked (guess) are my estimates, not measurements and not goals.**

---

## 1. Prompts for Kandinsky 6 Lite

### 1.1 What the vendor says
- Native prompt format is `<visual description> <AUDCAP>audio description<ENDAUDCAP>`; speech goes in `<S>..<E>`
  ([paper, arXiv 2610.05608](https://arxiv.org/html/2610.05608v1)). The Lite model card shows
  `"cinematic shot: ... Audio: ... No dialogue, text, or logos."`. We never use AUDCAP; audio is irrelevant for VFX.
- Trained on long structured captions: scene/subject, then actions **in order** ("first..., then..."), then camera, then
  sound. Name the **style in the first sentence**. Five seconds fits one or two actions
  ([Scenario guide](https://help.scenario.com/articles/4274045742-kandinsky-6-0-the-essentials)).
- Pro's built-in negative prompt is "Static, 2D cartoon, cartoon, 2d animation, paintings, images, worst quality, ...".
  **Distilled checkpoints must run at `guidance_scale=1.0`
  ([diffusers docs](https://huggingface.co/docs/diffusers/main/api/pipelines/kandinsky6)), so a negative prompt has no
  effect on Lite distill.** The Wan probe measured the same effect at guidance 1 (backdrops stayed). All steering must
  be in the positive prompt.
- `expand_prompts=True` lets the Qwen2.5-VL encoder rewrite a short prompt into a detailed one (adds latency). The
  expansion template asks for camera, location, dynamics, visual style and "visual effects, postprocessing,
  transitions". Not worth it for our long hand-written prompts.
- Frame count must be 4n+1, size a multiple of 16.

### 1.2 What our 32 clips say (Jev: isolation 1-5, mean 0-10; `cut` = P(cut off by frame), `bg` = P(scene background))
| Prompt (2 seeds, plain / small) | mean | isolation | artefact_free | cut | bg |
|---|---|---|---|---|---|
| smoke_puff | 8.0 / 8.25 | 5 / 5 | 3 / 3 | 0.45 / 0.39 | 0.07 / 0.06 |
| ice_shatter | 8.25 / 7.5 | 5 / 5 | 2.5 / 2.5 | 0.64 / 0.54 | 0.07 / 0.08 |
| fire_explosion | 8.0 / 8.0 | 5 / 5 | 2.5 / 2.5 | 0.46 / 0.38 | 0.09 / 0.09 |
| arcane_burst | 7.25 / 7.5 | 5 / 5 | 2 / 2 | 0.30 / 0.23 | 0.08 / 0.10 |
| toon_fire_burst | 7.0 / 6.25 | 3.5 / 3 | 2.5 / 2 | 0.23 / 0.30 | 0.40 / 0.48 |
| lightning_impact | 6.5 / 6.25 | 4 / 4 | 2 / 2 | 0.64 / 0.65 | 0.18 / 0.28 |
| fire_loop (campfire) | 6.25 / 6.5 | 4 / 3.5 | 2.5 / 3 | 0.66 / 0.27 | 0.33 / 0.41 |
| anime_slash | 6.25 / 6.25 | 4 / 3.5 | 1.5 / 2 | 0.96 / 0.92 | 0.12 / 0.33 |

Observed (data):
1. **Clean black (isolation 5, bg <= 0.10) came only from photoreal, volumetric, "simulation" prompts about a substance**
   (smoke, ice dust and shards, fireball, energy wisps). Every prompt that carried flat-colour or 2D words (toon, anime)
   or an object-like noun (campfire, bolt "strikes down to a point") scored isolation 3-4 and bg 0.18-0.48. The two
   rejected toon clips (s72 and small_s72) have bg 0.71 and 0.88: a grey or sky backdrop.
2. **"Shot from far away ... central third ... wide empty black margins" helped only some prompts**: cut-off fell for
   fire_loop (0.66 to 0.27), arcane (0.30 to 0.23), fire_explosion (0.46 to 0.38), smoke and ice slightly, and rose
   for toon. Mean scores barely moved. Most effects still touch the frame (cut 0.38-0.65). The wording is in the
   closing sentence; the model weighs the opening more.
3. **artefact_free never exceeded 3 of 5** (mean 1.5-3.0 over all prompts). Best: smoke (3), fire_loop_small (3).
   Worst: anime (1.5-2) and lightning (2). This is where Lite is weakest; no prompt trait fixed it.
4. **Best clips (mean 8.5)**: fire_explosion s12 (both wordings), ice_shatter s51, smoke_puff_small s21. They share:
   one substance, a birth-peak-fade sequence, "fades completely into the black", "Photorealistic ... simulation".
   High `one_shot_ends_empty` (0.6-0.85) came with that fade sentence on smoke, ice_small_s51 and lightning s62.
5. **Failures and their likely cause** (causes are hypotheses, not tested):
   - *White disc halos on ice and smoke.* In the contact sheets (`lite_ice_shatter_s52`, `lite_smoke_puff_s21`) the
     burst starts as a bright disc or soft white mass at the centre (ice: "intense", "puff of cold white frost
     vapour"; smoke: "soft grey-white" lit from above). The model renders the vapour or flash as an opaque white
     core. Fix by prompt: drop "flash", "puff", "vapour", "frost vapour" and ask for **separate hard-edged
     particles with dark gaps and an empty dark centre**; describe the shards as "glass-like, transparent, with dark
     gaps between them". Post-processing (`--black`, `--edge-fade`) already handles the rim, not a white core.
   - *Anime slash.* "sword slash" plus "No sword" puts a sword in the frame (s82 drew a knife). At guidance 1,
     "no X" is not a constraint, and it names the concept, so it can attract it (same for "no logs": the campfire
     clips always had logs). Also "cel-shaded, no gradients" pulls a flat grey backdrop (toon bg 0.4-0.9).
   - *Cuts and full-white frames* (arcane s41, lightning s61, anime): "flash", "flickers" and a one-sentence
     multi-event script. "Static locked-off camera" was already in, so the cuts are about too many events in 5 s.
6. **Boilerplate to cut.** Our prompts carry 6-8 negatives ("no backdrop, no fabric, no studio, no wall, no ground, no
   environment, no people, no text"). They are ignored at guidance 1 and name the things we do not want. The backdrop
   rate of Lite is already low (mean bg 0.20 against 0.81 for Wan at guidance 1), so it is not Lite that needs them.
   Test dropping them (see 1.5).

### 1.3 Template (v2)
Order matters: style first, framing second, then events in order, and one closing line that states the background in
positive words.

```
{STYLE, 4-8 words}: {ELEMENT: one substance, its material, colour and size}.
Seen from far away, the whole effect stays inside the middle quarter of a large empty frame, with wide black margins on all four sides.
First {birth, 1 clause}, then {peak, 1 clause}, finally {decay: thins out and disappears completely into the black}.
{Detail line: particle size, edge quality, light, 1 sentence}.
One continuous locked-off shot, the camera does not move.
The background is pure black, a featureless void.
Audio: {one short sound, e.g. "a low rumble"}.
```
Rules:
- One substance and at most three events. No two effects in one clip.
- Positive words only. Say "empty black void", never "no backdrop". Do not name things you do not want (sword, logs,
  studio, fabric).
- Style words: realistic = "photorealistic volumetric fluid simulation, high-speed footage"; toon = "Japanese 2D
  animation effect, flat colour bands" (put them **first**, and expect a grey backdrop: keep the `--black 0.09` clamp);
  never both.
- Avoid "flash", "bursts out", "flickers", "sun", "bolt strikes down" (cuts and white frames); use "ignites",
  "unfolds", "snaps".
- Always say how it ends ("thins out and disappears completely into the black") for one-shots; for loops say "constant
  size, the end looks like the start".
- Keep the audio line short or drop audio (`--no-audio`; audio cost is under 0.01 % of the run, but it removes a stream).
- Generate 4 seeds per prompt, not 2 (only about 2 of 21 clips passed a human look in the first probe), and filter with
  Jev.

### 1.4 Russian or English?
**English.** Both are native ([fal](https://fal.ai/models/fal-ai/kandinsky6-lite/text-to-video/llms.txt)): training
captions were Russian or English with equal probability (hash of the sample index), but reward models always saw
English metadata, the built-in prompt expander writes English, and the third-party guides advise English for the most
reliable picture ([hiapi](https://hiapi.ai/en/blog/kandinsky-6-0-pro-text-to-video-prompt-guide)). Russian's edge is
Russian cultural concepts, which VFX do not need. **No evidence on VFX specifically; we have not tested Russian.**
If someone wants to check: run 4 prompts of 1.5 in Russian with the same seeds (cost: 8 clips, about 10 minutes) and
compare Jev means.

### 1.5 Twelve prompts (all untested; run 4 seeds each; template v2)
Test plan: take 3 of them (1, 5, 9) and run each as (a) v2, (b) v2 plus the old boilerplate negatives, (c) v2 in
Russian. That separates "positive wording" from "boilerplate" and from language.

1. **fire_explosion.** Photorealistic volumetric fireball simulation, high-speed footage: a compact orange and deep red fireball with a white-hot core and turbulent edges. Seen from far away, the whole effect stays inside the middle quarter of a large empty frame, with wide black margins on all four sides. First a tiny white-hot spark ignites, then it swells into a rolling fireball, finally the flames cool into thin dark grey smoke that thins out and disappears completely into the black. Fine glowing embers, sharp turbulent edges. One continuous locked-off shot, the camera does not move. The background is pure black, a featureless void. Audio: a deep low boom.
2. **fire_column_loop.** Photorealistic high-speed footage of a single free-floating column of flame: yellow-white at the base, orange tongues above, dark red tips, no fuel, only fire. Seen from far away, the column stays inside the middle quarter of a large empty frame, with wide black margins. The flame flickers and sways continuously at constant height, the last second looks like the first. Thin tongues detach and vanish. One continuous locked-off shot, the camera does not move. The background is pure black, a featureless void. Audio: soft steady crackle.
3. **smoke_puff.** Photorealistic volumetric smoke simulation, high-speed footage: a single puff of pale grey smoke made of many distinct rolling curls with dark gaps between them. Seen from far away, the whole effect stays inside the middle quarter of a large empty frame, with wide black margins. First a small dense puff leaves the centre, then it unfolds into slow turbulent curls, finally it thins into wisps and disappears completely into the black. Soft top light, fine wispy edges, no bright core. One continuous locked-off shot, the camera does not move. The background is pure black, a featureless void. Audio: a soft hiss.
4. **smoke_column_loop.** Photorealistic volumetric footage of a thin column of grey smoke rising straight up from one point and curling into slow wisps, constant intensity. Seen from far away, it stays inside the middle quarter of a large empty frame, with wide black margins; the top fades into the black before reaching the edge. The motion repeats steadily, the last second looks like the first. One continuous locked-off shot, the camera does not move. The background is pure black, a featureless void. Audio: faint air movement.
5. **ice_shatter.** Photorealistic high-speed footage of a block of clear ice shattering: transparent glass-like shards with sharp edges and dark gaps between them, pale blue with bright white edge highlights. Seen from far away, the whole effect stays inside the middle quarter of a large empty frame, with wide black margins. First a small clear crystal cluster appears and cracks, then it breaks outward into separate flying shards and fine glittering ice dust, finally the shards spin apart, fade and disappear completely into the black. The centre becomes dark and empty as the shards leave it. One continuous locked-off shot, the camera does not move. The background is pure black, a featureless void. Audio: a sharp glassy crack.
6. **frost_bloom.** Photorealistic macro footage of ice crystals growing: thin pale blue frost branches and hexagonal crystals spread outward from one point in a flat radial pattern, glittering. Seen from far away, the whole pattern stays inside the middle quarter of a large empty frame, with wide black margins. First one point freezes, then branching crystals grow outward, finally the crystals sparkle and melt away completely into the black. Hard edges, separate crystals with dark gaps. One continuous locked-off shot, the camera does not move. The background is pure black, a featureless void. Audio: faint tinkling.
7. **lightning_arc.** Photorealistic high-speed footage of an electric discharge: a thin jagged blue-white arc of electricity between two points in the middle of the frame, with small branching tendrils and a few tiny sparks. Seen from far away, the whole effect stays inside the middle half of a large empty frame, with wide black margins. First the arc snaps on, then it crackles with branching tendrils for a moment, finally it breaks into sparks and disappears completely into the black. One continuous locked-off shot, the camera does not move. The background is pure black, a featureless void. Audio: electric crackle.
8. **lightning_impact_ring.** Photorealistic high-speed footage of an electric impact: at the centre of the frame, electric arcs spread outward along a flat circle like a ring of thin blue-white branching lines, brightest at the centre, with tiny sparks. Seen from far away, the ring stays inside the middle half of a large empty frame, with wide black margins. First the centre ignites, then the arcs fan out radially, finally they thin out and fade completely into the black. One continuous locked-off shot, the camera does not move. The background is pure black, a featureless void. Audio: a sharp electric zap.
9. **arcane_burst.** Photorealistic energy effect, glowing light: a swirling burst of violet and magenta energy wisps and small glowing particles around a bright violet core. Seen from far away, the whole effect stays inside the middle quarter of a large empty frame, with wide black margins. First a small bright core forms, then a spiral of energy wisps unfolds outward, finally the wisps thin out and disappear completely into the black. Soft glow, distinct particles, no hard flashes. One continuous locked-off shot, the camera does not move. The background is pure black, a featureless void. Audio: a rising magical hum.
10. **magic_orb_loop.** Photorealistic glowing energy effect: a floating sphere of cyan and white swirling light with a few thin orbiting wisps and small sparks, constant size. Seen from far away, it stays inside the middle quarter of a large empty frame, with wide black margins. The swirl turns steadily and the last second looks like the first. One continuous locked-off shot, the camera does not move. The background is pure black, a featureless void. Audio: a soft steady hum.
11. **toon_fire_loop.** Japanese 2D animation effect, flat colour bands, hand-drawn: a single bold flame with three flat colour bands, pale yellow core, orange middle, dark red outer edge, drawn with hard outlines. Seen from far away, it stays inside the middle quarter of a large empty frame, with wide black margins. The flame pulses and sways in a steady loop at constant size, with a few small round flat sparks rising; the last second looks like the first. One continuous locked-off shot, the camera does not move. The background is pure solid black, a flat featureless void. Audio: soft whoosh.
12. **anime_slash.** Japanese 2D anime effect animation, flat colour bands: a single crescent-shaped streak of white-cyan light, a thin white core with a blue outer edge, swept in one fast curved arc across the middle of the frame, drawn as hand-drawn speed lines. Seen from far away, the arc stays inside the middle half of a large empty frame, with wide black margins. First the arc sweeps across in one stroke, then a few small sharp sparkles drift off it, finally the arc thins and disappears completely into the black. Only light and speed lines, nothing else in the frame. One continuous locked-off shot, the camera does not move. The background is pure solid black, a flat featureless void. Audio: a sharp whoosh.

Expectations: 1, 3, 5, 9 are tuned from our best prompts and should keep isolation 5. 2 and 10 are the loop
candidates (the flame column was our best loop). 11 and 12 stay risky; the slash has failed on both Lite and Wan, so
if prompt v2 does not lift it above Jev mean 7, make the slash procedurally (Blender or FXIR) instead of generating it.

---

## 2. Faster than 77 s per clip

### 2.1 Where the 77 s goes
Vendor profile for Lite distill on a 4090, 68 s total
([rtx-4090.md](https://github.com/kandinskylab/kandinsky-6/blob/main/docs/performance/rtx-4090.md)):
**DiT 42 %, VAE decoder 40 %, Qwen text encoder 10.5 %, other 7 %.** Lite uses module offload on the 4090 (Qwen
bf16 ~15 GB plus DiT do not fit together). So the 10 diffusion steps are less than half the time. Speed work that
only touches the DiT (distillation, step caches, DiT quantisation) is capped at about 40 % saving. The big levers
are the **number of tokens** (resolution x frames, which scales DiT and VAE both) and the **text encoder and offload
overhead**.

### 2.2 Ranked options
Target: under 30 s per clip, quality close to now. "Try" = effort for us on WSL with `k6_generate.py`.

| # | Option | Licence | Expected s per clip on the 4090 | VRAM | Try |
|---|---|---|---|---|---|
| 1 | **Same Lite distill, smaller clip**: 576x320 and 65 frames (2.7 s, enough for a 64-cell atlas) instead of 864x480 x 121; encode prompts once and cache embeddings, free Qwen before denoising so DiT and VAE stay resident (no offload) | MIT | **about 15-30 (guess)**. Evidence: the OrbitQuant card measured 94 s at 864x480 vs 37 s at 576x320 for the same model on a 3090 (2.5x); 65 frames is about half the latent frames of 121 | lower than now (16.4 GiB) | **Easy, hours.** `k6_generate.py` already takes size and frames. Risk: pacing changes with 2.7 s (the model was trained on 5 s), and 320p needs a check that thin sparks survive; atlas cells are 256 px so resolution is not the limit |
| 2 | **Option 1 plus OrbitQuant W4A4 build** ([WaveCut/...OrbitQuant-W4A4](https://huggingface.co/WaveCut/Kandinsky-6.0-Lite-distill-5s-OrbitQuant-W4A4)): DiT W4A4 + Qwen W4A6, 9.3 GB in total, fits resident | weights MIT, Qwen Apache-2.0, OrbitQuant Apache-2.0 (card says "other", read `NOTICE`) | 3090: 184.6 to 94.4 s (1.96x) at 480p. On our 77 s (already Sage1 + compile) maybe about 45 s at 480p and **about 12-20 s combined with option 1 (guess)** | 7-11 GiB | **Medium.** Needs torch 2.12 + CUDA 13 and `orbitquant` 0.12 (separate venv); the card says quality was checked on 2 prompts only and "fast" profiles change composition at a fixed seed. Must be re-scored with Jev: artefact_free is already our weakest score, 4-bit may lower it. Tested on a 4090 only at 320p in ComfyUI |
| 3 | **FastWan2.1-T2V-1.3B** (DMD 3 step, [FastVideo](https://haoailab.com/blogs/fastvideo_post_training)) | Apache-2.0 | **21 s end-to-end** on a 4090 (vendor, denoising 2.8 s; 480p, 81 frames at 16 fps); probably 10-15 s with fewer frames (guess) | about 8 GB (base model card) | **Medium.** FastVideo installs in WSL with SageAttention. 1.3B is the weakest model of the list; it never saw our prompts, and Wan family at guidance 1 gave backdrops (Wan probe: bg 0.81). Likely needs CFG, which costs time. Unknown VFX quality |
| 4 | **LTX-Video 0.9.8 13B distilled, fp8** | LTXV Open Weights (OpenRAIL-M style; one source says a 10 M USD revenue cap and a "machine-generated" label, another says OpenRAIL-M; **read the licence text before relying on it**) | **18-20 s** at 768x512, 121 frames; 37 s at 1216x704 (third-party blog, [quantslant](https://quantslant.com/ltx-video)). 2B distilled is smaller and faster (about 8-12 s, guess) | 15-16 GB (13B fp8) | Medium. ComfyUI or the LTX repo, no audio (not needed). Quality on VFX unknown; T5 text encoder, English only |
| 5 | **FastWan2.2-TI2V-5B** (3 step) | Apache-2.0 | vendor: 5 s of 720p in 16 s on an H200. On the 4090 (guess) 40-60 s at 720p, 20-30 s at 480p | needs care | **Hard here.** Already downloaded (23 GB) but never generated: first run OOM'd in the VAE decode and a rerun spilled into host RAM (see the Wan probe, "Host-memory safety"). Needs tiled VAE decode and a memory cap |
| 6 | **Vimoo 1.0 Lite distilled** (9.5B, 12 step LoRA) | Apache-2.0 | vendor 4090 table: 0.82 min (about 49 s) at the default 720p; 5090 does a 2 s 832x480 clip in 20 s ([Fizgig](https://github.com/shootthesound/Fizgig/blob/master/docs/VIMOO.md)) | 13.6 GB with offload | Medium, **no gain** over option 1; ComfyUI only for the distilled version |
| 7 | **Step caches** (TeaCache, MagCache, First-Block-Cache) on Lite | MIT | **<= 10 % total (guess)**. MagCache is calibrated for non-distilled Pro and Lite (50 steps) and is automatically bypassed on distilled checkpoints; with only 10 steps there is little to skip; DiT is 42 % of the time | n/a | Not worth it. The non-distilled Lite with MagCache is 268 s (vendor table) |
| 8 | **Lower steps** (10 to 6-8) on Lite distill | MIT | at most 15-25 % of the DiT share, so **10 % total (guess)** | same | Easy to try, but PiFlow is distilled at 10 grid points; FastKandinsky Pro uses 8 steps only with its own QAD fine-tune. Quality risk |
| 9 | **Kandinsky 5 Lite distill 16 step** (2B, no audio) | MIT | vendor 35 s on an H100; K6 Lite is 31 s on an H100 and 68 s on a 4090, so K5 is about 75-80 s here (guess) | similar | No gain. Skip |
| 10 | **FastKandinsky 6 Pro NVFP4 QAD** | MIT | n/a | | Not for us: Blackwell (5090 or PRO 6000) only, and Pro. No Lite version exists |
| 11 | MiniMax H3 family (FastH3 and HyperFlow) | MiniMax H3 licence excludes the EU, UK, South Korea and the US without authorisation | | | **Reject.** Licence fails "ship in open source" |
| 12 | HunyuanVideo 1.5 step-distilled (I2V, 75 s on a 4090) | Tencent Hunyuan Community, excludes the EU, UK, South Korea | | | **Reject.** Licence; also not faster than now |

Found no distilled, flash or few-step checkpoint of Kandinsky 6 Lite beyond the one we run (the repo's "distill" is
already PiFlow 10 step plus adversarial refinement), and no official Lite quantisation. The only quantised Lite is
the community OrbitQuant build above.

### 2.3 Recommendation
1. **Do option 1 first**, in `k6_generate.py`: `--width 576 --height 320 --frames 65`, cache the prompt embeddings per
   prompt (the same prompt with 4 seeds pays the 10 % text encoder cost once), release Qwen before the DiT stage.
   Measure 3 prompts x 4 seeds, Jev-score them, compare with the 32 existing clips. If the mean is within about 0.5 of
   7.1 and `cut_off` does not rise, this alone should land near 25 s (guess).
2. **Then try option 2 in a separate venv** if option 1 is still above the wanted time. Treat 4-bit as unproven for
   artefact_free until Jev says otherwise.
3. **Keep Wan 2.2 A14B + Lightning (107 s) only for what Lite cannot do** (arcane, debris, toon timing), as in the
   Wan probe. FastWan2.1-1.3B is the best other-model bet for speed, but it is a bet on quality.
4. Open questions we cannot answer from the web: whether 65 frames changes pacing, whether W4A4 hurts thin sparks,
   and whether 1.3B Wan keeps a black backdrop. Each is one small batch to settle.

Sources: [Kandinsky 6 repo](https://github.com/kandinskylab/kandinsky-6) and its
[4090 profile](https://github.com/kandinskylab/kandinsky-6/blob/main/docs/performance/rtx-4090.md),
[Lite distill model card](https://huggingface.co/kandinskylab/Kandinsky-6.0-Lite-distill-5s-Diffusers),
[paper](https://arxiv.org/html/2610.05608v1),
[diffusers docs](https://huggingface.co/docs/diffusers/main/api/pipelines/kandinsky6),
[Scenario guide](https://help.scenario.com/articles/4274045742-kandinsky-6-0-the-essentials),
[OrbitQuant W4A4](https://huggingface.co/WaveCut/Kandinsky-6.0-Lite-distill-5s-OrbitQuant-W4A4),
[FastWan](https://haoailab.com/blogs/fastvideo_post_training),
[LTX 4090 test](https://quantslant.com/ltx-video),
[Vimoo report](https://vimoo.ai/research),
[Kandinsky 5 repo](https://github.com/kandinskylab/kandinsky-5).
