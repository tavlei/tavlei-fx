import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { inspectModel } from './model.mjs';
import { gameEvent } from '../../scripts/game-events.mjs';
import { parseSelection } from '../embed/links.mjs';
import { packModule } from '../previews/module.mjs';
import { zipSync, strToU8 } from 'three/addons/libs/fflate.module.js';
import { starter } from './starter.mjs';
import { saveDownload } from '../previews/save.mjs';
import { assetsFor } from '../../scripts/fx-assets.mjs';
import { cacheFileTexture } from '../../runtimes/web/src/textures';
import { cacheMeshData } from '../../runtimes/web/src/modules/mesh';
import { createRegistry } from '../../runtimes/web/src/registry';
import { gameplayRow } from '../../scripts/gameplay-row.ts';
import rig from '../../spec/render-rig.json';

export const samples = [
  ['projectile/missile/toon', 'fire', 'Homing missile'],
  ['cast/charge/toon', 'lightning', 'Charge'],
  ['nova/ring/toon', 'ice', 'Nova ring'],
  ['shield/bubble/toon', 'arcane', 'Shield'],
  ['explosion/small/toon', 'fire', 'Blast'],
  ['status/marked/toon', 'neutral', 'Target mark'],
];

// Only the sample mill runs animation. Local models use the authored rest pose.
export async function modelData(buffer, mill = false) {
  inspectModel(buffer);
  const manager = new T.LoadingManager();
  manager.setURLModifier((url) => {
    if (!url.startsWith('blob:')) throw Error('Use embedded images');
    return url;
  });
  const parsed = await new GLTFLoader(manager).parseAsync(buffer, '');
  const model = parsed.scene;
  const box = new T.Box3().setFromObject(model, true);
  const extent = box.getSize(new T.Vector3()).length();
  let surfaces = 0;
  model.traverse((n) => {
    if (n.isMesh) surfaces++;
    if (n.isLight) n.visible = false;
  });
  if (
    !(
      extent > 1e-6 &&
      extent < 1e8 &&
      surfaces > 0 &&
      [...box.min, ...box.max].every((x) => Number.isFinite(x) && Math.abs(x) < 1e8)
    )
  ) {
    disposeModel(model);
    throw Error('Choose a visible mesh');
  }
  let mixer;
  if (mill) {
    mixer = new T.AnimationMixer(model);
    mixer.clipAction(parsed.animations.find((c) => c.name === 'Idle')).play();
    mixer.update(0);
    model.updateMatrixWorld(true);
  }
  return { model, box, extent, mixer };
}

export function disposeModel(model) {
  const textures = new Set(),
    materials = new Set(),
    geometries = new Set(),
    skeletons = new Set();
  model.traverse((o) => {
    if (o.skeleton) skeletons.add(o.skeleton);
    if (o.geometry) geometries.add(o.geometry);
    if (o.material)
      for (const mat of [o.material].flat()) {
        materials.add(mat);
        for (const value of Object.values(mat)) if (value?.isTexture) textures.add(value);
      }
  });
  model.removeFromParent();
  for (const t of textures) {
    t.source.data?.close?.();
    t.dispose();
  }
  for (const set of [skeletons, materials, geometries]) for (const item of set) item.dispose();
}

