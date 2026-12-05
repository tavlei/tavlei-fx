# Local VLM critic: candidates and licence check (Task R1, 2026-12-05)

Research only. **No model was downloaded, no GPU was used, no probe was run.** This report does not pick the model: the
orchestrator chooses at stage start and logs it with `memory/bin/mem capture`; the owner may overrule.

**Evidence labels.** `[P]` = read from a primary source (HF model card/API, LICENSE file, GitHub) in this session.
`[P*]` = primary source, but read through the fetch tool's extraction prompt (an LLM summary of the page, not the raw
text): re-check before relying on it. `[U]` = unverified (third-party blog/aggregator, or arithmetic of mine). `[G]` =
my guess. Unknowns are written as "unknown". Sizes are file sizes from the HF API, not measured VRAM.

## 1. What the critic must handle

Per effect: two 1536x2048 sheets (4x3 grid of 512 px frames, dark and light background), the rubric
(`docs/style/critic-rubric.md`), the style guide, auto-check results; output is one strict `CriticResult` JSON.

- Token estimate for two sheets `[G]`: Qwen-family ViTs use 16 px patches, 2x2 merged (32 px per token), so one
  1536x2048 sheet is about 48x64 = 3072 tokens if the processor does not downscale it. Two sheets + rubric + style
  guide + JSON is roughly 10-12K tokens. Processor `max_pixels` defaults were not checked.
- Gemma 4 caps the visual token budget at 70-1,120 per image `[U: vdf.ai comparison page]`; a 1536x2048 sheet would be
  downscaled, which may hide fine frame detail (4x3 cells of 512 px). The card pages were not checked for the cap.
- Context is not the limit for any candidate below (all list 128K-262K `[P/U]`). KV-cache VRAM per context is unknown
  for each; Qwen3.5/3.8 use a hybrid of linear and full attention (Gated DeltaNet, 8 of 32 layers full attention on the
  9B `[P: card layout line]`), which should keep KV small `[G]`.

## 2. Candidates

Download size = what must be fetched for the proposed local quantisation (GGUF + vision projector `mmproj`), from the HF
API `[P*]`. "Fit" is weights only; add KV cache, the CUDA context and the mmproj activations (unknown, plan 2-4 GB
`[G]`). "Beside a generator" means beside one image/video model on the same 4090: the current video run uses the whole
card, so only the small candidates are even plausible, and none was measured.

