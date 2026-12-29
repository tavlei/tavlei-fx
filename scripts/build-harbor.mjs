// node scripts/build-harbor.mjs [out/arena-pages]
// The Pages tree is only read. Review and pin new versions before changing
// a model. Fire timings, world coordinates and named sockets depend on it.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { gunzipSync, gzipSync } from 'node:zlib';
import { build, buildSync } from 'esbuild';
import { strToU8, unzipSync, zipSync } from 'three/addons/libs/fflate.module.js';
import { assetsFor } from './fx-assets.mjs';
import { towers, toys } from '../examples/harbor/harbor.mjs';
import { cues } from '../examples/harbor/cues.mjs';

const input = process.argv[2] ?? 'out/arena-pages';
const source = (name) => readFileSync('examples/harbor/' + name, 'utf8');
const root = 'out/harbor',
  project = 'Tavlei-FX-Harbor';
const files = {},
  compressed = {};
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
mkdirSync(root, { recursive: true });
function pack(name, data) {
  const key = project + '/' + name;
  assert(!Object.hasOwn(files, key), key);
  files[key] = typeof data === 'string' ? strToU8(data) : data;
}
function save(name, data) {
  writeFileSync(join(root, name), data);
}
const expected = {
  'koi-spout': 'b5a8fb4ea1db721df3382eb532bb6ff6e9ef6da3d69c313da25e93714d4be233',
  'prism-spire': 'b4fe5c80e06c7702e79596d75556a4a907f8aeed69851e19d3b77113215a015d',
  'storm-belfry': '04ce0c99b434e99bdd74854212f18d29afb4bf31194b9cb1e822b3fcd71081c2',
  'clack-crab': '427cae6557f45708c61850ef02a16ec1b0cd23698c444c6a8a28211df3858097',
  'puffer-blimp': '8181e04081cc0260c1708e41b28e9941457e9863a59898183c5955be5fc2cff3',
  'spring-ram': '80694ac3ed62a141e7145ee34f710001962fe96991d6a53b5428f069f3def181',
  'copper-snail': '6aba025dfcb8f470019316938d183719a880ff68cf641c7550394fb3f97b579d',
  'harbor-beacon': '48d1c93a5dcd5b8669f4a65f74a604118937d56f8f73f64ba177d767030a3c8b',
};
function model(id, gz) {
  const data = gunzipSync(gz, { maxOutputLength: 1500000 });
  assert.equal(sha(data), expected[id], id);
  compressed[id] = Buffer.from(gz).toString('base64');
  pack('public/models/' + id + '.glb', data);
}
for (const { id } of [...towers, ...Object.values(toys)]) {
  model(id, readFileSync(join(input, 'models/glb/tavlei-' + id + '.glb.gz')));
}
const key = 'Tavlei-FX-Studies/Models/harbor-beacon.glb';
const archive = readFileSync(join(input, 'preview/Tavlei-FX-Upgrades.zip'));
const beacon = unzipSync(archive, { filter: (f) => f.name === key && f.originalSize < 1500000 })[key];
model('harbor-beacon', gzipSync(beacon, { level: 9 }));

const definitions = {};
for (const ref of Object.values(cues).flat()) {
  const [id, element] = ref.split(':');
  const key = id + '/toon';
  const fx = JSON.parse(readFileSync('effects/' + key + '.fx.json', 'utf8'));
  assert(Object.hasOwn(fx.elements, element), ref);
  assert.equal(fx.id, id);
  assert.deepEqual(assetsFor(fx), [], id + ' needs files');
  definitions[key] = fx;
}
const data = (models) =>
  'export const models=' +
  JSON.stringify(models) +
  ';\nexport const effects=' +
  JSON.stringify(definitions) +
  ';\n';
const options = {
  bundle: true,
  target: 'es2022',
  legalComments: 'inline',
  write: false,
  minify: true,
  alias: {
    'tavlei-fx/game': resolve('runtimes/web/src/game.ts'),
    '@tavlei-fx/spec': resolve('runtimes/web/src/spec-shim.ts'),
  },
};
const result = await build({
  ...options,
  entryPoints: ['examples/harbor/main.js'],
  format: 'iife',
  // All of our textures are procedural. No relative network assets.
  define: { 'import.meta.url': 'document.baseURI' },
  plugins: [
    {
      name: 'harbor-assets',
      setup(b) {
        b.onResolve({ filter: /^\.\/pack\.mjs$/ }, () => ({ path: 'pack', namespace: 'harbor' }));
        b.onLoad({ filter: /.*/, namespace: 'harbor' }, () => ({ contents: data(compressed), loader: 'js' }));
      },
    },
  ],
});
const js = result.outputFiles[0].text;
assert(js.length < 5000000, 'Unexpected assets in game');
save('harbor.js', js);
const css = source('harbor.css'),
  html = source('index.html');
