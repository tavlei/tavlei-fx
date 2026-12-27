import { globSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { effects } from '../src/generated/effects';

it('keeps every WebGL definition identical to the authored FXIR, including element and style data', () => {
  const root = fileURLToPath(new URL('../../../effects/', import.meta.url));
  const files = globSync('*/*/*.fx.json', { cwd: root });
  expect(files.length).toBeGreaterThan(0);
  expect(Object.keys(effects)).toHaveLength(files.length);
  for (const file of files) {
    const key = file.replaceAll('\\', '/').replace(/\.fx\.json$/, '');
    const expected = JSON.parse(readFileSync(join(root, file), 'utf8'));
    // Both sides use the compiler's canonical key order. String equality also
    // catches omitted optional fields without constructing a huge assertion tree.
    expect(JSON.stringify(effects[key]), key).toBe(JSON.stringify(expected));
  }
}, 30_000);