| # | Model (HF repo, commit) | Licence | Download (GGUF Q4 + mmproj) | Fit on 4090 24 GB | Beside a generator | Notes |
|---|---|---|---|---|---|---|
| 1 | **Qwen3.8-27B** `Qwen/Qwen3.8-27B` @ `37561816e66b` (dense, 2026-08) | Apache-2.0 `[P]` | unsloth `UD-Q4_K_M` 16.56 GB + mmproj 0.93 GB (repo @ `4af51b354277`) = 17.5 GB; bf16 original 49.3 GB | Alone: yes, about 6 GB left for KV at Q4 `[U]`; `UD-Q5_K_M` 19.9 GB is tighter | No | Thinking is on by default; must be switched off per request for strict JSON. Native image and video. llama.cpp support for Qwen3.8 specifically not verified |
| 2 | **Qwen3.5-9B** `Qwen/Qwen3.5-9B` @ `c20223623575` (2026-03) | Apache-2.0 `[P]` | unsloth `Q4_K_M` 5.68 GB + mmproj 0.92 GB = 6.6 GB; `Q8_0` 9.53 GB | Yes, large margin; Q8_0 fits too | Possibly (about 8-10 GB total `[G]`), never measured | Cheapest. Many third-party fine-tunes exist (see section 4); use the base |
| 3 | **Gemma 4 26B-A4B** `google/gemma-4-26B-A4B-it` @ `4d7ae4984b7d` (MoE, 4B active) | Apache-2.0 `[P*]` (card tag; see section 3) | unsloth `UD-Q4_K_M` 15.78 GB + mmproj 1.11 GB = 16.9 GB; bf16 48.1 GB | Alone: yes | No | Different family than Qwen (useful as a second opinion). Fast per token (MoE). Image token cap above |
| 4 | Qwen3-VL-30B-A3B-Instruct `Qwen/Qwen3-VL-30B-A3B-Instruct` @ `9c4b90e1e4ba` (MoE, 3B active, 2025) | Apache-2.0 `[P*]` card tag only | unsloth `Q4_K_M` 17.28 GB + mmproj 1.01 GB = 18.3 GB (repo @ `0af19e747985`) | Alone: yes, tight (about 5 GB for KV) | No | Older generation; maintainer GGUFs exist for llama.cpp `[U]` |
| 5 | Qwen3-VL-8B-Instruct `Qwen/Qwen3-VL-8B-Instruct` @ `0c351dd01ed8` | Apache-2.0 `[P*]` card tag only | official GGUF `Q4_K_M` 4.68 GB + mmproj Q8 0.70 GB = 5.4 GB (repo @ `f982a07559d4`) | Yes | Likely | The earlier "co-resident" option; superseded by #2 on the vendor's claim `[U]` |
| 6 | Qwen3.5-27B `Qwen/Qwen3.5-27B` @ `81a287ca484a` | Apache-2.0 `[P]` (LICENSE file listed) | GGUF not checked: unknown; bf16 51.8 GB | Likely at Q4 (about 17 GB `[U: vdf.ai]`) | No | Predecessor of #1 |
| 7 | Gemma 4 12B `google/gemma-4-12B-it` @ `43c9d014b231` (encoder-free) | Apache-2.0 `[P*]` | ggml-org `Q8_0` 11.80 GB + mmproj 0.15 GB = 12.0 GB; no Q4 in that repo; bf16 22.3 GB | Yes | Unlikely at Q8 | Same image-budget caveat as #3 |
| 8 | Gemma 4 31B `google/gemma-4-31B-it` @ `842da3794eaa` | Apache-2.0 `[P*]` | ggml-org repo has only `Q8_0` 30.4 GB (too big); Q4 not checked: unknown | Q4 about 19 GB `[U]`, tight | No | Dense, slow |
| 9 | MiniCPM-V 4.5 `openbmb/MiniCPM-V-4_5` @ `14a200490814` (8B) | card tag Apache-2.0 `[P*]`; no LICENSE file in repo; extra "model licence" terms not checked: unknown | GGUF not checked: unknown; bf16 16.2 GB | Yes | Likely | Lower quality than Qwen3-VL-8B in one table `[U]` |
| 10 | GLM-4.6V-Flash `zai-org/GLM-4.6V-Flash` @ `411bb4d77144` | MIT tag `[P*]` | GGUF not checked: unknown; bf16 19.2 GB | Q4 about 6 GB `[U]` | Likely | Vendor MMMU 71.2 `[U]` |
| 11 | Step3-VL-10B | Apache-2.0 `[U: aggregator]` | not checked: unknown; bf16 about 20 GB `[U]` | needs FP8/Q4 | no | Not inspected on the primary source |
| 12 | InternVL3.5 (8B/14B/38B) | Apache-2.0 per checkpoint `[U]` | not checked: unknown | 38B Q4 about 24 GB, too tight `[U]` | n/a | Licence is per checkpoint with component licences; skipped |

Newer items seen in search and **not** inspected (fine-tunes or other vendors, no reason to prefer over the bases):
Meta "Muse Glimmer 30B" (reported Apache-2.0, images only `[U]`), MiniCPM-V 4.7 (`[U]`), Ministral 3 / Mistral Small
3.2 / 4 (Apache-2.0 `[U]`), Qwen3.6 models (one listing in a blog names a "Qwen Community License 1.0" for an unnamed
model: if a Qwen3.6 checkpoint is considered, read its LICENSE first `[U]`).

**Serving stacks** (all must expose OpenAI-compatible `/v1/chat/completions` with image input):

