// `factory tiers [--check] [--repo <dir>]`: writes tiers.json (S/A/B/C/unrated per effect style variant).
// --check fails when tiers.json is stale. Thresholds: tools/factory/rules.json "tiers" (guesses by Claude).
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { repoRoot } from '../repo';
import { TIERS, TIERS_FILE, computeTiers, loadTierRules, tiersJson } from '../tiers';

export async function run(args: string[]): Promise<number> {
  const at = args.indexOf('--repo');
  if (at >= 0 && !args[at + 1]) {
    process.stderr.write('usage: npm run factory -- tiers [--check] [--repo <dir>]\n');
    return 1;
  }
  const root = at >= 0 ? args[at + 1]! : repoRoot();
  try {
    const rules = loadTierRules(root);
    const lib = computeTiers(root, rules);
    const text = tiersJson(lib, rules);
    const out = join(root, TIERS_FILE);
    const summary = TIERS.map((t) => `${t} ${lib.counts[t]}`).join(', ');
    if (args.includes('--check')) {
      if (!existsSync(out) || readFileSync(out, 'utf8').replace(/\r\n/g, '\n') !== text) {
        process.stderr.write(`tiers: ${TIERS_FILE} is stale\nWhat to do: run \`npm run factory -- tiers\` and commit ${TIERS_FILE}\n`);
        return 1;
      }
      process.stdout.write(`tiers: ${TIERS_FILE} is current (${summary})\n`);
      return 0;
    }
    writeFileSync(out, text);
    process.stdout.write(`wrote ${TIERS_FILE}: ${summary}\n`);
    return 0;
  } catch (e) {
    process.stderr.write(`${(e as Error).message}\n`);
    return 1;
  }
}
