import { test } from 'node:test';
import assert from 'node:assert/strict';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { packageRoot, checkMetadata, metadata } from './unity-meta.mjs';

const resources = 'Runtime/Resources/TavleiFx/';
const asset = resources + 'Effects/nova/ring/toon.fx.json';
function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'tavlei-unity-metadata-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const path = (name) => join(root, name);
  for (const name of [
    'package.json',
    'package.json.meta',
    'Runtime.meta',
    'Runtime/Resources.meta',
    resources.slice(0, -1) + '.meta',
  ]) {
    mkdirSync(dirname(path(name)), { recursive: true });
    copyFileSync(join(packageRoot, name), path(name));
  }
  for (const file of [
    asset,
    resources + 'Textures/toon/spark.png',
    resources + 'Textures/flipbooks/fire.png',
  ]) {
    mkdirSync(dirname(path(file)), { recursive: true });
    writeFileSync(path(file), '');
  }
  return { root, path };
}
test('missing resource metadata is deterministic and never replaces a saved GUID', (t) => {
  const { root, path } = fixture(t);
  assert.throws(() => checkMetadata(false, root), /missing .meta/);
  assert.ok(checkMetadata(true, root).created > 0);
  assert.equal(checkMetadata(true, root).created, 0);
  const original = metadata(asset, 'json');
  assert.equal(readFileSync(path(asset + '.meta'), 'utf8'), original);
  const custom = original.replace(/^guid: .+$/m, 'guid: 3bd22c8724535f38d62c39568ae4983e');
  writeFileSync(path(asset + '.meta'), custom);
  assert.equal(checkMetadata(true, root).created, 0);
  assert.equal(readFileSync(path(asset + '.meta'), 'utf8'), custom);
  assert.match(readFileSync(path(resources + 'Textures/flipbooks/fire.png.meta'), 'utf8'), /enableMipMap: 0/);
  assert.match(readFileSync(path(resources + 'Textures/toon/spark.png.meta'), 'utf8'), /enableMipMap: 1/);
});
test('duplicate GUIDs and orphaned importers fail the package check', (t) => {
  const { root, path } = fixture(t);
  checkMetadata(true, root);
  const dir = path(resources + 'Effects/nova.meta');
  copyFileSync(path(resources + 'Effects.meta'), dir);
  assert.throws(() => checkMetadata(false, root), /reused GUID/);
  rmSync(dir);
  checkMetadata(true, root);
  rmSync(path(asset));
  assert.throws(() => checkMetadata(false, root), /Orphan metadata/);
});
