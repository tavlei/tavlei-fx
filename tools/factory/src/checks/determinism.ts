import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { CheckResult } from '../records';
import { framesIn } from './png';

/** The rerun dir (same seed) must have byte-identical frames. */
export function checkDeterminism(dir: string, rerunDir?: string): CheckResult {
  if (!rerunDir) return { name: 'determinism', status: 'n/a', detail: 'no rerun dir given' };
  const a = framesIn(dir), b = framesIn(rerunDir);
  if (!a.length) return { name: 'determinism', status: 'fail', detail: 'no frames in the render dir' };
  if (a.join() !== b.join()) return { name: 'determinism', status: 'fail', detail: `frame lists differ (${a.length} vs ${b.length})` };
  for (const f of a) {
    const p = join(rerunDir, f);
    if (!existsSync(p) || !readFileSync(join(dir, f)).equals(readFileSync(p)))
      return { name: 'determinism', status: 'fail', detail: `${f} differs between two renders with the same seed. What to do: look for Math.random, wall-clock time or async load order` };
  }
  return { name: 'determinism', status: 'pass', detail: `${a.length} frames byte-identical` };
}
