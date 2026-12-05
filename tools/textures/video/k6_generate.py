"""Batch text-to-video (+audio) with Kandinsky 6.0 (diffusers) for VFX probes.

Not a uv inline script: it needs the CUDA torch env. Set it up once (see docs/reports/2026-12-kandinsky6-probe):
  uv venv .venv-k6 --python 3.12
  uv pip install --python .venv-k6/Scripts/python.exe torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu128
  uv pip install --python .venv-k6/Scripts/python.exe -U diffusers transformers accelerate imageio imageio-ffmpeg av soundfile
Run (silent, no windows):
  .venv-k6/Scripts/python.exe tools/textures/video/k6_generate.py --model lite --jobs jobs.json --out probe-out/lite

jobs.json: [{"id": "fire_explosion", "prompt": "...", "seeds": [1, 2]}, ...]
Per clip it writes <out>/<id>_s<seed>/: frames/*.png (lossless), clip.mp4 (with audio), audio.wav, meta.json
(model id, revision, prompt, seed, steps, seconds, peak VRAM).
"""

from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
import sys
import time
from pathlib import Path

import numpy as np
import torch

MODELS = {
    "lite": "kandinskylab/Kandinsky-6.0-Lite-distill-5s-Diffusers",
    "pro": "kandinskylab/Kandinsky-6.0-Pro-distill-5s-Diffusers",
}


def revision_of(repo: str) -> str | None:
    if Path(repo).is_dir():  # local copy of a snapshot: take the hash from K6_REVISION if given
        return os.environ.get("K6_REVISION")
    from huggingface_hub import snapshot_download

    p = Path(snapshot_download(repo, local_files_only=True))
    return p.name


def patch_sage1():
    """SageAttention 1.x (pure Triton, `pip install sageattention`, no nvcc) for the unmasked attention calls.

    diffusers' own "sage" backend wants sageattention>=2.1.1 (a CUDA build) and rejects masks, so wrap the
    transformer's dispatch function: no mask -> sageattn (int8 QK), masked -> the normal path.
    """
    from diffusers.models.transformers import transformer_kandinsky6 as tk
    from sageattention import sageattn

    orig = tk.dispatch_attention_fn

    def fn(query, key, value, attn_mask=None, **kw):
        if attn_mask is None and query.dtype in (torch.bfloat16, torch.float16):
            return sageattn(query, key, value, tensor_layout="NHD", is_causal=False)
        return orig(query, key, value, attn_mask=attn_mask, **kw)

    tk.dispatch_attention_fn = fn


def load(model: str, offload: str, stream: bool = True, blocks: int = 1, fp8: bool = False, attn: str = "native",
         compile_blocks: bool = False, quant: str = "none"):
    from diffusers import Kandinsky6TI2VAPipeline

    # K6_LITE_DIR / K6_PRO_DIR: load from a local copy (e.g. WSL ext4: mmap over /mnt/c 9p is far too slow)
    repo = os.environ.get(f"K6_{model.upper()}_DIR") or MODELS[model]
    kw = {}
    if quant != "none":  # bitsandbytes weights resident in VRAM (nf4 ~15 GB for Pro): no per-step weight streaming
        from diffusers import BitsAndBytesConfig, Kandinsky6Transformer3DModel

        qc = (BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_quant_type="nf4", bnb_4bit_compute_dtype=torch.bfloat16)
              if quant == "nf4" else BitsAndBytesConfig(load_in_8bit=True))
        kw["transformer"] = Kandinsky6Transformer3DModel.from_pretrained(
            repo, subfolder="transformer", quantization_config=qc, torch_dtype=torch.bfloat16)
    pipe = Kandinsky6TI2VAPipeline.from_pretrained(repo, torch_dtype=torch.bfloat16, **kw)
    if fp8:  # weights stored as fp8 (halves RAM->GPU traffic and VRAM), upcast to bf16 per layer for compute
        pipe.transformer.enable_layerwise_casting(storage_dtype=torch.float8_e4m3fn, compute_dtype=torch.bfloat16)
    if attn == "sage1":
        patch_sage1()
    elif attn != "native":
        pipe.transformer.set_attention_backend(attn)  # "sage" needs sageattention>=2.1.1 (CUDA build, needs nvcc)
    if compile_blocks:
        pipe.transformer.compile_repeated_blocks(fullgraph=False)
    if offload == "model":
        pipe.enable_model_cpu_offload()
    elif offload == "block":
        # transformer + Qwen encoder streamed to the GPU block by block (Pro on 24 GB). The VAEs and vocoder stay
        # resident: their decode() bypasses forward(), so group-offload hooks never move them to the GPU.
        small = ["vae", "audio_vae", "vocoder", "text_encoder_2"]
        pipe.enable_group_offload(
            onload_device=torch.device("cuda"),
            offload_device=torch.device("cpu"),
            offload_type="block_level",
            num_blocks_per_group=blocks,
            use_stream=stream,
            exclude_modules=small,
        )
        for name in small:
            getattr(pipe, name).to("cuda")
    elif offload == "sequential":
        pipe.enable_sequential_cpu_offload()
    else:
        pipe.to("cuda")
    try:
        pipe.vae.enable_tiling()
    except Exception:
        pass
    return pipe, repo


