// Apply to the complete published site after packaging downloadable kits.
import { existsSync, globSync, readFileSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { hasModel } from '../examples/previews/landmarks.mjs';
import { assetsFor } from './fx-assets.mjs';
import { writeOverlay } from './site-overlay.mjs';
import { packMesh } from './mesh-json.mjs';

export function packDefinition(original) {
  const fx = JSON.parse(original);
  // Retain the numeric spelling, including signed zero. Skip quoted strings.
  const text = original
    .toString('utf8')
    .replace(/"(?:\\.|[^"\\])*"|[ \t\n\r]+/g, (s) => (s[0] === '"' ? s : ''));
  const bytes = Buffer.from(text);
  if (bytes.length >= original.length) return original;
  if (!isDeepStrictEqual(fx, JSON.parse(bytes))) throw Error('Changed effect definition');
  return bytes;
}
export function packSiteData(source, destination) {
  const read = (name) => readFileSync(join(source, name), 'utf8');
  const scan = (pattern) =>
    globSync(pattern, { cwd: source })
      .map((file) => file.split(sep).join('/'))
      .sort();
  const definitions = scan('catalog/data/*/*/*.json');
  if (!definitions.length) throw Error('Missing catalog data');
  const index = JSON.parse(read('preview/index.json'));
  if (!Array.isArray(index) || !index.length) throw Error('Missing preview rows');
  const models = new Set(),
    meshes = new Set();
  for (const row of index) {
    const { slug } = row;
    if (!/^[a-z0-9_]+\/[a-z0-9_]+\/[a-z0-9_]+$/.test(slug)) throw Error('Invalid study slug');
    const fx = JSON.parse(read('preview/data/' + slug + '.json'));
    if (slug !== fx.id + '/' + fx.style) throw Error('Mismatched study');
    const keep = hasModel(row);
    for (const file of assetsFor(fx)) {
      if (!file.endsWith('.mesh.json')) continue;
      const path = 'preview/assets/' + file;
      meshes.add(path);
      if (keep) models.add(path);
    }
  }
  // A mesh may be shared with a model. Keep those bytes even when the
  // first use is a particle so standalone GLB downloads match the ZIP.
  return writeOverlay(source, destination, [...definitions, ...[...meshes].sort()], (file, original) => {
    if (file.startsWith('catalog/')) return packDefinition(original);
    if (models.has(file)) return original;
    return packMesh(original, read(file + '.provenance.json'));
  });
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const [source, destination, extra] = process.argv.slice(2);
  if (!source || !/^out\/[a-zA-Z0-9_-]+$/.test(destination) || extra !== undefined)
    throw Error('Usage: node scripts/pack-site-data.mjs <site> out/<fresh-folder>');
  if (existsSync(destination)) throw Error('Choose a fresh output folder');
  const report = packSiteData(resolve(source), destination);
  console.log(
    'Checked',
    report.scanned,
    'files. Packed',
    report.changed.length,
    'and saved',
    report.saved,
    'bytes.',
  );
}
