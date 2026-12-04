# Open models and tools for tavlei-fx VFX textures (research, 2026-12-04)

Scope: one RTX 4090 (24 GB), Windows 11 + WSL2, local only. Research only: nothing was run or installed.

**Evidence labels.** `[P]` = seen as a primary-source snippet in search results (model card, LICENSE file, vendor licence page); not re-fetched in full, so re-read the LICENSE before shipping. `[U]` = unverified: from third-party aggregator/blog pages, or from my own background knowledge. Many "guide" sites are SEO aggregators; treat their numbers (VRAM, minutes per clip) as `[U]` until measured on our card.

Date context: today is 2026-12-04; model landscape below is as of late Nov 2026 per sources.

## 0. Licence logic for outputs (applies to everything)

- The public repo ships **textures/flipbooks (outputs)**, not weights. What matters: (a) does the weights licence restrict outputs, (b) is the weights licence itself broken by commercial use by a studio, (c) can we label outputs MIT/CC0.
- Apache-2.0/MIT weights: outputs unrestricted by the licence. Wan 2.2 card says "We claim no rights over your generated contents" `[P]`.
- **CC0/MIT on AI outputs is a statement of our own rights only.** We can waive what we own, but copyrightability of purely AI-generated images is jurisdiction-dependent and unsettled `[U]`; CC0 on such outputs may be moot rather than wrong. Recommend: label packs "MIT (or CC0) to the extent we hold rights", keep `.provenance.json` per asset (already studio rule), and add the model name+licence in each pack's README.
- Models whose licence restricts territory, revenue, or "no competing-model training" are a poor fit for a public MIT repo: users downstream can't be assured, and we'd need to pass on conditions.

## 1. Video models (short VFX clips on black -> loop flipbooks)

