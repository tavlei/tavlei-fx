#!/bin/bash
# usage: run_r4.sh jobs.json   (WSL; paths are this PC's). Run under: systemd-run --user --scope -p MemoryMax=40G bash run_r4.sh jobs.json
# Per-job "guidance"/"negative" keys (k6_generate.py) turn on classifier-free guidance inside resident mode.
export HF_HUB_OFFLINE=1 PYTHONUNBUFFERED=1 K6_LITE_DIR=/home/studio/models/k6-lite K6_REVISION=4c487e8b4aeeb9059e5a77905aa2ddb59ec28f81 C_INCLUDE_PATH=/home/studio/.local/share/uv/python/cpython-3.12.16-linux-x86_64-gnu/include/python3.12
W=/mnt/c/Users/User/python_projects/CommuneGames/tavlei-fx/.claude/worktrees/video-gen-r4
cd ~/wanprobe
exec .venv/bin/python $W/tools/textures/video/k6_generate.py --model lite --resident --width 576 --height 320 --frames 65 --no-audio --attn sage1 --accel "resident+sage1" --jobs "$W/docs/reports/2026-12-video-gen-r4/$1" --out /mnt/c/tavlei-gen/raw/k6_r4 --gallery /mnt/c/tavlei-gen/clips --gen-name kandinsky6-lite
