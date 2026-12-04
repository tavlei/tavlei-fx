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
import time
from pathlib import Path

import numpy as np
import torch

MODELS = {
    "lite": "kandinskylab/Kandinsky-6.0-Lite-distill-5s-Diffusers",
    "pro": "kandinskylab/Kandinsky-6.0-Pro-distill-5s-Diffusers",
}


def revision_of(repo: str) -> str | None:
    from huggingface_hub import snapshot_download

    p = Path(snapshot_download(repo, local_files_only=True))
    return p.name


def load(model: str, offload: str, stream: bool = True, blocks: int = 1):
    from diffusers import Kandinsky6TI2VAPipeline

    repo = MODELS[model]
    pipe = Kandinsky6TI2VAPipeline.from_pretrained(repo, torch_dtype=torch.bfloat16)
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
    pipe, repo = load(a.model, a.offload, not a.no_stream, a.blocks)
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
            out = pipe(
                prompt=job["prompt"],
                height=a.height,
                width=a.width,
                num_frames=a.frames,
                num_inference_steps=a.steps,
                guidance_scale=a.guidance,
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
                "model": repo,
                "revision": rev,
                "model_licence": "MIT",
                "pipeline": "diffusers Kandinsky6TI2VAPipeline",
                "prompt": job["prompt"],
                "seed": seed,
                "steps": a.steps,
                "guidance": a.guidance,
                "resolution": [a.width, a.height],
                "num_frames": a.frames,
                "offload": a.offload,
                "seconds": round(secs, 1),
                "peak_vram_reserved_gib": round(peak, 2),
                "hardware": "RTX 4090 24 GB, Windows 11",
            }
            (d / "meta.json").write_text(json.dumps(meta, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
            print(f"{d.name}: {secs:.1f}s peak {peak:.1f} GiB", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
