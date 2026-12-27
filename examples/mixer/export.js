import { strToU8, strFromU8, zipSync } from 'three/addons/libs/fflate.module.js';
import { assetMime } from '../../scripts/fx-assets.mjs';
import { resources } from './data.js';
const bytesToData = (bytes, path) => {
  let data = '';
  for (let i = 0; i < bytes.length; i += 16384) data += String.fromCharCode(...bytes.subarray(i, i + 16384));
  return 'data:' + assetMime(path) + ';base64,' + btoa(data);
};
const stringify = (data) => JSON.stringify(data).replaceAll('<', '\\u003c');
const code = (blob) => strFromU8(blob).replace(/<\/script/gi, '<\\/script');
async function read(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw Error('Could not read ' + url);
  return new Uint8Array(await response.arrayBuffer());
}
export async function pack(layers, setting, share, signal) {
  const score = { setting, layers };
  const files = Object.create(null);
  const assets = Object.create(null);
  const kit = ['engine.js', 'mini.js', 'Player.svelte', 'index.html', 'LICENSE.txt', 'DEPENDENCIES.txt'];
  const readable = (path) => read('kit/' + path + '.txt', signal);
  const [player] = await Promise.all([
    readable('offline.js'),
    ...kit.map(async (path) => {
      files[path] = await readable(path);
    }),
    ...Array.from(resources(layers), async ([path, url]) => {
      await Promise.all(
        ['', '.provenance.json'].map(async (suffix) => {
          files['public/assets/' + path + suffix] = await read(url + suffix, signal);
        }),
      );
      assets[path] = bytesToData(files['public/assets/' + path], path);
    }),
  ]);
  signal.throwIfAborted();
  const boot = '<script type="module" src="./main.js"></script>';
  const template = strFromU8(files['index.html']);
  if (!template.includes(boot)) throw Error('Player template changed');
  const notices = ['LICENSE.txt', 'DEPENDENCIES.txt']
    .map((path) => strFromU8(files[path]))
    .join('\n')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;');
  files['Play.html'] = strToU8(
    template.replace(
      boot,
      () =>
        '<template>' +
        notices +
        '</template><script>' +
        code(player) +
        '\nTavleiMix.play(' +
        stringify(score) +
        ',' +
        stringify(assets) +
        ');</script>',
    ),
  );
  files['score.json'] = strToU8(JSON.stringify(score, null, 2) + '\n');
  files['main.js'] = strToU8(
    "import {play} from './mini.js';\nimport score from './score.json';\nplay(score);\n",
  );
  files['vite.config.js'] = strToU8(
    "import {svelte} from '@sveltejs/vite-plugin-svelte';\nexport default {plugins:[svelte()],base:'./'};\n",
  );
  files['package.json'] = strToU8(
    JSON.stringify(
      {
        name: 'tavlei-mix',
        private: true,
        type: 'module',
        scripts: { dev: 'vite', build: 'vite build', preview: 'vite preview' },
        dependencies: { svelte: '5.63.0', three: '0.187.0', 'three.quarks': '0.18.0' },
        devDependencies: { vite: '8.4.1', '@sveltejs/vite-plugin-svelte': '7.4.0' },
      },
      null,
      2,
    ) + '\n',
  );
  files['README.md'] = strToU8(
    [
      '# Tavlei FX · My mix',
      '',
      'Extract this folder and open **Play.html** in a WebGL 2 browser. It works offline and contains a snapshot of your layers.',
      '',
      '[Edit this mix online](' + share + ')',
      '',
      '## Layers',
      '',
      ...layers.map(
        (l) =>
          '- `' +
          l.slug +
          '` · ' +
          l.element +
          ' · ' +
          l.at +
          ' s' +
          (l.mute ? ' · muted' : '') +
          (l.pr ? ' · in review [#' + l.pr + '](https://github.com/tavlei/tavlei-fx/pull/' + l.pr + ')' : ''),
      ),
      '',
      '## Svelte project',
      '',
      'Use Node.js 22.23 or newer with npm. Run `npm install` and `npm run dev` in this folder. Edit Player.svelte for the controls or score.json for the scene. Each layer stores its start time in seconds, offsets in metres, element, and complete FXIR definition. Use `npm run build` for a static site in dist/.',
      '',
      'The bundled engine.js uses three.js and three.quarks. The [readable player source](https://github.com/tavlei/tavlei-fx/tree/main/examples/mixer) lives with the mixer. Keep public/assets and their provenance files together. See LICENSE.txt and DEPENDENCIES.txt for licenses.',
      '',
    ].join('\n'),
  );
  const tree = Object.fromEntries(
    Object.entries(files).map(([path, bytes]) => [
      'tavlei-mix/' + path,
      path.endsWith('.png') ? [bytes, { level: 0 }] : bytes,
    ]),
  );
  return { filename: 'Tavlei-FX-Mix.zip', bytes: zipSync(tree, { level: 5 }) };
}
