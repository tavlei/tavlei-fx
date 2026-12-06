import { resolve } from 'node:path';
import { opt } from './args';
import { listJobs, withSeeds } from './set';

// Writes the T4 batch list (stdout) for the same set `render:all` renders; Unity writes its dirs under <out>/unity.
const args = process.argv.slice(2);
const base = process.env.INIT_CWD ?? process.cwd();
const out = opt(args, 'out');
if (!out) {
  console.error('usage: npm run render:list -- --out out/ref [--only <role/variant>] [--effects <dir>] [--view side|elevated] [--seeds N] > list.json');
  process.exit(2);
}
const seeds = opt(args, 'seeds');
const listed = listJobs(resolve(base, opt(args, 'effects') ?? 'effects'), opt(args, 'only'));
const jobs = seeds ? withSeeds(listed, Number(seeds)) : listed;
const view = opt(args, 'view');
const list = jobs.map((j) => ({ fx: j.fxPath, element: j.element, seed: j.seed, out: resolve(base, out, 'unity', j.rel), ...(view ? { view } : {}) }));
process.stdout.write(JSON.stringify(list, null, 2) + '\n');
