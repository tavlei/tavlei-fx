import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSite, writeSite } from '../src/build';
import { loadSiteData } from '../src/data';
import { validate } from '../src/validate';

const root = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const dist = resolve(root, 'site/dist');
const data = loadSiteData(root);
const built = buildSite(data);
const errors = validate(built.files);
if (errors.length) {
  console.error(`site:build failed (${errors.length} problems):\n` + errors.slice(0, 20).join('\n'));
  process.exit(1);
}
writeSite(built.files, dist);
console.log(`site:build: ${built.pages.length} pages (${data.effects.length} effects x 4 languages + hubs) -> ${dist}`);