async function fetchBytes(path) {
  const res = await fetch(path, { credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error' });
  if (!res.ok) throw Error('Unavailable catalog file');
  return new Uint8Array(await res.arrayBuffer());
}

function lock() {
  // Additional policies only tighten the original page policy. Apply this
  // before enabling file input, even when the user opens a local model twice.
  const meta = document.createElement('meta');
  meta.httpEquiv = 'Content-Security-Policy';
  meta.content =
    "default-src 'none'; img-src data: blob:; connect-src blob:; base-uri 'none'; form-action 'none'";
  document.head.append(meta);
}

export async function prepare(params) {
  const selected = parseSelection(params);
  if (params.has('fx') && (!selected || selected.review || selected.slug.startsWith('screen/')))
    throw Error('Unknown selection');
  const list = samples.map(([slug, element, label]) => ({ slug, element, label }));
  if (selected) {
    const hit = list.find((item) => item.slug === selected.slug);
    if (hit) {
      hit.element = selected.palette || hit.element;
      list.splice(list.indexOf(hit), 1);
      list.unshift(hit);
    } else list.unshift({ slug: selected.slug, element: selected.palette, label: selected.name });
  }

  const files = new Map();
  const read = (path) => {
    if (!files.has(path)) files.set(path, fetchBytes('../catalog/' + path));
    return files.get(path);
  };
  const data = async (path) => JSON.parse(new TextDecoder().decode(await read(path)));
  const loaded = new Map();
  function prepareAsset(path) {
    if (!loaded.has(path)) {
      const bytes = 'assets/' + path;
      loaded.set(
        path,
        Promise.all([read(bytes + '.provenance.json'), read(bytes)]).then(async ([, body]) => {
          if (path.endsWith('.png')) {
            const url = URL.createObjectURL(new Blob([body], { type: 'image/png' }));
            try {
              cacheFileTexture(path, await new T.TextureLoader(new T.LoadingManager()).loadAsync(url));
            } finally {
              URL.revokeObjectURL(url);
            }
          } else cacheMeshData(path, await data(bytes));
        }),
      );
    }
    return loaded.get(path);
  }
  const fxData = Promise.all(
    list.map(async (item) => {
      const fx = await data('data/' + item.slug + '.json');
      const row = gameplayRow(fx, rig);
      item.element ||= fx.defaultElement;
      if (fx.id + '/' + fx.style !== item.slug || !row.elements.includes(item.element))
        throw Error('Invalid selection');
      await Promise.all(assetsFor(fx).map(prepareAsset));
      item.row = row;
      item.event = item.slug === selected?.slug ? gameEvent(row, params.get('event')) : undefined;
      item.duration = fx.duration;
      item.motion = fx.motion.kind;
      return [item.slug, fx];
    }),
  );
  const [entries, mill, license] = await Promise.all([
    fxData,
    fetchBytes('../guides/model-break/Models/windmill.glb'),
    fetchBytes('LICENSE.txt'),
    read('kit/effect.mjs.txt'),
  ]);
  const registry = createRegistry(Object.fromEntries(entries));
  lock();
  return {
    list,
    registry,
    example: () => modelData(mill.buffer.slice(0), true),
    async download(item, info, includeMill) {
      // Use only preloaded public files. No model path or data can enter this ZIP.
      const module = await packModule(
        { slug: item.slug, element: item.element, event: item.event?.key },
        (path) => {
          if (!files.has(path)) throw Error('Missing resource');
          return files.get(path);
        },
        new AbortController().signal,
      );
      const readme = [
        '# Tavlei FX · ' + item.row.id + ':' + item.element,
        '',
        ...(includeMill
          ? [
              '## Run the windmill',
              '',
              'Extract the folder. With Node.js 22.23 or later, run npm install and npm run dev. Open the local Vite address. Drag to orbit and use Play effect to trigger the effect again.',
              '',
              'The Landmarks windmill is a study in review. The mesh and textures are CC0. The animation and example code are MIT.',
              '',
            ]
          : []),
        'Use three@0.187.0 and the original GLB loaded through GLTFLoader. Keep the node order used for placement. Add gltf.scene to your existing scene first.',
        'The attachment uses child indices and local offsets. Your model stays separate. The preview follows rigid transforms. Skin and morph deformation can move vertices away from the attachment.',
        '',
        '## Setup',
        '',
        '~~~js',
        info.setup,
        '~~~',
        '',
        'Call play() whenever needed. A running loop reuses its handle. A status can be refreshed. Check both endpoints if a projectile has a moving target.',
        'The module includes its own effect data, asset credits and license notices. Keep the three.js dependency in your project.',
        '',
      ].join('\n');
      const out = zipSync(
        {
          ...(includeMill
            ? {
                ...Object.fromEntries(
                  Object.entries(starter(module.filename)).map(([name, source]) => [name, strToU8(source)]),
                ),
                'public/model.glb': mill,
              }
            : {}),
          [module.filename]: module.bytes,
          'attachment.mjs': strToU8(info.code + '\n'),
          'README.md': strToU8(readme),
          'LICENSE.txt': license,
        },
        { level: 6, mtime: new Date(2026, 0, 1) },
      );
      saveDownload({ filename: module.filename.slice(0, -4) + '-placement.zip', bytes: out });
    },
  };
}