| Model | Weights licence | Output licence / commercial | 24 GB fit | Time per clip (4090) | Max res / length | I2V | Verdict for VFX |
|---|---|---|---|---|---|---|---|
| **Wan 2.2 TI2V-5B** | Apache-2.0 `[P]` (HF card) | Card: "claim no rights over generated contents" `[P]`; commercial OK | Official: >=24 GB with `--offload_model --convert_model_dtype --t5_cpu` `[P]`; measured peak ~22.9-24 GB `[U]`; GGUF runs on 8-16 GB `[U]` | Official ~9 min for 5 s 720p (534.7 s) `[P-via-aggregator]`; 4-9 min `[U]` | 1280x704 only, 24 fps, 121 frames (~5 s) `[P]` | Yes (T2V+I2V one model) `[P]` | Best licence+fit. Quality below A14B `[U]` |
| **Wan 2.2 A14B (T2V / I2V, MoE 27B, 14B active)** | Apache-2.0 `[P]` | Same | Official single-GPU needs 80 GB `[P]`; at home fp8 experts ~14 GB each / GGUF Q4-Q8 with offload, 64 GB RAM advised `[U]`; ComfyUI GGUF Q4 measured 14.9 GB peak at 832x480x81 `[U]` | ~8.6 min (480p, 81f, 20 steps, Q4) `[U]`; 12-13 min I2V fp8 `[U]`; 4-step lightning LoRA cuts a lot `[U]` | 480p/720p, 16 fps, 81 frames `[P]` | Yes (separate I2V model) | Best motion/prompt following among open `[U]`; the realistic 4090 route is fp8/GGUF + offload |
| Wan 2.1 (1.3B / 14B) | Apache-2.0 `[P-via-aggregator]` | same | 1.3B ~8 GB `[U]` | fast `[U]` | 480p | Yes (14B I2V) | Fallback for speed; older |
| Wan 2.5/2.6/2.7/3.0 | **No public weights** (API only) `[U]` (several aggregators agree; not checked on Wan-AI HF page) | n/a | n/a | n/a | n/a | n/a | Not usable locally. Do not plan on them |
| **LTX-2 / 2.3 / 2.5** (19B->22B, audio+video) | LTX-2.x Community License: free commercial under **$10M annual revenue** (whole entity incl. affiliates); >= $10M needs paid licence; Attachment A use restrictions + AUP `[P]` | "Lightricks claims no rights in Outputs"; entity <$10M may use for any purpose `[P]` | Official 32 GB+; 4090 needs FP8 + offload + quantised Gemma text encoder, 64 GB RAM `[U]` | not measured `[U]` | up to 4K/20 s hosted; local lower `[U]` | Yes | Strong camera/prompt following `[U]`; licence is custom and revenue-gated: awkward for MIT repo; downstream users with >$10M revenue are bound if they use the *model*, not the outputs |
| LTX-Video (older 0.9.x/13B) | LTX licence, free <$10M `[U]` | same pattern | 13B distilled fits 24 GB `[U]` | fast `[U]` | ~720p | Yes | Superseded by LTX-2.x |
| **HunyuanVideo 1.5** (8.3B) | Tencent Hunyuan Community License; **"does not apply in the EU, UK and South Korea"**; 100M MAU clause `[P]` (LICENSE file) | LICENSE s.5(c): must not use/display **Output** outside Territory `[P]`: outputs are restricted too | 14 GB min with offload `[P-via-aggregator]`; 24 GB comfortable | ~12-20 min for 13B original `[U]` | 480p/720p + SR to 1080p, 121 frames | Yes | **Reject for public repo**: licence excludes EU/UK/KR including outputs; a public MIT pack can't be offered there |
| CogVideoX 2B | Apache-2.0 `[U]` | ok | tiny | fast | 720x480, 6 s @ 8 fps | T2V (I2V is 5B) | Too low quality/fps |
| CogVideoX 5B / 1.5-5B | CogVideoX licence: commercial needs **registration**, cap **1M visits/month**; IP in content belongs to user "to the extent permitted by law" `[P]` (LICENSE) | restricted conditions | ~5-10 GB `[U]` | ~3 min A100 `[U]` | 720x480 / 1360x768 (1.5) | Yes | Reject for licence |
| **Mochi 1 preview** (10B) | Apache-2.0 `[U]` (several aggregators, Genmo card) | ok | Genmo path ~60 GB; diffusers 22 GB bf16; ComfyUI <20 GB `[U]` | 5-8 min `[U]` | **480p**, ~5.4 s, 30 fps | No official I2V `[U]` | Card says photoreal-optimised, weak on stylised/animated `[U]`. Low res. Secondary candidate |
| **Kandinsky 5.0 Video Lite (2B)** / Pro (19B) | **MIT** (card shows `license: mit`) `[P]` for Lite I2V; Pro MIT `[U]` | MIT: no output restriction | Lite: 12 GB offload, 24 GB comfortable `[U]`; Pro needs >=48-80 GB `[U]` | ~? not measured; 16-step distilled ckpt exists `[P]` | 5 s / 10 s @ 24 fps, up to 720p `[U]` | Yes (I2V-Lite-5s) `[P]` | **Worth a probe**: cleanest licence (MIT), small, claims to beat Wan 5B/14B in class (vendor claim `[U]`). Unknown VFX quality |
| LongCat-Video | MIT `[U]` (one aggregator) | ok | large (13.6B) `[U]` | ? | ? | Yes | Not investigated; low priority |
| MiniMax H3 | Own licence, excludes US/EU/UK/KR `[U]` | restricted | multi-GPU `[U]` | n/a | n/a | n/a | Reject |
| Open-Sora 2.0, Allegro | Apache-2.0 `[U]` | ok | >60 GB (Open-Sora) | n/a | n/a | n/a | Skip |

### Is "VFX on black" a different, easier case than the November cinematic intro?

