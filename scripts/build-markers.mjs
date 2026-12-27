// The 4x4 icons are existing source atlases. Export their loop, omitting
// the transition into and out of the 3D scene.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import assert from 'node:assert/strict';
import { PNG } from 'pngjs';
import { zipSync } from 'three/addons/libs/fflate.module.js';
import { gridInfo } from '../examples/mixer/atlas.mjs';
const preview = resolve(process.argv[2] ?? 'out/preview');
const out = resolve(process.argv[3] ?? 'out/sprites/markers');
const json = (p) => JSON.parse(readFileSync(join(preview, p), 'utf8'));
const rows = json('index.json').filter((r) => r.collection === 'Signposts' && r.role === 'world_ui');
assert.equal(rows.length, 24);
const records = [];
const archive = {};
function put(path, content) {
  const bytes = Buffer.from(content);
  mkdirSync(resolve(out, path, '..'), { recursive: true });
  writeFileSync(join(out, path), bytes);
  archive['Tavlei-FX-Markers/' + path] = path.endsWith('.png') ? [bytes, { level: 0 }] : bytes;
}
const css = [
  `.tavlei-marker {
  display: inline-block;
  width: 96px;
  aspect-ratio: 1;
  background-size: 400% 400%;
  background-repeat: no-repeat;
  animation: tavlei-frame var(--loop) steps(1, end) infinite;
}
@media (prefers-reduced-motion: reduce) {
  .tavlei-marker { animation-play-state: paused; }
}
@keyframes tavlei-frame {`,
];
for (let i = 0; i < 16; i++) {
  const x = ((i % 4) * 100) / 3,
    y = (Math.floor(i / 4) * 100) / 3;
  css.push('  ' + i * 6.25 + '% { background-position: ' + x + '% ' + y + '%; }');
}
css.push('}');
for (const row of rows) {
  const id = row.variant.replaceAll('_', '-');
  assert.match(row.slug, /^world_ui\/[a-z_]+\/realistic$/);
  assert.match(id, /^[a-z-]+$/);
  const fx = json('data/' + row.slug + '.json');
  const badge = fx.emitters.find((e) => e.id === 'badge');
  const loop = fx.phases.find((p) => p.name === 'loop');
  const ms = Math.round((loop.end - loop.start) * 1000);
  assert.ok(ms > 0 && Math.abs(ms / 1000 - badge.lifetime) < 0.001);
  const { rows: h, cols: w, mode, cycles } = badge.textureSheet;
  assert.deepEqual([w, h, mode, cycles], [4, 4, 'lifetime', 1]);
  const path = badge.render.texture.file;
  assert.match(path, /^textures\/procedural\/signpost_[a-z_]+\.png$/);
  const bytes = readFileSync(join(preview, 'assets', path));
  const png = PNG.sync.read(bytes);
  assert.equal(png.width, 768);
  assert.equal(png.height, 768);
  const atlas = gridInfo(4, 192, ms / 1000);
  const folder = id + '/';
  put(folder + 'effect.png', bytes);
  put(folder + 'effect.json', JSON.stringify(atlas, null, 2) + '\n');
  const name = id.replaceAll('-', ' ');
  records.push({
    id,
    title: name[0].toUpperCase() + name.slice(1),
    ms,
    source: row.source,
    slug: row.slug,
    description: row.description,
  });
  css.push(
    '.tavlei-' + id + ' { --loop: ' + ms + 'ms; background-image: url("./' + folder + 'effect.png"); }',
  );
}
assert.equal(new Set(records.map((r) => r.id)).size, records.length);
records.sort((a, b) => (a.id < b.id ? -1 : 1));
put('markers.css', css.join('\n') + '\n');
put('index.json', JSON.stringify(records, null, 2) + '\n');
put('items.js', 'window.tavleiMarkers = ' + JSON.stringify(records).replaceAll('<', '\\u003c') + ';\n');
for (const file of ['index.html', 'board.css', 'board.js', 'README.md'])
  put(file, readFileSync('examples/markers/' + file));
put('mark.svg', readFileSync('examples/home/mark.svg'));
put('LICENSE.txt', readFileSync('LICENSE'));
writeFileSync(resolve(process.argv[4] ?? 'out/Tavlei-FX-24-Markers.zip'), zipSync(archive, { level: 6 }));
console.log(records.length, 'markers exported,', records.length * 16, 'transparent frames.');
