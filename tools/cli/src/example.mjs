import { stillName } from '../../../scripts/still-name.mjs';
import { assetsFor } from '../../../scripts/fx-assets.mjs';
import { callFor, endCall, unityExample, exampleText } from '../../../scripts/effect-call.mjs';
import { gameEvent, gameEvents } from '../../../scripts/game-events.mjs';
import { eventIn } from '../../../scripts/event-search.mjs';
import { gameplayRow } from '../../../scripts/gameplay-row.ts';
import { readFileSync } from 'node:fs';
const rig = JSON.parse(readFileSync(new URL('../../../spec/render-rig.json', import.meta.url), 'utf8'));

function gameplayFor(row, element, event) {
  const link = new URL('https://tavlei.github.io/tavlei-fx/');
  link.searchParams.set('fx', row.id + ':' + element);
  link.searchParams.set('style', row.style);
  link.searchParams.set('event', event.key);
  return {
    event: event.key,
    task: event.task,
    three: exampleText(row, element, 'three', event.key),
    unity: exampleText(row, element, 'unity', event.key),
    link: link.href,
  };
}

// Generate examples only from the definitions discovered by the CLI. A
// request can select a known palette, never a filesystem path or a URL.
export function makeExample(fx, element, { phrase = '', event } = {}) {
  const { id, style } = fx;
  if (!fx.taxonomy?.lifecycle || !Array.isArray(fx.emitters) || !Object.hasOwn(fx.elements, element)) return;
  if (!/^[a-z0-9_]+\/[a-z0-9_]+$/.test(id) || ![style, element].every((v) => /^[a-z0-9_]+$/.test(v))) return;
  const lifecycle = fx.taxonomy.lifecycle;
  const row = gameplayRow(fx, rig);
  const selected = gameEvent(row, event ?? eventIn(row, phrase));
  const cleanup = endCall(row);
  const url = new URL('https://tavlei.github.io/tavlei-fx/catalog/en/effects/' + id + '/');
  url.searchParams.set('style', style);
  url.searchParams.set('element', element);
  return {
    style,
    element,
    lifecycle,
    registryKey: id + '/' + style,
    events: gameEvents(row).map((e) => e.key),
    ...(selected ? { gameplay: gameplayFor(row, element, selected) } : {}),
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
