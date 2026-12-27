// Build the editor and its offline player from the same Svelte source.
import { build } from 'esbuild';
import { compile } from 'svelte/compiler';
import { readFileSync, writeFileSync, copyFileSync, globSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const root = 'out/mix',
  src = 'examples/mixer/';
const read = (p) => readFileSync(p, 'utf8');
mkdirSync(root + '/kit', { recursive: true });
const library = globSync('effects/*/*/*.fx.json')
  .sort()
  .map((file) => {
    const fx = JSON.parse(read(file));
    return {
      slug: fx.id + '/' + fx.style,
      element: fx.defaultElement,
      elements: Object.keys(fx.elements),
      duration: fx.duration,
      lifecycle: fx.taxonomy.lifecycle,
    };
  });
writeFileSync(root + '/library.json', JSON.stringify(library));
for (const name of ['index.html', 'app.css']) copyFileSync(src + name, root + '/' + name);
copyFileSync('examples/home/mark.svg', root + '/mark.svg');
const common = {
  bundle: true,
  minify: true,
  target: 'es2022',
  metafile: true,
  legalComments: 'inline',
  conditions: ['browser'],
  alias: { '@tavlei-fx/spec': resolve('runtimes/web/src/spec-shim.ts') },
  plugins: [
    {
      name: 'svelte',
      setup(b) {
        b.onLoad({ filter: /\.svelte$/ }, ({ path }) => {
          const result = compile(read(path), {
            filename: path,
            generate: 'client',
            css: 'injected',
            dev: false,
          });
          if (result.warnings.length) throw Error(result.warnings.map((w) => w.message).join('\n'));
          return { contents: result.js.code, loader: 'js' };
        });
      },
    },
  ],
};
const builds = [
  await build({ ...common, entryPoints: [src + 'editor.js'], format: 'esm', outfile: root + '/editor.js' }),
  await build({
    ...common,
    entryPoints: [src + 'engine.js'],
    external: ['three', 'three.quarks', 'quarks.core'],
    format: 'esm',
    outfile: root + '/kit/engine.js.txt',
  }),
  await build({
    ...common,
    entryPoints: [src + 'mini.js'],
    format: 'iife',
    globalName: 'TavleiMix',
    define: { 'import.meta.url': 'document.baseURI' },
    outfile: root + '/kit/offline.js.txt',
  }),
];
for (const [from, to] of [
  ['Player.svelte', 'Player.svelte'],
  ['mini.js', 'mini.js'],
  ['player.html', 'index.html'],
])
  copyFileSync(src + from, root + '/kit/' + to + '.txt');
copyFileSync('LICENSE', root + '/kit/LICENSE.txt.txt');
copyFileSync('LICENSE', root + '/LICENSE.txt');
const notices = new Map();
for (const b of builds)
  for (const output of Object.values(b.metafile.outputs))
    for (const [path, info] of Object.entries(output.inputs)) {
      if (!info.bytesInOutput || !path.startsWith('node_modules/')) continue;
      const dep = path.match(/^node_modules\/((?:@[^/]+\/)?[^/]+)\//)[1];
      if (notices.has(dep)) continue;
      const file = globSync(
        'node_modules/' + dep + '/{LICENSE,LICENSE.md,license,license.md,LICENSE.txt}',
      )[0];
      if (!file) throw Error('Missing notice for ' + dep);
      notices.set(dep, read(file));
    }
// The vendored fflate module in three/addons has the same license as fflate.
notices.set('fflate', read('node_modules/fflate/LICENSE'));
const content = Array.from(notices.keys())
  .sort()
  .map((name) => name + '\n\n' + notices.get(name))
  .join('\n\n');
writeFileSync(root + '/kit/DEPENDENCIES.txt.txt', content);
writeFileSync(root + '/DEPENDENCIES.txt', content);
console.log(library.length, 'library styles.', [...notices.keys()].join(', '));