| Stack | Licence | Image input | Notes |
|---|---|---|---|
| llama.cpp `llama-server` | MIT, "Copyright (c) 2023-2026 The ggml authors" `[P]` (master @ `e339c7d31d5c` on 2026-12-04) | Yes: `docs/multimodal.md` says images go through the OpenAI-compatible chat endpoint; lists Gemma 4 `[P*]`. It did not mention Qwen3.5/3.8 or Qwen3-VL in the excerpt that was returned: **support for Qwen3.5/3.8 must be confirmed at install time** | Binary or build: not downloaded. GGUF + `--mmproj` |
| vLLM | Apache-2.0 `[P*]` | Yes, OpenAI-compatible server `[U]` | Linux/WSL2 only in practice `[G]`; safetensors bf16 (49 GB for #1) does not fit, needs a quantised checkpoint: not checked |
| Ollama | MIT, "Copyright (c) Ollama" `[P*]` | Yes `[U]` | Convenient pulls (`qwen3.8:27b` 18 GB per blog `[U]`); less control over the context and image size |

## 3. Licence check

Question 1: may the model be used by the tooling of an MIT repo? Question 2: do the weights licence or use policy put
conditions on outputs (our scores, JSON, review text)? The critic output is not shipped content; it matters only for the
repo's tooling, docs and downstream users who run our scripts.

| Model | Licence evidence | MIT repo tooling | Outputs | Residual risk |
|---|---|---|---|---|
| Qwen3.8-27B | `LICENSE` at commit `37561816e66b`: Apache License 2.0 text (11,350 chars, standard text) `[P]`; card tag `apache-2.0` | OK | OK: Apache-2.0 puts no condition on outputs | None found |
| Qwen3.5-9B | `LICENSE` file present at `c20223623575` (not read in full), card tag `apache-2.0` `[P*]` | OK | OK | Read the file once before shipping docs that quote it |
| Qwen3.5-27B | `LICENSE` file present at `81a287ca484a`, tag `apache-2.0` `[P*]` | OK | OK | same |
| Qwen3-VL (8B, 30B-A3B, 32B) | card tag `apache-2.0`; **no LICENSE file in the repo** at the commits above `[P*]` | OK, from the tag | OK | Weaker evidence: the licence is declared only in metadata. The 2025-10 research note also says Apache-2.0 `[U]` |
| Gemma 4 (12B, 26B-A4B, 31B) | Card header: "License: Apache 2.0" linking to ai.google.dev/gemma/docs/gemma_4_license; no LICENSE file in the repos; extraction of the card found no prohibited-use policy and no regional restriction `[P*]`. Ars Technica reports Google switched Gemma 4 to Apache-2.0 `[U via earlier research]` | OK | OK | **I could not read the Google-hosted licence page itself** (the fetch resolved to a third-party Apache mirror). Gemma 3 was under the Gemma Terms with a flow-down use policy; Gemma 4 should be checked by a human on the Google page once |
| Qwen3-VL-30B-A3B GGUF, Qwen3.5-9B GGUF, Qwen3.8 GGUF, Gemma 4 GGUF (re-quantised by unsloth / ggml-org / Qwen) | repo tags `apache-2.0` `[P*]` | OK (derivative of Apache-2.0 weights; keep the notice) | OK | Third-party re-uploads: record repo and commit in the provenance note |
| MiniCPM-V 4.5 | tag `apache-2.0`, no LICENSE file in repo `[P*]` | probably OK | probably OK | Earlier MiniCPM releases carried a separate model licence; **not checked**, unknown |
| GLM-4.6V-Flash | tag `mit` `[P*]` | OK | OK | LICENSE file not read |
| Llama 3.2 Vision / Llama 4 | Meta community licence, multimodal rights not granted to EU-domiciled users `[U: earlier note, vdf.ai page repeats it]` | **Reject** | n/a | Region carve-out (clause not re-read here) |
| Fine-tunes with `-nc` releases (e.g. "Lucia", "Ulisse" lookers) | CC BY-NC-SA 4.0 for the `-nc` variant `[U: HF blog]` | **Reject the -nc releases** | n/a | Use the vendor base instead |

Verdict: every candidate in the table above that is not rejected is **OK for tooling and OK for outputs** under
Apache-2.0 or MIT, with the evidence caveats in the right column. The serving stacks (llama.cpp MIT, vLLM Apache-2.0,
Ollama MIT) are all OK to name in our public docs; we do not vendor their code. Downstream users download the
weights themselves from the vendor repo, so no weights licence is passed on by our repo. The README of the factory
tools should record model repo + commit + licence per run, as the studio rule for AI assets says.

## 4. Fit and speed on the RTX 4090 24 GB

- 24 GB alone: #1, #3, #4 fit at Q4 (weights 15.8-17.3 GB + mmproj about 1 GB), leaving about 5-6 GB for KV and
  activations `[U]`. #1 at `UD-Q5_K_M` (19.9 GB) probably does not leave enough for 12K-token prompts with two
  3072-token images `[G]`.
- Beside a generator: only #2 and #5 (about 6-7 GB in total) are plausible, and only if the generator leaves 8-10 GB;
  Wan 2.2 TI2V-5B needs about 24 GB per its own card `[P: earlier note]`, so in practice **the generator or the
  critic runs, not both**, unless the generator is offloaded. Never measured.
- Seconds per effect, VRAM peak, JSON-valid rate, agreement with Opus/human: **unknown, that is what the probe
  measures.** The only speed hint is the blog claim that MoE models are faster per token `[U]`.

## 5. Probe (not run)

`docs/research/critic-vlm-probe/` has `probe.py` (stdlib only), `inputs.example.json`, `README.md`. It builds the rubric
prompt from `docs/style/critic-rubric.md`, calls any OpenAI-compatible endpoint with two sheet images, validates the
JSON against the rubric schema, logs seconds, and scores pass/revise agreement against a verdict file. Run it only
after the download approval and with the GPU free; instructions are in the README. The 10 stage 1 reference sheets and
the rejected drafts used as negatives are listed by the orchestrator in `inputs.json`; their paths were not
resolved in this task (unknown).

## 6. Recommendation (options with trade-offs, not a decision)

- **Option A: probe #1 Qwen3.8-27B Q4 first.** Likely best judgement of the three `[U]`, vendor-new, Apache-2.0 with a
  LICENSE file. Cost: 17.5 GB download, whole GPU, thinking must be disabled for JSON, llama.cpp support unverified.
- **Option B: #2 Qwen3.5-9B Q4 as the cheap first-pass filter.** 6.6 GB download, fast, may run beside a small
  generator. Cost: likely worse on subtle style/timing calls; its job is only to drop obvious fails before Opus.
- **Option C: #3 Gemma 4 26B-A4B as the second family.** 16.9 GB; fast MoE and a different bias than Qwen, so a
  disagreement between A/B and C is informative. Cost: image token budget may blur 512 px frames; its licence page
  needs a one-time human read.
- Probing all three is about 41 GB of downloads (see below) and three sequential GPU sessions. If only one: B is the
  lowest-risk first step (smallest download, simplest fit), A is the one most likely to be good enough alone.
- Whatever is chosen, keep the VLM as a filter that may only reject or pass to Opus; it should not replace the Opus
  critic until the probe shows agreement `[G]`.

## 7. Downloads that need the owner's approval

| What | Source | Size |
|---|---|---|
| Qwen3.8-27B `UD-Q4_K_M` + `mmproj-F16` | `unsloth/Qwen3.8-27B-GGUF` @ `4af51b354277` | 16.56 + 0.93 GB |
| Qwen3.5-9B `Q4_K_M` + `mmproj-F16` | `unsloth/Qwen3.5-9B-GGUF` @ `3885219b6810` | 5.68 + 0.92 GB |
| Gemma 4 26B-A4B `UD-Q4_K_M` + `mmproj-F16` | `unsloth/gemma-4-26B-A4B-it-GGUF` @ `c099eb48e663` | 15.78 + 1.11 GB |
| llama.cpp release binary (CUDA build) or a local build | `ggml-org/llama.cpp` (MIT) | size unknown |
| Optional: Qwen3-VL-30B-A3B `Q4_K_M` + mmproj | `unsloth/Qwen3-VL-30B-A3B-Instruct-GGUF` @ `0af19e747985` | 17.28 + 1.01 GB |

## 8. Sources

- https://huggingface.co/Qwen/Qwen3.8-27B (LICENSE: `/raw/main/LICENSE`), https://huggingface.co/Qwen/Qwen3.5-9B
- https://huggingface.co/google/gemma-4-12B-it ; licence link https://ai.google.dev/gemma/docs/gemma_4_license (not readable at the source)
- HF API metadata `https://huggingface.co/api/models/<repo>?blobs=true` for every repo above (commit, licence tag, sizes)
- https://github.com/ggml-org/llama.cpp (LICENSE, `docs/multimodal.md`), https://github.com/vllm-project/vllm, https://github.com/ollama/ollama
- Third-party, `[U]`: https://vdf.ai/blog/best-local-vision-models , https://freakyjolly.com/best-local-vision-video-llms-consumer-gpu , https://refusalrate.com/best-local-llm , https://huggingface.co/blog/AbstractPowered/lookers-v1-2
- Earlier note: `docs/research/2026-12-04-open-models-for-vfx.md` s.3
