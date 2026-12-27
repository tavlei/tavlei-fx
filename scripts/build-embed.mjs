// Publish out/embed/ next to the existing catalog/ and preview/ directories.
import { buildSync } from 'esbuild';
import { copyFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const outdir = 'out/embed';
mkdirSync(outdir, { recursive: true });
copyFileSync('examples/embed/index.html', outdir + '/index.html');
copyFileSync('LICENSE', outdir + '/LICENSE.txt');
for (const pkg of ['three', 'quarks.core', 'three.quarks']) {
  copyFileSync('node_modules/' + pkg + '/LICENSE', outdir + '/' + pkg + '-license.txt');
}
copyFileSync('node_modules/zod/LICENSE', outdir + '/zod-license.txt');
buildSync({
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
