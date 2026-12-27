// Compile the animated town and stand-alone GLBs from a built gallery.
// node scripts/build-town.mjs out/preview out/town [out/pack.zip]
import { build } from 'esbuild';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { zipSync, strToU8 } from 'three/addons/libs/fflate.module.js';
import { hasDiorama, dioramaRig, makeDiorama, townSets } from '../examples/previews/diorama.mjs';
const source = process.argv[2] ?? 'out/preview',
  output = process.argv[3] ?? 'out/town';
const archive = process.argv[4];
const bytes = (f) => readFileSync(join(source, f));
const json = (f) => JSON.parse(bytes(f));
const rows = json('index.json').filter((row) => hasDiorama(row) && townSets.includes(row.collection));
const files = Object.create(null),
  regions = new Map();
function add(path, data) {
  assert.match(path, /^[a-zA-Z0-9_./-]+$/);
  assert.ok(!path.includes('..') && !path.startsWith('/'));
  files['Tavlei-FX-96-Dioramas/' + path] = typeof data === 'string' ? strToU8(data) : data;
}
function publish(path, data) {
  const dir = join(output, path, '..');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(output, path), data);
  add(path === 'index.html' ? 'Open.html' : path, data);
}
const inventory = [];
for (const row of rows) {
  const { collection, slug, variant } = row;
  assert.match(slug, /^environment_loop\/[a-z0-9_]+\/realistic$/);
  assert.equal(slug.split('/')[1], variant);
  const fx = json('data/' + slug + '.json');
  const { files: paths } = dioramaRig(row, fx);
  const assets = new Map();
  for (const path of paths) {
    const notice = path + '.provenance.json';
    const credit = json('assets/' + notice);
    assert.equal(credit.output_licence, 'CC0-1.0', path);
    assert.equal(credit.ai_generated, false);
    add('Provenance/' + notice, JSON.stringify(credit, null, 2) + '\n');
    assets.set(path, bytes('assets/' + path));
  }
  const model = makeDiorama(row, fx, assets);
  const name = variant.replaceAll('_', '-') + '.glb';
  const file = 'Models/' + collection + '/' + name;
  add(file, model);
  const info = { collection, slug, variant, file, duration: fx.duration, source: row.source, inputs: paths };
  assert.ok(row.source.startsWith('https://github.com/tavlei/tavlei-fx/'));
  inventory.push(info);
  if (!regions.has(collection)) regions.set(collection, []);
  regions.get(collection).push({ ...info, data: Buffer.from(model).toString('base64') });
}
assert.equal(new Set(inventory.map((r) => r.file)).size, 96);
for (const [name, list] of regions) {
  assert.equal(list.length, 24);
  publish(
    'districts/' + name + '.js',
    'window.tavleiTown[' + JSON.stringify(name) + ']=' + JSON.stringify(list) + ';\n',
  );
}
const js = await build({
  entryPoints: ['examples/town/main.js'],
  bundle: true,
  format: 'iife',
  write: false,
  minify: true,
  legalComments: 'inline',
  target: 'es2022',
});
publish('town.js', js.outputFiles[0].contents);
publish('index.html', readFileSync('examples/town/index.html'));
publish('town.css', readFileSync('examples/town/town.css'));
publish('LICENSE.txt', readFileSync('LICENSE'));
publish('three-license.txt', bytes('three-license.txt'));
publish('fflate-license.txt', bytes('fflate-license.txt'));
publish('models.json', JSON.stringify(inventory, null, 2) + '\n');
add('README.md', readFileSync('examples/town/README.md'));
if (archive) writeFileSync(archive, zipSync(files, { level: 6 }), { flag: 'wx' });
console.log(inventory.length, 'animated dioramas in', regions.size, 'districts');
