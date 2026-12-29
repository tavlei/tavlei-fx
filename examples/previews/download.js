import { pairFor, landmarkRig, makeLandmark } from './landmarks.mjs';
import { festivalFor, festivalRig, makeFestival } from './festival.mjs';
import { patrolFor, patrolRig, makePatrol } from './patrol.mjs';
import { sentryFor, sentryRig, makeSentry } from './sentries.mjs';
import { switchFor, switchRig, makeSwitch } from './switches.mjs';
import { caravanFor, caravanRig, makeCaravan } from './caravan.mjs';
import { revealFor, revealRig, makeReveal } from './reveals.mjs';
import { treeFor, treeRig, makeTree } from './woodcut.mjs';
import { wildlifeFor, wildlifeRig, makeWildlife } from './wildlife.mjs';
import { dioramaRig, makeDiorama } from './diorama.mjs';
import { resource, prepareResource, local } from './files.js';
import { assetMime, assetsFor } from '../../scripts/fx-assets.mjs';
import { zipSync, strToU8, strFromU8 } from 'three/addons/libs/fflate.module.js';

const baseFiles = ['index.html', 'main.js', 'scene.js', 'runtime.js', 'player.js'];
const credits = [
  'LICENSE.txt',
  'three-license.txt',
  'three.quarks-license.txt',
  'quarks.core-license.txt',
  'fflate-license.txt',
  'zod-license.txt',
];
const inline = (data) => JSON.stringify(data).replaceAll('<', '\\u003c');
const binary = (bytes) => {
  let out = '';
  for (let p = 0; p < bytes.length; p += 0x4000) out += String.fromCharCode(...bytes.subarray(p, p + 0x4000));
  return btoa(out);
};
const allowed = /^[a-z0-9_]+\/[a-z0-9_]+\/[a-z0-9_]+$/;
const projectName = (slug) => 'tavlei-' + slug.replaceAll('/', '-').replaceAll('_', '-');

async function file(url, signal) {
  if (local) await prepareResource(url);
  signal.throwIfAborted();
  const response = await fetch(resource(url), { signal });
  if (!response.ok) throw Error('Missing ' + url);
  return new Uint8Array(await response.arrayBuffer());
}
function readme(row, fx) {
  return [
    '# Tavlei FX · ' + fx.id + ' (' + fx.style + ')',
    '',
    row.pr
      ? 'This effect is a study in review. The art and API may change.'
      : 'This effect is included in the Tavlei FX library.',
    '',
    '## Play offline',
    '',
    'Extract this ZIP and open Play.html in a WebGL 2 browser. Drag the scene to orbit. The player starts paused when reduced motion is on.',
    ...(fx.taxonomy.lifecycle === 'compound'
      ? ['Use Hit to trigger the response while the effect is active.']
      : []),
    '',
    '## Edit the project',
    '',
    'Use Node.js 22.23 with npm. Run these commands in this folder.',
    '',
    '```sh',
    'npm install',
    'npm run dev',
    '```',
    '',
    'Edit effect.json and reload the browser. Change the camera, timing or controls in scene.js. Play.html is a self-contained snapshot of the downloaded effect. Run npm run build to publish your edits from dist/.',
    '',
    '## Use it in three.js',
    '',
    'Keep runtime.js, effect.json and public/assets together. Copy the contents of public/assets to your existing public/assets directory, preserving folders. The runtime is a small ESM build for this study. It uses three and three.quarks from package.json.',
    '',
    '```js',
    "import { playFx, preloadMeshes, texturesReady, placementFor, rig } from './runtime.js';",
    "import effect from './effect.json';",
    '',
    'await preloadMeshes(effect);',
    'const { from, to } = placementFor(effect, rig);',
    'const instance = playFx(effect, { from, to, element: ' +
      JSON.stringify(Object.hasOwn(fx.elements, row.preferred) ? row.preferred : fx.defaultElement) +
      ' });',
    'scene.add(instance.object);',
    'await texturesReady();',
    '',
    '// On every frame, advance with the elapsed time in seconds.',
    'instance.step(1 / 60);',
    ...(fx.taxonomy.lifecycle === 'compound' ? ['// Trigger the response with instance.proc().'] : []),
    '',
    '// When the effect is no longer needed',
    'scene.remove(instance.object);',
    'instance.dispose();',
    '```',
    '',
    'The sample resolves texture paths for development and production subpaths using Three.js DefaultLoadingManager in scene.js. Reuse that mapping if your build moves runtime.js. The JSON is the portable FXIR data. Keep the original TypeScript source for changes to the library.',
    '',
    '[Original source](' +
      row.source +
      ')' +
      (row.pr ? ' · [Review on GitHub](https://github.com/tavlei/tavlei-fx/pull/' + row.pr + ')' : '') +
      ' · [Tavlei FX](https://github.com/tavlei/tavlei-fx)',
    '',
    'Tavlei FX is MIT licensed. See LICENSE.txt, the library notices and the provenance records next to each PNG or mesh.',
    '',
  ].join('\n');
}
export async function prepareDiorama(row, signal) {
  if (!allowed.test(row.slug)) throw Error('Unexpected study name');
  const pair = pairFor(row);
  if (pair) {
    const definitions = await Promise.all(
      [pair.build, pair.break].map(async (slug) =>
        JSON.parse(strFromU8(await file('data/' + slug + '.json', signal))),
      ),
    );
    const rig = landmarkRig(pair, ...definitions);
    const assets = new Map(
      await Promise.all(rig.files.map(async (path) => [path, await file('assets/' + path, signal)])),
    );
    signal.throwIfAborted();
    return {
      filename: 'tavlei-' + pair.name + '.glb',
      mime: 'model/gltf-binary',
      bytes: makeLandmark(pair, rig, assets),
    };
  }
  const data = await file('data/' + row.slug + '.json', signal);
  const fx = JSON.parse(strFromU8(data));
  const [item, prepare, generate] = [
    [festivalFor(row), festivalRig, makeFestival],
    [patrolFor(row), patrolRig, makePatrol],
    [sentryFor(row), sentryRig, makeSentry],
    [switchFor(row), switchRig, makeSwitch],
    [caravanFor(row), caravanRig, makeCaravan],
    [revealFor(row), revealRig, makeReveal],
    [treeFor(row), treeRig, makeTree],
    [wildlifeFor(row), wildlifeRig, makeWildlife],
  ].find(([item]) => item) ?? [];
  const rig = item ? prepare(item, fx) : dioramaRig(row, fx);
  const { files } = rig;
  const assets = new Map(
    await Promise.all(files.map(async (path) => [path, await file('assets/' + path, signal)])),
  );
  signal.throwIfAborted();
  return {
    filename: 'tavlei-' + (item?.name ?? row.variant.replaceAll('_', '-')) + '.glb',
    mime: 'model/gltf-binary',
    bytes: item ? generate(item, rig, assets) : makeDiorama(row, fx, assets),
  };
}

