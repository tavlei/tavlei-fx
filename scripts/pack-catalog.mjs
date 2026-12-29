// A browser catalog for downloads and HTML5 portals. Build after the
// gallery renders. Use the exact hosted search and player, including
// authored palettes and frame selection. No account or HTTP server needed.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { buildSync } from 'esbuild';
import { strToU8, zipSync } from 'three/addons/libs/fflate.module.js';
import { buildSearchData } from './home-search.ts';
import { assetsFor, assetMime } from './fx-assets.mjs';
import { stillName } from './still-name.mjs';
import { buildGuide } from './game-guides.mjs';
import { skillFiles } from './pack-skill.mjs';

const catalog = process.argv[2] ?? 'out/catalog';
const output = process.argv[3] ?? 'out/Tavlei-FX-Catalog.zip';
const site = 'https://tavlei.github.io/tavlei-fx/';
const docs = 'https://github.com/tavlei/tavlei-fx';
const read = (file) => readFileSync(file, 'utf8');
const raw = (file) => readFileSync(join(catalog, file));
const tree = Object.create(null);
let size = 0;
function add(path, value) {
  const bytes = typeof value === 'string' ? strToU8(value) : value;
  if (tree[path] || !/^[\w./-]+$/.test(path) || path.includes('..') || path.startsWith('/'))
    throw Error('Invalid path ' + path);
  if (bytes.length > 180e6 || path.length > 230) throw Error('Oversized ' + path);
  tree[path] = bytes;
  size += bytes.length;
}
let slot = 0;
function part(data) {
  const i = slot++;
  add('parts/' + i + '.js', 'globalThis.TavleiPart[' + i + ']=' + JSON.stringify(data) + ';\n');
  return i;
}
const href = (name, mime) => 'data:' + mime + ';base64,' + raw(name).toString('base64');
const assets = new Map(),
  sources = {};
function resource(file) {
  if (!assets.has(file)) {
    const mime = assetMime(file);
    sources[file] = JSON.parse(raw('assets/' + file + '.provenance.json'));
    const path = 'assets/' + file;
    if (!raw(path).equals(readFileSync(file))) throw Error('Rebuild the catalog for ' + file);
    assets.set(file, part(href(path, mime)));
  }
  return assets.get(file);
}
const index = buildSearchData(),
  ids = new Map();
for (const item of index.variants) {
  if (!ids.has(item.id)) ids.set(item.id, []);
  ids.get(item.id).push(item);
}
const files = Object.create(null);
let count = 0;
for (const [id, variants] of ids) {
  const page = {};
  for (const { style, elements } of variants) {
    const slug = id + '/' + style;
    const definition = raw('data/' + slug + '.json');
    if (!definition.equals(readFileSync('effects/' + slug + '.fx.json')))
      throw Error('Stale definition ' + slug);
    const fx = JSON.parse(definition);
    const stills = {};
    for (const element of elements) {
      const key = stillName(slug, fx.defaultElement, element);
      stills[element] = href('thumbs/' + key + '.png', 'image/png');
      count++;
    }
    page[style] = { fx, stills, files: Object.fromEntries(assetsFor(fx).map((f) => [f, resource(f)])) };
  }
  files[id] = part(page);
}
function bundle(src) {
  return buildSync({
    entryPoints: [src],
    write: false,
    bundle: true,
    target: 'es2022',
    format: 'iife',
    minify: true,
    legalComments: 'inline',
    define: { 'import.meta.url': 'location.href', __TAVLEI_ALTERNATE_STILLS__: '[]' },
    alias: { '@tavlei-fx/spec': process.cwd() + '/runtimes/web/src/spec-shim.ts' },
  }).outputFiles[0].contents;
}
for (const [key, body] of Object.entries(skillFiles())) add('skill/' + key, body);
const source = read('examples/home/index.html');
function between(from, to) {
  const i = source.indexOf(from),
    j = source.indexOf(to, i);
  if (i < 0 || j < i) throw Error('Cannot find the shared search UI');
  return source.slice(i, j);
}
const picker =
  '<select id="library" aria-label="Browse every effect by role" disabled><option value="">Browse ' +
  ids.size +
  ' effects</option></select>';
const hero = between('<section class="hero wrap"', '<section class="wrap examples"')
  .replace(/<span id="archive-link">[^\n]+<\/span>/, '')
  .replace('href="https://github.com/tavlei/tavlei-fx/tree/main/skills/tavlei-fx">Read the skill', 'href="skill/tavlei-fx/SKILL.md">Open SKILL.md')
  .replace('<a href="catalog/">Browse {{count}} effects</a>', picker)
  .replace('src="catalog/thumbs/vortex/black_hole/realistic.png"', 'src="home/start.png"')
  .replace('id="detail" href="catalog/', 'id="detail" href="' + site + 'catalog/')
  .replace('Open in catalog', 'Online details ↗')
  // Portal frames may not allow forms. Keep search entirely local.
  .replace('<form role="search" id="find" action="catalog/">','<div role="search" id="find">')
  .replace('</form>', '</div>')
  .replace('type="submit"', 'type="button"')
  .replace('href="catalog/"', 'href="' + site + 'catalog/"')
  .replace(/href="guides\/(moving-wings|projectile-impact|ground-contact)\/"/g, 'href="guides/$1/index.html"')
  .replaceAll('href="https://', 'target="_blank" rel="noopener noreferrer" href="https://');
