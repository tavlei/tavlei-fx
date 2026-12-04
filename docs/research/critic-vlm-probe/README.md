# Critic VLM probe (not run)

Only after the owner approved the downloads listed in `../2026-12-05-local-vlm-critic.md` s.7 and the GPU is free
(stop the video run and the local LLM first; stop at once if the owner asks for the GPU).

1. Put the GGUF files in a folder outside the repo (never commit weights).
2. Start one model at a time, silent, no window, e.g.
   `llama-server -m <model>.gguf --mmproj <mmproj>.gguf -c 16384 -ngl 99 --host 127.0.0.1 --port 8080`
   (flags are for the llama.cpp version in use: check `--help`; Qwen3.8 thinking must be off for JSON: how to switch it
   off per request is unverified, test with a short prompt first).
3. Copy `inputs.example.json` to `inputs.json`, list the 10 stage 1 reference variants plus the rejected drafts as
   negatives, with the Opus/human verdict per item.
4. In another terminal record VRAM: `nvidia-smi --query-gpu=memory.used --format=csv -l 1 > raw/<model>.vram.csv`.
5. `python probe.py --endpoint http://127.0.0.1:8080/v1 --model <name> --inputs inputs.json --out raw/<name>.json`
6. Report per model: valid-JSON rate, median seconds per effect, VRAM peak, pass/revise agreement, and the worst
   disagreement with frame numbers. Commit raw JSON and CSV, no weights.
