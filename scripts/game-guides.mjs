// Interactive guides use the same HTML and FXIR on Pages and inside the portable catalog.
// Local copies use ordinary scripts, since file URLs cannot import modules reliably.
import { build } from 'esbuild';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { assetsFor } from './fx-assets.mjs';
import { shots, arrival, snippet as impact } from '../examples/impact/story.mjs';
import { looks, snippet as wings } from '../examples/flight/flight.mjs';
import { depthCode, palettes } from '../examples/ground/ground.mjs';

const source = (path) => readFileSync(path, 'utf8');
const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function guide(name) {
  const defs = {};
  function include(ref, style) {
    const [id, element] = ref.split(':');
    const key = id + '/' + style;
    const fx = JSON.parse(source('effects/' + key + '.fx.json'));
    if (fx.id !== id || fx.style !== style || !Object.hasOwn(fx.elements, element))
      throw Error('Review guide setup for ' + ref);
    defs[key] = fx;
    return fx;
  }
  if (name === 'impact') {
    for (const shot of shots) {
      arrival(shot, include(shot.flight, 'toon'));
      include(shot.burst, 'toon');
    }
    return {
      defs,
      slug: 'projectile-impact',
      script: 'guide.js',
      code: impact(shots[0], 'three'),
      key: '{{three}}',
    };
  }
  if (name === 'ground') {
    for (const color of palettes) {
      const fx = include('nova/ring:' + color, 'toon');
      if (fx.emitters.some((part) => part.render.mode !== 'horizontal'))
        throw Error('The depth comparison needs a horizontal ring');
    }
    return {
      defs,
      slug: 'ground-contact',
      script: 'guide.js',
      code: depthCode,
      key: '{{depth}}',
    };
  }
  if (name !== 'flight') throw Error('Unknown guide');
  for (const look of looks) {
    const fx = include('aura/wings:' + look.element, look.style);
    if (fx.taxonomy.lifecycle !== 'loop') throw Error('Review wing lifecycle');
  }
  return {
    defs,
    slug: 'moving-wings',
    script: 'js/guide.js',
    code: wings(looks[0], 'three'),
    key: '{{snippet}}',
  };
}

function offline(html, script, resources) {
  const tags = resources.length
    ? [
        '<script src="init.js"></script>',
        ...resources.map((i) => '<script src="../../parts/' + i + '.js"></script>'),
      ]
    : [];
  tags.push('<script src="' + script + '"></script>');
  return html
    .replace('<html lang="en">', '<html lang="en" data-portable>')
    .replace('href="../../"', 'href="../../index.html"')
    .replace('href="../../catalog/"', 'href="../../index.html#main"')
    .replaceAll('href="../../?', 'href="../../index.html?')
    .replace(/href="\.\.\/(moving-wings|projectile-impact|ground-contact)\/"/g, 'href="../$1/index.html"')
    .replace(/<a ([^>]*?)href="https:\/\//g, '<a $1target="_blank" rel="noopener noreferrer" href="https://')
    .replace('<script type="module" src="' + script + '"></script>', () => tags.join('\n  '));
}

export async function buildGuide(name, portable) {
  const { defs, slug, script, code, key } = guide(name);
  const src = 'examples/' + name + '/';
  function add(path, content) {
    const entry = 'guides/' + slug + '/' + path;
    if (portable) return portable.add(entry, content);
    const file = 'out/' + entry;
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, content);
  }

  const assets = [...new Set(Object.values(defs).flatMap(assetsFor))];
  const urls = {};
  if (portable) {
    for (const file of assets) urls[file] = portable.resource(file);
    if (assets.length) add('init.js', 'globalThis.TavleiPart=Object.create(null);\n');
  } else {
    for (const file of assets) {
      add('assets/' + file, readFileSync(file));
      if (existsSync(file + '.provenance.json'))
        add('assets/' + file + '.provenance.json', readFileSync(file + '.provenance.json'));
    }
    for (const pkg of ['three', 'quarks.core', 'three.quarks', 'zod'])
      add(pkg + '-license.txt', readFileSync('node_modules/' + pkg + '/LICENSE'));
    add('LICENSE.txt', readFileSync('LICENSE'));
  }
  const poster = 'docs/media/' + name + '.jpg';
  if (portable || existsSync(poster)) add('cover.jpg', readFileSync(poster));
  add('mark.svg', readFileSync('examples/home/mark.svg'));
  add('guide.css', readFileSync(src + 'guide.css'));
  const page = source(src + 'index.html');
  if (!page.includes(key) || !page.includes('type="module" src="' + script + '"'))
    throw Error('Unknown template for ' + name);
  const html = page.replace(key, () => escape(code));
  add('index.html', portable ? offline(html, script, Object.values(urls)) : html);

  const result = await build({
    entryPoints: [src + 'main.js'],
    bundle: true,
    format: portable ? 'iife' : 'esm',
    write: false,
    minify: true,
    target: 'es2022',
    legalComments: 'inline',
    define: portable
      ? { 'import.meta.url': 'location.href', __TAVLEI_GUIDE_FILES__: JSON.stringify(urls) }
      : {},
    alias: {
      '@tavlei-fx/spec': resolve('runtimes/web/src/spec-shim.ts'),
      'tavlei-fx/game': resolve('runtimes/web/src/game.ts'),
    },
    plugins: [
      {
        name: 'guide',
        setup(b) {
          b.onResolve({ filter: /^lesson:effects$/ }, () => ({ path: 'defs.json', namespace: 'guide' }));
          b.onLoad({ filter: /.*/, namespace: 'guide' }, () => ({
            loader: 'json',
            contents: JSON.stringify(defs),
          }));
        },
      },
    ],
  });
  const js = result.outputFiles[0].contents;
  if (js.length > (name === 'impact' ? 2950000 : 3200000)) throw Error('Review guide size ' + js.length);
  add(script, js);
  console.log(slug, js.length, 'bytes of JavaScript,', assets.length, 'assets');
}
