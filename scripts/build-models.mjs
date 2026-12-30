// node scripts/build-models.mjs <published preview directory> [out/models]
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { buildSync } from 'esbuild';
import { strToU8, zipSync } from 'three/addons/libs/fflate.module.js';
import { hasModel } from '../examples/previews/landmarks.mjs';
import { buildModel } from '../examples/previews/model.mjs';
import { selectClip, still, snippet } from '../examples/models/catalog.mjs';

const preview = process.argv[2] ?? 'out/arena-pages/preview';
const destination = process.argv[3] ?? 'out/models';
assert(/^out\/[a-z0-9-]+$/.test(destination));
const raw = (file) => readFileSync(join(preview, file));
const source = (file) => readFileSync('examples/models/' + file, 'utf8');
const sha = (data) => createHash('sha256').update(data).digest('hex');
const files = {},
  project = 'Tavlei-FX-Models';
function pack(path, data) {
  const key = project + '/' + path;
  assert.ok(!Object.hasOwn(files, key), key);
  files[key] = typeof data === 'string' ? strToU8(data) : data;
}
function save(path, data, offline = true) {
  mkdirSync(destination, { recursive: true });
  writeFileSync(join(destination, path), data);
  if (offline) pack(path, data);
}

// Action aliases in the effects gallery describe the whole scene.
// Prefer the prop's name here. Keep the original aliases for search.
const titles = {
  'clack-crab': 'Краб на колёсах',
  'puffer-blimp': 'Дирижабль-иглобрюх',
  'forge-press': 'Кузнечный пресс',
  'iris-spikes': 'Нефритовая ловушка с шипами',
  'twin-bumpers': 'Два барана на рельсах',
  'thunder-idol': 'Громовая сова',
  'maple-drawbridge': 'Разводной мост',
  'sun-turntable': 'Поворотный железнодорожный мост',
  'pine-tram': 'Канатная дорога',
  'quarry-lift': 'Шахтный подъёмник',
  'lily-spring': 'Фонтан с лотосом',
  'clock-hall': 'Ратуша с часами',
  'harbor-beacon': 'Портовый маяк',
  'sky-harbor': 'Воздушный порт',
  windmill: 'Ветряная мельница',
  'tea-house': 'Чайный дом',
  gatehouse: 'Крепостные ворота',
  observatory: 'Обсерватория',
  'tide-clock': 'Приливные часы',
  'shell-opera': 'Театр-ракушка',
  'whale-dock': 'Эллинг-кит',
  'crab-cannery': 'Крабовый завод',
  spruce: 'Ель',
  apple: 'Яблоня',
  birch: 'Берёза',
  cherry: 'Сакура',
  'finch-lever': 'Рычаг с зябликом',
  'owl-door': 'Дверь с совой',
  'sun-mirror': 'Солнечное зеркало',
  'lily-plate': 'Нажимная плита',
  'coin-coffer': 'Сундук с монетами',
  'ridge-tent': 'Палатка',
  bat: 'Летучая мышь',
  monarch: 'Бабочка монарх',
  crane: 'Журавль',
  swallow: 'Ласточка',
};
const title = (s) => s[0].toUpperCase() + s.slice(1);
const records = new Map();
const provenance = new Map();
function read(path) {
  assert(/^(assets|data)\/[a-z0-9_./-]+$/.test(path) && !path.includes('..'), path);
  if (path.startsWith('assets/') && !provenance.has(path)) {
    const note = JSON.parse(raw(path + '.provenance.json'));
    assert.equal(note.output_licence, 'CC0-1.0', path);
    assert.equal(note.ai_generated, false, path);
    provenance.set(path, note);
  }
  return raw(path);
}
const rows = JSON.parse(raw('index.json')).filter(hasModel);
assert.ok(rows.length > 0);
for (const row of rows) {
  const { filename, bytes } = await buildModel(row, read);
  assert.match(filename, /^tavlei-[a-z0-9-]+\.glb$/);
  const id = filename.slice(7, -4);
  assert.match(
    row.source,
    /^https:\/\/github\.com\/tavlei\/tavlei-fx\/blob\/[a-f0-9]{40}\/effects\/[a-z0-9_/]+\.fx\.ts$/,
  );
  const study = { slug: row.slug, source: row.source };
  const prior = records.get(id);
  if (prior) {
    assert.equal(prior.sha256, sha(bytes), 'Conflicting export ' + filename);
    assert.equal(prior.collection, row.collection);
    assert(!prior.studies.some((s) => s.slug === row.slug));
    prior.studies.push(study);
    prior.aliases.push(...row.aliases);
    continue;
  }
  const data = Buffer.from(bytes);
  assert.equal(data.readUInt32LE(0), 0x46546c67);
  assert.equal(data.readUInt32LE(4), 2);
  assert.equal(data.readUInt32LE(8), data.length);
  const doc = JSON.parse(data.toString('utf8', 20, 20 + data.readUInt32LE(12)));
  assert.equal(doc.asset.copyright, 'Tavlei FX contributors. Mesh and texture CC0-1.0, animation MIT.');
  assert(doc.buffers.every((b) => !b.uri) && doc.images.every((i) => !i.uri && i.bufferView !== undefined));
  const clips = doc.animations.map((anim) => {
    const duration = Math.max(...anim.samplers.map((s) => doc.accessors[s.input].max[0]));
    const seconds = Number(duration.toFixed(6));
    const events = anim.extras?.events ?? {};
    assert.match(anim.name, /^[A-Za-z]+$/);
    assert(seconds > 0 && Number.isFinite(seconds));
    for (const [name, t] of Object.entries(events)) {
      assert.match(name, /^[a-z_]+$/);
      assert(Number.isFinite(t) && t >= 0 && t <= seconds);
    }
    return { name: anim.name, seconds, events };
  });
  assert(clips.length && new Set(clips.map((c) => c.name)).size === clips.length);
  const sockets = doc.nodes.filter((n) => n.mesh === undefined).map((n) => n.name);
  for (const socket of sockets) assert.match(socket, /^[a-z_]+$/);
  const ru = titles[id] ?? title(row.aliases.find((s) => /[а-яё]/i.test(s)));
  const compressed = gzipSync(data, { level: 9 });
  const gzip = 'glb/' + filename + '.gz';
  mkdirSync(join(destination, 'glb'), { recursive: true });
  save(gzip, compressed, false);
  const record = {
    gzip: 'https://tavlei.github.io/tavlei-fx/models/' + gzip,
    id,
    title: title(id.replaceAll('-', ' ')),
    ru,
    collection: row.collection,
    file: 'Models/' + filename,
    bytes: data.length,
    sha256: sha(bytes),
    clips,
    sockets,
    aliases: [...row.aliases],
    studies: [study],
  };
  records.set(id, record);
  pack(record.file, data);
  // file:// cannot fetch sibling GLBs. Keep the native files drop-in ready
  // and load one local script per selection, without a server or file picker.
  pack('Viewer/' + id + '.js', 'window.tavleiModel("' + id + '","' + compressed.toString('base64') + '");\n');
}

