// Use the same authored Switches clips for the website and offline ZIP.
// node scripts/build-gate.mjs out/Tavlei-FX-Switches.zip
import { createHash } from 'node:crypto';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { buildSync } from 'esbuild';
import { unzipSync, zipSync, strToU8 } from 'three/addons/libs/fflate.module.js';
import { switches } from '../examples/gate/switches.mjs';

const prefix = 'Tavlei-FX-Studies/Models/';
const archive = unzipSync(readFileSync(process.argv[2] ?? 'out/Tavlei-FX-Switches.zip'), {
  filter: (file) => file.originalSize < 1500000 && switches.some((s) => file.name === prefix + s.id + '.glb'),
});
const root = 'out/guides/owl-gate';
const project = 'Tavlei-FX-Owl-Gate';
const assets = {},
  inline = {};
const source = (file) => readFileSync('examples/gate/' + file, 'utf8');
function pack(file, bytes) {
  assets[project + '/' + file] = typeof bytes === 'string' ? strToU8(bytes) : bytes;
}
function save(file, bytes) {
  const path = join(root, file);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, bytes);
  if (file !== 'index.html') pack(file, bytes);
}

// Pin the inputs because the text discusses the exact animation timestamps.
const expected = {
  'finch-lever': '934332cf78d6c8db78f93b147f30085d875055219c81dc86a6e85d86a2364e18',
  'lily-plate': 'd156af1ec68496c59dfbd515b305f5e60119824b7bfe38f240f3af56e84d8aa2',
  'sun-mirror': '3b9d26f3562a438ba7fec780995d78ceacf75041cf01e29e929c2a1609ab51b3',
  'owl-door': 'cabda6839f903cc1fac7580770db0d4c2f56d93aa93040ad6234a313a33cd0ee',
};
for (const { id } of switches) {
  const data = archive[prefix + id + '.glb'];
  if (!data || createHash('sha256').update(data).digest('hex') !== expected[id])
    throw Error('Review switch model and timing for ' + id);
  save('models/' + id + '.glb', data);
  inline[id] = Buffer.from(data).toString('base64');
}
const js = buildSync({
  entryPoints: ['examples/gate/main.js'],
  bundle: true,
  minify: true,
  write: false,
  format: 'iife',
  legalComments: 'inline',
  target: 'es2022',
}).outputFiles[0].contents;
save('gate.js', js);
save('gate.css', source('gate.css'));
save('link-switches.mjs', source('link-switches.mjs'));
save('mark.svg', readFileSync('examples/home/mark.svg'));
save('LICENSE.txt', readFileSync('LICENSE'));
save('three-license.txt', readFileSync('node_modules/three/LICENSE'));
save('cover.jpg', readFileSync('docs/media/owl-gate.jpg'));

const code = source('setup.js')
  .trim()
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;');
const html = source('index.html').replace('{{setup}}', () => code);
save('index.html', html);
const site = 'https://tavlei.github.io/tavlei-fx/';
pack(
  'Open.html',
  html
    .replace('<script defer src="gate.js">', '<script src="models.js"></script><script defer src="gate.js">')
    .replaceAll('href="../../', 'href="' + site)
    .replaceAll('href="../', 'href="' + site + 'guides/')
    .replace(
      /<a class="download".*?<\/a>/,
      '<a class="download" href="link-switches.mjs" download>Save helper</a>',
    ),
);
pack('models.js', 'window.gateFiles=' + JSON.stringify(inline) + ';\n');
pack('README.md', source('README.md'));
for (const path of [
  'index.html',
  'main.js',
  'link-switches.mjs',
  'stage.js',
  'gate.css',
  'pool.js',
  'switches.mjs',
  'setup.js',
  'gate.test.mjs',
])
  pack('source/' + path, source(path));
const zip = zipSync(assets, { level: 6, mtime: new Date(2026, 0, 1) });
writeFileSync(join(root, project + '.zip'), zip);
console.log('Owl Gate:', js.length, 'bytes of JS,', zip.length, 'bytes in offline ZIP');
