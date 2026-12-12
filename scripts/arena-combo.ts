import { comboAssets } from './combo-assets';
import { parseCombo } from './parse-combo';
import { generateCombo } from './generate-combo';
import { writeFileSync } from 'node:fs';
import { combos, recipes } from '../examples/showcase/recipes';

const [name, output, mask, ...extra] = process.argv.slice(2);
const match = parseCombo(name, mask);

if (name === '--textures') {
  const selection = parseCombo(output);
  if (!selection || mask !== undefined || extra.length) {
    console.error('Expected --textures followed by one combo name or shared link.');
    process.exitCode = 1;
  } else {
    const { files } = comboAssets(selection);
    console.log(JSON.stringify([...files].sort().map(file => 'assets/' + file), null, 2));
  }
} else if (!name || name === '--list') {
  console.log(JSON.stringify(combos.map(([key, title]) => ({
    key, title, layers: recipes[key].map(layer => layer.title),
  })), null, 2));
} else if (!match || extra.length) {
  console.error('Expected an arena name or link, optional output.mjs (or -) and optional nonempty binary layer mask. Use --list.');
  process.exitCode = 1;
} else {
  const { key, mask: selected } = match;
  const source = generateCombo(key, selected);
  if (!output || output === '-') process.stdout.write(source);
  else writeFileSync(output, source, { flag: 'wx' });
}
