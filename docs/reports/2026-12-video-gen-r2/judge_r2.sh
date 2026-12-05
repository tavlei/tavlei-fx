#!/bin/bash
# judge every new r2 clip (id from jobs files) that has no .jev.json yet; files only (skip web/ copies)
cd /c/Users/User/python_projects/CommuneGames/tavlei-fx
D=/c/tavlei-gen/clips/kandinsky6-lite
ids=$(python -c "import json;print(' '.join(j['id'] for f in ['jobs_lite_r2','jobs_ice_r2'] for j in json.load(open('C:/Users/User/python_projects/CommuneGames/tavlei-fx/.claude/worktrees/video-gen-r2/docs/reports/2026-12-video-gen-r2/'+f+'.json'))))")
files=()
for id in $ids; do for m in $D/${id}_s[0-9]*.mp4; do [ -f "$m" ] || continue; [ -f "${m%.mp4}.jev.json" ] && continue; [ -f "${m%.mp4}.json" ] || continue; files+=("$(cygpath -m "$m")"); done; done
echo "judging ${#files[@]}"
[ ${#files[@]} -gt 0 ] && npm run factory --silent -- clip-judge "${files[@]}" 2>&1 | sed 's#.*/##'
