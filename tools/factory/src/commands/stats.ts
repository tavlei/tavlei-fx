// `factory stats [--md <file>] [--repo <dir>]`: measured factory speed and pass rates from committed records.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { repoRoot } from '../repo';
import { factoryStats, statsMarkdown } from '../stats';

export async function run(args: string[]): Promise<number> {
  const arg = (n: string) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
  const md = arg('--md');
  if ((args.includes('--md') && !md) || (args.includes('--repo') && !arg('--repo'))) {
    process.stderr.write('usage: npm run factory -- stats [--md <file>] [--repo <dir>]\n');
    return 1;
  }
  try {
    const s = factoryStats(arg('--repo') ?? repoRoot());
    if (md) {
      mkdirSync(dirname(md), { recursive: true });
      writeFileSync(md, statsMarkdown(s, new Date().toISOString().slice(0, 10)));
      process.stdout.write(`wrote ${md}\n`);
    } else process.stdout.write(JSON.stringify(s, null, 2) + '\n');
    return 0;
  } catch (e) {
    process.stderr.write(`${(e as Error).message}\n`);
    return 1;
  }
}
