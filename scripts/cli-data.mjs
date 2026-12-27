// Both release formats carry the read-only catalog and the same authored FXIR.
// Keep the packaging allowlist independent of the user's checkout contents.
import { globSync, readFileSync } from 'node:fs';

export function addCatalog(add) {
  const read = (f) => readFileSync(f, 'utf8');
  for (const file of ['catalog.yaml', 'spec/render-rig.json', ...globSync('taxonomy/*.yaml').sort()]) {
    add(file.replaceAll('\\', '/'), read(file));
  }
  const definitions = globSync('effects/*/*/*.fx.json').sort();
  if (!definitions.length) throw Error('No definitions');
  for (const f of definitions) {
    const fx = JSON.parse(read(f));
    const canonical = 'effects/' + fx.id + '/' + fx.style + '.fx.json';
    if (canonical !== f.replaceAll('\\', '/') || !Object.hasOwn(fx.elements, fx.defaultElement))
      throw Error('Inconsistent definition ' + f);
    add(canonical, JSON.stringify(fx) + '\n');
  }
  return definitions.length;
}
