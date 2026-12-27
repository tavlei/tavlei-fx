import { assetsFor } from '../../scripts/fx-assets.mjs';
import { indexOf, source } from './mix.mjs';

async function json(url) {
  const r = await fetch(url);
  if (!r.ok) throw Error('Cannot load ' + url);
  return r.json();
}
export async function collection() {
  const [core, review] = await Promise.all([
    json('library.json'),
    json('../preview/index.json').catch(() => []),
  ]);
  return indexOf([...core, ...review]);
}
const definitions = new Map();
export async function resolveLayers(layers) {
  return Promise.all(
    layers.map(async (l) => {
      if (!definitions.has(l.slug))
        definitions.set(
          l.slug,
          json(source(l) + 'data/' + l.slug + '.json')
            .then((fx) => {
              if (fx.id + '/' + fx.style !== l.slug || fx.duration !== l.duration)
                throw Error('The effect was updated. Reload the mixer.');
              return fx;
            })
            .catch((e) => {
              definitions.delete(l.slug);
              throw e;
            }),
        );
      const fx = await definitions.get(l.slug);
      if (!Object.hasOwn(fx.elements, l.element)) throw Error('This palette has changed.');
      return {
        slug: l.slug,
        pr: l.pr,
        at: l.at,
        x: l.x,
        y: l.y,
        element: l.element,
        mute: l.mute,
        duration: l.duration,
        lifecycle: l.lifecycle,
        fx,
      };
    }),
  );
}
export function resources(items) {
  const files = new Map();
  for (const row of items)
    for (const path of assetsFor(row.fx)) {
      const url = new URL(source(row) + 'assets/' + path, location.href).href;
      if (!files.has(path)) files.set(path, url);
    }
  return files;
}
