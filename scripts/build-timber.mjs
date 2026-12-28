// This lesson uses unmodified models from a review archive. The shipping
// runtime and catalog do not take a dependency on the study branch.
import { buildSync } from 'esbuild';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { unzipSync, zipSync, strToU8 } from 'three/addons/libs/fflate.module.js';
import { names, cueTimes } from '../examples/timber/timing.mjs';

const input = process.argv[2] ?? 'out/Tavlei-FX-Woodcut.zip';
const output = process.argv[3];
const root = 'out/guides/tree-fall';
const media = 'docs/media/timber/';
const src = (file) => readFileSync('examples/timber/' + file, 'utf8');
const files = unzipSync(readFileSync(input), {
  filter: (e) => /^Tavlei-FX-Studies\/Models\/[a-z]+\.glb$/.test(e.name) && e.originalSize < 1500000,
});
const bundle = {},
  inline = {};
function pack(file, bytes) {
  bundle['Tree-Fall/' + file] = typeof bytes === 'string' ? strToU8(bytes) : bytes;
}
function save(file, bytes) {
  const dest = join(root, file);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, bytes);
  if (file !== 'index.html') pack(file, bytes);
}
for (const name of names) {
  const path = 'Models/' + name + '.glb';
  const bytes = Buffer.from(files['Tavlei-FX-Studies/' + path] ?? []);
  if (bytes.toString('ascii', 0, 4) !== 'glTF' || bytes.readUInt32LE(8) !== bytes.length) throw Error(path);
  const doc = JSON.parse(bytes.toString('utf8', 20, 20 + bytes.readUInt32LE(12)));
  cueTimes(doc);
  if (
    doc.asset.extras.effects[0] !== 'death/' + name + '_fall/toon' ||
    doc.images.some((a) => a.uri) ||
    doc.buffers.some((a) => a.uri)
  )
    throw Error('Expected an embedded Woodcut model');
  save(path, bytes);
  if (output) inline[name] = bytes.toString('base64');
}
const result = buildSync({
  entryPoints: ['examples/timber/main.js'],
  bundle: true,
  write: false,
  minify: true,
  legalComments: 'inline',
  target: 'es2022',
  format: 'iife',
});
const js = result.outputFiles[0].contents;
if (js.length > 950000) throw Error('Check bundle size');
save('main.js', js);
save('fell.mjs', src('fell.mjs'));
save('grove.css', src('grove.css'));
save('mark.svg', readFileSync('examples/home/mark.svg'));
save('LICENSE.txt', readFileSync('LICENSE'));
save('three-license.txt', readFileSync('node_modules/three/LICENSE'));
for (const file of ['cover.jpg', ...names.map((n) => n + '.png')]) save(file, readFileSync(media + file));
const buttons = names
  .map(
    (n) =>
      '<button type="button" data-tree="' +
      n +
      '" aria-pressed="false"><img src="' +
      n +
      '.png" alt="" width="160" height="144">' +
      n[0].toUpperCase() +
      n.slice(1) +
      '</button>',
  )
  .join('');
const code = src('fell.mjs').trim().replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const html = src('index.html')
  .replace('<!-- function -->', () => code)
  .replace('<!-- trees -->', buttons);
save('index.html', html);
if (output) {
  const base = 'https://tavlei.github.io/tavlei-fx/';
  const open = html
    .replaceAll('href="../../', 'href="' + base)
    .replaceAll('href="../', 'href="' + base + 'guides/')
    .replace('<script defer src="main.js">', '<script src="models.js"></script><script defer src="main.js">');
  pack('Open.html', open);
  pack('models.js', 'window.woodland=' + JSON.stringify(inline) + ';\n');
  pack('README.md', src('README.md'));
  for (const file of [
    'index.html',
    'main.js',
    'stage.js',
    'timing.mjs',
    'clearing.js',
    'fell.mjs',
    'grove.css',
  ])
    pack('Source/' + file, src(file));
  writeFileSync(output, zipSync(bundle, { level: 6, mtime: new Date(2026, 0, 1) }), { flag: 'wx' });
}
console.log('Built four trees and', js.length, 'bytes of JavaScript at', root);
