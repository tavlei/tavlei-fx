// `factory review <batch> <id>/<style> <json>`: validate an Opus critic answer, record it, move the job in the manifest.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadReviews, nextStep, recordReview } from '../critic';
import { BatchManifest, readRecord, type Rules, writeRecord } from '../records';
import { repoRoot } from '../repo';

export async function run(args: string[]): Promise<number> {
  const [batch, variant, json] = args;
  const slash = variant?.lastIndexOf('/') ?? -1;
  if (!batch || !variant || !json || slash < 1) {
    process.stderr.write('usage: npm run factory -- review <batch> <role>/<variant>/<style> <answer.json>\n');
    return 1;
  }
  const key = { id: variant.slice(0, slash), style: variant.slice(slash + 1) };
  const root = repoRoot();
  const rules = JSON.parse(readFileSync(join(root, 'tools/factory/rules.json'), 'utf8')) as Rules;
  const mPath = join(root, `factory/batches/${batch}.yaml`);
  try {
    const m = readRecord(mPath, BatchManifest);
    const job = m.jobs.find((j) => j.key.id === key.id && j.key.style === key.style);
    if (!job) throw new Error(`${variant} is not in batch ${batch}. What to do: check the id and style.`);
    const r = recordReview(json, key, 'opus', { root, rules });
    const step = nextStep(loadReviews(root, key), rules);
    job.rounds = r.round;
    job.filterRejects = 0; // a new Opus round: the filter retries start again
    job.state = step === 'pass' ? 'passed' : step === 'escalate' ? 'escalated' : step === 'author-fix' ? 'briefed' : 'critic';
    writeRecord(mPath, m);
    process.stdout.write(`${variant} round ${r.round}: ${step}\n`);
    return 0;
  } catch (e) {
    process.stderr.write(`${(e as Error).message}\n`);
    return 1;
  }
}
