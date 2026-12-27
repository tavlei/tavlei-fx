// Publish a live example next to the sprite sheets using only dependencies
// from an installed, extracted kit. PixiJS stays out of the 3D runtime.
import { build } from 'esbuild';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import assert from 'node:assert/strict';

const parent = resolve(process.argv[2] ?? 'out/sprites');
const installed = resolve(process.argv[3] ?? 'out/offpack/Tavlei-FX-Sprites');
const out = join(parent, 'pixi');
const modules = join(installed, 'node_modules');
const read = (p) => readFileSync(p, 'utf8');
const pkg = (name) => JSON.parse(read(join(modules, name, 'package.json')));
assert.equal(pkg('pixi.js').version, JSON.parse(read(join(parent, 'package.json'))).dependencies['pixi.js']);
assert.equal(read(join(parent, 'pixi.mjs')), read(join(installed, 'pixi.mjs')));
mkdirSync(out, { recursive: true });
for (const f of ['index.html', 'screen.css']) copyFileSync('examples/pixi/' + f, join(out, f));
const { metafile } = await build({
  entryPoints: ['examples/pixi/stage.mjs'],
  format: 'esm',
  bundle: true,
  minify: true,
  metafile: true,
  nodePaths: [modules],
  plugins: [
    {
      name: 'kit',
      setup(b) {
        b.onResolve({ filter: /^\.\.\/pixi\.mjs$/ }, () => ({ path: join(parent, 'pixi.mjs') }));
      },
    },
  ],
  target: ['es2022'],
  outfile: join(out, 'stage.mjs'),
});
const deps = new Set(
  Object.keys(metafile.inputs).flatMap((f) => {
    const p = f.replaceAll('\\', '/').split('node_modules/');
    if (p.length < 2) return [];
    const names = p.at(-1).split('/');
    return [names.slice(0, names[0].startsWith('@') ? 2 : 1).join('/')];
  }),
);
const notes = [read(join(parent, 'LICENSE.txt'))];
for (const name of [...deps].sort()) {
  const file = readdirSync(join(modules, name)).find((f) => /^licen[cs]e(?:[.][^/]*)?$/i.test(f));
  assert.ok(file, 'No license included for ' + name);
  const path = join(modules, name, file);
  assert.ok(existsSync(path));
  notes.push(name + ' ' + pkg(name).version + '\n\n' + read(path).trim());
}
writeFileSync(join(out, 'notices.txt'), notes.join('\n\n') + '\n');
console.log(
  'PixiJS stage built for',
  JSON.parse(read(join(parent, 'index.json'))).length,
  'effects.',
  deps.size,
  'dependencies.',
);
