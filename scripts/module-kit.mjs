// Shared by the gallery, downloadable tools and a source checkout.
// The browser and terminal must emit the same module for a selection.
import { buildSync } from 'esbuild';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export function buildEffectTemplate(root = process.cwd()) {
  const kit = 'examples/previews/kit/';
  const common = {
    target: 'es2022',
    bundle: true,
    minify: true,
    legalComments: 'inline',
    alias: { '@tavlei-fx/spec': join(root, 'runtimes/web/src/spec-shim.ts') },
  };
  // This build supplies one ES module per selection. The game owns Three.
  // Preserve the redistribution notices inside the file even after it is moved.
  const licenses = [
    'LICENSE',
    ...['three', 'three.quarks', 'quarks.core', 'zod'].map((name) => 'node_modules/' + name + '/LICENSE'),
  ];
  const notices = licenses.map((path) =>
    [path, readFileSync(join(root, path), 'utf8')]
      .join('\n')
      .split(/\r\n?|\n|\u2028|\u2029/)
      .map((line) => '// ' + line)
      .join('\n'),
  );
  const module = buildSync({
    ...common,
    absWorkingDir: root,
    entryPoints: [kit + 'module.js'],
    format: 'esm',
    external: ['three'],
    write: false,
    banner: { js: '// Tavlei FX single effect module v1' },
    footer: { js: notices.join('\n') },
  }).outputFiles[0].text;
  if (module.split('__TAVLEI_EFFECT__').length !== 2) throw Error('Expected one effect payload');

  return module;
}
