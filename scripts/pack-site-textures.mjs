// Build an optional, lossless overlay for a *complete* static site.
// The source checkout, FXIR, downloadable releases and source receipts stay intact.
import { existsSync, globSync, readFileSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { packTexture } from '../site/scripts/poster-png.mjs';
import { writeOverlay } from './site-overlay.mjs';

export function packSiteTextures(source, destination) {
  const read = (name) => readFileSync(join(source, name));
  const glob = (pattern) =>
    globSync(pattern, { cwd: source })
      .map((path) => path.split(sep).join('/'))
      .sort();
  const steps = JSON.parse(readFileSync(new URL('../examples/steps/assets.json', import.meta.url)));
  const skip = new Set([
    'sprites/' + steps.fox.path,
    ...steps.patterns.map((row) => 'preview/assets/' + row.path),
  ]);
  // Previously published GLBs embed these files directly. Keep browser
  // downloads byte-identical to the ones in the original collections.
  const index = JSON.parse(read('preview/index.json'));
  if (!Array.isArray(index) || !index.length) throw Error('Missing preview rows');
  for (const { slug } of index) {
    if (!/^[a-z0-9_]+\/[a-z0-9_]+\/[a-z0-9_]+$/.test(slug)) throw Error('Invalid study slug');
    const fx = JSON.parse(read('preview/data/' + slug + '.json'));
    for (const part of fx.emitters) {
      const file = part.render.texture?.file;
      if (part.render.mode === 'mesh' && file) skip.add('preview/assets/' + file);
    }
  }
  const files = [
    'preview/assets/textures/**/*.png',
    'sprites/sheets/*/{effect,poster}.png',
    'catalog/assets/textures/**/*.png',
    'textures/**/*.png',
  ].flatMap(glob);
  if (!files.length) throw Error('No site textures');
  return writeOverlay(source, destination, files, (file, original) => {
    if (skip.has(file)) return original;
    const meta = (file.startsWith('textures/') ? 'catalog/assets/' : '') + file + '.provenance.json';
    const proof = file.startsWith('sprites/') ? '' : read(meta).toString('utf8');
    return packTexture(original, proof);
  });
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const [source, destination, extra] = process.argv.slice(2);
  if (!source || !/^out\/[a-zA-Z0-9_-]+$/.test(destination) || extra !== undefined)
    throw Error('Usage: node scripts/pack-site-textures.mjs <site> out/<fresh-folder>');
  if (existsSync(destination)) throw Error('Choose a fresh output folder');
  const result = packSiteTextures(resolve(source), destination);
  console.log(
    'Checked',
    result.scanned,
    'textures. Packed',
    result.changed.length,
    'and saved',
    result.saved,
    'bytes.',
  );
}
