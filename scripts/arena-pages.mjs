// Build a static site with the offline arena's exact bundle but fetch only textures in use.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import './arena-offline.mjs';

const output = 'out/arena-pages';
mkdirSync(output, { recursive: true });
const html = readFileSync('out/Tavlei-Arena.html', 'utf8');
const prefix = 'window.arenaTextures=';
const start = html.indexOf(prefix) + prefix.length;
const end = html.indexOf(';\n', start);
if (start < prefix.length || end < start) throw Error('Missing arena texture map');
const textures = JSON.parse(html.slice(start, end));
for (const [path, data] of Object.entries(textures)) {
  if (!/^textures\/[\w/-]+\.png$/.test(path) || !data.startsWith('data:image/png;base64,')) {
    throw Error('Unexpected arena asset: ' + path);
  }
  mkdirSync(dirname(output + '/' + path), { recursive: true });
  writeFileSync(output + '/' + path, Buffer.from(data.split(',')[1], 'base64'));
  textures[path] = './' + path;
}
writeFileSync(output + '/Tavlei-Arena.html', html.slice(0, start) + JSON.stringify(textures) + html.slice(end));
writeFileSync(output + '/index.html', readFileSync('out/Start.html', 'utf8')
  .replace('<header>Tavlei FX', '<header><a href="https://github.com/tavlei/tavlei-fx">Tavlei FX ↗</a>')
  .replace('Everything runs locally.', '<a href="https://github.com/tavlei/tavlei-fx"><u>Get the source on GitHub</u></a>.'));
writeFileSync(output + '/arena-preview.webp', readFileSync('out/arena-preview.webp'));
writeFileSync(output + '/.nojekyll', '');
