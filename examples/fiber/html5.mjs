// Package exactly what Vite emits. A local .env, editor backup or stale dist file must stay local.
import { readFileSync, writeFileSync } from 'node:fs';
import { build } from 'vite';
import { zipSync } from 'three/addons/libs/fflate.module.js';

const [output = 'Rune-Break-HTML5.zip', ...extra] = process.argv.slice(2);
if (extra.length || !output.endsWith('.zip')) throw Error('Usage: npm run html5 -- [archive.zip]');

const builds = await build({ publicDir: false, build: { write: false } });
const files = { 'LICENSE.txt': readFileSync('LICENSE') };
for (const { output } of [builds].flat()) {
  for (const file of output) {
    const name = file.fileName;
    if (!/^(?:[\w-]+\/)*[\w.-]+\.(?:js|css|html|md|png)$/.test(name) || Object.hasOwn(files, name))
      throw Error('Unexpected build entry ' + name);
    files[name] = Buffer.from(file.type === 'chunk' ? file.code : file.source);
  }
}
for (const name of ['index.html', 'daily/index.html', 'licenses.md']) {
  if (!files[name]?.length) throw Error('Missing build entry ' + name);
}

const archive = zipSync(files, { level: 9, mtime: new Date(2026, 0, 1) });
writeFileSync(output, archive, { flag: 'wx' });
console.log(`Created ${output} (${Object.keys(files).length} files, ${archive.length} bytes).`);
