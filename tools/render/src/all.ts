import { resolve } from 'node:path';
import { opt, renderer } from './args';
import { listJobs } from './set';
import { createRunner } from './render';
import { writeRun } from './output';

const args = process.argv.slice(2);
const base = process.env.INIT_CWD ?? process.cwd();
const out = opt(args, 'out');
const engine = opt(args, 'engine') ?? 'web';
if (!out || engine !== 'web') {
  console.error('usage: npm run render:all -- --engine web [--renderer webgl|webgpu] --out <dir> [--only <role/variant>] [--effects <dir>] [--view side|elevated]');
  console.error('Unity renders the same set from the list written by `npm run render:list`.');
  process.exit(2);
}
const kind = renderer(args);
const jobs = listJobs(resolve(base, opt(args, 'effects') ?? 'effects'), opt(args, 'only'));
if (jobs.length === 0) {
  console.error('no effects found. Check --effects and --only.');
  process.exit(1);
}
const runner = await createRunner();
try {
  for (const j of jobs) {
    const run = await runner.run({ fxPath: j.fxPath, element: j.element, seed: j.seed, renderer: kind, view: opt(args, 'view') });
    writeRun(resolve(base, out, j.rel), run);
    console.log(`${j.rel}: peak ${run.metrics.peakParticles} particles, ${run.metrics.drawCalls} draw calls, overdraw ${run.metrics.overdraw}`);
  }
} catch (e) {
  console.error(e instanceof Error ? e.message : e);
  process.exitCode = 1;
} finally {
  await runner.close();
}
