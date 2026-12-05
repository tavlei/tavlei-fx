// `factory critic <batch>`: write an Opus critic brief for every job in state `critic` (the orchestrator dispatches them).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { planCriticBriefs } from '../critic';
import { BatchManifest, readRecord, type Rules } from '../records';
import { repoRoot } from '../repo';

export async function run(args: string[]): Promise<number> {
  const [batch] = args;
  if (!batch) {
    process.stderr.write('missing batch name. What to do: npm run factory -- critic <batch>\n');
    return 1;
  }
  const root = repoRoot();
  const rules = JSON.parse(readFileSync(join(root, 'tools/factory/rules.json'), 'utf8')) as Rules;
  const m = readRecord(join(root, `factory/batches/${batch}.yaml`), BatchManifest);
  const plan = planCriticBriefs(root, m, rules);
  for (const p of plan) {
    mkdirSync(dirname(join(root, p.path)), { recursive: true });
    writeFileSync(join(root, p.path), p.text);
    process.stdout.write(`${p.path}\n`);
  }
  process.stdout.write(`${plan.length} critic brief(s) written; dispatch each to a fresh Opus agent, then: npm run factory -- review ${batch} <id>/<style> <answer.json>\n`);
  return 0;
}
