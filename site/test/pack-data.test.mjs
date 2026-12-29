import { test } from 'vitest';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync, mkdtempSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { packDefinition, packSiteData } from '../../scripts/pack-site-data.mjs';
import { checkFaces, packMesh } from '../../scripts/mesh-json.mjs';

const encode = (obj) => Buffer.from(JSON.stringify(obj, null, 2) + '\n');
const mesh = {
  positions: [0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 1, 0],
  normals: Array.from({ length: 6 }, () => [0, 0, 1]).flat(),
  uvs: [0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1],
  indices: [0, 1, 2, 3, 4, 5],
};
test('definition whitespace changes only outside strings', () => {
  const fx = { label: 'two  spaces\tand "quotes" with \\ slashes', desc: ' 雪  и вода ', speed: 1 };
  const raw = Buffer.from(JSON.stringify(fx, null, 2).replace('"speed": 1', '"speed": -0.0e+1'));
  const bytes = packDefinition(raw);
  assert.ok(bytes.length < raw.length);
  assert.deepEqual(JSON.parse(bytes), JSON.parse(raw));
  assert.ok(bytes.toString().endsWith('-0.0e+1}'));
  assert.strictEqual(packDefinition(bytes), bytes);
  assert.throws(() => packDefinition(Buffer.from('{"open":')));
});

test('shared corners reduce vertex count and retain triangle order', () => {
  const original = encode(mesh),
    packed = packMesh(original, '{}'),
    out = JSON.parse(packed);
  assert.equal(out.positions.length, 12);
  assert.deepEqual(out.indices, [0, 1, 2, 0, 2, 3]);
  checkFaces(mesh, out);
  assert.strictEqual(packMesh(packed, '{}'), packed);
  assert.deepEqual(original, encode(mesh));
  out.indices.reverse();
  assert.throws(() => checkFaces(mesh, out), /corner/);
});
test('a seam or hard edge preserves the full vertex on both sides', () => {
  for (const [field, index] of [
    ['normals', 9],
    ['uvs', 6],
    ['positions', 9],
  ]) {
    const original = structuredClone(mesh);
    original[field][index] = 1e-12;
    const out = JSON.parse(packMesh(encode(original), '{}'));
    assert.equal(out.positions.length, 15);
    checkFaces(original, out);
    out.indices[3] = 0;
    assert.throws(() => checkFaces(original, out), new RegExp(field));
  }
});
test('pins, unknown vertex data and signed zero stay intact. Broken indices fail', () => {
  const signed = Buffer.from(JSON.stringify(mesh).replace('[0,', '[-0,'));
  assert.strictEqual(packMesh(signed, '{}'), signed);
  const metadata = encode({ ...mesh, tangents: [] });
  assert.strictEqual(packMesh(metadata, '{}'), metadata);
  const pinned = encode(mesh);
  assert.strictEqual(packMesh(pinned, '{"sha256":"pinned"}'), pinned);
  for (const indices of [[], [0, 1], [1, 2, 9], [0, 1, 0.5], [0, -1, 2]])
    assert.throws(() => packMesh(encode({ ...mesh, indices }), '{}'), /Invalid mesh/);
  assert.throws(() => packMesh(encode({ ...mesh, uvs: [0, 1] }), '{}'), /Invalid mesh/);
});

test('the web overlay skips every model reference including shared meshes', () => {
  const dir = mkdtempSync(join(tmpdir(), 'tavlei-data-'));
  try {
    const site = join(dir, 'site'),
      dest = join(dir, 'overlay');
    function save(file, bytes) {
      const target = join(site, file);
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, bytes);
    }
    const slugs = ['summon/puff/toon', 'summon/koi_spout/toon'];
    const data = 'catalog/data/summon/puff/toon.json';
    save(data, encode({ id: 'summon/puff', style: 'toon', description: 'Fire  one' }));
    save('preview/index.json', encode(slugs.map((slug) => ({ slug }))));
    const files = ['small', 'shared'];
    function asset(name) {
      return 'meshes/' + name + '.mesh.json';
    }
    for (const slug of slugs) {
      const emitters = (slug === slugs[0] ? files : ['shared']).map((name) => ({
        render: { mode: 'mesh', mesh: { file: asset(name) } },
      }));
      save(
        'preview/data/' + slug + '.json',
        encode({ id: slug.split('/').slice(0, 2).join('/'), style: 'toon', emitters }),
      );
    }
    for (const name of files) {
      save('preview/assets/' + asset(name), encode(mesh));
      save('preview/assets/' + asset(name) + '.provenance.json', '{}');
    }
    const { scanned, changed, saved } = packSiteData(site, dest);
    assert.equal(scanned, 3);
    assert.deepEqual(
      changed.map((x) => x.file),
      [data, 'preview/assets/' + asset('small')],
    );
    assert.ok(!existsSync(join(dest, 'files', 'preview/assets/' + asset('shared'))));
    assert.equal(
      saved,
      changed.reduce((s, r) => s + r.before - r.after, 0),
    );
    const hash = (f) => createHash('sha256').update(readFileSync(f)).digest('hex');
    for (const row of changed) {
      assert.equal(hash(join(site, row.file)), row.source);
      assert.equal(hash(join(dest, 'files', row.file)), row.packed);
    }
    assert.throws(() => packSiteData(site, dest));
    save('preview/index.json', encode([{ slug: '../bad/file' }]));
    assert.throws(() => packSiteData(site, join(dir, 'bad')), /Invalid study/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
