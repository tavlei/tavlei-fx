// Build a fresh allowlist from the library. Never put the entire render
// cache into a public archive. Retired IDs may still have files there.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { frameSize, frameSources } from './frame-sources.mjs';
import { join } from 'node:path';

export function addFrames(add) {
  const rig = JSON.parse(readFileSync('spec/render-rig.json', 'utf8'));
  let count = 0;
  for (const { fx, key, source, definition } of frameSources()) {
    const file = join('out/agent-frames', key + '.json');
    const record = JSON.parse(readFileSync(file, 'utf8'));
    if (record.key !== key || record.source !== source || record.definition !== definition)
      throw Error('Stale frames for ' + key);
    const { steps, crop, jpeg } = record;
    const valid = new Set(
      Array.from({ length: rig.frames }, (_, i) =>
        Math.floor(((i + 0.5) * fx.duration * 60) / rig.frames + 1e-9),
      ),
    );
    if (
      !Array.isArray(steps) ||
      !steps.length ||
      steps.length > 3 ||
      !steps.every((n, i) => valid.has(n) && (!i || steps[i - 1] < n))
    )
      throw Error('Invalid times for ' + key);
    if (
      !Array.isArray(crop) ||
      crop.length !== 3 ||
      !crop.every((n) => Number.isSafeInteger(n) && n >= 0) ||
      !crop[2] ||
      crop[0] + crop[2] > frameSize ||
      crop[1] + crop[2] > frameSize
    )
      throw Error('Invalid crop for ' + key);
    const bytes = Buffer.from(jpeg, 'base64');
    if (
      bytes.length > 128000 ||
      !jpeg.startsWith('/9j/') ||
      bytes.at(-2) !== 0xff ||
      bytes.at(-1) !== 0xd9 ||
      bytes.toString('base64') !== jpeg ||
      createHash('sha256').update(bytes).digest('hex') !== record.checksum
    )
      throw Error('Invalid JPEG for ' + key);
    add('frames/' + key + '.json', JSON.stringify({ key, steps, jpeg }) + '\n');
    count++;
  }
  return count;
}
