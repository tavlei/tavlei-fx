// Check the default starter after npm install. A user-supplied full archive is intentionally different.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve, dirname, relative } from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const root = resolve(process.argv[2]);
const require = createRequire(resolve(root, 'package.json'));
const pkg = dirname(require.resolve('tavlei-fx/package.json'));
const manifest = JSON.parse(readFileSync(resolve(pkg, 'package.json'), 'utf8'));
assert.ok(manifest.private && manifest.version.endsWith('-starter'), 'expected private starter package');
const defs = JSON.parse(readFileSync(resolve(root, 'effects.json'), 'utf8'));
const expected = new Set();
for (const id of Object.keys(defs)) {
  assert.match(id, /^[a-z0-9_]+\/[a-z0-9_]+\/[a-z0-9_]+$/);
  const path = id.replace(/\/([^/]+)$/, '/$1.fx.json');
  const data = readFileSync(resolve('effects', path), 'utf8');
  assert.deepEqual(defs[id], JSON.parse(data));
  JSON.parse(data, (field, value) => {
    if (field === 'file' && typeof value === 'string' && value.endsWith('.png')) {
      expected.add('assets/' + value);
      expected.add('assets/' + value + '.provenance.json');
    }
    return value;
  });
}
const contents = readdirSync(pkg, { recursive: true, withFileTypes: true })
  .filter(f => f.isFile()).map(f => relative(pkg, resolve(f.parentPath, f.name)).replaceAll('\\', '/'));
const actual = contents.filter(name => name.startsWith('assets/'));
assert.deepEqual(new Set(actual), expected);
for (const name of actual) {
  assert.ok(readFileSync(resolve(pkg, name)).equals(readFileSync(resolve('runtimes/web', name))), name);
}
const entry = resolve(pkg, 'dist/index.js');
assert.ok(!readFileSync(entry, 'utf8').includes('aoe/acid_rain/toon'));
assert.deepEqual(Object.keys(await import(pathToFileURL(entry).href)).sort(),
  ['createFxWithRegistry', 'createRegistry', 'texturesReady']);
console.log('Verified', Object.keys(defs).length, 'definitions and', actual.length / 2, 'textures with provenance.');
