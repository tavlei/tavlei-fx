// Package exactly the runtime, Editor tools, shaders and referenced data.
// The npm tarball can be installed with Unity Package Manager. No publishing.
import { execFileSync } from 'node:child_process';
import { strict as assert } from 'node:assert';
import { globSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { assetsFor } from './fx-assets.mjs';
import { checkMetadata, metadata, packageRoot, runtimeFiles } from './unity-meta.mjs';
const [version, ...extra] = process.argv.slice(2);
if (extra.length) throw Error('Supply one version number');
if (version === '--check' || version === '--metadata') {
  console.log('Unity metadata', checkMetadata(version === '--metadata'));
  process.exit(0);
}
const npm = process.env.npm_execpath;
if (!npm || !/^\d+\.\d+\.\d+-preview\.\d+$/.test(version ?? ''))
  throw Error('Use npm run unity:archive -- 0.1.0-preview.4');
execFileSync(process.execPath, [npm, 'run', 'fx:check'], { stdio: 'inherit' });
checkMetadata();
const out = resolve('out');
mkdirSync(out, { recursive: true });
const stage = mkdtempSync(join(tmpdir(), 'tavlei-upm-'));
const read = (path) => readFileSync(packageRoot + path);
const resources = 'Runtime/Resources/TavleiFx/';
const listing = new Set();
const assets = new Set();
try {
  function add(rel, contents = read(rel)) {
    if (!/^[\w-]+(?:\/[\w-]+)*(?:\.[\w-]+)*$/.test(rel)) throw Error('Unexpected path ' + rel);
    if (listing.has(rel)) return;
    const dest = join(stage, rel);
    mkdirSync(dirname(dest), { recursive: true });
    if (
      !rel.endsWith('.png') &&
      /\/Users\/|\/home\/|\/private\/var\/|file:\/\/\/|gh[pousr]_[a-zA-Z0-9]{20,}/.test(String(contents))
    )
      throw Error('Machine-specific content in ' + rel);
    writeFileSync(dest, contents, { flag: 'wx' });
    listing.add(rel);
    if (!rel.endsWith('.meta')) {
      add(rel + '.meta', rel === 'LICENSE.md' ? metadata(rel, 'json') : read(rel + '.meta'));
      for (let d = dirname(rel); d !== '.'; d = dirname(d)) add(d.replaceAll('\\', '/') + '.meta');
    }
  }
  const manifest = JSON.parse(read('package.json'));
  assert.equal(manifest.name, 'com.tavlei.fx');
  add(
    'package.json',
    JSON.stringify(
      {
        ...manifest,
        version,
        description:
          '3D game effects for Unity 6 URP. Preview build. Visual parity with three.js is under review.',
      },
      null,
      2,
    ) + '\n',
  );
  add('LICENSE.md', readFileSync('LICENSE'));
  for (const f of runtimeFiles()) {
    if (!f.startsWith('Runtime/Resources/') && /\.(?:asmdef|shader|cs)$/.test(f)) add(f);
  }
  const definitions = globSync('effects/*/*/*.fx.json').sort();
  for (const f of definitions) {
    const source = readFileSync(f);
    const fx = JSON.parse(source);
    assert.equal(f.replaceAll('\\', '/'), 'effects/' + fx.id + '/' + fx.style + '.fx.json');
    const dest = resources + 'Effects/' + fx.id + '/' + fx.style + '.fx.json';
    assert.ok(read(dest).equals(source), 'Stale ' + dest);
    add(dest);
    for (const file of assetsFor(fx)) assets.add(file);
  }
  for (const f of [...assets].sort()) {
    const path = resources + f[0].toUpperCase() + f.slice(1);
    for (const ext of ['', '.provenance.json']) {
      assert.ok(read(path + ext).equals(readFileSync(f + ext)), 'Stale ' + path + ext);
      add(path + ext);
    }
  }
  assert.ok(definitions.length && assets.size);
  const [result] = JSON.parse(
    execFileSync(process.execPath, [npm, 'pack', '--ignore-scripts', '--json', '--pack-destination', out], {
      cwd: stage,
      encoding: 'utf8',
      maxBuffer: 8 * 1024 * 1024,
    }),
  );
  assert.equal(result.filename, 'com.tavlei.fx-' + version + '.tgz');
  assert.deepEqual(new Set(result.files.map((f) => f.path)), listing);
  const packed = join(out, result.filename);
  const extracted = join(stage, 'unpacked');
  mkdirSync(extracted);
  execFileSync('tar', ['-xzf', packed, '-C', extracted]);
  const root = join(extracted, 'package');
  checkMetadata(false, root);
  for (const f of listing) assert.ok(readFileSync(join(root, f)).equals(readFileSync(join(stage, f))), f);
  console.log({
    archive: result.filename,
    bytes: result.size,
    files: listing.size,
    definitions: definitions.length,
    assets: assets.size,
  });
} finally {
  rmSync(stage, { recursive: true, force: true });
}
