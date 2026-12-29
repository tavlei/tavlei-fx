// The home search uses the same authored variants and ranking as find_effect.
// Serve no factory briefs, paths or unpublished backlog rows to the browser.
import { readFileSync } from 'node:fs';
import { gameplayRow } from './gameplay-row';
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
      variants.push(gameplayRow(fx, rig));
    }
  }
  return { variants, ...publicIndex(index) };
}