export async function prepareDownload(row, signal) {
  const { slug } = row;
  if (!allowed.test(slug)) throw Error('Unexpected study name');
  const data = await file('data/' + slug + '.json', signal);
  const fx = JSON.parse(strFromU8(data));
  if (fx.id + '/' + fx.style !== slug) throw Error('Changed study');
  const name = projectName(slug);
  const paths = assetsFor(fx);
  const files = Object.create(null);
  files['effect.json'] = strToU8(JSON.stringify(fx, null, 2) + '\n');
  await Promise.all([
    ...baseFiles.map(async (path) => {
      files[path] = await file('kit/' + (path === 'index.html' ? 'page.html.txt' : path), signal);
    }),
    ...credits.map(async (path) => {
      files[path] = await file(path, signal);
    }),
    ...paths.flatMap((path) =>
      [path, path + '.provenance.json'].map(async (asset) => {
        files['public/assets/' + asset] = await file('assets/' + asset, signal);
      }),
    ),
  ]);
  signal.throwIfAborted();
  const embedded = Object.fromEntries(
    paths.map((path) => [
      path,
      'data:' + assetMime(path) + ';base64,' + binary(files['public/assets/' + path]),
    ]),
  );
  const bootstrap = '<script type="module" src="./main.js"></script>';
  let html = strFromU8(files['index.html']);
  if (row.preferred && /^[a-z0-9_]+$/.test(row.preferred) && Object.hasOwn(fx.elements, row.preferred)) {
    html = html.replace('<html lang="en">', '<html lang="en" data-element="' + row.preferred + '">');
    files['index.html'] = strToU8(html);
  }
  if (!html.includes(bootstrap)) throw Error('Unexpected starter markup');
  const runtime = strFromU8(files['player.js']).replace(/<\/script/gi, '<\\/script');
  const script =
    '<script>' +
    runtime +
    '\nTavleiStudy.mount(' +
    inline(fx) +
    ',' +
    inline(embedded) +
    ').catch(TavleiStudy.report);</script>';
  const licenses = credits
    .map((path) => path + '\n' + strFromU8(files[path]))
    .join('\n\n')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;');
  files['Play.html'] = strToU8(
    html.replace(bootstrap, () => '<template id="licenses">' + licenses + '</template>' + script),
  );
  delete files['player.js'];
  files['README.md'] = strToU8(readme(row, fx));
  files['package.json'] = strToU8(
    JSON.stringify(
      {
        name,
        private: true,
        type: 'module',
        scripts: { dev: 'vite', build: 'vite build --base=./', preview: 'vite preview' },
        dependencies: { three: '0.187.0', 'three.quarks': '0.18.0' },
        devDependencies: { vite: '8.4.1' },
      },
      null,
      2,
    ) + '\n',
  );
  const tree = Object.fromEntries(
    Object.entries(files).map(([path, bytes]) => [
      name + '/' + path,
      path.endsWith('.png') ? [bytes, { level: 0 }] : bytes,
    ]),
  );
  return { filename: name + '.zip', bytes: zipSync(tree, { level: 5 }) };
}
export { saveDownload } from './save.mjs';
