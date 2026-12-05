import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { EventEntry } from '../../../parity/src/compare';
import type { CheckResult } from '../records';

type Fx = { phases: { name: string }[]; taxonomy: { lifecycle: string } };

/** Every phase of the timeline appears in events.json; a one-shot with travel or impact has exactly one hit. */
export function checkPhases(dir: string, fx: Fx): CheckResult {
  const p = join(dir, 'events.json');
  if (!existsSync(p)) return { name: 'phases', status: 'fail', detail: 'no events.json in the render dir. What to do: render with npm run render:all -- --engine web --checks' };
  const events = JSON.parse(readFileSync(p, 'utf8')) as EventEntry[];
  const seen = new Set(events.filter((e) => e.kind === 'phase').map((e) => e.phase));
  const missing = fx.phases.map((x) => x.name).filter((n) => !seen.has(n));
  if (missing.length) return { name: 'phases', status: 'fail', detail: `phases never entered in the render: ${missing.join(', ')}` };
  const lc = fx.taxonomy.lifecycle;
  if (lc !== 'one_shot') return { name: 'phases', status: 'pass', detail: `all phases entered; hit n/a (${lc})` };
  const names = fx.phases.map((x) => x.name);
  if (!names.includes('travel') && !names.includes('impact')) return { name: 'phases', status: 'pass', detail: 'all phases entered; hit n/a (no travel or impact phase)' };
  const hits = events.filter((e) => e.kind === 'hit').length;
  return hits === 1
    ? { name: 'phases', status: 'pass', detail: 'all phases entered; exactly one hit' }
    : { name: 'phases', status: 'fail', detail: `expected exactly one hit, got ${hits}` };
}
