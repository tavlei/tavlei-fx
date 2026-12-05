// npm run factory -- claims [list|prune]   show claims; prune releases batches whose PR is merged or closed
import { execFileSync } from 'node:child_process';
import { pruneClaims, readClaims } from '../queue';
import { repoRoot } from '../repo';

/** A batch is open while `gh pr view <branch>` says OPEN. No PR yet (or gh unavailable): treated as open, never released by guess. */
function isOpen(_batch: string, branch: string): boolean {
  try {
    const out = execFileSync('gh', ['pr', 'view', branch, '--json', 'state', '--jq', '.state'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    return out === 'OPEN';
  } catch {
    return true;
  }
}

export async function run(args: string[]): Promise<number> {
  const sub = args[0] ?? 'list';
  const repo = repoRoot();
  if (sub === 'list') {
    const c = readClaims(repo);
    for (const [b, v] of Object.entries(c.batches)) process.stdout.write(`${b} (${v.branch}): ${v.keys.length} variants\n`);
    return 0;
  }
  if (sub === 'prune') {
    const released = pruneClaims(isOpen, { repo });
    process.stdout.write(released.length ? `released: ${released.join(', ')}\n` : 'nothing to release\n');
    return 0;
  }
  process.stderr.write(`unknown claims command "${sub}".\nUse: npm run factory -- claims [list|prune]\n`);
  return 1;
}
