// A static gallery without ESM imports can run under file:// and GitHub Pages.
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { PNG } from 'pngjs';
import { zipSync } from 'three/addons/libs/fflate.module.js';
const out = process.argv[2] ?? 'out/sprites',
  pack = process.argv[3] ?? 'out/Tavlei-FX-96-Sprites.zip';
const bytes = (path) => readFileSync(join(out, path));
const json = (path) => JSON.parse(bytes(path));
const list = json('index.json');
assert.equal(list.length, 96);
assert.equal(new Set(list.map((r) => r.name)).size, list.length);
assert.equal(new Set(list.map((r) => r.title)).size, list.length);
const groups = new Set(list.map((r) => r.group));
assert.equal(groups.size, 16);
for (const group of groups) assert.equal(list.filter((r) => r.group === group).length, 6);
const archive = {};
const include = (path) => {
  const data = bytes(path);
  archive['Tavlei-FX-Sprites/' + path] = path.endsWith('.png') ? [data, { level: 0 }] : data;
};
for (const entry of list) {
  const path = 'sheets/' + entry.name + '/';
  assert.match(entry.name, /^[a-z0-9-]+$/);
  const atlas = json(path + 'effect.json');
  const png = PNG.sync.read(bytes(path + 'effect.png'));
  assert.equal(png.width, 1536);
  assert.equal(png.height, 1536);
  assert.equal(atlas.animations.effect.length, 36);
  assert.equal(atlas.meta.image, 'effect.png');
  let weight = 0,
    ms = 0;
  for (let i = 0; i < 36; i++) {
    const data = atlas.frames[atlas.animations.effect[i]];
    const x = 256 * (i % 6),
      y = 256 * Math.floor(i / 6);
    assert.deepEqual(data.frame, { x, y, w: 256, h: 256 });
    ms += data.duration;
    let visible = 0;
    for (let v = 0; v < 256; v += 2)
      for (let u = 0; u < 256; u += 2) {
        const k = 4 * ((y + v) * 1536 + x + u);
        if (png.data[k + 3] > 38)
          visible += png.data[k + 3] + 0.5 * (png.data[k] + png.data[k + 1] + png.data[k + 2]);
      }
    if (visible > weight) {
      weight = visible;
      entry.still = i;
    }
  }
  assert.ok(weight > 0);
  assert.equal(ms, Math.round(entry.duration * 1000));
  for (const file of ['effect.png', 'effect.json', 'README.md', 'poster.png', 'Preview.html'])
    include(path + file);
}
writeFileSync(
  join(out, 'entries.js'),
  'window.tavleiSprites=' + JSON.stringify(list).replaceAll('<', '\\u003c') + ';\n',
);
for (const file of [
  'index.html',
  'sprites.css',
  'gallery.js',
  'valley.js',
  'README.md',
  'pixi.html',
  'pixi-demo.mjs',
])
  copyFileSync(join('examples/sprites', file), join(out, file));
copyFileSync('examples/home/mark.svg', join(out, 'mark.svg'));
copyFileSync(join(out, 'index.html'), join(out, 'Open.html'));
const pkg = {
  name: 'tavlei-fx-sprites',
  version: '0.1.0',
  private: true,
  type: 'module',
  scripts: { dev: 'vite' },
  dependencies: { 'pixi.js': '8.24.0' },
  devDependencies: { vite: '8.4.1' },
};
writeFileSync(join(out, 'package.json'), JSON.stringify(pkg, null, 2) + '\n');
for (const path of [
  'Open.html',
  'sprites.css',
  'gallery.js',
  'valley.js',
  'entries.js',
  'mark.svg',
  'README.md',
  'LICENSE.txt',
  'DEPENDENCIES.txt',
  'pixi.mjs',
  'pixi.html',
  'pixi-demo.mjs',
  'package.json',
  'index.json',
])
  include(path);
writeFileSync(pack, zipSync(archive, { level: 5 }));
console.log(
  'Tavlei FX',
  list.length,
  'sheets,',
  list.length * 36,
  'frames with exact frame timings.',
  Object.keys(archive).length,
  'files.',
);
