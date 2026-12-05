import { join } from 'node:path';
import type { CheckResult } from '../records';
import { framesIn, nonBg, readPng } from './png';

/** No non-background pixel within `marginPx` of the frame edge in any frame. */
export function checkBounds(dir: string, bg: string, marginPx: number, delta: number): CheckResult {
  const frames = framesIn(dir);
  if (!frames.length) return { name: 'bounds', status: 'fail', detail: 'no frames in the render dir' };
  for (const f of frames) {
    const p = readPng(join(dir, f));
    const m = nonBg(p, bg, delta);
    for (let y = 0; y < p.height; y++)
      for (let x = 0; x < p.width; x++) {
        const edge = Math.min(x, y, p.width - 1 - x, p.height - 1 - y);
        if (edge < marginPx && m[y * p.width + x])
          return { name: 'bounds', status: 'fail', detail: `${f}: drawn pixel at (${x}, ${y}), ${edge} px from the edge (margin ${marginPx} px, guess). What to do: shrink the effect or its spread` };
      }
  }
  return { name: 'bounds', status: 'pass', detail: `${frames.length} frames clear of the ${marginPx} px edge margin (guess)` };
}

/** Roles that fill or surround the view by design (taxonomy role ids). */
const AMBIENT_ROLES = ['weather', 'screen'];

/**
 * Why an effect is exempt from the edge margin, or undefined. Uses the existing taxonomy fields: attach "screen"
 * (camera space: vignette, flash, camera-following weather) or role "weather"/"screen" (area weather, full-screen).
 */
export function boundsExemption(fx: { taxonomy?: { attach?: string[]; role?: string } }): string | undefined {
  const t = fx.taxonomy;
  if (t?.attach?.includes('screen')) return 'attach "screen" is screen-filling by design';
  if (t?.role && AMBIENT_ROLES.includes(t.role)) return `role "${t.role}" is screen-filling or ambient by design`;
  return undefined;
}
