#!/bin/bash
# usage: judge_r5.sh jobs.json  -- Jev-judge every clip of the jobs file that has no .jev.json yet (run from the repo root of a worktree with `npm run factory`)
cd /c/Users/User/python_projects/CommuneGames/tavlei-fx; export OPENROUTER_KEY_FILE=C:/tavlei-gen/secrets/openrouter.key
D=/c/tavlei-gen/clips/kandinsky6-lite
ids=$(python -c "import json,sys;print(' '.join(j['id'] for j in json.load(open(sys.argv[1]))))" "$1")
files=()
for id in $ids; do for m in $D/${id}_s[0-9]*.mp4; do [ -f "$m" ] || continue; [ -f "${m%.mp4}.jev.json" ] && continue; [ -f "${m%.mp4}.json" ] || continue; files+=("$(cygpath -m "$m")"); done; done
echo "judging ${#files[@]}"
[ ${#files[@]} -gt 0 ] && npm run factory --silent -- clip-judge "${files[@]}" 2>&1 | sed 's#.*/##'