Yes, in several ways (reasoning plus `[U]` community evidence; no first-party benchmark exists):
- **No identity/anatomy/physics-of-people failure modes.** Cinematic intros fail on faces, hands, consistent characters, camera logic. Explosions, smoke puffs, energy bursts are amorphous: errors are invisible.
- **Single-subject, static camera, plain background** removes the hardest conditioning problems; a black background is dominant in training data for "VFX element" stock footage `[U]`.
- **Low-res is fine.** A 128-256 px flipbook cell tolerates the softness and temporal noise that read as "AI-looking" at 720p full-screen.
- **We choose the frames.** We cut the best 16-64 frames, retime, and can regenerate cheaply; for intros every second must be usable.
- Evidence it works in practice: Calderlight's itch.io pack is "AI-assisted, generated with the open Wan 2.2 video model... alpha from brightness, seamless loops, retimed one-shots" at 256 px, 24 fps (`calderlight.itch.io/elemental-magic-fx`) `[P-vendor page]`; a community Godot kit reports fireball/steam "excellent", explosion/muzzle flash "good after keeping good frames", ~92-110 s per 33-frame clip with Wan on black (github.com/Er2oneousbit/claude-code-game-kit) `[P-repo README]`.
- **Remaining hard parts:** (1) generated "black" is rarely true zero black and has compression noise, glow haze and slight scene vignetting: alpha-from-luma needs a threshold/crush curve; (2) additive vs alpha: fire/energy work additive, smoke/explosion need real alpha, which a black-background clip can't give cleanly (smoke on black loses its dark parts); (3) temporal looping; (4) physical plausibility of fluids (Wan 5B "looks like a video", Mochi better at fluids per vendor `[U]`).
- A reddit practitioner recommends a **solid green background + keyer** for semi-transparent elements instead of black `[U]`; for smoke/steam consider white-on-black and black-on-white double renders (differential matte) `[U]`, to be tested.

### Alpha / black-background tricks (all `[U]` unless noted)

- Prompt: "on a pure black background, no floor, no scene, centered, static camera, high contrast glowing effect"; seed the I2V with an image-model first frame on pure black (the community kit above does exactly this, `[P-repo]`).
- Alpha = luma (or max(R,G,B)) with a crush curve, then un-premultiply colour; use additive blending for fire/magic/energy.
- For true alpha on smoke: render twice (black bg + white bg) via I2V from two first frames and difference-matte: untested, expect mismatch between runs; the generation is not deterministic enough. Prefer Blender/Mantaflow for opaque smoke (section 4).
- Cut the 5 s clip: first 0.5-1 s often has the best burst; use 16/32/64 frames; temporal denoise before packing.

## 2. Open image models (masks, noise, trails, toon sprites, tileable textures)

| Model | Weights licence | Output / commercial | 24 GB fit | Notes for VFX |
|---|---|---|---|---|
| **FLUX.2 [klein] 4B** | **Apache-2.0** `[P]` (HF card, BFL repo README) | "Outputs can be used for commercial purposes" `[P]`; BFL help page lists free commercial use `[U-via-blog]` | 4B: runs on 3090/4070-class `[P]` | Fast; supports T2I + editing + multi-reference `[P]`; has Apache pixel/sprite LoRAs `[P]` (fal sprite-sheet LoRA Apache `[P]`) |
| FLUX.2 [klein] 9B / 9B-KV | FLUX Non-Commercial `[P]` | Licence s.2(d): outputs usable for any purpose "except as expressly prohibited"; but s.4(a)(i) is read by BFL as "no data produced for commercial/production purposes" `[U-blog]`; BFL's own help table says commercial licence required `[U]` | fits with fp8 `[U]` | **Reject** for ship; ambiguous output terms |
| FLUX.2 [dev] 32B | FLUX Non-Commercial `[P]` | same ambiguity | 32B: needs quant/offload `[U]` | **Reject** |
| FLUX.1 [schnell] | Apache-2.0 `[P-via-aggregators]` | ok | 12B fp8 fits | Mature LoRA ecosystem, but most LoRAs are trained on dev (see below) |
| FLUX.1 [dev], Kontext dev, Krea dev | FLUX.1-dev Non-Commercial `[P-via-Civitai LoRA pages]` | ambiguous as above `[U]` | fits | **Reject**; most VFX LoRAs on Civitai are dev-based and inherit this |
| **Qwen-Image / Qwen-Image-2512** (20B) | Apache-2.0 `[P-via-Invoke docs/HF GGUF repo]` | ok | fp8 20.4 GB fits 24 GB (ComfyUI test at 86% of memory, 4090D: 71 s/20 steps; 34 s with 8-step Lightning) `[U]`; GGUF Q4-Q6 13-17 GB `[U]` | Strong prompt following, text; "lost some flat anime look" `[U]` |
| Qwen-Image 2.1 / 2.1-Turbo (7B, Sept-Oct 2026) | **Qwen Research License, non-commercial** `[U]` | not shippable | 16 GB int8 | **Reject** |
| HiDream-I1 (17B) | MIT (transformer weights) `[U]` | MIT; the Llama-3.1 text encoder it uses has its own Meta licence `[U]`: check | 16-24 GB with quant `[U]` | Detailed illustration; encoder licence is the open question |
| SD 3.5 Large/Medium | Stability Community: free <$1M revenue, registration, attribution on distribution `[P]` (Stability blog) | owns outputs `[P]`; revenue cap applies to the user | Medium 9.9 GB `[P]` | Reject for public MIT repo |
| SDXL (+ turbo variants) | CreativeML OpenRAIL++-M `[U]`; SDXL Turbo = Stability Community `[U]` | commercial OK with use restrictions `[U]` | easy | Huge LoRA/ControlNet ecosystem (tileable, seamless via circular padding) `[U]`; restrictions are use-based; flow-down needed |
| Kandinsky 5.0 Image Lite (6B) | MIT `[U]` | ok | 12 GB offload / 24 GB comfortable `[U]` | Candidate if FLUX.2 klein disappoints |
| Chroma1-HD (schnell-based, 8.9B) | Apache-2.0 `[U-blog]` | ok | ok | Uncensored/flexible; not investigated |

