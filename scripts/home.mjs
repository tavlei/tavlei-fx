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
  const count = String(effectCount());
  writeFileSync(output + '/index.html', template.replaceAll('{{count}}', count));
  const press = output + '/press';
  const release = template.match(/releases\/download\/(v[\w.-]+)\/Tavlei-FX-Catalog\.zip/)?.[1];
  if (!release) throw Error('Missing catalog release in home page');
  mkdirSync(press, { recursive: true });
  const kit = readFileSync('examples/press/index.html', 'utf8');
  const noun = { one: 'эффект', few: 'эффекта', many: 'эффектов' }[
    new Intl.PluralRules('ru').select(Number(count))
  ];
  writeFileSync(
    press + '/index.html',
    kit.replaceAll('{{count}}', count).replaceAll('{{ru-unit}}', noun).replaceAll('{{release}}', release),
  );
  for (const file of [
    'press.js',
    'press.css',
    'Gameplay.vtt',
    'Gameplay.ru.vtt',
    'Gameplay.ja.vtt',
    'Gameplay.zh.vtt',
  ])
    copyFileSync('examples/press/' + file, press + '/' + file);
  copyFileSync('examples/home/mark.svg', press + '/mark.svg');
  for (const file of ['landing.jpg', 'missile.jpg', 'wings.jpg', 'poster.jpg', 'Tavlei-FX-Gameplay.mp4'])
    copyFileSync('docs/media/gameplay/' + file, press + '/' + file);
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
