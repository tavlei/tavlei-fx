import { globSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { assetsFor } from './fx-assets.mjs';

export const frameSize = 288;
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');

export function* frameSources() {
  const inputs = [
    'tools/render/src/**/*.ts',
    'runtimes/web/src/**/*.ts',
    'spec/src/semantics/**/*.ts',
    'spec/render-rig.json',
    'package-lock.json',
    'scripts/agent-frames.mjs',
    'scripts/select-frames.mjs',
    'scripts/frame-sources.mjs',
  ];
  const common = createHash('sha256');
  for (const path of globSync(inputs).sort()) {
    const name = path.replaceAll('\\', '/');
    if (!name.includes('/generated/')) common.update(readFileSync(path));
  }
  const base = common.digest('hex');
  const known = new Map();
  for (const path of globSync('effects/*/*/*.fx.json').sort()) {
    const fx = JSON.parse(readFileSync(path, 'utf8'));
    const slug = fx.id + '/' + fx.style;
    if (
      !/^[a-z0-9_]+\/[a-z0-9_]+\/[a-z0-9_]+$/.test(slug) ||
      path.replaceAll('\\', '/') !== 'effects/' + slug + '.fx.json'
    )
      throw Error('Unexpected definition ' + path);
    const definition = hash(JSON.stringify(fx));
    const sum = createHash('sha256').update(base).update(definition);
    for (const file of assetsFor(fx)) {
      if (!known.has(file)) known.set(file, hash(readFileSync(file)));
      sum.update(known.get(file));
    }
    const source = sum.digest('hex');
    for (const element of Object.keys(fx.elements)) {
      if (!/^[a-z0-9_]+$/.test(element)) throw Error('Unexpected palette');
      const key = slug + '.' + element;
      yield { fx, path, element, key, source, definition };
    }
  }
}
