// Bundle the showcase from the same FXIR used by the package. Run from the repo root.
import { assetsFor, assetMime } from './fx-assets.mjs';
import { globSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { build } from 'esbuild';

const read = file => readFileSync(file, 'utf8');
const effects = {};
const textures = {};
for (const path of globSync('effects/**/*.fx.json').sort()) {
  const fx = JSON.parse(read(path));
  for (const file of assetsFor(fx)) {
    textures[file] ??= 'data:' + assetMime(file) + ';base64,' + readFileSync(file).toString('base64');
  }
  effects[fx.id + '/' + fx.style] = fx;
}
const bundle = await build({
  loader: { '.mp3': 'dataurl' },
  entryPoints: ['examples/showcase/main.ts'], format: 'esm', bundle: true,
  write: false, minify: true, legalComments: 'inline',
  alias: {
    'tavlei-fx': resolve('runtimes/web/src/index.ts'),
    '@tavlei-fx/spec': resolve('runtimes/web/src/spec-shim.ts'),
  },
  plugins: [{
    name: 'offline',
    setup(b) {
      // Quarks registers shader chunks on the same Three instance as the renderer.
      b.onResolve({ filter: /^three(\/|$)/ }, args => {
        if (args.pluginData?.rootThree) return;
        return b.resolve(args.path, {
          kind: args.kind, resolveDir: process.cwd(), pluginData: { rootThree: true },
        });
      });
      b.onLoad({ filter: /generated[\\/]effects\.ts$/ }, () => ({
        contents: 'export const effects = window.arenaData',
      }));
      b.onLoad({ filter: /web[\\/]src[\\/]textures\.ts$/ }, ({ path }) => {
        const source = read(path);
        const contents = source.replace(/export function assetUrl\(file: string\): string \{[\s\S]*?\n\}/,
          'export function assetUrl(file: string) { return window.arenaTextures[file] }');
        if (contents === source) throw Error('Offline asset resolver needs updating');
        return { loader: 'ts', contents };
      });
    },
  }],
});
const data = gzipSync(JSON.stringify(effects)).toString('base64');
const script = [
  'window.arenaTextures=' + JSON.stringify(textures) + ';',
  'const response = await fetch("data:application/gzip;base64,' + data + '");',
  'window.arenaData = await new Response(response.body.pipeThrough(new DecompressionStream("gzip"))).json();',
  bundle.outputFiles[0].text,
].join('\n').replaceAll('</script', '<\\/script');
const html = read('examples/showcase/index.html')
  .replace('<link rel="stylesheet" href="./hud.css">', () => '<style>' + read('examples/showcase/hud.css') + '</style>')
  .replace('<script type="module" src="/main.ts"></script>', () => '<script type="module">' + script + '</script>');
if (!html.includes(script) || html.includes('href="./hud.css"')) throw Error('Showcase template changed');
mkdirSync('out', { recursive: true });
writeFileSync('out/Tavlei-Arena.html', html);
console.log('out/Tavlei-Arena.html', Object.keys(effects).length, 'definitions,', Object.keys(textures).length, 'textures');
const count = new Set(Object.values(effects).map(fx => fx.id)).size;
const welcome = await build({
  entryPoints: ['examples/showcase/start.ts'], format: 'iife', bundle: true,
  write: false, minify: true,
});
writeFileSync('out/Start.html', read('examples/showcase/start.html')
  .replace('{{count}}', String(count))
  .replace('{{welcome}}', () => welcome.outputFiles[0].text));
writeFileSync('out/arena-preview.webp', readFileSync('docs/media/arena-preview.webp'));
console.log('Open out/Start.html or share the three files together.');
