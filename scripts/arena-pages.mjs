// Build a static site with the offline arena's exact bundle but fetch only textures in use.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import './arena-offline.mjs';
import { assetMime } from './fx-assets.mjs';

const embed = process.argv.includes('--embed');
const output = embed ? 'out/arena-embed' : 'out/arena-pages';
mkdirSync(output, { recursive: true });
const html = readFileSync('out/Tavlei-Arena.html', 'utf8');
const prefix = 'window.arenaTextures=';
const start = html.indexOf(prefix) + prefix.length;
const end = html.indexOf(';\n', start);
if (start < prefix.length || end < start) throw Error('Missing arena texture map');
const textures = JSON.parse(html.slice(start, end));
for (const [path, data] of Object.entries(textures)) {
  if (!data.startsWith('data:' + assetMime(path) + ';base64,')) {
    throw Error('Unexpected arena asset: ' + path);
  }
  mkdirSync(dirname(output + '/' + path), { recursive: true });
  writeFileSync(output + '/' + path, Buffer.from(data.split(',')[1], 'base64'));
  if (embed) copyFileSync(path + '.provenance.json', output + '/' + path + '.provenance.json');
  textures[path] = './' + path;
}
const arena = html.slice(0, start) + JSON.stringify(textures) + html.slice(end);
if (embed) {
  writeFileSync(output + '/index.html', arena.replace('<head>', '<head>\n    <meta name="tavlei-embed" content="1">'));
  copyFileSync('LICENSE', output + '/LICENSE.txt');
  copyFileSync('examples/showcase/audio/sources.md', output + '/audio-sources.md');
  for (const dependency of ['three', 'three.quarks', 'quarks.core']) {
    copyFileSync('node_modules/' + dependency + '/LICENSE', output + '/' + dependency + '-license.txt');
  }
} else {
  writeFileSync(output + '/Tavlei-Arena.html', arena);
  writeFileSync(output + '/index.html', readFileSync('out/Start.html', 'utf8')
    .replace('<header>Tavlei FX', '<header><a href="https://github.com/tavlei/tavlei-fx">Tavlei FX ↗</a>')
    .replace('Everything runs locally.', '<a href="https://github.com/tavlei/tavlei-fx"><u>Get the source on GitHub</u></a>.')
    .replace('</nav>', '</nav><p><a href="https://tavlei.github.io/tavlei-fx/catalog/"><u>Browse and download individual effects</u></a> · ' +
      '<a href="https://tavlei.github.io/tavlei-fx/preview/"><u>Try effects in review</u></a> · ' +
      '<a href="https://tavlei.github.io/tavlei-fx/fiber/"><u>Play Rune Break in React Three Fiber</u></a> · ' +
      '<a href="https://github.com/tavlei/tavlei-fx/releases/download/v0.1.0-preview.1/Tavlei-FX-8-Starters.zip"><u>Download eight Vite starters</u></a></p>'));
  copyFileSync('docs/media/arena-preview.webp', output + '/arena-preview.webp');
  writeFileSync(output + '/.nojekyll', '');
}
