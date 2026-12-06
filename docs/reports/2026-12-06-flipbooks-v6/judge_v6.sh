#!/bin/bash
# usage: judge_v6.sh <gen folder name> <id glob>  -- Jev-judge (clip-v2) every v6 clip that has no .jev.json yet; run from a worktree
export OPENROUTER_KEY_FILE=C:/tavlei-gen/secrets/openrouter.key
D=/c/tavlei-gen/clips/$1
files=()
for m in $D/$2_s[0-9]*.mp4; do [ -f "$m" ] || continue; [ -f "${m%.mp4}.jev.json" ] && continue; files+=("$(cygpath -m "$m")"); done
echo "judging ${#files[@]}"
[ ${#files[@]} -gt 0 ] && npm run factory --silent -- clip-judge "${files[@]}" 2>&1 | sed 's#.*/##'
