import { generateCombo } from './generate-combo';
import { writeFileSync } from 'node:fs';
import { combos, recipes, layerMask } from '../examples/showcase/recipes';

const [name, output, mask, ...extra] = process.argv.slice(2);
const normalize = (s: string) => s.toLowerCase().replace(/[ _-]/g, '');
const match = combos.find(([key, title]) =>
  [key, title].some(s => normalize(s) === normalize(name ?? '')));

if (!name || name === '--list') {
  console.log(JSON.stringify(combos.map(([key, title]) => ({
    key, title, layers: recipes[key].map(layer => layer.title),
  })), null, 2));
} else if (!match || extra.length || (mask !== undefined && mask !== layerMask(match[0], mask))) {
  console.error('Expected an arena name, optional output.mjs (or -) and optional nonempty binary layer mask. Use --list.');
  process.exitCode = 1;
} else {
  const [key] = match;
  const source = generateCombo(key, mask);
  if (!output || output === '-') process.stdout.write(source);
  else writeFileSync(output, source, { flag: 'wx' });
}