**LoRAs / fine-tunes relevant to game VFX sprites.**
- Licence of a LoRA = base model's licence at minimum (LoRA also may impose its own). For a public-repo pack use only LoRAs on **Apache/MIT bases** (FLUX.2 klein 4B, schnell, Qwen-Image, SDXL w/ care).
- Seen: fal "flux-2-klein-4b-spritesheet-lora" (2x2 multi-view; Apache-2.0 `[P]`), Limbicnation "pixel-art-lora" for klein-4B (Apache-2.0 `[P]`), SpriteKiln klein pixel LoRA `[U]`, gokaygokay "Flux-2D-Game-Assets-LoRA" (Apache-2.0 LoRA tag but base is FLUX.1-dev, so the *base* restriction still applies `[P]` for the tag, `[U]` for the implication). "Mystic07 flux-lora-spritesheet" inherits klein-9B non-commercial `[P]`.
- No dedicated Apache **VFX-texture** (fire/smoke/trail/mask) LoRA was found. Expect to train our own on klein-4B or Qwen-Image from our own Blender/procedural renders; training on our CC0-ish renders avoids data-provenance debates. `[U]`
- Wan-side: styly-agents "Wan2-2-pixel-animate" LoRA for I2V, trained on 226 pixel sprite videos incl. VFX (licence not seen) `[P-card, licence unknown]`.

**Reality check on image models for masks/noise/trails:** many of these (Perlin/worley noise, gradient masks, trail ramps, tileable noise) are better made **procedurally** (numpy/shader/Substance-like code, fully ours, deterministic, CC0 clean). Use image models for painted/toon sprites and stylised smoke puffs only.

## 3. Local VLMs as first-pass critic (contact sheets)

