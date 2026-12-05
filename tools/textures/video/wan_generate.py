"""Batch text-to-video with Wan 2.2 (diffusers) for VFX probes, built for speed on one RTX 4090 24 GB.

Not a uv inline script: it needs the CUDA torch env, and was run in WSL2 (Ubuntu 24.04) where SageAttention and
torch.compile work. Setup (see docs/reports/2026-12-wan22-probe):
  uv venv .venv --python 3.12
  uv pip install torch torchvision --index-url https://download.pytorch.org/whl/cu128
  uv pip install diffusers transformers accelerate sentencepiece ftfy imageio imageio-ffmpeg av peft sageattention
Run:
  python wan_generate.py --jobs jobs.json --out raw/wan --gallery C:/tavlei-gen/clips --accel "lightning4+fp8"

Models (all Apache-2.0): Wan-AI/Wan2.2-T2V-A14B-Diffusers (two 14B experts, high/low noise), optional step-distilled
LoRA lightx2v/Wan2.2-Lightning (4 steps, guidance 1.0). Each expert is stored in fp8 (diffusers layerwise casting)
and CPU-offloaded as a whole, so only one expert sits in VRAM at a time.

jobs.json: [{"id": "fire_explosion", "prompt": "...", "seeds": [1, 2]}, ...] (same files as k6_generate.py). The
"Audio: ..." sentence is dropped (Wan makes no sound). Per clip it writes <out>/<id>_s<seed>/ with frames/*.png,
clip.mp4, meta.json, and, with --gallery, <gallery>/<generator>/<id>_s<seed>.mp4 + .json + web/<same>.mp4.
"""

from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import time
from pathlib import Path

BASE_REPO = "Wan-AI/Wan2.2-T2V-A14B-Diffusers"
LORA_REPO = "lightx2v/Wan2.2-Lightning"
LORA_DIR = "Wan2.2-T2V-A14B-4steps-lora-250928"
FRAMING = (
    " Shot from far away: the effect is small, occupies only the central third of the frame, with wide empty black "
    "margins around it that it never touches."
)
NEGATIVE = (
    "text, watermark, logo, subtitles, people, hands, ground, floor, table, environment, background objects, "
    "bright background, grey background, camera shake, static image, blurry, "
    "fabric, cloth, curtain, backdrop, studio, wall, floor, texture background"
)
ISOLATE = " Isolated on a pure solid black background, no backdrop, no fabric, no studio, no wall."


def clean_prompt(prompt: str, framing: bool = False) -> str:
    """Drop the audio sentence (Wan has no audio) and optionally append the framing words."""
    p = re.sub(r"\s*Audio:.*$", "", prompt.strip(), flags=re.S).strip()
    p = re.sub(r"\s*No dialogue, music, text or logos\.?$", "", p).strip()
    if ISOLATE not in p:
        p += ISOLATE
    if framing and FRAMING not in p:
        p += FRAMING
    return p


def expand_jobs(jobs: list[dict], only: list[str] | None = None) -> list[tuple[str, int, str]]:
    """-> [(prompt_id, seed, prompt)] in file order, optionally filtered by id."""
    out = []
    for j in jobs:
        if only and j["id"] not in only:
            continue
        for s in j["seeds"]:
            out.append((j["id"], int(s), j["prompt"]))
    return out


def sidecar(generator: str, model: str, prompt_id: str, prompt: str, seed: int, seconds: float, steps: int, accel: str,
            extra: dict | None = None) -> dict:
    return {**(extra or {}),
        "generator": generator,
        "model": model,
        "prompt_id": prompt_id,
        "prompt": prompt,
        "seed": seed,
        "seconds": round(seconds, 1),
        "steps": steps,
        "accel": accel,
    }


def host_free_gb() -> float | None:
    """Free physical RAM of the Windows host, read from WSL through powershell.exe (None if not available)."""
    try:
        out = subprocess.run(
            ["powershell.exe", "-NoProfile", "-Command", "(Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory"],
            capture_output=True, text=True, timeout=30,
        ).stdout.strip()
        return int(out) / 1024 / 1024
    except Exception:
        return None


