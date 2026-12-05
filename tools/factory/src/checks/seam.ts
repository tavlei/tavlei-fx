import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { compareAggregate, judgeAggregate, type AggregateThresholds } from '../../../parity/src/compare';
import type { CheckResult } from '../records';
import { readPng } from './png';

/** Loop seam: two frames one period apart must look alike (aggregate metrics; thresholds are guesses). */
export function checkSeam(dir: string, lifecycle: string, t: AggregateThresholds, bg: string): CheckResult {
  if (lifecycle !== 'loop' && lifecycle !== 'compound') return { name: 'seam', status: 'n/a', detail: `${lifecycle} has no loop seam` };
  const a = join(dir, 'seam/a.png'), b = join(dir, 'seam/b.png');
  if (!existsSync(a) || !existsSync(b)) return { name: 'seam', status: 'fail', detail: 'no seam/a.png and seam/b.png. What to do: render with npm run render:all -- --engine web --checks' };
  const m = compareAggregate(readPng(a), readPng(b), bg);
  const f = judgeAggregate(m, t);
  return f.length
    ? { name: 'seam', status: 'fail', detail: `loop frames one period apart differ (guess thresholds): ${f.join(', ')}` }
    : { name: 'seam', status: 'pass', detail: `gridIou ${m.gridIou.toFixed(3)}, coverageRatio ${m.coverageRatio.toFixed(3)}, histDistance ${m.histDistance.toFixed(3)}` };
}
