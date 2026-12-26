// The CLI runs under tsx. Read the same recipes as the arena without bundling the browser runtime.
import { combos, recipes } from '../../../examples/showcase/recipes.ts';
import { parseCombo } from '../../../scripts/parse-combo.ts';
import { generateCombo } from '../../../scripts/generate-combo.ts';
import { comboAssets } from '../../../scripts/combo-assets.ts';

export function listCombos() {
  return { combos: combos.map(([key, title]) => ({
    key, title, layers: recipes[key].map(layer => layer.title),
  })) };
}

export function showCombo(root, selection, language = 'js') {
  const match = parseCombo(selection);
  if (!match) return;
  const { key, title, layers, mask } = match;
  const { definitions, files } = comboAssets(match, root);
  return {
    key, title, layers: layers.map(layer => layer.title), language,
    origin: [...layers[0].at],
    loopCount: layers.filter(layer => layer.handle).length,
    preset: '?show=' + key + (mask?.includes('0') ? '&layers=' + mask : ''),
    source: generateCombo(key, mask, language === 'ts'),
    registryKeys: Object.keys(definitions).sort(),
    textures: [...files].sort().map(file => 'assets/' + file),
  };
}
