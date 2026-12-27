// node scripts/build-steps.mjs [<study checkout> <sprite gallery>]
// Keep the starter's dev dependencies separate from the engine workspaces.
import { readFileSync as read, writeFileSync as write, cpSync, globSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { strToU8, zipSync } from 'three/addons/libs/fflate.module.js';

const src = 'examples/steps',
  work = 'out/game',
  dest = 'out/steps';
const [sources, sheets] = process.argv.slice(2);
const { revision, patterns, fox } = JSON.parse(read(src + '/assets.json'));
const site = 'https://tavlei.github.io/tavlei-fx/sprites/';
const repo = 'https://raw.githubusercontent.com/tavlei/tavlei-fx/' + revision + '/';
mkdirSync(work + '/public', { recursive: true });
for (const f of globSync(src + '/*')) cpSync(f, work + f.slice(src.length));
const files = {};
async function copy({ path, sha256 }, file, root, base) {
  let data;
  if (root) data = read(root + '/' + path);
  else {
    const res = await fetch(base + path);
    if (!res.ok) throw Error('Could not load ' + path + ' (' + res.status + ')');
    data = Buffer.from(await res.arrayBuffer());
  }
  if (createHash('sha256').update(data).digest('hex') !== sha256) throw Error('Different sprite: ' + path);
  write(work + '/public/' + file, data);
  files[file] = 'data:image/png;base64,' + data.toString('base64');
}
await copy(fox, 'fox.png', sheets, site);
for (let i = 0; i < patterns.length; i += 4)
  await Promise.all(patterns.slice(i, i + 4).map((p) => copy(p, p.key + '.png', sources, repo)));
const npm = (...args) => execFileSync('npm', args, { cwd: work, stdio: 'inherit' });
npm('ci', '--no-audit', '--no-fund');
npm('test');
npm('run', 'build');
cpSync(work + '/dist', dest, { recursive: true });
const notices = read(work + '/node_modules/vue/LICENSE', 'utf8');
write(dest + '/Vue-LICENSE.txt', notices);
// Embed the same build for double-click play from a local file. Data URLs
// keep pixel reads available without a server or a cross-origin request.
const html = read(dest + '/index.html', 'utf8')
  .replace(
    /<link [^>]*href="\.\/([^"]+\.css)"[^>]*>/,
    (_, url) => '<style>' + read(dest + '/' + url) + '</style>',
  )
  .replace(
    /<script [^>]*src="\.\/([^"]+\.js)"[^>]*><\/script>/,
    (_, url) =>
      '<script type="module">globalThis.spellTiles=' +
      JSON.stringify(files) +
      ';\n' +
      read(dest + '/' + url, 'utf8').replaceAll('</script', '<\\/script') +
      '</script>',
  );
if (!html.includes('globalThis.spellTiles=') || html.includes('rel="stylesheet"'))
  throw Error('Incomplete single-file build');
const zip = { 'Play.html': strToU8(html), LICENSE: read('LICENSE'), 'Vue-LICENSE.txt': strToU8(notices) };
for (const file of [...globSync(src + '/*'), ...globSync(work + '/public/*.png')]) {
  const local = file.startsWith(src + '/') ? file.slice(src.length + 1) : file.slice(work.length + 1);
  zip[local] = read(file);
}
write('out/Tavlei-FX-Spellstep.zip', zipSync(zip, { level: 6 }));
console.log('Packed', patterns.length, 'attacks and a standalone game');
