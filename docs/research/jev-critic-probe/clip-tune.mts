// Clip judge question sets side by side (no reference verdicts exist for clips: this shows verdicts, flags and run-to-run
// stability only). Usage (repo root): npx tsx docs/research/jev-critic-probe/clip-tune.mts <clip> [<clip> ...]
// Writes docs/research/jev-critic-probe/tuning/clips/<name>-<set>-run<n>.json; an existing file is never re-sent.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join } from 'node:path';
import { judgeClip, promptFor, type ClipJudgement, type ClipSet } from '../../../tools/factory/src/clip-judge';
import { loadJevCfg } from '../../../tools/factory/src/critic-jev';

const OUT = 'docs/research/jev-critic-probe/tuning/clips';
mkdirSync(OUT, { recursive: true });
const cfg = loadJevCfg();
const label = (c: string) => (basename(c) === 'clip.mp4' ? `${basename(dirname(dirname(c)))}_${basename(dirname(c))}` : basename(c, extname(c)));
const rows: string[] = ['| clip | set | verdicts (runs) | means | isolation | readability | scene bg | loops | cut off |', '|---|---|---|---|---|---|---|---|---|'];
for (const clip of process.argv.slice(2)) {
  for (const set of ['clip-v1', 'clip-v2'] as ClipSet[]) {
    const runs: ClipJudgement[] = [];
    for (const n of [1, 2]) {
      const f = join(OUT, `${label(clip)}-${set}-run${n}.json`);
      if (!existsSync(f)) writeFileSync(f, JSON.stringify(await judgeClip(clip, cfg, { prompt: promptFor(clip), questions: set }), null, 1) + '\n');
      runs.push(JSON.parse(readFileSync(f, 'utf8')) as ClipJudgement);
    }
    const p = (k: string) => runs.map((r) => (r.positions[k] ?? 0).toFixed(1)).join('/');
    const nl = (k: string) => runs.map((r) => (r.noul[k] ?? 0).toFixed(2)).join('/');
    rows.push(`| ${label(clip)} | ${set} | ${runs.map((r) => r.error ? 'error' : r.verdict).join(', ')} | ${runs.map((r) => r.mean).join(', ')} | ${p('isolation')} | ${p('readability')} | ${nl('has_scene_background')} | ${nl('loops_seamlessly')} | ${nl('cut_off_by_frame')} |`);
  }
}
console.log(rows.join('\n'));
