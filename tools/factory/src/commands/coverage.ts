// `factory coverage [--repo <dir>]`: catalog vs. effects in this checkout per style, and claims that look stuck.
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { coverageByStyle, formatStale, fxExistsIn, staleClaims, summaryLine, type Pr } from '../coverage';
import { loadCatalogCells, mainCheckout, readClaims } from '../queue';
import { repoRoot } from '../repo';

/** PRs for a branch through gh; undefined when gh is missing or fails (skipped quietly). */
function prsFor(branch: string): Pr[] | undefined {
  try {
    const out = execFileSync('gh', ['pr', 'list', '--head', branch, '--state', 'all', '--json', 'number,state'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    return (JSON.parse(out) as Pr[]).map((p) => ({ number: p.number, state: p.state }));
  } catch {
    return undefined;
  }
}

/** Old claims have no time: use the first commit the branch has beyond main. */
function firstBranchCommit(repo: string) {
  return (_batch: string, branch: string): string | undefined => {
    for (const ref of [`origin/${branch}`, branch]) {
      try {
        const out = execFileSync('git', ['-C', mainCheckout(repo), 'log', '--reverse', '--format=%cI', `origin/main..${ref}`], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
        const first = out.split('\n')[0]?.trim();
        if (first) return first;
      } catch { /* try the next ref */ }
    }
    return undefined;
  };
}

export async function run(args: string[]): Promise<number> {
  const i = args.indexOf('--repo');
  if (i >= 0 && !args[i + 1]) {
    process.stderr.write('usage: npm run factory -- coverage [--repo <dir>]\n');
    return 1;
  }
  const repo = i >= 0 ? args[i + 1]! : repoRoot();
  try {
    const exists = fxExistsIn(repo);
    const cov = coverageByStyle(loadCatalogCells(join(repo, 'catalog.yaml')), exists);
    const stale = staleClaims(readClaims(repo), { now: new Date(), fxExists: exists, claimedAt: firstBranchCommit(repo) });
    process.stdout.write('catalog role/variants with an effect in this checkout:\n');
    for (const c of cov) process.stdout.write(`  ${c.style}: ${c.landed}/${c.catalog}\n`);
    process.stdout.write(stale.length ? 'claims not in main after the threshold:\n' : 'no stale claims\n');
    for (const s of stale) process.stdout.write(`  ${formatStale(s, prsFor(s.branch))}\n`);
    process.stdout.write(summaryLine(cov, stale) + '\n');
    return 0;
  } catch (e) {
    process.stderr.write(`${(e as Error).message}\n`);
    return 1;
  }
}
