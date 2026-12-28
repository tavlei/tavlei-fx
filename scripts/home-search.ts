// The home search uses the same authored variants and ranking as find_effect.
// Serve no factory briefs, paths or unpublished backlog rows to the browser.
import { readFileSync } from 'node:fs';
import { isSingleAnchor, placementFor } from '../tools/render/src/view';
import { loadCore } from '../tools/cli/src/core';
import type { Fxir } from '../spec/src/fxir';
export function buildSearchData() {
  const { index, files } = loadCore();
  const rig = JSON.parse(readFileSync('spec/render-rig.json', 'utf8'));
  const variants = [];
  for (const [id, styles] of files) {
    for (const style of styles.keys()) {
      const slug = id + '/' + style;
      const fx: Fxir = JSON.parse(readFileSync('effects/' + slug + '.fx.json', 'utf8'));
      variants.push({
        id,
        style,
        lifecycle: fx.taxonomy.lifecycle,
        attach: fx.taxonomy.attach,
        elements: Object.keys(fx.elements),
        single: isSingleAnchor(fx),
        ...placementFor(fx, rig),
      });
    }
  }
  const { wordTerms, cjkTerms, maxWords, maxCjk, roleAttach, vocabulary } = index;
  const cells = index.cells.map(({ id, style, element, intensity, key, rank, demand }) => ({
    id,
    style,
    element,
    intensity,
    key,
    rank,
    demand,
  }));
  return {
    variants,
    cells,
    wordTerms: [...wordTerms],
    cjkTerms: [...cjkTerms],
    roleAttach: [...roleAttach],
    maxWords,
    maxCjk,
    vocabulary,
  };
}
