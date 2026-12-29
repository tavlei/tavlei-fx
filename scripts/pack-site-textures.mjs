// Build an optional, lossless overlay for a *complete* static site.
// The source checkout, FXIR, downloadable releases and source receipts stay intact.
import { createHash } from 'node:crypto';
import { existsSync, globSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { packTexture } from '../site/scripts/poster-png.mjs';

const digest = (data) => createHash('sha256').update(data).digest('hex');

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
  mkdirSync(destination);
  const changed = [];
  for (const file of files) {
    if (skip.has(file)) continue;
    const original = read(file);
    const meta = (file.startsWith('textures/') ? 'catalog/assets/' : '') + file + '.provenance.json';
    const proof = file.startsWith('sprites/') ? '' : read(meta).toString('utf8');
    const packed = packTexture(original, proof);
    if (original === packed) continue;
    const path = join(destination, 'files', file);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, packed, { flag: 'wx' });
    changed.push({
      file,
      before: original.length,
      after: packed.length,
      source: digest(original),
      packed: digest(packed),
    });
  }
  const saved = changed.reduce((n, row) => n + row.before - row.after, 0);
  const report = { scanned: files.length, saved, changed };
  writeFileSync(join(destination, 'report.json'), JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });
  return report;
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
