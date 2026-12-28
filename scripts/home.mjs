// Only the hosted opener loads videos. The offline opener remains self-contained.
import { build } from 'esbuild';
import { tsImport } from 'tsx/esm/api';
import { copyFileSync, cpSync, globSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

export function effectCount() {
  return new Set(globSync('effects/*/*/*.fx.json').map((file) => dirname(file))).size;
}

export async function writeHome(output) {
  const home = output + '/home';
  mkdirSync(home, { recursive: true });
  const { buildSearchData } = await tsImport('./home-search.ts', import.meta.url);
  writeFileSync(home + '/effects.json', JSON.stringify(buildSearchData()));
  const template = readFileSync('examples/home/index.html', 'utf8');
  writeFileSync(output + '/index.html', template.replaceAll('{{count}}', String(effectCount())));
  cpSync('docs/media/home', home, { recursive: true });
  for (const file of ['page.css', 'mark.svg']) copyFileSync('examples/home/' + file, home + '/' + file);
  await build({
    entryPoints: ['examples/home/player.js'],
    bundle: true,
    minify: true,
    format: 'esm',
    target: 'es2022',
    outfile: home + '/player.js',
  });
}
