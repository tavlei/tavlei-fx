// Run from the checkout with node --import tsx --test scripts/arena-combo.test.mjs
import { mkdtempSync, writeFileSync, readFileSync, unlinkSync, rmdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { combos, recipes, castCombo } from '../examples/showcase/recipes.ts';
import { generateCombo } from './generate-combo.ts';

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
  t.after(() => { unlinkSync(archive); rmdirSync(dir); });
  for (const [key] of combos) {
    const target = join(dir, key);
    const r = spawnSync(process.execPath, ['--import', 'tsx', 'scripts/arena-starter.ts', key, target, archive], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr);
    const page = readFileSync(join(target, 'index.html'), 'utf8');
    const code = readFileSync(join(target, 'combo.mjs'), 'utf8');
    assert.equal(page.includes('id="stop"'), code.includes('fx.loop('), key);
    for (const file of ['index.html', 'combo.mjs', 'main.js', 'vite.config.js', 'package.json', 'tavlei-fx.tgz']) {
      unlinkSync(join(target, file));
    }
    rmdirSync(target);
  }
});
