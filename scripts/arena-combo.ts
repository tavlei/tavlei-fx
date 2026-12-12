import { viteTextures } from './vite-textures';
import { assetSelection, textureSelection } from './combo-assets';
import { parseCombo } from './parse-combo';
import { generateCombo } from './generate-combo';
import { writeFileSync } from 'node:fs';
import { combos, recipes } from '../examples/showcase/recipes';

const [name, output, mask, ...extra] = process.argv.slice(2);
const match = parseCombo(name, mask);

if (name === '--vite' || name === '--registry') {
  const definitions: Record<string, unknown> = {};
  const inputs = process.argv.slice(4);
  const files = new Set<string>();
  if (!output || !inputs.length) throw Error('Expected ' + name + ' new-file combo [combo ...]');
  for (const input of inputs) {
    const selection = assetSelection(input);
    if (!selection) throw Error('Expected a combo, copied arena link or effect ID/style');
    Object.assign(definitions, selection.definitions);
    for (const file of selection.files) files.add(file);
  }
  writeFileSync(output, name === '--vite' ? viteTextures(files) : JSON.stringify(definitions), { flag: 'wx' });
} else if (name === '--textures') {
  const selection = textureSelection(output);
  if (!selection || mask !== undefined || extra.length) {
    console.error('Expected --textures followed by one combo, copied arena link or effect ID/style.');
    process.exitCode = 1;
  } else {
    const files = selection;
    console.log(JSON.stringify([...files].sort().map(file => 'assets/' + file), null, 2));
  }
} else if (!name || name === '--list') {
  console.log(JSON.stringify(combos.map(([key, title]) => ({
    key, title, layers: recipes[key].map(layer => layer.title),
  })), null, 2));
} else if (!match || extra.length) {
  console.error('Expected an arena name or link, optional output.mjs, output.ts or - and optional nonempty binary layer mask. Use --list.');
  process.exitCode = 1;
} else {
  const { key, mask: selected } = match;
  if (output && /\.d\.m?ts$/i.test(output)) throw Error('Choose a source file, not a declaration file.');
  const source = generateCombo(key, selected, !!output && /\.m?ts$/i.test(output));
  if (!output || output === '-') process.stdout.write(source);
  else writeFileSync(output, source, { flag: 'wx' });
}
