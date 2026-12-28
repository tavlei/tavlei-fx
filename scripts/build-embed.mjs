// Publish out/embed/ next to the existing catalog/ and preview/ directories.
import { buildSync } from 'esbuild';
import { copyFileSync, globSync, mkdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const outdir = 'out/embed';
mkdirSync(outdir, { recursive: true });
copyFileSync('examples/embed/index.html', outdir + '/index.html');
copyFileSync('LICENSE', outdir + '/LICENSE.txt');
for (const pkg of ['three', 'quarks.core', 'three.quarks']) {
  copyFileSync('node_modules/' + pkg + '/LICENSE', outdir + '/' + pkg + '-license.txt');
}
copyFileSync('node_modules/zod/LICENSE', outdir + '/zod-license.txt');
// Bundle the allowlist so a paused embed can fetch its one image
// without requesting a definition, a search index, or a WebGL scene.
const alternateStills = [];
for (const path of globSync('effects/*/*/*.fx.json').sort()) {
  const fx = JSON.parse(readFileSync(path, 'utf8'));
  for (const el of Object.keys(fx.elements))
    if (el !== fx.defaultElement) alternateStills.push(fx.id + '/' + fx.style + ':' + el);
}
buildSync({
  define: { __TAVLEI_ALTERNATE_STILLS__: JSON.stringify(alternateStills) },
  entryPoints: ['examples/embed/player.js'],
  chunkNames: '[name]',
  outdir,
  bundle: true,
  minify: true,
  legalComments: 'inline',
  splitting: true,
  format: 'esm',
  target: 'es2022',
  alias: { '@tavlei-fx/spec': resolve('runtimes/web/src/spec-shim.ts') },
});
