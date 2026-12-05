import { resolve } from 'node:path';
import { opt, renderer } from './args';
import { listJobs, withSeeds } from './set';
import { createRunner, loadRig } from './render';
import { writeChecks, writeRun } from './output';

const args = process.argv.slice(2);
const base = process.env.INIT_CWD ?? process.cwd();
const out = opt(args, 'out');
const engine = opt(args, 'engine') ?? 'web';
if (!out || engine !== 'web') {
  console.error('usage: npm run render:all -- --engine web [--renderer webgl|webgpu] --out <dir> [--only <role/variant>] [--effects <dir>] [--view side|elevated] [--checks] [--seeds N]');
  console.error('--seeds N renders seeds 1..N of each variant into <variant>/seed-<s> (the parity seed set).');
  console.error('--checks also writes light/ (frames on the light background) and, for loop and compound effects, seam/ (two frames one loop period apart) per variant dir.');
  console.error('Unity renders the same set from the list written by `npm run render:list`.');
  process.exit(2);
}
const kind = renderer(args);
const seeds = opt(args, 'seeds');
const listed = listJobs(resolve(base, opt(args, 'effects') ?? 'effects'), opt(args, 'only'));
const jobs = seeds ? withSeeds(listed, Number(seeds)) : listed;
if (jobs.length === 0) {
  console.error('no effects found. Check --effects and --only.');
  process.exit(1);
}
const checks = args.includes('--checks');
const lightBackground = loadRig().lightBackground;
const runner = await createRunner();
try {
  for (const j of jobs) {
    const run = await runner.run({ fxPath: j.fxPath, element: j.element, seed: j.seed, renderer: kind, view: opt(args, 'view'), seam: checks });
    const dir = resolve(base, out, j.rel);
    writeRun(dir, run);
    if (checks) {
      const light = await runner.run({ fxPath: j.fxPath, element: j.element, seed: j.seed, renderer: kind, view: opt(args, 'view'), background: lightBackground });
      writeChecks(dir, light.frames, run.seam);
    }
    console.log(`${j.rel}: peak ${run.metrics.peakParticles} particles, ${run.metrics.drawCalls} draw calls, overdraw ${run.metrics.overdraw}`);
  }
} catch (e) {
  console.error(e instanceof Error ? e.message : e);
  process.exitCode = 1;
} finally {
  await runner.close();
}
