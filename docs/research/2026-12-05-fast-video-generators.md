# Fast local video generators for VFX source clips (research, 2026-12-05)

Goal: faster/better short VFX clips (texture, flipbook sources, references) on one RTX 4090 24 GB, WSL2, open weights only,
outputs usable in an MIT repo. Current setup: Wan 2.2 A14B fp8 + SageAttention + step-distill LoRA; Kandinsky 6 Lite
(~105 s/clip). Desk research only: nothing was downloaded or run; no GPU used.

Conventions: "claimed" = vendor number, "community" = third-party report, "?" = not found. Most published numbers are NOT
480p/5 s/4090, so every row says what was actually measured. Nothing here was measured on our box.

## Ranked table

| # | Candidate | Licence (primary file/card) | Weights; fits 24 GB? | Reported time (source) | WSL install | I2V / first-last |
|---|---|---|---|---|---|---|
| 1 | TurboDiffusion `TurboWan2.2-I2V-A14B-720P` (rCM 1-4 step + SageSLA + W8A8) | Apache-2.0 (HF card + repo README) | quant: 14.53 GB x2 (high+low); bf16 28.58 GB x2. Authors: "not guaranteed" not to OOM on <30 GB GPUs | Claimed 38 s for 720p I2V on a 5090, excl. text enc + VAE; community 78-83 s on a 5090 incl. both (GitHub issue, via sourceit.com.sg). 4090: ? (README says speedup smaller on 4090) | Medium-hard: torch>=2.7 (2.8 rec.), build SpargeAttn from git with --no-build-isolation | I2V yes; first/last not stated on card (README mentions an FL2VA variant only for the H3 model, whose licence excludes US/EU/UK/KR: do not use) |
| 2 | FastVideo `FastWan2.2-TI2V-5B-FullAttn-Diffusers` (DMD, 3 steps, no CFG) | Apache-2.0 (HF card) | 5B; transformer 10.0 GB + T5 11.4 GB + VAE 2.8 GB; fits easily | 1.3B sibling: ~21 s per 5 s 480p on a 4090 (NYU RITS summary of FastVideo blog); 5B: ~16 s per 5 s 720p on an H200 (same source); 5B on 4090: ? | Easy: `pip install fastvideo` or ComfyUI via Wan2.2 5B nodes; 4090 listed as supported | T2V + I2V (TI2V); no first/last (Invoke docs: FLF is A14B-only) |
| 3 | Wan 2.2 I2V-A14B + lightx2v 4-step LoRAs (current stack, refreshed) | Apache-2.0 (Wan-AI card; lightx2v LoRA card Apache-2.0) | fp8_scaled experts 14.29 GB x2 + LoRAs 0.63/0.74 GB; fits 24 GB with expert swap | 640x640, 81 f, 4090D 24 GB: ~71-79 s warm, 108-138 s first run vs ~520 s unaccelerated (docs.comfy.org). H200 22 s (jarvislabs). 480p exact: ? | Already installed | I2V yes; first/last yes via ComfyUI `WanFirstLastFrameToVideo` on stock I2V-A14B (no dedicated Wan 2.2 FLF model; quality not guaranteed) or `alibaba-pai/Wan2.2-Fun-A14B-InP` |
| 4 | LTX-2.3 22B distilled (8+3 steps, two-stage, audio+video) | LTX-2.x Community License: free under USD 10M group revenue, paid above; derivatives must carry the same licence; outputs: Lightricks claims no rights (licence text quoted by inferencekey). NOT OSI/MIT | 46.1 GB bf16 (HF API); fp8 27.1 GB (LTX-2 repo listing); needs offload on 24 GB | LTX-2.5 5 s 1536x1024 + audio on a 4090 with fp8-cast + offload: 113 s (inferencekey.com, community); 5090 LTX-2.3 768x512 97 f: ~40 s (witcheer benchmark). 480p/4090: ? | Medium: ComfyUI-LTXVideo or `ltx-pipelines`; 71 GB download | I2V and start/end-frame interpolation yes (LTX Desktop docs) |
| 5 | Wan 2.2 TI2V-5B stock (20 steps) | Apache-2.0 | 5B; fp16 10 GB, GGUF 3.4-5.4 GB | 720p 5 s on a 4090: 534.7 s (Wan README), 169-175 s in ComfyUI (cloudgpu.app, community) | Easy | T2V + I2V |
| 6 | `quanhaol/Wan2.2-TI2V-5B-Turbo` (4-step, no CFG) | **Not stated on card: do not use until verified** | 5B | ? (mold issue #793 only describes it) | Medium (custom `setup.py develop`, flash-attn) | I2V |
| X | HunyuanVideo 1.5 480p I2V step-distilled | Tencent Hunyuan Community License: does not apply in EU/UK/South Korea, bans using outputs to improve other models (LICENSE preamble quoted by several 2026 sources; primary file not fetched). Some secondary pages and `lightx2v/Hy1.5-Distill-Models` say Apache-2.0: conflicting, the base model's own LICENSE wins | 8.3B; distilled fp8 8.85 GB | Claimed 75 s on a 4090 (model card); community 4-step LoRA 75 s but "colors smeared" (vram16 site) | Medium | I2V only |

Rejected: HunyuanVideo 1.5 (row X) for licence, TurboH3 for licence, Kandinsky 6 Pro for speed (already dropped).

## Technique notes (Wan 2.2)

- **Step distillation is the big lever**: ~8x on 24-class cards (2.2 vs 19 min on a 16 GB card, vramready.com; 520 s to 79 s, docs.comfy.org). Refreshed LoRAs exist: `lightx2v/Wan2.2-Distill-Loras` (I2V rank64 "1022", T2V "1217"), newer than the 2025 v1/v1.1 files. Worth A/B against what we use.
- **Caching (TeaCache/MagCache/EasyCache)**: stacks poorly with 4-step LoRAs; both Kijai and MagCache's author say there is little left to skip. The ComfyUI TeaCache pack has no Wan 2.2 entry (genvidkit, 2026-10). Skip.
- **TurboDiffusion** = distillation + SageSLA + W8A8 together; the only route that claims an order-of-magnitude gain over Lightning, but evidence is 5090-only and vendor-measured. A reddit user measured 134 s for 960x960 5 s with Lightx2v 4 steps on a 5090, a useful non-vendor baseline.
- **GGUF / fp8**: save VRAM, not time (per-step speed same). Nunchaku/SVDQuant: no Wan 2.2 support found, not researched further. xDiT: multi-GPU parallelism, no value on one card. torch.compile: modest, no verified Wan 2.2 4090 number found.
- **Stacks**: ComfyUI (templates ship Lightning toggles), Kijai WanVideoWrapper (block swap, EasyCache), `lightx2v` (own framework, FP8/Sage, also hosts `LightWan2.2-A14B`), FastVideo (Diffusers-style, DMD models), diffusers (works for FastWan Diffusers repos). Nothing was installed.

## Caveats for our use

- 480p, 5 s, 4090 numbers are scarce; treat all times as order-of-magnitude until measured on our box.
- Loopable VFX needs first/last frame: only Wan 2.2 A14B (rows 3, via ComfyUI node or Fun-InP) and LTX have it.
- Distilled LoRAs reduce motion dynamics (docs.comfy.org, jarvislabs); expect calmer motion than the base model.

## RECOMMENDATION (ours, not a verified result): try next, in this order

1. **TurboWan2.2-I2V-A14B (quant)**: biggest claimed speedup, Apache-2.0. Run 480p, `--quant_linear`, 2-4 steps; check OOM on 24 GB.
2. **FastWan2.2-TI2V-5B-FullAttn**: lowest risk, small, 3 steps; likely the fastest per clip; no loop frame.
3. **Wan 2.2 I2V-A14B + refreshed lightx2v Distill LoRAs (1022)**: drop-in on current stack, keeps first/last-frame loops; A/B vs current LoRA.

Watch: LTX-2.3 distilled if the studio is under USD 10M revenue and the licence is acceptable for the MIT repo (derivative
rule); ask the owner before adopting.

### Download list (HF model id @ revision; sizes from HF API)

| Model id | Revision (commit sha) | Files | Size |
|---|---|---|---|
| `TurboDiffusion/TurboWan2.2-I2V-A14B-720P` | `70fc21458d4f75befc76d6243aa68441bcd15904` | `TurboWan2.2-I2V-A14B-high-720P-quant.pth`, `TurboWan2.2-I2V-A14B-low-720P-quant.pth` | 14.53 GB each |
| TurboDiffusion extras | revision not looked up | Wan2.1 VAE + `models_t5_umt5-xxl-enc-bf16.pth` (per TurboDiffusion README) | sizes: ? |
| `FastVideo/FastWan2.2-TI2V-5B-FullAttn-Diffusers` | `3e187042a324f6f5fb68fd22110a78725253de8f` | whole repo | ~24 GB (10.0 transformer + 11.4 text encoder + 2.8 VAE) |
| `lightx2v/Wan2.2-Distill-Loras` | `57adea585d1d21085e2dfc91ce3c7b646cdd9345` | `wan2.2_i2v_A14b_high_noise_lora_rank64_lightx2v_4step_1022.safetensors`, `wan2.2_i2v_A14b_low_noise_lora_rank64_lightx2v_4step_1022.safetensors` | 0.63 + 0.74 GB |
| Base for #3 | already on box | `Comfy-Org/Wan_2.2_ComfyUI_Repackaged` i2v high/low fp8_scaled | 14.29 GB each |
| (watch) `Lightricks/LTX-2.3` | `c1521179de480464f366a98a9d9b2acc4cc097b9` | `ltx-2.3-22b-distilled-1.1.safetensors`, `ltx-2.3-spatial-upscaler-x2-1.1.safetensors` | 46.1 GB + 1.0 GB |

Revisions are as of 2026-12-05; re-check before downloading.
