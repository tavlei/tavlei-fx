// Reuse the reviewed GLB bytes directly from the Landmarks preview kit.
// Optional second argument writes a self-contained offline lesson.
import { buildSync } from 'esbuild';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { unzipSync, zipSync, strToU8 } from 'three/addons/libs/fflate.module.js';
import { models } from '../examples/break/pose.mjs';

const input = process.argv[2] ?? 'out/Tavlei-FX-Landmarks.zip';
const output = process.argv[3];
const root = 'out/guides/model-break';
const source = (file) => readFileSync('examples/break/' + file, 'utf8');
const bytes = unzipSync(readFileSync(input), {
  filter: (entry) =>
    /^Tavlei-FX-Studies\/Models\/[a-z-]+\.glb$/.test(entry.name) && entry.originalSize < 2000000,
});
const portable = {},
  values = {};
function pack(name, data) {
  portable['Tavlei-FX-Model-Break/' + name] = typeof data === 'string' ? strToU8(data) : data;
}
function save(name, data) {
  const path = join(root, name);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, data);
  if (name !== 'index.html') pack(name, data);
}
for (const model of models) {
  const path = 'Models/' + model.id + '.glb';
  const buffer = bytes['Tavlei-FX-Studies/' + path];
  if (!buffer || Buffer.from(buffer.subarray(0, 4)).toString() !== 'glTF')
    throw Error('Missing model ' + path);
  const length = new DataView(buffer.buffer, buffer.byteOffset).getUint32(12, true);
  const gltf = JSON.parse(Buffer.from(buffer.subarray(20, 20 + length)).toString());
  if (
    gltf.animations.map((a) => a.name).join(',') !== 'Build,Idle,Break' ||
    gltf.nodes.every((n) => n.name !== model.part) ||
    gltf.buffers.some((b) => b.uri) ||
    gltf.images.some((image) => image.uri)
  )
    throw Error('Unexpected GLB contents ' + path);
  save(path, buffer);
  if (output) values[model.id] = Buffer.from(buffer).toString('base64');
}
const result = buildSync({
  entryPoints: ['examples/break/main.js'],
  bundle: true,
  write: false,
  minify: true,
  legalComments: 'inline',
  format: 'iife',
  target: 'es2022',
});
const js = result.outputFiles[0].contents;
if (js.length > 900000) throw Error('Check bundle size');
save('main.js', js);
save('guide.css', source('guide.css'));
save('shatter.mjs', source('shatter.mjs'));
save('mark.svg', readFileSync('examples/home/mark.svg'));
save('LICENSE.txt', readFileSync('LICENSE'));
save('three-license.txt', readFileSync('node_modules/three/LICENSE'));
if (existsSync('docs/media/model-break.jpg')) save('cover.jpg', readFileSync('docs/media/model-break.jpg'));
const code = source('shatter.mjs').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const html = source('index.html').replace('<!-- shatter -->', () => code.trim());
save('index.html', html);
if (output) {
  const site = 'https://tavlei.github.io/tavlei-fx/';
  const open = html
    .replaceAll('href="../../', 'href="' + site)
    .replaceAll('href="../', 'href="' + site + 'guides/')
    .replace('<script defer src="main.js">', '<script src="inline.js"></script><script defer src="main.js">');
  pack('Open.html', open);
  pack('inline.js', 'window.landmarkData = ' + JSON.stringify(values) + ';\n');
  pack('README.md', source('README.md'));
  for (const name of ['index.html', 'main.js', 'pose.mjs', 'stage.js', 'shatter.mjs', 'guide.css'])
    pack('Source/' + name, source(name));
  writeFileSync(output, zipSync(portable, { level: 6, mtime: new Date(2026, 0, 1) }), { flag: 'wx' });
}
console.log('Wrote', models.length, 'models and', js.length, 'bytes of JS to', root);
