import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { EffectExample } from './example.mjs';

export type Filmstrip = { steps: number[]; jpeg: string };
export type FrameReader = (sample: EffectExample) => Filmstrip | undefined;

// The desktop bundle installs a closed set of files. No client path or URL
// is accepted, even when a client asks for a non-existent effect or style.
export function readFrames(root: string): FrameReader {
  return ({ registryKey, element }) => {
    if (!/^[a-z0-9_]+\/[a-z0-9_]+\/[a-z0-9_]+$/.test(registryKey) || !/^[a-z0-9_]+$/.test(element)) return;
    const key = registryKey + '.' + element;
    try {
      const row = JSON.parse(readFileSync(join(root, 'frames', key + '.json'), 'utf8'));
      const steps: unknown = row.steps;
      if (
        row.key !== key ||
        !Array.isArray(steps) ||
        steps.length < 1 ||
        steps.length > 3 ||
        !steps.every((n, i) => Number.isSafeInteger(n) && n >= 0 && (i === 0 || steps[i - 1] < n))
      )
        return;
      if (typeof row.jpeg !== 'string' || row.jpeg.length > 172000 || !row.jpeg.startsWith('/9j/')) return;
      const bytes = Buffer.from(row.jpeg, 'base64');
      if (bytes.at(-2) !== 0xff || bytes.at(-1) !== 0xd9 || bytes.toString('base64') !== row.jpeg) return;
      return { steps, jpeg: row.jpeg };
    } catch {
      // Preserve the code sample and its public WebGL link after a partial extraction.
      return;
    }
  };
}