def wait_for_host_ram(min_gb: float, poll_s: int = 30, sleep=time.sleep, free=host_free_gb) -> float | None:
    """Block until the host has at least min_gb free RAM (a WSL VM that starves the host crashes the session)."""
    while True:
        g = free()
        if g is None or g >= min_gb:
            return g
        print(f"host free RAM {g:.1f} GB < {min_gb} GB, waiting", flush=True)
        sleep(poll_s)


def publish_clip(root: Path, side: dict, src: Path) -> Path:
    """Copy a clip into <root>/<generator>/<id>_s<seed>.mp4 with its .json and a <=720p web copy under web/."""
    d = root / side["generator"]
    (d / "web").mkdir(parents=True, exist_ok=True)
    stem = f"{side['prompt_id']}_s{side['seed']}"
    shutil.copyfile(src, d / f"{stem}.mp4")
    (d / f"{stem}.json").write_text(json.dumps(side, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    import imageio_ffmpeg

    subprocess.run(
        [imageio_ffmpeg.get_ffmpeg_exe(), "-y", "-loglevel", "error", "-i", str(src), "-vf", "scale=-2:'min(720,ih)'",
         "-c:v", "libx264", "-crf", "26", "-preset", "fast", "-pix_fmt", "yuv420p", "-an", str(d / "web" / f"{stem}.mp4")],
        check=True,
    )
    return d / f"{stem}.mp4"


FASTWAN_REPO = "FastVideo/FastWan2.2-TI2V-5B-FullAttn-Diffusers"
FASTWAN_REV = "3e187042a324f6f5fb68fd22110a78725253de8f"
DMD_STEPS = (1000, 757, 522)  # FastWan's published 3-step DMD schedule


def dmd_sigmas(shift: float = 5.0, steps: tuple[int, ...] = DMD_STEPS) -> list[float]:
    """Sigma (noise level in [0, 1]) of each DMD step: the scheduler's shifted timestep at 1000 - t, over 1000.

    FastVideo warps the integer steps through the flow-shifted timestep table (sigma = s*u / (1 + (s-1)*u) with u
    linear from 1 down to 1/1000), then divides by 1000.
    """
    table = []
    for i in range(1000):
        u = 1.0 - i / 1000.0
        table.append(shift * u / (1 + (shift - 1) * u))
    return [table[1000 - t] if t < 1000 else table[0] for t in steps]


def dmd_generate(pipe, prompt: str, seed: int, height: int, width: int, frames: int, steps: tuple[int, ...] = DMD_STEPS):
    """FastWan DMD sampling: predict x0 at each step, re-noise to the next sigma. No CFG. Returns float frames in [0, 1]."""
    import torch

    dev = pipe._execution_device
    gen = torch.Generator("cpu").manual_seed(seed)
    embeds, _ = pipe.encode_prompt(prompt=prompt, do_classifier_free_guidance=False, device=dev)
    tr = pipe.transformer
    lf = (frames - 1) // pipe.vae_scale_factor_temporal + 1
    z = pipe.vae.config.z_dim
    shape = (1, z, lf, height // pipe.vae_scale_factor_spatial, width // pipe.vae_scale_factor_spatial)
    x = torch.randn(shape, generator=gen, dtype=torch.float32).to(dev)
    sig = dmd_sigmas(pipe.scheduler.config.flow_shift, steps)
    for i, sg in enumerate(sig):
        t = torch.tensor([sg * 1000.0], device=dev)
        with torch.no_grad():
            v = tr(hidden_states=x.to(tr.dtype), timestep=t, encoder_hidden_states=embeds.to(tr.dtype), return_dict=False)[0]
        x0 = x - sg * v.float()
        if i + 1 < len(sig):
            noise = torch.randn(shape, generator=gen, dtype=torch.float32).to(dev)
            x = (1 - sig[i + 1]) * x0 + sig[i + 1] * noise
        else:
            x = x0
    mean = torch.tensor(pipe.vae.config.latents_mean, device=dev).view(1, z, 1, 1, 1)
    inv_std = (1.0 / torch.tensor(pipe.vae.config.latents_std, device=dev)).view(1, z, 1, 1, 1)
    video = pipe.vae.decode((x / inv_std + mean).to(pipe.vae.dtype), return_dict=False)[0]
    return pipe.video_processor.postprocess_video(video, output_type="np")[0]


def load(lightning: bool, fp8: bool, attn: str, compile_blocks: bool, offload: str, model: str = "a14b"):
    import torch
    from diffusers import WanPipeline
    from huggingface_hub import hf_hub_download

    if model == "fastwan5b":
        pipe = WanPipeline.from_pretrained(FASTWAN_REPO, revision=FASTWAN_REV, torch_dtype=torch.bfloat16)
        pipe.vae.to(torch.float32)
        lightning = False
        names = ("transformer",)
    else:
        pipe = WanPipeline.from_pretrained(BASE_REPO, torch_dtype=torch.bfloat16)
        names = ("transformer", "transformer_2")
    if lightning:
        hi = hf_hub_download(LORA_REPO, f"{LORA_DIR}/high_noise_model.safetensors")
        lo = hf_hub_download(LORA_REPO, f"{LORA_DIR}/low_noise_model.safetensors")
        pipe.load_lora_weights(hi, adapter_name="high")
        pipe.load_lora_weights(lo, adapter_name="low", load_into_transformer_2=True)
        pipe.fuse_lora(components=["transformer"], adapter_names=["high"], lora_scale=1.0)
        pipe.fuse_lora(components=["transformer_2"], adapter_names=["low"], lora_scale=1.0)
        pipe.unload_lora_weights()
    for name in names:
        t = getattr(pipe, name)
        if fp8:
            t.enable_layerwise_casting(storage_dtype=torch.float8_e4m3fn, compute_dtype=torch.bfloat16)
        if attn == "sage1":
            from sageattention import sageattn
            import diffusers.models.transformers.transformer_wan as tw

            orig = tw.dispatch_attention_fn

            def fn(q, k, v, attn_mask=None, **kw):
                if attn_mask is None and q.dtype in (torch.bfloat16, torch.float16):
                    return sageattn(q, k, v, tensor_layout="NHD", is_causal=False)
                return orig(q, k, v, attn_mask=attn_mask, **kw)

            tw.dispatch_attention_fn = fn
        elif attn != "native":
            t.set_attention_backend(attn)
        if compile_blocks:
            t.compile_repeated_blocks(fullgraph=False)
    if offload == "model":
        pipe.enable_model_cpu_offload()
    else:
        pipe.to("cuda")
    pipe.vae.enable_tiling()
    return pipe


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--jobs", type=Path, required=True)
    ap.add_argument("--out", type=Path, required=True)
    ap.add_argument("--only", nargs="*")
    ap.add_argument("--model", choices=["a14b", "fastwan5b"], default="a14b",
                    help="fastwan5b = FastWan2.2 TI2V-5B, 3-step DMD, no CFG (own sampling loop)")
    ap.add_argument("--no-lightning", action="store_true", help="plain Wan 2.2 A14B (needs --steps 40 --guidance 4)")
    ap.add_argument("--no-fp8", action="store_true")
    ap.add_argument("--attn", default="native", help="native | sage1 (SageAttention 1.x triton) | sage | flash")
    ap.add_argument("--compile", action="store_true")
    ap.add_argument("--offload", choices=["model", "none"], default="model")
    ap.add_argument("--steps", type=int, default=4)
    ap.add_argument("--guidance", type=float, default=1.0, help="CFG of the high-noise expert (Lightning: 1.0)")
    ap.add_argument("--guidance-2", type=float, default=None, help="CFG of the low-noise expert (default: same as --guidance)")
    ap.add_argument("--height", type=int, default=480)
    ap.add_argument("--width", type=int, default=832)
    ap.add_argument("--frames", type=int, default=81)
    ap.add_argument("--fps", type=int, default=16)
    ap.add_argument("--framing", action="store_true", help="append the small/central-third/black-margins words")
    ap.add_argument("--accel", default="")
    ap.add_argument("--min-host-free-gb", type=float, default=20.0, help="wait before each clip until the Windows host has this much free RAM (0 = off)")
    ap.add_argument("--generator", default="wan22")
    ap.add_argument("--id-suffix", default="", help="appended to prompt_id in outputs, e.g. _small for framed prompts")
    ap.add_argument("--gallery", type=Path, default=None)
    a = ap.parse_args()

    import numpy as np
    import torch
    from diffusers.utils import export_to_video
    from PIL import Image

    jobs = expand_jobs(json.loads(a.jobs.read_text(encoding="utf-8")), a.only)
    t0 = time.time()
    pipe = load(not a.no_lightning, not a.no_fp8, a.attn, a.compile, a.offload, a.model)
    print(f"loaded in {time.time() - t0:.0f}s", flush=True)
    for pid, seed, prompt in jobs:
        d = a.out / f"{pid}{a.id_suffix}_s{seed}"
        if (d / "meta.json").exists():
            print(f"skip {d.name}", flush=True)
            continue
        (d / "frames").mkdir(parents=True, exist_ok=True)
        if a.min_host_free_gb:
            wait_for_host_ram(a.min_host_free_gb)
        text = clean_prompt(prompt, a.framing)
        torch.cuda.reset_peak_memory_stats()
        torch.cuda.synchronize()
        t = time.time()
        if a.model == "fastwan5b":
            vid = dmd_generate(pipe, text, seed, a.height, a.width, a.frames)
            out = type("O", (), {"frames": [vid]})()
        else:
          out = pipe(
            prompt=text,
            negative_prompt=NEGATIVE,
            height=a.height,
            width=a.width,
            num_frames=a.frames,
            num_inference_steps=a.steps,
            guidance_scale=a.guidance,
            guidance_scale_2=a.guidance_2,
            generator=torch.Generator("cpu").manual_seed(seed),
            output_type="np",
        )
        torch.cuda.synchronize()
        secs = time.time() - t
        peak = torch.cuda.max_memory_reserved() / 2**30
        frames = (np.clip(out.frames[0], 0, 1) * 255 + 0.5).astype(np.uint8)
        for i, f in enumerate(frames):
            Image.fromarray(f).save(d / "frames" / f"{i:04d}.png")
        (d / "frames" / "fps.txt").write_text(str(a.fps))
        export_to_video(list(np.clip(out.frames[0], 0, 1).astype(np.float32)), str(d / "clip.mp4"), fps=a.fps)  # float in [0,1]: uint8 frames would be re-scaled and overflow
        side = sidecar(a.generator, BASE_REPO + (" + " + LORA_REPO + "/" + LORA_DIR if not a.no_lightning else ""),
                       pid + a.id_suffix, text, seed, secs, a.steps, a.accel or "none", extra={
                           "revision": {BASE_REPO: "5be7df9619b54f4e2667b2755bc6a756675b5cd7",
                                        LORA_REPO: "18bccf8884ec0a078eed79785eb4ef13ea16ce1e"},
                           "licence": "Apache-2.0 (weights); outputs CC0",
                           "settings": {"guidance": a.guidance, "guidance_2": a.guidance_2, "resolution": [a.width, a.height],
                                        "num_frames": a.frames, "fps": a.fps, "framing": a.framing,
                                        "fp8_storage": not a.no_fp8, "attention": a.attn, "compiled": a.compile,
                                        "lightning": not a.no_lightning}})
        meta = dict(side, model_licence="Apache-2.0", guidance=a.guidance, resolution=[a.width, a.height],
                    num_frames=a.frames, fps=a.fps, peak_vram_reserved_gib=round(peak, 2), attention=a.attn,
                    compiled=a.compile, fp8_storage=not a.no_fp8, hardware="RTX 4090 24 GB, WSL2 Ubuntu 24.04")
        (d / "meta.json").write_text(json.dumps(meta, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        if a.gallery:
            publish_clip(a.gallery, side, d / "clip.mp4")
        print(f"{d.name}: {secs:.1f}s peak {peak:.1f} GiB", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
