// Jev critic probe: run the Jev backend on stage 1 effect sheets and write raw reviews next to this file.
// Usage (repo root): npx tsx docs/research/jev-critic-probe/probe.mts <jobs.json> <out-dir> [repeats] [capUsd]
// jobs.json: [{ "id": "projectile/orb", "style": "toon", "element": "fire", "dark": "<abs>", "light": "<abs>" }]
// The key is read from the file named by env OPENROUTER_KEY_FILE (default: the studio secrets folder), never printed.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { jevCritique, loadJevCfg } from '../../../tools/factory/src/critic-jev';
import { repoRoot, variantPath } from '../../../tools/factory/src/repo';

type Job = { id: string; style: string; element: string; dark: string; light: string };
const [jobsPath, outDir, repeatsArg, capArg] = process.argv.slice(2);
if (!jobsPath || !outDir) throw new Error('usage: probe.mts <jobs.json> <out-dir> [repeats] [capUsd]');
const repeats = Number(repeatsArg ?? 1);
const cap = Number(capArg ?? 3);
const jobs = JSON.parse(readFileSync(jobsPath, 'utf8')) as Job[];
const root = repoRoot();
const cfg = loadJevCfg(root);
mkdirSync(outDir, { recursive: true });
let spent = 0;
for (const j of jobs) {
  for (let n = 1; n <= repeats; n++) {
    if (spent >= cap) { console.log(`cap reached (${spent.toFixed(4)} USD): stop`); process.exit(0); }
    const review = await jevCritique({ key: { id: j.id, style: j.style }, round: 1, darkSheet: j.dark, lightSheet: j.light }, cfg, {
      root,
      // an effect that is not on main (nova/ring, parked on its own branch) is judged from committed sheets only
      fxHashOverride: existsSync(join(root, variantPath({ id: j.id, style: j.style }))) ? undefined : 'not-on-main',
    });
    const cost = review.detail?.usage?.costUsd ?? 0;
    spent += cost;
    const name = `${j.id.replace('/', '-')}-${j.style}-${j.element}-run${n}.json`;
    writeFileSync(join(outDir, name), JSON.stringify({ element: j.element, review }, null, 2) + '\n');
    const r = review.result;
    console.log('error' in r ? `${name}: ERROR ${r.error}` : `${name}: mean ${r.mean} ${JSON.stringify(r.scores)} verdict ${r.verdict} ${review.detail?.latencyMs}ms cost ${cost}`);
  }
}
console.log(`total cost ${spent.toFixed(6)} USD`);
