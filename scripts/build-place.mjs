// Build out/place next to the public catalog/ and guides/ trees.
// node scripts/build-place.mjs
import { buildSync } from 'esbuild';
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const output = 'out/place';
mkdirSync(output, { recursive: true });
for (const file of ['index.html', 'place.css']) copyFileSync('examples/place/' + file, output + '/' + file);
copyFileSync('examples/home/mark.svg', output + '/mark.svg');
copyFileSync('LICENSE', output + '/LICENSE.txt');
if (existsSync('docs/media/place.jpg')) copyFileSync('docs/media/place.jpg', output + '/cover.jpg');
for (const pkg of ['three', 'three.quarks', 'quarks.core', 'zod']) {
  copyFileSync('node_modules/' + pkg + '/LICENSE', output + '/' + pkg + '-license.txt');
}
buildSync({
  entryPoints: ['examples/place/main.js'],
  outfile: output + '/place.js',
  format: 'esm',
  bundle: true,
  legalComments: 'inline',
  minify: true,
  target: 'es2022',
  alias: { '@tavlei-fx/spec': resolve('runtimes/web/src/spec-shim.ts') },
});
const size = readFileSync(output + '/place.js').length;
if (size > 2200000) throw Error('Unexpected dependencies in placement tool');
console.log('Placement bundle', size, 'bytes');