const front = [
  'panda-steamer',
  'koi-spout',
  'windmill',
  'copper-snail',
  'owl-door',
  'mimic-snap',
  'waffle-roost',
  'storm-belfry',
  'spring-ram',
  'lotus-geode',
  'whale-dock',
  'cloud-keep',
  'orchard-cart',
  'monarch',
  'cherry',
];
const group = new Map(
  [
    'Festival',
    'Upgrades',
    'Traps',
    'Transit',
    'Patrol',
    'Sentries',
    'Seafront',
    'Landmarks',
    'Switches',
    'Caravan',
    'Reveals',
    'Wildflight',
    'Woodcut',
    'Highlands',
    'Wonders',
    'Guilds',
    'Crossings',
    'Outpost',
  ].map((name, i) => [name, i]),
);
const rank = (m) => (front.includes(m.id) ? front.indexOf(m.id) : 100 + group.get(m.collection));
const models = [...records.values()].sort((a, b) => rank(a) - rank(b) || (a.id < b.id ? -1 : 1));
for (const m of models) {
  assert(Number.isFinite(rank(m)));
  m.studies.sort((a, b) => Number(b.slug.startsWith('spawn/')) - Number(a.slug.startsWith('spawn/')));
  const slug = m.studies[0].slug;
  const row = rows.find((r) => r.slug === slug);
  m.crop = row.crop ?? [1, 0, 0];
  m.aliases = [...new Set(m.aliases)];
  pack('Thumbs/' + m.id + '.png', raw('thumbs/' + slug + '.png'));
}
const count = models.length;
const clips = models.reduce((n, m) => n + m.clips.length, 0);
const catalog = {
  version: 1,
  status: 'preview',
  units: 'seconds',
  license: { meshes: 'CC0-1.0', textures: 'CC0-1.0', animation: 'MIT' },
  archive: 'https://tavlei.github.io/tavlei-fx/models/' + project + '.zip',
  models,
};
save('models.json', JSON.stringify(catalog, null, 2) + '\n');
pack('index.js', 'window.tavleiIndex=' + JSON.stringify(catalog).replaceAll('<', '\\u003c') + ';\n');
pack('provenance.json', JSON.stringify(Object.fromEntries(provenance), null, 2) + '\n');
const first = models[0],
  firstClip = selectClip(first);
pack('pose.mjs', snippet(first, firstClip, still(firstClip)) + '\n');
for (const f of ['catalog.mjs', 'find.mjs', 'README.md']) pack(f, source(f));
save('LICENSE.txt', readFileSync('LICENSE'));
save('three-license.txt', readFileSync('node_modules/three/LICENSE'));
save('mark.svg', readFileSync('examples/home/mark.svg'));
save('models.css', source('models.css'));
save('cover.jpg', readFileSync('docs/media/models.jpg'), false);
function player(offline) {
  return buildSync({
    entryPoints: ['examples/models/main.js'],
    bundle: true,
    minify: true,
    write: false,
    format: 'iife',
    legalComments: 'inline',
    target: 'es2022',
    define: { OFFLINE: String(offline) },
  }).outputFiles[0].contents;
}
save('player.js', player(false), false);
pack('player.js', player(true));
const page = source('index.html')
  .replaceAll('{{count}}', String(count))
  .replaceAll('{{clips}}', String(clips));
pack(
  'Open.html',
  page
    .replace(
      '<script defer src="./player.js">',
      '<script src="./index.js"></script><script defer src="./player.js">',
    )
    .replace(
      /<a id="archive".*?<\/a>/,
      '<a id="archive" class="main" href="README.md" data-ru="Инструкция">Readme</a>',
    ),
);
const archive = zipSync(files, { level: 6, mtime: new Date(2026, 0, 1) });
save('index.html', page.replaceAll('{{size}}', (archive.length / 1e6).toFixed(1)), false);
save(project + '.zip', archive, false);
save(project + '.zip.sha256', sha(archive) + '  ' + project + '.zip\n', false);
console.log({
  count,
  clips,
  studies: rows.length,
  inputs: provenance.size,
  zip: archive.length,
  sha256: sha(archive),
});
