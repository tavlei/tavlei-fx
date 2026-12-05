import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { CheckResult } from '../records';
import { coverage, framesIn, nonBg, readPng } from './png';

type Fx = { emitters: { render: { blend: string } }[] };

/** Coverage on the light background >= ratio x coverage on the dark one, at the peak (most covered) frame. */
export function checkSilhouette(dir: string, fx: Fx, o: { dark: string; light: string; ratio: number; delta: number }): CheckResult {
  if (fx.emitters.every((e) => e.render.blend === 'additive'))
    return { name: 'silhouette', status: 'n/a', detail: 'additive-only fades on white; rubric criterion 1 judges it' };
  const lightDir = join(dir, 'light');
  const frames = framesIn(dir);
  if (!frames.length || !existsSync(lightDir)) return { name: 'silhouette', status: 'fail', detail: 'no frames or no light/ pass. What to do: render with npm run render:all -- --engine web --checks' };
  let peak = 0, dark = -1;
  frames.forEach((f, i) => {
    const c = coverage(nonBg(readPng(join(dir, f)), o.dark, o.delta));
    if (c > dark) [peak, dark] = [i, c];
  });
  const name = frames[peak]!;
  if (!existsSync(join(lightDir, name))) return { name: 'silhouette', status: 'fail', detail: `light/${name} missing` };
  const light = coverage(nonBg(readPng(join(lightDir, name)), o.light, o.delta));
  const need = o.ratio * dark;
  const txt = `peak ${name}: coverage ${(light * 100).toFixed(2)}% on light vs ${(dark * 100).toFixed(2)}% on dark (need >= ${o.ratio} x, guess)`;
  return light >= need ? { name: 'silhouette', status: 'pass', detail: txt } : { name: 'silhouette', status: 'fail', detail: txt };
}