| Model | Licence | 24 GB fit | Multi-image | Notes |
|---|---|---|---|---|
| **Qwen3-VL 32B Instruct** | Apache-2.0 `[P-via-HF-derived repos, Qwen3-VL cards]` | Q4_K_M GGUF 19.8 GB; ~22.8 GB at 8K ctx (tight), 29 GB at 32K ctx `[U]` | Yes, native interleaved image/video, up to 256K ctx `[P-tech-report]` | Best quality (vendor MMMU 76.0, MMBench 88.9) `[U-vendor]`; Thinking variant exists; contact sheets must fit context |
| **Qwen3-VL 8B Instruct** (or Thinking) | Apache-2.0 `[U]` | ~6 GB Q4, ~17 GB bf16; leaves room for 4090 to also generate `[U]` | Yes | MMMU 69.6 `[U-vendor]`; best "co-resident" choice |
| Qwen3-VL 30B-A3B (MoE) | Apache-2.0 `[U]` | ~18-20 GB Q4 `[U]` | Yes | Faster per token than 32B dense |
| Qwen3.5 / Qwen3.8 (newer) | Apache-2.0 `[U-blog]` (mentioned: Qwen3.5-9B, 27B, 35B-A3B; Qwen3.8-27B) | 9B: 19 GB bf16 / ~6 GB Q4; 27B: ~17 GB Q4 `[U]` | Yes | Newer than Qwen3-VL; not inspected; worth a quick look at probe time |
| **Gemma 4** (31B, 26B-A4B, 12B, 4B, 2B) | **Apache-2.0** (changed from Gemma Terms) `[P-Ars Technica/Google OSS blog]` | 31B Q4 ~19 GB `[U]`; 12B easy | Yes (vision) | Good "western" alternative; Gemma 3 is under Gemma ToU with flow-down prohibited-use list `[P-Gemma ToU page / blog]` |
| InternVL3.5 (1B-38B, MoE up to 241B) | Per checkpoint; 8B-HF card says Apache-2.0 `[P]` | 8B/14B fine; 38B Q4 ~24 GB tight `[U]` | Yes | Strong OCR/reasoning; not Ollama-native `[U]` |
| MiniCPM-V 4.5 (8B) / 4.6 (1.3B) | Apache-2.0 `[U]` | 8B ~6 GB Q4 | Yes | Cheap; lower quality than Qwen3-VL-8B in MolmoPoint table `[U]` |
| Molmo 2 (4B, 8B) | Apache-2.0 but "trained on datasets subject to academic/non-commercial research use" `[P]` (card) | easy | Yes (multi-image, video) | Strength is pointing/grounding, not aesthetics; card caveat on training data is a flag |
| Llama 3.2 Vision / Llama 4 | Meta community licence; multimodal rights **not granted to EU-domiciled users** `[U]` | 11B ok / Scout huge | limited | **Skip** |
| Mistral Small 3.2 24B / Ministral 3 | Apache-2.0 `[U]` | Q4 ~14.7 GB | Yes | Alternative |

**Notes on use.** The VLM is a *critic*, not a source of shipped content, so its licence only matters for the repo's tooling/dev-notes and for downstream users who run our scripts; Apache-2.0 keeps that clean. No evidence found of a published benchmark for VLMs judging **VFX/aesthetics** specifically; assume generic image-QA numbers don't transfer. VLMs are known weak at fine temporal/loop-seam judgement; judge a contact sheet (grid of frames) for: black level, edge clipping, frame-to-frame jumps, loop seam (first vs last frame pair), banding. Pair VLM with **numeric checks** (mean luma of border, alpha coverage, first/last-frame MSE) which are deterministic. `[U]` (my recommendation).

## 4. Other open tools

| Tool | Licence | What it does | Notes |
|---|---|---|---|
| **Blender** + Mantaflow smoke/fire | GPL (Blender); renders you make are yours `[U]` | Gas sim -> render slices/frames -> sheet | Real alpha, deterministic, CPU; OK for opaque smoke/fire. Mantaflow is CPU-bound and slow `[U]` |
| Blender Extensions: **Sequenced Bake** (+ Sprite Sheet Creator) | Listed on extensions.blender.org (licence not captured here; Blender extension platform requires GPL-compatible) `[U]` | Bake sequences, assemble sprite sheets / flipbooks, alpha, auto-split | `[P-store page]` for features |
| Baldingwizard **Fluid2EXR** (Smoke2EXR successor) | not stated in snippet `[U]` | Mantaflow domain -> spritesheet | Old (2020), check Blender-version compat |
| **OpenBillow** (LittleRags) | Add-on and solver **GPL-3.0-or-later** `[P]` (README) | GPU smoke/fire/liquid solver on NVIDIA via Warp, writes OpenVDB for Blender | Early access v0.5.3 `[P]`; GPL: use as external tool only, don't vendor code into MIT repo; outputs are ours |
| **Unity VFXToolbox** (Image Sequencer, flipbook pack, Blender 6-way lighting baker) | **Unity Companion License** (open-source *content*, not OSI) `[P]` | Retime/loop/assemble flipbooks; 6-way lightmap baker | Fine to reference/use; do not vendor into MIT repo |
| EmberGen / LiquiGen (JangaFX) | **Proprietary**, paid `[P]` | Real-time GPU sim, flipbooks + motion vectors, 6-way lighting | No open-source equivalent at EmberGen's level found; OpenBillow (GPL) is the closest `[U]` |
| JFlowAlpha, Fluxx | GitHub standalones, CUDA/Vulkan, abandoned/early `[U]` | GPU fluid sim | Not recommended |
| Flipbook packing | custom: Python (numpy/Pillow/OpenImageIO) | Atlas, motion vectors | We should write our own; trivial, MIT, scriptable |
| Motion vectors / frame interpolation for fewer frames | Unity TFlow (paid) `[P]`; RIFE (MIT) `[U]` | Cut flipbook size | Optical-flow/interp can reduce 64->16 frames `[U]` |

