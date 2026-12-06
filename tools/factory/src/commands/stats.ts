// `factory stats [--md <file>] [--repo <dir>]`: measured factory speed and pass rates from committed records.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { join } from 'node:path';
import { coverageByStyle, fxExistsIn, staleClaims, summaryLine } from '../coverage';
import { loadCatalogCells, readClaims } from '../queue';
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
    const repo = arg('--repo') ?? repoRoot();
    const s = factoryStats(repo);
    if (md) {
      mkdirSync(dirname(md), { recursive: true });
      writeFileSync(md, statsMarkdown(s, new Date().toISOString().slice(0, 10)));
      process.stdout.write(`wrote ${md}\n`);
    } else process.stdout.write(JSON.stringify(s, null, 2) + '\n');
    // Last line goes to stderr so the JSON on stdout stays parseable. Without a catalog the line is skipped.
    try {
      const exists = fxExistsIn(repo);
      const cov = coverageByStyle(loadCatalogCells(join(repo, 'catalog.yaml')), exists);
      process.stderr.write(summaryLine(cov, staleClaims(readClaims(repo), { now: new Date(), fxExists: exists })) + '\n');
    } catch { /* no catalog here: stats still stands alone */ }
    return 0;
  } catch (e) {
    process.stderr.write(`${(e as Error).message}\n`);
    return 1;
  }
}