save('harbor.css', css);
save('index.html', html);
const mark = readFileSync('examples/home/mark.svg');
save('mark.svg', mark);
pack('public/mark.svg', mark);
if (existsSync('docs/media/harbor.jpg')) save('cover.jpg', readFileSync('docs/media/harbor.jpg'));
const notices = [];
for (const name of ['three', 'fflate', 'three.quarks', 'quarks.core', 'zod', 'tavlei-fx']) {
  const notice = readFileSync(name === 'tavlei-fx' ? 'LICENSE' : 'node_modules/' + name + '/LICENSE');
  const path = name === 'tavlei-fx' ? 'LICENSE.txt' : name + '-license.txt';
  save(path, notice);
  pack('public/' + path, notice);
  notices.push(name + '\n' + notice.toString());
}
const script = '<script defer src="harbor.js"></script>';
assert(html.includes(script));
const local = html
  .replaceAll('href="../', 'href="https://tavlei.github.io/tavlei-fx/')
  .replaceAll(
    'href="Tavlei-FX-Harbor.zip"',
    'href="https://tavlei.github.io/tavlei-fx/harbor/Tavlei-FX-Harbor.zip"',
  );
const credits = notices.join('\n\n').replaceAll('&', '&amp;').replaceAll('<', '&lt;');
const offline = local
  .replace('</body>', () => '<pre hidden id="licenses">' + credits + '</pre></body>')
  .replace('<link rel="stylesheet" href="harbor.css">', () => '<style>' + css + '</style>')
  .replace('href="mark.svg"', 'href="data:image/svg+xml;base64,' + mark.toString('base64') + '"')
  .replace(script, () => '<script>' + js.replace(/<\/script/gi, '<\\/script') + '</script>');
pack('Play.html', offline);
// For HTML5 hosts that require a root index and no build step.
const html5 = zipSync({ 'index.html': strToU8(offline) }, { level: 6, mtime: new Date(2026, 0, 1) });
save(project + '-HTML5.zip', html5);
save(project + '-HTML5.zip.sha256', sha(html5) + '  ' + project + '-HTML5.zip\n');
pack('index.html', local.replace(script, '<script type="module" src="./main.js"></script>'));
pack('harbor.css', css);
pack('pack.mjs', data({}));
for (const file of [
  'main.js',
  'stage.js',
  'motion.mjs',
  'signals.mjs',
  'cues.mjs',
  'islands.mjs',
  'harbor.mjs',
  'harbor.test.mjs',
  'labels.mjs',
  'README.md',
]) {
  pack(file, source(file).replaceAll("'tavlei-fx/game'", "'./runtime.mjs'"));
}
// Only the two engine functions used here. The editable project resolves
// three.js via npm so game and runtime share one set of Three types.
const runtime = buildSync({
  ...options,
  format: 'esm',
  external: ['three', 'three/*'],
  stdin: {
    contents: "export {createFxWithRegistry,createRegistry} from 'tavlei-fx/game';",
    resolveDir: resolve('.'),
  },
}).outputFiles[0].contents;
pack('runtime.mjs', runtime);
const version = (name) => JSON.parse(readFileSync('node_modules/' + name + '/package.json', 'utf8')).version;
pack(
  'package.json',
  JSON.stringify(
    {
      name: 'tavlei-fx-harbor',
      private: true,
      type: 'module',
      license: 'MIT',
      scripts: {
        dev: 'vite',
        test: 'node --test harbor.test.mjs',
        build: 'vite build --base=./',
        preview: 'vite preview',
      },
      dependencies: { three: version('three') },
      devDependencies: { vite: version('vite') },
    },
    null,
    2,
  ) + '\n',
);
const zip = zipSync(files, { level: 6, mtime: new Date(2026, 0, 1) });
save(project + '.zip', zip);
save(project + '.zip.sha256', sha(zip) + '  ' + project + '.zip\n');
console.log(
  'Harbor',
  Object.keys(compressed).length,
  'models,',
  Object.keys(definitions).length,
  'effects,',
  js.length,
  'bytes JS,',
  zip.length,
  'bytes offline ZIP',
);