### Seamless-loop techniques for generated clips

1. **Same first and last frame (FLF2V) with Wan 2.2.** ComfyUI template "Wan 2.2 14B First-Last Frame to Video" `[P]`; setting both frames identical tends to give *no motion*, so use: i2v forward, save last frame, FLF back to start image `[U-reddit]`. Don't use too short FLF length (grey end frame) `[U]`.
2. **Loopy**: anchored RoPE roll for zero-shot seamless loops on Wan 2.2 (WeChatCV/Loopy, arXiv listed) `[P-search snippet, third-party port page]`; code licence unknown; research-grade.
3. **Post-process crossfade**: pick a long "steady-state" window (e.g. fire flames), crossfade last N frames into first N (ping-pong or cross-dissolve; optical-flow-assisted via RIFE `[U]`). Works for fire/smoke loops; fails for bursts (use non-looping one-shots with fade-out).
4. **Procedural wrap**: for noise/smoke loops, advance noise along a circle in 4D (cos/sin time), exact loop, no AI. Best for masks and noise flipbooks `[U]`.
5. **Time-shift trick:** generate 2x length, split A/B, blend B into A with complementary alpha ramps `[U]`.

## 5. Recommendation: what to probe first in stage 1b

**Video (2 models):**
1. **Wan 2.2 TI2V-5B** (Apache-2.0, official 24 GB fit, I2V from an image-model first frame on pure black). Baseline, plus the Wan 2.2 A14B I2V at GGUF/fp8 + 4-step lightning LoRA as the quality ceiling, if time permits.
2. **Kandinsky 5.0 Video Lite (2B)** (MIT, I2V, 24 GB comfortable). Only reason to pick it over a second Wan variant: cleanest licence story and a vendor claim of beating Wan 5B/14B in class (`[U]` vendor claim). Fallback if it fails: LTX-2.x (only if we accept the revenue-gated licence for our own use and do not claim the model is "open" for downstream; outputs themselves are permissive for <$10M entities).
Decision metric: fraction of clips with clean black (border luma < threshold), usable 16-32 frame window, loop seam error, VLM+numeric score; minutes per accepted clip.

**Image (1 model):** **FLUX.2 [klein] 4B** (Apache-2.0, small, fast, editing + multi-reference; Apache sprite LoRAs exist). Probe also Qwen-Image-2512 (Apache-2.0, 24 GB fp8) if klein is too weak. Do masks/noise procedurally, not with an image model.

**VLM (1 model):** **Qwen3-VL 8B** (Apache-2.0, ~6-8 GB at Q4-8, co-resides with image/video generation on the 4090) as the always-on critic; **Qwen3-VL 32B Q4** (or Gemma 4 31B Q4) as an offline second opinion when nothing else is loaded.

**Non-AI baseline to build in parallel:** Blender Mantaflow -> flipbook for opaque smoke/fire, and procedural loops for noise/mask atlases. These give true alpha and deterministic CC0-clean outputs.

## 6. Licence risks (top first)

