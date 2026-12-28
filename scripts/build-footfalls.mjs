import { buildSync } from 'esbuild';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { surfaces, slug } from '../examples/footfalls/stride.mjs';

const src = 'examples/footfalls/';
const read = (file) => readFileSync(src + file, 'utf8');
const code = (file) =>
  read(file).trim().replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

export const hasWalk = (slugs) => surfaces.every((id) => slugs.has(slug(id)));

export function buildWalk(add, offline) {
  const root = offline ? 'Trail/' : '';
  const result = buildSync({
    entryPoints: [src + 'main.js'],
    write: false,
    bundle: true,
    format: 'iife',
    target: 'es2022',
    legalComments: 'inline',
    minify: true,
    banner: {
      js:
        'var previewBase=new URL(' +
        JSON.stringify((offline ? '' : '../../preview/') + 'assets/viewer.js') +
        ',document.baseURI).href;',
    },
    define: { 'import.meta.url': 'previewBase' },
    alias: { '@tavlei-fx/spec': resolve('runtimes/web/src/spec-shim.ts') },
  });
  const js = result.outputFiles[0].contents;
  if (js.length > 1650000) throw Error('Review the size of the player');
  add(root + 'trail.js', js);
  add(root + 'trail.css', read('trail.css'));
  add(root + 'mark.svg', readFileSync('examples/home/mark.svg'));
  const cover = 'docs/media/footfalls.jpg';
  if (existsSync(cover)) add(root + 'cover.jpg', readFileSync(cover));
  let html = read('index.html')
    .replace('<!-- three -->', () => code('contact.mjs'))
    .replace('<!-- unity -->', () => code('FootContact.cs'))
    .replace('<!-- walker -->', () => code('stride.mjs').split('export const surfaces')[0].trim());
  if (offline) {
    const site = 'https://tavlei.github.io/tavlei-fx/';
    html = html
      .replaceAll('href="../../', 'href="' + site)
      .replaceAll('href="../', 'href="' + site + 'guides/')
      .replaceAll('"mark.svg"', '"Trail/mark.svg"')
      .replace('src="cover.jpg"', 'src="Trail/cover.jpg"')
      .replace('href="trail.css"', 'href="Trail/trail.css"')
      .replace(
        '<script defer src="trail.js">',
        '<script src="assets/collection.js"></script><script defer src="Trail/trail.js">',
      );
    for (const file of [
      'README.md',
      'contact.mjs',
      'stride.mjs',
      'FootContact.cs',
      'main.js',
      'stage.js',
      'verge.js',
    ])
      add(root + 'Source/' + file, read(file));
  } else {
    for (const file of [
      'LICENSE.txt',
      'three-license.txt',
      'three.quarks-license.txt',
      'quarks.core-license.txt',
    ])
      add(file, readFileSync('out/preview/' + file));
  }
  add(offline ? 'Walk.html' : 'index.html', html);
  console.log(offline ? 'Offline Walk.html' : 'Footfalls guide', js.length, 'bytes of JS');
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const target = 'out/guides/footfalls';
  const rows = JSON.parse(readFileSync('out/preview/index.json', 'utf8'));
  if (!hasWalk(new Set(rows.map((row) => row.slug)))) throw Error('Build the Footfalls gallery first.');
  mkdirSync(target, { recursive: true });
  buildWalk((name, data) => writeFileSync(join(target, name), data), false);
}
