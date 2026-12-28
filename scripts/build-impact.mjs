// Publish a static article. Bundle only the demonstrated FXIR and the runtime.
import { build } from 'esbuild';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { assetsFor } from './fx-assets.mjs';
import { arrival, shots, snippet } from '../examples/impact/story.mjs';

const root = 'out/guides/projectile-impact/',
  src = 'examples/impact/';
mkdirSync(root, { recursive: true });
const defs = {};
for (const shot of shots) {
  for (const ref of [shot.flight, shot.burst]) {
    const [id, element] = ref.split(':');
    const key = id + '/toon',
      fx = JSON.parse(readFileSync('effects/' + key + '.fx.json', 'utf8'));
    if (fx.style !== 'toon' || fx.id !== id || !Object.hasOwn(fx.elements, element) || assetsFor(fx).length)
      throw Error('Review example setup and texture delivery for ' + key);
    if (ref === shot.flight) arrival(shot, fx);
    defs[key] = fx;
  }
}
const escape = (source) => source.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
writeFileSync(
  root + 'index.html',
  readFileSync(src + 'index.html', 'utf8')
    .replace('{{three}}', escape(snippet(shots[0], 'three')))
    .replace('{{unity}}', escape(snippet(shots[0], 'unity'))),
);
copyFileSync(src + 'guide.css', root + 'guide.css');
copyFileSync('examples/home/mark.svg', root + 'mark.svg');
copyFileSync('LICENSE', root + 'LICENSE.txt');
for (const pkg of ['three', 'quarks.core', 'three.quarks', 'zod'])
  copyFileSync('node_modules/' + pkg + '/LICENSE', root + pkg + '-license.txt');
if (existsSync('docs/media/impact.jpg')) copyFileSync('docs/media/impact.jpg', root + 'cover.jpg');
const result = await build({
  entryPoints: [src + 'main.js'],
  outfile: root + 'guide.js',
  bundle: true,
  minify: true,
  legalComments: 'inline',
  target: 'es2022',
  format: 'esm',
  metafile: true,
  alias: {
    '@tavlei-fx/spec': resolve('runtimes/web/src/spec-shim.ts'),
    'tavlei-fx/game': resolve('runtimes/web/src/game.ts'),
  },
  plugins: [
    {
      name: 'lesson',
      setup(b) {
        b.onResolve({ filter: /^lesson:effects$/ }, () => ({ path: 'effects.json', namespace: 'impact' }));
        b.onLoad({ filter: /.*/, namespace: 'impact' }, () => ({
          loader: 'json',
          contents: JSON.stringify(defs),
        }));
      },
    },
  ],
});
const bytes = result.metafile.outputs[root + 'guide.js'].bytes;
if (bytes > 2950000) throw Error('Check bundle tree shaking: ' + bytes);
console.log('Built ' + Object.keys(defs).length + ' effects in ' + bytes + ' bytes.');