if (!hero.includes('id="library"') || hero.includes('{{count}}') || hero.includes('<form')) throw Error('Check the portable picker');
const github = between('<a class="github"', '</header>').replace(
  '<a ',
  '<a rel="noopener noreferrer" target="_blank" ',
);
add(
  'index.html',
  `<!doctype html>
<html lang="en" data-portable>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="referrer" content="no-referrer">
<title>Tavlei FX · ${ids.size} 3D game effects</title>
<link rel="icon" href="home/mark.svg">
<link rel="stylesheet" href="home/page.css">
</head>
<body>
<a class="jump" href="#main">Skip to search</a>
<header class="wrap"><a class="brand" href="./index.html"><img src="home/mark.svg" alt="" width="34" height="32">Tavlei FX</a>
<span class="offline-name">Offline catalog · ${ids.size} effects</span>
${github}</header>
<main id="main">${hero}</main>
<footer class="wrap section">
  <p>Effects and search run locally. WebGL 2 is needed for motion.</p>
  <p><a href="credits.html" target="_blank" rel="noopener">Licenses</a> · <a href="${docs}" target="_blank" rel="noopener noreferrer">Source on GitHub ↗</a></p>
</footer>
<script src="home/catalog.js"></script>
<script src="home/search.js"></script>
</body></html>`,
);
add('home/start.png', raw('thumbs/vortex/black_hole/realistic.png'));
add('home/mark.svg', read('examples/home/mark.svg'));
add('home/page.css', read('examples/home/page.css') + '\n' + read('examples/portable/portable.css'));
add('home/catalog.js', 'globalThis.TavleiCatalog=' + JSON.stringify(index) + ';\n');
add('home/search.js', bundle('examples/portable/home.js'));
add(
  'embed/index.html',
  read('examples/embed/index.html')
    .replace('href="../catalog/"', 'href="../index.html"')
    .replace('<html lang="en">', '<html lang="en" data-portable>')
    .replace(
      '<script type="module" src="player.js"></script>',
      '<script src="files.js"></script><script src="frame.js"></script>',
    ),
);
add('embed/files.js', 'globalThis.TavleiFiles=' + JSON.stringify(files) + ';\n');
add('embed/frame.js', bundle('examples/portable/frame.js'));
for (const name of ['impact', 'flight', 'ground']) await buildGuide(name, { add, resource });
add('licenses/assets.json', JSON.stringify(sources, null, 2));
const licenses = [
  'LICENSE.txt',
  'three-license.txt',
  'quarks.core-license.txt',
  'three.quarks-license.txt',
  'zod-license.txt',
];
for (const file of licenses) add('licenses/' + file, raw(file));
add(
  'credits.html',
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Tavlei FX · Credits</title><style>body{width:min(36em,90%);margin:5vh auto;font:17px/1.7 system-ui}a{color:#244dc9}</style>
<h1>Tavlei FX</h1><p>Original game VFX under MIT. Each external asset has a provenance record. Some textures use generative models. The effects play locally using three.js and three.quarks.</p>
<ul>${licenses.map((file) => '<li><a href="licenses/' + file + '">' + file + '</a></li>').join('')}<li><a href="licenses/assets.json">Asset sources and licenses</a></li></ul>
<a href="./index.html">Open the catalog</a></html>`,
);
add(
  'README.txt',
  `Tavlei FX
Extract the entire archive first. Open index.html in your browser.
Pick an effect by role or type a description. Change the style and element in the preview, then choose an engine. Try "ice nova on landing" to use the ground contact in your game. Choose No event to restore the sample code. Copy code or a task for a coding agent.

Try the interactive lessons in the setup section. Time a moving impact, attach wings in flight or keep a ring visible on level ground.

The optional coding agent skill is in skill/tavlei-fx. Review SKILL.md and its four reference files before installation. Only the instructions are included. Import the folder in a compatible agent if you want it to use the skill.

The catalog, stills, animation and lessons work offline. Use WebGL 2 for motion. The external links, installation and shared links need the internet. The ZIP contains a preview tool. Install the game runtime separately.

WebGL previews run in three.js. Unity 6 URP is in preview.
Source, installation and attribution: ${docs}
Licenses and asset sources: credits.html
`,
);
if (Object.keys(tree).length > 1000 || size > 480e6) throw Error('Check portal limits before distributing.');
mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, zipSync(tree, { level: 5 }), { flag: 'wx' });
console.log('Built', output, {
  ids: ids.size,
  styles: index.variants.length,
  palettes: count,
  assets: assets.size,
  files: Object.keys(tree).length,
  size,
});
