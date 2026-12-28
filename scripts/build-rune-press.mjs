import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { zipSync } from 'three/addons/libs/fflate.module.js';
import assert from 'node:assert/strict';

const [source, output] = process.argv.slice(2);
if (!source || !output) throw Error('Pass the screenshot folder and a fresh output directory.');
const files = {};
const names = ['three-hits', 'three-hits-ja', 'first-seal', 'lightning', 'seal-twelve', 'icon', 'ember'];
for (const name of [...names.map((x) => x + '.jpg'), 'five-casts.mp4']) {
  const input = readFileSync(join(source, name));
  if (name.endsWith('.jpg')) assert.equal(input.readUInt16BE(0), 0xffd8);
  else assert.equal(input.toString('ascii', 4, 8), 'ftyp');
  files[name] = input;
}
const press = 'examples/fiber/press';
const archive = Object.fromEntries(
  Object.entries({
    ...files,
    'README.md': readFileSync(join(press, 'README.md')),
    'LICENSE.txt': readFileSync('LICENSE'),
  }).map(([path, data]) => ['Rune-Break-Press/' + path, data]),
);
files['Rune-Break-Press.zip'] = zipSync(archive, { level: 0, mtime: new Date(2026, 0, 1) });
files['index.html'] = readFileSync(join(press, 'index.html'));
mkdirSync(output);
for (const [path, buffer] of Object.entries(files)) writeFileSync(join(output, path), buffer, { flag: 'wx' });
console.log('Wrote', Object.keys(files).length, 'files to', output);
