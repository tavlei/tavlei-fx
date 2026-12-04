import { resolve } from 'node:path';
import { opt } from './args';
import { listJobs } from './set';

// Writes the T4 batch list (stdout) for the same set `render:all` renders; Unity writes its dirs under <out>/unity.
const args = process.argv.slice(2);
const base = process.env.INIT_CWD ?? process.cwd();
const out = opt(args, 'out');
if (!out) {
  console.error('usage: npm run render:list -- --out out/ref [--only <role/variant>] [--effects <dir>] [--view side|elevated] > list.json');
  process.exit(2);
}
const jobs = listJobs(resolve(base, opt(args, 'effects') ?? 'effects'), opt(args, 'only'));
const view = opt(args, 'view');
const list = jobs.map((j) => ({ fx: j.fxPath, element: j.element, seed: j.seed, out: resolve(base, out, 'unity', j.rel), ...(view ? { view } : {}) }));
process.stdout.write(JSON.stringify(list, null, 2) + '\n');
