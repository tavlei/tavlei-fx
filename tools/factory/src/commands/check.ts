// `factory check <outRoot> [--only <id>]`: run the automated checks on every render dir under outRoot
// (`<role>/<variant>/<style>/<element>`), write check.json per dir, print one line per failure.
// A sibling `<outRoot>-rerun` (or --rerun <dir>) holds a second render with the same seed for the determinism check.
import { existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { runChecks } from '../checks';
import { writeRecord } from '../records';
import { repoRoot } from '../repo';

function renderDirs(root: string, dir = root, out: string[] = []): string[] {
  if (existsSync(join(dir, 'metrics.json'))) out.push(dir);
  for (const e of readdirSync(dir, { withFileTypes: true })) if (e.isDirectory() && e.name !== 'light' && e.name !== 'seam') renderDirs(root, join(dir, e.name), out);
  return out.sort();
}

export async function run(args: string[]): Promise<number> {
  const opt = (n: string) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
  const skip = new Set(['--only', '--rerun']);
  const pos = args.filter((a, i) => !a.startsWith('--') && !skip.has(args[i - 1] ?? ''));
  if (pos.length !== 1) {
    process.stderr.write('usage: npm run factory -- check <outRoot> [--only <role>/<variant>] [--rerun <dir>]\n');
    return 1;
  }
  const base = process.env.INIT_CWD ?? process.cwd();
  const outRoot = resolve(base, pos[0]!);
  const rerunRoot = resolve(base, opt('--rerun') ?? `${pos[0]!}-rerun`);
  const only = opt('--only');
  const root = repoRoot();
  let failed = 0, total = 0;
  for (const d of renderDirs(outRoot)) {
    const [role, variant, style] = d.slice(outRoot.length + 1).split(/[\\/]/);
    if (!role || !variant || !style) continue;
    if (only && only !== `${role}/${variant}`) continue;
    const fxPath = join(root, 'effects', role, variant, `${style}.fx.json`);
    if (!existsSync(fxPath)) {
      process.stderr.write(`${role}/${variant}/${style}: no effect file ${fxPath}. What to do: render from this repo's effects/.\n`);
      failed++;
      continue;
    }
    const rerunDir = join(rerunRoot, d.slice(outRoot.length + 1));
    const report = runChecks(d, fxPath, { rerunDir: existsSync(rerunDir) ? rerunDir : undefined });
    writeRecord(join(d, 'check.json'), report);
    total++;
    for (const r of report.results.filter((x) => x.status === 'fail')) {
      failed++;
      process.stdout.write(`FAIL ${report.key.id}/${report.key.style}/${report.element} [${r.name}] ${r.detail}\n`);
    }
  }
  process.stdout.write(`${total} variant dir(s) checked, ${failed} failure(s)\n`);
  return failed ? 1 : 0;
}
