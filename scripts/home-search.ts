// The home search uses the same authored variants and ranking as find_effect.
// Serve no factory briefs, paths or unpublished backlog rows to the browser.
import { readFileSync } from 'node:fs';
import { isSingleAnchor, placementFor } from '../tools/render/src/view';
import { loadCore } from '../tools/cli/src/core';
import { publicIndex } from '../spec/src/search/browser';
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
        ...(fx.motion.kind === 'homing' ? { homing: true } : {}),
        ...placementFor(fx, rig),
      });
    }
  }
  return { variants, ...publicIndex(index) };
}
