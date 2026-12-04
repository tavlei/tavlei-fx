import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadTaxonomy } from '../src/taxonomy';
import { loadCatalog } from '../src/search';
import { buildCatalogJson, catalogJsonIsCurrent, writeCatalogJson } from '../src/search/catalog-json';

const root = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const out = resolve(root, 'catalog.json');
const text = buildCatalogJson(loadTaxonomy(resolve(root, 'taxonomy')), loadCatalog(resolve(root, 'catalog.yaml')));

if (process.argv[2] === '--check') {
  if (!catalogJsonIsCurrent(out, text)) {
    console.error('catalog:check failed: catalog.json is stale; run `npm run catalog:json`');
    process.exit(1);
  }
  console.log('catalog:check: catalog.json is current');
} else {
  writeCatalogJson(out, text);
  console.log(`wrote ${out}`);
}
