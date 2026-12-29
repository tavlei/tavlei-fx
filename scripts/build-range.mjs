// node scripts/build-range.mjs out/Tavlei-FX-Sentries.zip out/Tavlei-FX-Patrol.zip
import { createHash } from 'node:crypto';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { buildSync } from 'esbuild';
import { unzipSync, zipSync, strToU8 } from 'three/addons/libs/fflate.module.js';
import { towers, targets, snippet } from '../examples/range/range.mjs';

const root = 'out/guides/lead-shot';
const project = 'Tavlei-FX-Lead-Shot';
const prefix = 'Tavlei-FX-Studies/Models/';
const source = (file) => readFileSync('examples/range/' + file, 'utf8');
const assets = {},
  inline = {};
function pack(file, bytes) {
  assets[project + '/' + file] = typeof bytes === 'string' ? strToU8(bytes) : bytes;
}
function save(file, bytes) {
  const path = join(root, file);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, bytes);
  if (file !== 'index.html') pack(file, bytes);
}

// The timing exercise depends on these exact models, clips and events.
const expected = {
  'koi-spout': 'b5a8fb4ea1db721df3382eb532bb6ff6e9ef6da3d69c313da25e93714d4be233',
  'acorn-sling': 'd686a4ae2be2c14016d3eaf6471a02dbcd03f33b2c09e3fe390479c8ae4d2a85',
  'prism-spire': 'b4fe5c80e06c7702e79596d75556a4a907f8aeed69851e19d3b77113215a015d',
  'storm-belfry': '04ce0c99b434e99bdd74854212f18d29afb4bf31194b9cb1e822b3fcd71081c2',
  'clack-crab': '427cae6557f45708c61850ef02a16ec1b0cd23698c444c6a8a28211df3858097',
  'puffer-blimp': '8181e04081cc0260c1708e41b28e9941457e9863a59898183c5955be5fc2cff3',
  'spring-ram': '80694ac3ed62a141e7145ee34f710001962fe96991d6a53b5428f069f3def181',
  'copper-snail': '6aba025dfcb8f470019316938d183719a880ff68cf641c7550394fb3f97b579d',
};
for (const [name, inputs, position] of [
  ['Sentries', towers, 2],
  ['Patrol', targets, 3],
]) {
  const file = process.argv[position] ?? 'out/Tavlei-FX-' + name + '.zip';
  const archive = unzipSync(readFileSync(file), {
    filter: (f) => f.originalSize < 1500000 && inputs.some(([id]) => f.name === prefix + id + '.glb'),
  });
  for (const [id] of inputs) {
    const data = archive[prefix + id + '.glb'];
    if (!data || createHash('sha256').update(data).digest('hex') !== expected[id])
      throw Error('Review model and timing for ' + id);
    save('models/' + id + '.glb', data);
    inline[id] = Buffer.from(data).toString('base64');
  }
}
const js = buildSync({
  entryPoints: ['examples/range/main.js'],
  bundle: true,
  minify: true,
  write: false,
  format: 'iife',
  legalComments: 'inline',
  target: 'es2022',
}).outputFiles[0].contents;
save('lead.js', js);
for (const file of ['range.css', 'plan-shot.mjs', 'range.mjs']) save(file, source(file));
save('mark.svg', readFileSync('examples/home/mark.svg'));
save('LICENSE.txt', readFileSync('LICENSE'));
save('three-license.txt', readFileSync('node_modules/three/LICENSE'));
save('cover.jpg', readFileSync('docs/media/lead-shot.jpg'));
const code = snippet({ tower: 0, target: 0, lead: true, flight: 0.72 });
pack('shot-example.mjs', code + '\n');
const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const html = source('index.html').replace('{{setup}}', () => escape(code));
save('index.html', html);
const site = 'https://tavlei.github.io/tavlei-fx/';
const player = html
  .replaceAll('href="../../', 'href="' + site)
  .replaceAll('href="../', 'href="' + site + 'guides/')
  .replace(
    /<a class="download".*?<\/a>/,
    '<a class="download" href="shot-example.mjs" download data-ru="Исходный пример кода">Default starter code</a>',
  );
pack(
  'Open.html',
  player.replace(
    '<script defer src="lead.js">',
    '<script src="models.js"></script><script defer src="lead.js">',
  ),
);
pack('models.js', 'window.rangeFiles=' + JSON.stringify(inline) + ';\n');
pack('index.html', player.replace('<script defer src="lead.js">', '<script type="module" src="./main.js">'));
for (const file of ['main.js', 'stage.js', 'valley.mjs', 'art.mjs', 'range.test.mjs', 'README.md'])
  pack(file, source(file));
const version = (pkg) => JSON.parse(readFileSync('node_modules/' + pkg + '/package.json', 'utf8')).version;
pack(
  'package.json',
  JSON.stringify(
    {
      name: 'tavlei-fx-lead-shot',
      private: true,
      type: 'module',
      license: 'MIT',
      scripts: {
        dev: 'vite',
        test: 'node --test range.test.mjs',
        build: 'vite build --base=./ && node copy-assets.mjs',
        preview: 'vite preview',
      },
      dependencies: { three: version('three') },
      devDependencies: { vite: version('vite') },
    },
    null,
    2,
  ) + '\n',
);
pack(
  'copy-assets.mjs',
  [
    "import { cpSync } from 'node:fs';",
    "for (const file of ['models', 'shot-example.mjs', 'plan-shot.mjs', 'range.mjs', 'LICENSE.txt', 'three-license.txt']) {",
    "  cpSync(file, 'dist/' + file, { recursive: true });",
    '}',
    '',
  ].join('\n'),
);
const zip = zipSync(assets, { level: 6, mtime: new Date(2026, 0, 1) });
writeFileSync(join(root, project + '.zip'), zip);
console.log('Lead shot', js.length, 'bytes of JS,', zip.length, 'bytes in offline ZIP');