def publish_clip(root: Path, generator: str, model: str, job: dict, seed: int, src: Path, secs: float, steps: int, accel: str):
    """Copy a clip into the persistent gallery: <root>/<generator>/<id>_s<seed>.mp4 (+ .json, + web/ 720p copy)."""
    d = root / generator
    (d / "web").mkdir(parents=True, exist_ok=True)
    stem = f"{job['id']}_s{seed}"
    shutil.copyfile(src, d / f"{stem}.mp4")
    import imageio_ffmpeg

    subprocess.run(
        [imageio_ffmpeg.get_ffmpeg_exe(), "-y", "-loglevel", "error", "-i", str(src), "-vf", "scale=-2:'min(720,ih)'",
         "-c:v", "libx264", "-crf", "26", "-preset", "fast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k",
         str(d / "web" / f"{stem}.mp4")],
        check=True,
    )
    side = {"generator": generator, "model": model, "prompt_id": job["id"], "prompt": job["prompt"], "seed": seed,
            "seconds": round(secs, 1), "steps": steps, "accel": accel}
    if "guidance" in job:
        side["guidance"] = job["guidance"]
    if job.get("negative"):
        side["negative_prompt"] = job["negative"]
    (d / f"{stem}.json").write_text(json.dumps(side, indent=2, ensure_ascii=False) + chr(10), encoding="utf-8")


def job_guidance(job: dict, default: float) -> float:
    """Per-job guidance (jobs may set "guidance"; above 1 runs classifier-free guidance with "negative")."""
    return float(job.get("guidance", default))


