import { stillName } from '../../../scripts/still-name.mjs';
import { assetsFor } from '../../../scripts/fx-assets.mjs';
import { callFor, endCall, unityExample } from '../../../scripts/effect-call.mjs';
import { isSingleAnchor, placementFor } from '../../../tools/render/src/view.ts';
import { readFileSync } from 'node:fs';
const rig = JSON.parse(readFileSync(new URL('../../../spec/render-rig.json', import.meta.url), 'utf8'));

// Generate examples only from the definitions discovered by the CLI. A
// request can select a known palette, never a filesystem path or a URL.
export function makeExample(fx, element) {
  const { id, style } = fx;
  if (!fx.taxonomy?.lifecycle || !Array.isArray(fx.emitters) || !Object.hasOwn(fx.elements, element)) return;
  if (!/^[a-z0-9_]+\/[a-z0-9_]+$/.test(id) || ![style, element].every((v) => /^[a-z0-9_]+$/.test(v))) return;
  const lifecycle = fx.taxonomy.lifecycle;
  const row = { id, style, lifecycle, attach: fx.taxonomy.attach, single: isSingleAnchor(fx), ...placementFor(fx, rig) };
  const cleanup = endCall(row);
  const url = new URL('https://tavlei.github.io/tavlei-fx/catalog/en/effects/' + id + '/');
  url.searchParams.set('style', style);
  url.searchParams.set('element', element);
  return {
    style,
    element,
    lifecycle,
    registryKey: id + '/' + style,
    source: callFor(row, element),
    ...(cleanup ? { cleanup } : {}),
    unity: unityExample(row, element),
    assets: assetsFor(fx)
      .sort()
      .map((p) => 'assets/' + p),
    preview: url.href,
    poster: 'https://tavlei.github.io/tavlei-fx/catalog/thumbs/' + stillName(id + '/' + style, fx.defaultElement, element) + '.png',
  };
}
