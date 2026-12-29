import { writeFileSync } from 'node:fs';
import { buildEffectTemplate } from './module-kit.mjs';
import { buildSync } from 'esbuild';
import { join, resolve } from 'node:path';

export function writeProjectKit(root: string, copy: (source: string, dest: string) => void) {
  copy('LICENSE', 'LICENSE.txt');
  for (const dep of ['three', 'three.quarks', 'quarks.core'])
    copy('node_modules/' + dep + '/LICENSE', dep + '-license.txt');
  // Separate build outputs let every ZIP share the same runtime on the site.
  // Downloaders fetch the compact ESM build, an offline player, and one study.
  const kit = 'examples/previews/kit/';
  for (const name of ['index.html', 'scene.js', 'main.js'])
    copy(kit + name, 'kit/' + (name === 'index.html' ? 'page.html.txt' : name));
  copy('node_modules/zod/LICENSE', 'zod-license.txt');
  copy('node_modules/fflate/LICENSE', 'fflate-license.txt');
  const common = {
    target: 'es2022',
    bundle: true,
    minify: true,
    legalComments: 'inline',
    alias: { '@tavlei-fx/spec': resolve('runtimes/web/src/spec-shim.ts') },
  } as const;
  writeFileSync(join(root, 'kit/effect.mjs.txt'), buildEffectTemplate());
  buildSync({
    ...common,
    entryPoints: [kit + 'runtime.js'],
    outfile: join(root, 'kit/runtime.js'),
    format: 'esm',
    external: ['three', 'three.quarks', 'quarks.core'],
  });
  buildSync({
    ...common,
    entryPoints: [kit + 'scene.js'],
    outfile: join(root, 'kit/player.js'),
    format: 'iife',
    globalName: 'TavleiStudy',
    define: { 'import.meta.url': 'document.baseURI' },
  });
}
