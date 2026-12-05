import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkVariant, type Metrics } from '../../../budget/src/budget';
import type { CheckResult } from '../records';

/** metrics.json of the render against the taxonomy.perf tier. Budgets are guesses, but over budget is a gate. */
export function checkBudget(dir: string, tier: string, rel: string): CheckResult {
  const p = join(dir, 'metrics.json');
  if (!existsSync(p)) return { name: 'budget', status: 'fail', detail: `no metrics.json in the render dir. What to do: render with npm run render:all -- --engine web --checks` };
  const rep = checkVariant(rel, tier, JSON.parse(readFileSync(p, 'utf8')) as Metrics);
  if (rep.note) return { name: 'budget', status: 'n/a', detail: rep.note };
  if (rep.over.length) return { name: 'budget', status: 'fail', detail: `over the ${tier} budget (guess): ${rep.over.join(', ')}` };
  return { name: 'budget', status: 'pass', detail: `within the ${tier} budget (guess)` };
}
