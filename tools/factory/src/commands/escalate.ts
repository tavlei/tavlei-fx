// `factory escalate <batch>`: write Studio Inbox items for escalated jobs and, if the batch is below the pass threshold, the batch.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { batchGate, criticPaths, loadReviews } from '../critic';
import { escalation, writeEscalation } from '../escalate';
import { BatchManifest, readRecord, type Rules } from '../records';
import { repoRoot } from '../repo';

export async function run(args: string[]): Promise<number> {
  const [batch] = args;
  if (!batch) {
    process.stderr.write('missing batch name. What to do: npm run factory -- escalate <batch>\n');
    return 1;
  }
  const root = repoRoot();
  const rules = JSON.parse(readFileSync(join(root, 'tools/factory/rules.json'), 'utf8')) as Rules;
  const m = readRecord(join(root, `factory/batches/${batch}.yaml`), BatchManifest);
  const out: string[] = [];
  for (const j of m.jobs.filter((x) => x.state === 'escalated')) {
    const e = escalation('effect', { key: j.key, reviews: loadReviews(root, j.key), paths: criticPaths(batch, j.key, root) });
    out.push(writeEscalation(root, `${batch}-${j.key.id.replace(/\//g, '-')}-${j.key.style}`, e));
  }
  const gate = batchGate(m, rules);
  if (gate.stop) {
    const failed = m.jobs.filter((x) => x.state === 'escalated').map((x) => x.key);
    out.push(writeEscalation(root, `${batch}-batch`, escalation('batch', { batch, style: m.style, gate, failed })));
  }
  for (const p of out) process.stdout.write(`${p}\n`);
  process.stdout.write(`${out.length} escalation(s) written\n`);
  return 0;
}