1. **CC0/MIT labelling of AI outputs.** Copyrightability of AI outputs is unsettled `[U]`; training-data provenance of Wan/FLUX/Qwen is opaque, and a downstream claimant could still allege resemblance. Mitigate: provenance JSON per asset, model + licence in README, label as "MIT/CC0 to the extent of our rights", no style prompts naming artists/IP, review outputs.
2. **Wrong-model drift.** Several strong models look permissive but are not: HunyuanVideo 1.5 (EU/UK/KR excluded, *including outputs*, `[P]`), CogVideoX-5B (registration + 1M visits cap `[P]`), LTX-2.x ($10M revenue gate `[P]`), FLUX.1/2 dev & klein-9B (non-commercial with ambiguous output clause `[P]`), SD 3.5 ($1M cap `[P]`), Qwen-Image 2.1 (non-commercial `[U]`), Llama vision (EU carve-out `[U]`). Also **LoRAs inherit the base licence**: most Civitai VFX LoRAs are FLUX.1-dev-based. Rule: only Apache/MIT base + Apache/MIT LoRA in the pipeline; record each model's licence + git hash/commit.
3. **Component licences hidden below the headline.** HiDream's Llama-based text encoder, InternVL per-checkpoint components, Molmo 2's "trained on non-commercial datasets" note `[P]`, Gemma 3 vs 4 ToU split, Unity Companion License and GPL-3.0 tools (OpenBillow): fine as external tools, but don't vendor their code into the MIT repo. Also Wan 2.5-3.0 are API-only; "Wan" in docs must always mean 2.1/2.2.

Secondary risks (non-licence): VRAM for Wan A14B and LTX-2.x on a 24 GB card is only workable with offload and 64 GB system RAM `[U]`; WSL2 ComfyUI offload performance unverified; all minute-per-clip numbers above are aggregator figures, not our measurements.

## 7. Source list (for re-verification)

- Wan 2.2 TI2V-5B card (Apache-2.0, 24 GB, 720p@24): https://huggingface.co/Wan-AI/Wan2.2-TI2V-5B
- LTX-2.x licence text and FAQ: https://github.com/Lightricks/LTX-2/blob/main/LICENSE-2_x , https://ltx.io/model/license
- HunyuanVideo-1.5 LICENSE: https://huggingface.co/tencent/HunyuanVideo-1.5/blob/main/LICENSE
- CogVideoX-5b LICENSE: https://huggingface.co/zai-org/CogVideoX-5b/blob/main/LICENSE
- FLUX.2 repo README (per-model licences): https://github.com/black-forest-labs/flux2 ; klein-4B card: https://huggingface.co/black-forest-labs/FLUX.2-klein-4B ; klein-9B LICENSE: https://huggingface.co/black-forest-labs/FLUX.2-klein-9B/blob/main/LICENSE.md
- Stability community licence: https://stability.ai/license
- Qwen-Image docs (Invoke): https://v7.invoke.ai/users-guide/models/local-models/qwen-image ; 2512 GGUF: https://huggingface.co/unsloth/Qwen-Image-2512-GGUF
- Gemma 4 licence change: https://arstechnica.com/ai/2026/04/google-announces-gemma-4-open-ai-models-switches-to-apache-2-0-license ; Gemma ToU: https://ai.google.dev/gemma/terms
- Molmo2-8B card: https://huggingface.co/allenai/Molmo2-8B ; InternVL3.5-8B-HF card: https://huggingface.co/OpenGVLab/InternVL3_5-8B-HF
- Kandinsky 5 repo: https://github.com/kandinskylab/kandinsky-5 ; I2V-Lite card: https://huggingface.co/kandinskylab/Kandinsky-5.0-I2V-Lite-5s
- Wan-on-black VFX examples: https://calderlight.itch.io/elemental-magic-fx ; https://github.com/Er2oneousbit/claude-code-game-kit/tree/main/workflows/local-pixel-art
- Unity VFXToolbox: https://github.com/Unity-Technologies/VFXToolbox ; 6-way lighting blog: https://unity.com/blog/engine-platform/realistic-smoke-with-6-way-lighting-in-vfx-graph
- OpenBillow (GPL-3.0): https://github.com/LittleRags/openbillow-public ; Sequenced Bake: https://extensions.blender.org/add-ons/sequenced-bake
- Wan FLF2V workflow: https://comfy.org/workflows/video_wan2_2_14B_flf2v-7016f027bcf1
- Timing/VRAM aggregators (all `[U]`): computingforgeeks.com/run-wan-video-generation-locally , vramfarm.com/en/blog/wan-2-2-video-generation-gpu , aihostingindex.com/guides/gpu-for-ai-video , localaimaster.com/blog/ltx-2-local-setup-guide , smeltcore.com/recipes/ltx-2-rtx-4090
