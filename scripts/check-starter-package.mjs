// Check the default starter after npm install. A user-supplied full archive is intentionally different.
import assert from 'node:assert/strict';
import ts from 'typescript';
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
assert.equal(require.resolve('tavlei-fx/game'), entry);
assert.equal(manifest.exports['./game'].types, manifest.exports['.'].types);
// Compile against this installation without writing test files into the game.
const input = resolve(root, 'starter-consumer.ts');
const options = {
  strict: true, skipLibCheck: false, noEmit: true, types: [],
  target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler,
};
const host = ts.createCompilerHost(options);
const read = host.readFile;
host.readFile = path => resolve(path) === input ? `
  import { createFxWithRegistry, createRegistry, texturesReady } from 'tavlei-fx';
  import type { Fx, FxOptions } from 'tavlei-fx/game';
  declare const options: FxOptions;
  const fx: Fx = createFxWithRegistry({ ...options, registry: createRegistry({}) });
  fx.update(0.016);
  void texturesReady();
  // @ts-expect-error compact builds have no default registry
  import { createFx } from 'tavlei-fx/game';
  // @ts-expect-error invalid effect ID
  fx.play('unknown/not-a-spell', {});
` : read(path);
const program = ts.createProgram([input], options, host);
assert.deepEqual(ts.getPreEmitDiagnostics(program).map(d => ts.flattenDiagnosticMessageText(d.messageText, ' ')), []);
assert.ok(!readFileSync(entry, 'utf8').includes('aoe/acid_rain/toon'));
assert.deepEqual(Object.keys(await import(pathToFileURL(entry).href)).sort(),
  ['createFxWithRegistry', 'createRegistry', 'texturesReady']);
console.log('Verified', Object.keys(defs).length, 'definitions and', actual.length / 2, 'textures with provenance.');
