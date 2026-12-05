import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

/** One render of the set: an authored style variant for one element. */
export type Job = { id: string; style: string; element: string; fxPath: string; seed: number; rel: string };

/** Element used for the tint-fallback render (an element the effect does not override). */
export const FALLBACK_ELEMENT = 'neutral';

function walk(dir: string, out: string[]): void {
  for (const e of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.fx.json')) out.push(p);
  }
}

/**
 * Every authored style variant (`<effectsDir>/**.fx.json`) for its defaultElement, each override element and one
 * tint-fallback element (`neutral`). `rel` = `<role>/<variant>/<style>/<element>`, the dir under the output root.
 * `only`: an effect id (`role/variant`).
 */
export function listJobs(effectsDir: string, only?: string, seed = 1): Job[] {
  const files: string[] = [];
  walk(resolve(effectsDir), files);
  const jobs: Job[] = [];
  for (const fxPath of files) {
    const fx = JSON.parse(readFileSync(fxPath, 'utf8')) as {
      id: string; style: string; defaultElement: string; elements: Record<string, unknown>;
    };
    if (only && fx.id !== only) continue;
    const elements = [...new Set([fx.defaultElement, ...Object.keys(fx.elements), FALLBACK_ELEMENT])];
    for (const element of elements) {
      jobs.push({ id: fx.id, style: fx.style, element, fxPath, seed, rel: `${fx.id}/${fx.style}/${element}` });
    }
  }
  return jobs;
}

/**
 * Parity seed set: each job rendered with seeds 1..n into `<rel>/seed-<s>` (the layout `tools/parity` reads as one
 * seeded variant). Random emitters draw different numbers in each engine, so parity compares the mean over seeds.
 */
export function withSeeds(jobs: Job[], n: number): Job[] {
  if (!Number.isInteger(n) || n < 1) throw new Error(`seeds must be a positive integer, got ${n}`);
  return jobs.flatMap((j) => Array.from({ length: n }, (_, i) => ({ ...j, seed: i + 1, rel: `${j.rel}/seed-${i + 1}` })));
}