def to_uint8(frames) -> np.ndarray:
    if isinstance(frames, list) and hasattr(frames[0], "convert"):
        return np.stack([np.asarray(f.convert("RGB")) for f in frames])
    a = np.asarray(frames)
    if a.dtype != np.uint8:
        a = np.clip(a * 255.0 + 0.5, 0, 255).astype(np.uint8)
    return a


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--model", choices=list(MODELS), default="lite")
    ap.add_argument("--offload", choices=["model", "block", "sequential", "none"], default="model")
    ap.add_argument("--no-stream", action="store_true", help="block offload without CUDA-stream prefetch (less VRAM)")
    ap.add_argument("--mem-fraction", type=float, default=None, help="cap torch VRAM (fail fast instead of spilling to shared memory)")
    ap.add_argument("--blocks", type=int, default=1, help="blocks per offload group")
    ap.add_argument("--jobs", type=Path, required=True)
    ap.add_argument("--out", type=Path, required=True)
    ap.add_argument("--only", nargs="*", help="job ids to run")
    ap.add_argument("--height", type=int, default=480)
    ap.add_argument("--width", type=int, default=864)
    ap.add_argument("--frames", type=int, default=121)
    ap.add_argument("--steps", type=int, default=10)
    ap.add_argument("--guidance", type=float, default=1.0)
    ap.add_argument("--no-audio", action="store_true")
    ap.add_argument("--quant", choices=["none", "nf4", "int8"], default="none", help="bitsandbytes transformer quantization")
    ap.add_argument("--fp8", action="store_true", help="fp8 weight storage (layerwise casting)")
    ap.add_argument("--attn", default="native", help="attention: native | sage1 (SageAttention 1.x triton) | sage | flash")
    ap.add_argument("--compile", action="store_true", help="torch.compile the repeated transformer blocks")
    ap.add_argument("--resident", action="store_true", help="encode all prompts once, free the Qwen encoder, keep DiT + VAE on the GPU (no offload swaps)")
    ap.add_argument("--accel", default="", help="label recorded in sidecars")
    ap.add_argument("--gen-name", default=None, help="generator folder name under --gallery (default k6-<model>)")
    ap.add_argument("--gallery", type=Path, default=None, help="persistent clip gallery root, e.g. C:/tavlei-gen/clips")
    a = ap.parse_args()

    from diffusers.utils import encode_video
    from PIL import Image
    import soundfile as sf

    jobs = json.loads(a.jobs.read_text(encoding="utf-8"))
    if a.only:
        jobs = [j for j in jobs if j["id"] in a.only]
    if a.mem_fraction:
        torch.cuda.set_per_process_memory_fraction(a.mem_fraction)
    t0 = time.time()
    pipe, repo = load(a.model, a.offload, not a.no_stream, a.blocks, a.fp8, a.attn, a.compile, a.quant)
    embeds = {}
    if a.resident:  # one Qwen pass per prompt (+ its negative when guidance > 1), then Qwen leaves memory
        import gc

        for job in jobs:
            cfg = job_guidance(job, a.guidance) > 1.0
            with torch.no_grad():
                pe, ppe, _, npe, nppe, _ = pipe.encode_prompt(job["prompt"], negative_prompt=job.get("negative"),
                                                              do_classifier_free_guidance=cfg, device=torch.device("cuda"))
            embeds[job["id"]] = (pe.cpu(), ppe.cpu(), npe.cpu() if cfg else None, nppe.cpu() if cfg else None)
        pipe.remove_all_hooks()
        pipe.text_encoder = None
        gc.collect()
        torch.cuda.empty_cache()
        for name in ("transformer", "vae", "text_encoder_2"):
            getattr(pipe, name).to("cuda")
        print(f"resident: {len(embeds)} prompts encoded, Qwen freed", flush=True)
    load_s = time.time() - t0
    rev = revision_of(repo)
    print(f"loaded {repo}@{rev} in {load_s:.0f}s", flush=True)

    for job in jobs:
        for seed in job["seeds"]:
            d = a.out / f"{job['id']}_s{seed}"
            if (d / "meta.json").exists():
                print(f"skip {d.name}", flush=True)
                continue
            (d / "frames").mkdir(parents=True, exist_ok=True)
            torch.cuda.reset_peak_memory_stats()
            torch.cuda.synchronize()
            t = time.time()
            g = job_guidance(job, a.guidance)
            if a.resident:
                e = embeds[job["id"]]
                pk = {"prompt_embeds": e[0].cuda(), "pooled_prompt_embeds": e[1].cuda()}
                if e[2] is not None:
                    pk |= {"negative_prompt_embeds": e[2].cuda(), "negative_pooled_prompt_embeds": e[3].cuda()}
            else:
                pk = {"prompt": job["prompt"], "negative_prompt": job.get("negative")}
            out = pipe(
                **pk,
                height=a.height,
                width=a.width,
                num_frames=a.frames,
                num_inference_steps=a.steps,
                guidance_scale=g,
                sample_audio=not a.no_audio,
                generator=torch.Generator("cpu").manual_seed(seed),
            )
            torch.cuda.synchronize()
            secs = time.time() - t
            peak = torch.cuda.max_memory_reserved() / 2**30
            frames = to_uint8(out.frames[0])
            for i, f in enumerate(frames):
                Image.fromarray(f).save(d / "frames" / f"{i:04d}.png")
            (d / "frames" / "fps.txt").write_text("24")
            audio = getattr(out, "audio", None)
            sr = getattr(pipe, "audio_sample_rate", 44100)
            if audio is not None and not a.no_audio:
                wav = audio[0].float().cpu().numpy()
                wav = wav.T if wav.ndim == 2 and wav.shape[0] < wav.shape[1] else wav
                sf.write(d / "audio.wav", wav, sr)
                encode_video(out.frames[0], fps=24, output_path=str(d / "clip.mp4"), audio=audio[0][None], audio_sample_rate=sr)
            else:
                encode_video(out.frames[0], fps=24, output_path=str(d / "clip.mp4"))
            meta = {
                "id": job["id"],
                "model": MODELS[a.model],
                "revision": rev,
                "model_licence": "MIT",
                "pipeline": "diffusers Kandinsky6TI2VAPipeline",
                "prompt": job["prompt"],
                "seed": seed,
                "steps": a.steps,
                "guidance": g,
                "negative_prompt": (job.get("negative") or getattr(pipe, "_DEFAULT_NEGATIVE_PROMPT", None)) if g > 1.0 else None,
                "resolution": [a.width, a.height],
                "num_frames": a.frames,
                "offload": "resident" if a.resident else a.offload,
                "seconds": round(secs, 1),
                "peak_vram_reserved_gib": round(peak, 2),
                "hardware": "RTX 4090 24 GB, WSL2 Ubuntu 24.04" if sys.platform.startswith("linux") else "RTX 4090 24 GB, Windows 11",
                "fp8_storage": a.fp8,
                "attention": a.attn,
                "compiled": a.compile,
                "accel": a.accel,
                "quant": a.quant,
            }
            (d / "meta.json").write_text(json.dumps(meta, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
            if a.gallery:
                gen = a.gen_name or f"k6-{a.model}"
                publish_clip(a.gallery, gen, MODELS[a.model], job, seed, d / "clip.mp4", secs, a.steps, a.accel or "none")
            print(f"{d.name}: {secs:.1f}s peak {peak:.1f} GiB", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
