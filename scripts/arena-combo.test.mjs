// Run from the checkout with npm run test:arena. Also included in npm test.
import { globSync, mkdirSync, rmSync, mkdtempSync, writeFileSync, readFileSync, unlinkSync, rmdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, sep } from 'node:path';
import { assetMime, assetsFor } from './fx-assets.mjs';
import { textureSelection, comboAssets } from './combo-assets.ts';
import { parseCombo } from './parse-combo.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { starterCommand, agentPrompt, combos, recipes, castCombo } from '../examples/showcase/recipes.ts';
import { generateCombo } from './generate-combo.ts';

test('a selected effect exports both a file mesh and its texture', t => {
  const root = mkdtempSync(join(tmpdir(), 'mesh-combo-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const folder = join(root, 'effects', 'sky_strike', 'test');
  mkdirSync(folder, { recursive: true });
  const mesh = { file: 'meshes/iron.mesh.json' };
  const texture = { file: 'textures/steel.png' };
  writeFileSync(join(folder, 'realistic.fx.json'), JSON.stringify({ emitters: [{ render: { mesh, texture } }] }));
  const { files } = comboAssets({ layers: [{ ref: 'sky_strike/test:physical', style: 'realistic' }] }, root);
  assert.deepEqual(files, new Set([mesh.file, texture.file]));
});

test('allowlists referenced assets by file kind and deduplicates mesh and texture paths', () => {
  const texture = { file: 'textures/metal/iron_1.png' };
  const mesh = { file: 'meshes/earth/anvil.mesh.json' };
  const entry = { render: { texture, mesh } };
  assert.deepEqual(assetsFor({ emitters: [entry, entry, { render: { texture: 'disc', mesh: { procedural: 'quad' } } }] }), [texture.file, mesh.file]);
  assert.equal(assetMime(mesh.file), 'application/json');
  assert.equal(assetMime(texture.file), 'image/png');
  for (const path of ['../mesh.mesh.json', 'meshes/../bad.mesh.json', 'textures/path.jpg', 'meshes/test.json', 'textures//foo.png']) {
    assert.throws(() => assetMime(path));
  }
  assert.throws(() => assetsFor({ emitters: [{ render: { mesh: texture } }] }));
  assert.throws(() => assetsFor({ emitters: [{ render: { texture: mesh } }] }));
});

function recorder() {
  const calls = [], stops = [];
  return {
    calls, stops,
    loop(id, at, { style }) {
      calls.push(['loop', id, at, style]);
      return { stop: () => stops.push(id) };
    },
    play(id, { at, style }) {
      calls.push(['play', id, at, style]);
      return { onHit: fn => fn() };
    },
  };
}

for (const [key, title] of combos) {
  test(title + ' matches preview, translation, impacts and cleanup for every selection', async () => {
    const n = recipes[key].length;
    for (let i = 1; i < 2 ** n; i++) {
      const mask = i.toString(2).padStart(n, '0');
      const reference = recorder();
      castCombo(reference, key, mask, () => {});
      const { playCombo } = await import('data:text/javascript,' + encodeURIComponent(generateCombo(key, mask)));
      for (const shift of [0, 3]) {
        const fx = recorder();
        const stop = playCombo(fx, shift ? reference.calls[0][2].map(x => x + shift) : undefined);
        assert.equal(fx.calls.length, reference.calls.length);
        reference.calls.forEach(([kind, id, pos, style], j) => {
          const [k, ref, at, s] = fx.calls[j];
          assert.deepEqual([k, ref, s], [kind, id, style]);
          pos.forEach((v, axis) => assert.ok(Math.abs(at[axis] - v - shift) < 1e-10));
        });
        stop();
        assert.deepEqual(fx.stops, reference.calls.filter(c => c[0] === 'loop').map(c => c[1]));
      }
    }
  });
}

test('rejects unknown names, empty selections and existing destinations', t => {
  const dir = mkdtempSync(join(tmpdir(), 'arena-test-'));
  const dest = join(dir, 'game.mjs');
  writeFileSync(dest, 'preserve');
  t.after(() => { unlinkSync(dest); rmdirSync(dir); });
  for (const [args, reason] of [[['missing'], /Expected an arena/], [['void','-','000'], /Expected an arena/],
    [['Singularity',dest], /EEXIST/]]) {
    const r = spawnSync(process.execPath, ['--import','tsx','scripts/arena-combo.ts', ...args], { encoding: 'utf8' });
    assert.equal(r.status, 1);
    assert.match(r.stderr, reason);
    assert.equal(readFileSync(dest, "utf8"), "preserve");
  }
});

test('standalone controls match the exported loops', t => {
  const dir = mkdtempSync(join(tmpdir(), 'arena-controls-'));
  const archive = join(dir, 'fixture.tgz');
  writeFileSync(archive, 'fixture');
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const [key] of combos) {
    const target = join(dir, key);
    const r = spawnSync(process.execPath, ['--import', 'tsx', 'scripts/arena-starter.ts', key, target, archive], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    const definitions = JSON.parse(readFileSync(join(target, 'effects.json'), 'utf8'));
    const expected = new Set(recipes[key].flatMap(({ref, style, impact}) =>
      [ref, impact].filter(Boolean).map(id => id.split(':')[0] + '/' + style)));
    assert.deepEqual(new Set(Object.keys(definitions)), expected);
    const page = readFileSync(join(target, 'index.html'), 'utf8');
    const code = readFileSync(join(target, 'combo.mjs'), 'utf8');
    assert.equal(page.includes('id="stop"'), code.includes('fx.loop('), key);
    const guide = readFileSync(join(target, 'README.md'), 'utf8');
    assert.equal(readFileSync(join(target, 'combo.ts'), 'utf8'), generateCombo(key, undefined, true));
    assert.ok(guide.includes('combo.ts'));
    assert.ok(guide.includes('?show=' + key + '"'));
    for (const { ref, style, impact } of recipes[key]) {
      assert.ok(guide.includes(ref) && guide.includes(style));
      if (impact) assert.ok(guide.includes(impact));
    }
    assert.equal(guide.includes('Stop loops'), page.includes('id="stop"'));
    for (const file of ['README.md', 'index.html', 'combo.mjs', 'combo.ts', 'main.js', 'effects.json', 'vite.config.js', 'package.json', 'tavlei-fx.tgz']) {
      unlinkSync(join(target, file));
    }
    rmdirSync(target);
  }
});

test('shared URLs and offline queries preserve every nonempty selection', () => {
  for (const [key] of combos) {
    const n = recipes[key].length;
    for (let i = 1; i < 2 ** n; i++) {
      const bits = i.toString(2).padStart(n, '0');
      const prompt = agentPrompt(key, bits);
      const args = JSON.parse(prompt.match(/show_combo (\{[^}]+\})/)?.[1] ?? '{}');
      assert.equal(args.selection, prompt.match(/arena:combo -- "(\?show=[^"]+)"/)[1]);
      const command = starterCommand(key, bits);
      const suffix = bits.includes('0') ? '-' + bits : '';
      assert.equal(command, 'npm run arena:starter -- "' + prompt.match(/"(\?show=[^"]+)"/)[1] + '" ../' + key + suffix + '-demo');
      const selection = parseCombo(prompt.match(/"(\?show=[^"]+)"/)[1]);
      assert.ok(prompt.includes('--textures "' + prompt.match(/"(\?show=[^"]+)"/)[1] + '"'));
      assert.ok(prompt.includes('--registry effects.json "' + args.selection + '"'));
      assert.ok(prompt.includes('--vite fx-textures.mjs "' + args.selection + '"'));
      assert.ok(prompt.includes('playCombo(fx, at)'));
      assert.ok(prompt.includes('fx.update(dt) once per frame'));
      assert.equal(selection.key, key);
      assert.equal(selection.mask ?? '1'.repeat(n), bits);
      assert.equal(prompt.includes('returned stop function'), selection.layers.some(layer => layer.handle));
      const query = '?show=' + key + '&layers=' + bits;
      for (const prefix of ['', 'https://example.invalid/play/', 'file:///local.html']) {
        const parsed = parseCombo(prefix + query + '#preview');
        assert.equal(parsed.key, key);
        assert.equal(parsed.mask, bits);
        assert.deepEqual(parsed.layers, recipes[key].filter((_, j) => bits[j] === '1'));
      }
    }
  }
  assert.equal(parseCombo('show=void').layers.length, 3);
  assert.equal(parseCombo('Ice Nova').key, 'frost');
  for (const invalid of ['?show=missing', '?show=void&layers=000', '?show=void&layers=',
    '?show=void&layers=11', '?show=void&show=gate', '?show=void&layers=001&layers=010',
    '?show=void&fx=other', 'javascript:noop?show=void', '?show=void&layers=xxx']) {
    assert.equal(parseCombo(invalid), undefined, invalid);
  }
  assert.equal(parseCombo('?show=void&layers=010', '111'), undefined);
});

test('portal link exports only the selected module, texture and control', t => {
  assert.throws(() => starterCommand('void;extra'), /Unknown/);
  assert.doesNotMatch(starterCommand('void', '010;extra'), /extra/);
  const dir = mkdtempSync(join(tmpdir(), 'arena-link-'));
  const archive = join(dir, 'fixture.tgz');
  const target = join(dir, 'starter');
  writeFileSync(archive, 'fixture');
  t.after(() => {
    for (const file of ['README.md', 'index.html', 'combo.mjs', 'combo.ts', 'main.js', 'effects.json', 'vite.config.js', 'package.json', 'tavlei-fx.tgz']) {
      unlinkSync(join(target, file));
    }
    rmdirSync(target);
    unlinkSync(archive);
    rmdirSync(dir);
  });
  const input = '?show=void&layers=010';
  const cli = (script, ...args) => {
    const result = spawnSync(process.execPath, ['--import', 'tsx', 'scripts/' + script, ...args], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout;
  };
  const snippet = cli('arena-combo.ts', input, '-');
  cli('arena-starter.ts', 'https://example.invalid/demo/' + input, target, archive);
  assert.equal(readFileSync(join(target, 'combo.ts'), 'utf8'), generateCombo('void', '010', true));
  assert.equal(snippet, readFileSync(join(target, 'combo.mjs'), 'utf8'));
  assert.match(snippet, /portal\/ground/);
  assert.doesNotMatch(snippet, /black_hole|shockwave/);
  assert.deepEqual(Object.keys(JSON.parse(readFileSync(join(target, 'effects.json'), 'utf8'))),
    ['portal/ground/realistic']);
  const config = readFileSync(join(target, 'vite.config.js'), 'utf8');
  assert.match(config, /portal_swirl/);
  assert.doesNotMatch(config, /void_tendrils|electric_arc/);
  const html = readFileSync(join(target, 'index.html'), 'utf8');
  assert.match(html, /id="stop"/);
  assert.match(html, /1 of 3/);
  const guide = readFileSync(join(target, 'README.md'), 'utf8');
  assert.ok(guide.includes(input) && guide.includes('portal/ground'));
  assert.doesNotMatch(guide, /black_hole|shockwave|example.invalid/);
});

test('starter builds missing outputs once and verifies the result before packing', t => {
  const dir = mkdtempSync(join(tmpdir(), 'arena-build-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, 'textures'));
  writeFileSync(join(dir, 'textures/fire.png'), 'fixture');
  writeFileSync(join(dir, 'textures/fire.png.provenance.json'), 'fixture');
  const npm = join(dir, 'fake-npm.cjs');
  writeFileSync(npm, `
    const fs = require('node:fs');
    require('node:assert/strict').deepEqual(process.argv.slice(2), ['run', 'build', '-w', 'tavlei-fx']);
    fs.appendFileSync('calls', '+');
    for (const file of ['dist/index.js', 'dist/game.d.ts', 'assets/textures/fire.png',
                        'assets/textures/fire.png.provenance.json']) {
      const out = 'runtimes/web/' + file;
      fs.mkdirSync(require('node:path').dirname(out), { recursive: true });
      fs.writeFileSync(out, 'fixture');
    }
  `);
  const check = () => spawnSync(process.execPath, ['--import', 'tsx', '-e', `
    const { ensureStarterBuild } = require('./scripts/pack-starter.ts');
    process.chdir(process.argv[1]);
    ensureStarterBuild(new Set(['textures/fire.png']), process.argv[2]);
  `, dir, npm], { encoding: 'utf8' });
  const calls = () => readFileSync(join(dir, 'calls'), 'utf8');
  for (const missing of [null, 'dist/game.d.ts', 'assets/textures/fire.png.provenance.json']) {
    if (missing) unlinkSync(join(dir, 'runtimes/web', missing));
    const result = check();
    assert.equal(result.status, 0, result.stderr);
    const before = calls();
    assert.equal(check().status, 0);
    assert.equal(calls(), before);
  }
  assert.equal(calls(), '+++');
  for (const [i, file] of ['runtimes/web/src/api.ts', 'runtimes/web/tsup.game.config.ts', 'spec/src/fxir.ts', 'package-lock.json',
                           'runtimes/web/dist/index.js', 'runtimes/web/dist/game.d.ts',
                           'runtimes/web/assets/textures/fire.png'].entries()) {
    const path = join(dir, file);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, 'changed' + i);
    const before = calls();
    const result = check();
    assert.equal(result.status, 0, result.stderr);
    assert.equal(calls(), before + '+', file);
    assert.equal(check().status, 0);
    assert.equal(calls(), before + '+');
  }
  unlinkSync(join(dir, 'runtimes/web/dist/index.js'));
  writeFileSync(npm, '// simulate successful exit without producing output');
  const incomplete = check();
  assert.equal(incomplete.status, 1);
  assert.match(incomplete.stderr, /Web build did not produce runtimes\/web\/dist\/index.js/);
});

test('demo refuses occupied destinations before install or dev', t => {
  const dir = mkdtempSync(join(tmpdir(), 'demo occupied '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const npm = join(dir, 'fake.cjs');
  writeFileSync(npm, "require('node:fs').writeFileSync(process.argv[1] + '.called', 'called')");
  const run = (...args) => spawnSync(process.execPath, ['--import', 'tsx', 'scripts/arena-starter.ts', '--dev', ...args], {
    encoding: 'utf8', env: { ...process.env, npm_execpath: npm },
  });
  const result = run('?show=void&layers=010', dir);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /destination already exists/);
  const extra = run('void', join(dir, 'demo'), 'custom.tgz');
  assert.notEqual(extra.status, 0);
  assert.match(extra.stderr, /Expected/);
  assert.throws(() => readFileSync(npm + '.called'), { code: 'ENOENT' });
});

test('texture CLI lists selected package assets, including impact dependencies', () => {
  const run = (...args) => spawnSync(process.execPath, ['--import', 'tsx', 'scripts/arena-combo.ts', '--textures', ...args], { encoding: 'utf8' });
  for (const [name, ids] of [
    ['https://example.invalid/?show=void&layers=010', ['portal/ground']],
    ['?show=meteor&layers=10', ['sky_strike/meteor', 'explosion/large']],
    ['Singularity', ['vortex/black_hole', 'portal/ground', 'nova/shockwave']],
  ]) {
    const result = run(name);
    assert.equal(result.status, 0, result.stderr);
    const expected = new Set();
    for (const id of ids) {
      const json = readFileSync('effects/' + id + '/realistic.fx.json', 'utf8');
      for (const file of json.match(/(?:textures\/[\w/-]+\.png|meshes\/[\w/-]+\.mesh\.json)/g) ?? []) expected.add('assets/' + file);
    }
    assert.ok(expected.size);
    assert.deepEqual(JSON.parse(result.stdout), [...expected].sort());
  }
  for (const args of [[], ['void', 'extra'], ['?show=void&layers=000']]) {
    const invalid = run(...args);
    assert.equal(invalid.status, 1);
    assert.equal(invalid.stdout, '');
  }
});

test('Vite plugin merges selected assets without overwriting an existing file', t => {
  const dir = mkdtempSync(join(tmpdir(), 'arena vite '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, 'textures.mjs');
  const run = (...inputs) => spawnSync(process.execPath, ['--import', 'tsx', 'scripts/arena-combo.ts', '--vite', file, ...inputs], { encoding: 'utf8' });
  assert.equal(run().status, 1);
  assert.equal(run('Phoenix', '?show=void&layers=000').status, 1);
  const link = 'https://example.invalid/?show=void&layers=010&other=BADINPUT';
  const ok = run(link, 'Phoenix', link, '?fx=aoe%2Fblizzard&style=toon&element=ice');
  assert.equal(ok.status, 0, ok.stderr);
  const source = readFileSync(file, 'utf8');
  assert.match(source, /export default/);
  assert.equal(source.match(/portal_swirl/g)?.length, 1);
  assert.doesNotMatch(source, /BADINPUT|void_tendrils/);
  assert.match(source, /fire/);
  assert.match(source, /frost_flake/);
  assert.match(source, /frost_shard/);
  assert.equal(run('Meteorfall').status, 1);
  assert.equal(readFileSync(file, 'utf8'), source);
});

test('catalogue textures use only exact published ID and style pairs', () => {
  const run = name => spawnSync(process.execPath, ['--import', 'tsx', 'scripts/arena-combo.ts', '--textures', name], { encoding: 'utf8' });
  const result = run('aoe/blizzard/toon');
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), ['assets/textures/toon/frost_flake.png', 'assets/textures/toon/frost_shard.png']);
  // A previously missing style can be authored later. Derive an absent pair from the current catalog.
  const published = new Set(globSync('effects/*/*/*.fx.json').map(path => path.split(sep).join('/').slice('effects/'.length, -'.fx.json'.length)));
  const opposite = [...published].map(k => k.replace(/\/(realistic|toon)$/, (_, style) => style === 'toon' ? '/realistic' : '/toon')).find(k => !published.has(k));
  for (const name of [opposite ?? 'aoe/blizzard/not_published', 'aoe/blizzard/TOON', '../aoe/blizzard/toon', 'aoe/blizzard/*']) {
    const invalid = run(name);
    assert.equal(invalid.status, 1);
    assert.equal(invalid.stdout, '');
  }
});

test('copied catalogue links select exactly the files of their published style', () => {
  const paths = globSync('effects/**/*.fx.json');
  assert.ok(paths.length);
  for (const path of paths) {
    const raw = readFileSync(path, 'utf8');
    const { id, style, elements } = JSON.parse(raw);
    const files = new Set(raw.match(/(?:textures\/[\w/-]+\.png|meshes\/[\w/-]+\.mesh\.json)/g) ?? []);
    for (const element of Object.keys(elements)) {
      const query = '?' + new URLSearchParams({ fx: id, style, element });
      assert.deepEqual(textureSelection(query), files, query);
    }
  }
  const link = '?fx=aoe%2Fblizzard&style=toon&element=ice';
  for (const prefix of ['https://example.invalid/', 'file:///local.html']) {
    assert.deepEqual(textureSelection(prefix + link + '#view'), textureSelection('aoe/blizzard/toon'));
  }
  for (const extra of ['&style=toon', '&fx=aoe%2Fblizzard', '&element=ice', '&show=void', '&layers=101', '&spell=fireball']) {
    assert.equal(textureSelection(link + extra), undefined);
  }
  for (const value of ['constructor', 'unknown', '']) {
    assert.equal(textureSelection(link.replace('element=ice', 'element=' + value)), undefined);
  }
  assert.equal(textureSelection('data:text/plain,' + link), undefined);
  assert.equal(textureSelection('?fx=aoe%2Fblizzard'), undefined);
});

test('TypeScript file exports keep the same executable combo as JS', async t => {
  const { transformSync } = await import('esbuild');
  const dir = mkdtempSync(join(tmpdir(), 'arena ts '));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const run = name => spawnSync(process.execPath, ['--import', 'tsx', 'scripts/arena-combo.ts',
    '?show=void&layers=010', join(dir, name)], { encoding: 'utf8' });
  assert.equal(run('portal.d.ts').status, 1);
  for (const ext of ['ts', 'mts', 'mjs']) {
    const file = 'portal.' + ext;
    const r = run(file);
    assert.equal(r.status, 0, r.stderr);
    const code = readFileSync(join(dir, file), 'utf8');
    assert.equal(code.includes('fx: Fx, at: [number, number, number]'), ext !== 'mjs');
    assert.equal(code.includes("from 'tavlei-fx/game'"), ext !== 'mjs');
    assert.equal(transformSync(code, { loader: 'ts' }).code, transformSync(generateCombo('void', '010')).code);
  }
});

test('registry combines selected definitions, including impacts, without overwriting', t => {
  const dir = mkdtempSync(join(tmpdir(), 'arena-registry-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, 'effects.json');
  const run = (...inputs) => spawnSync(process.execPath, ['--import', 'tsx', 'scripts/arena-combo.ts',
    '--registry', file, ...inputs], { encoding: 'utf8' });
  const meteor = '?show=meteor&layers=10';
  assert.notEqual(run(meteor, '../missing').status, 0);
  assert.throws(() => readFileSync(file), /ENOENT/);
  const ok = run(meteor, '?fx=aoe%2Fblizzard&style=toon&element=ice', meteor, 'aoe/blizzard/toon');
  assert.equal(ok.status, 0, ok.stderr);
  const before = readFileSync(file, 'utf8');
  const data = JSON.parse(before);
  assert.deepEqual(Object.keys(data).sort(), ['aoe/blizzard/toon', 'explosion/large/realistic', 'sky_strike/meteor/realistic']);
  for (const key of Object.keys(data)) assert.deepEqual(data[key], JSON.parse(readFileSync('effects/' + key + '.fx.json', 'utf8')));
  assert.match(run('Phoenix').stderr, /EEXIST/);
  assert.equal(readFileSync(file, 'utf8'), before);
});
