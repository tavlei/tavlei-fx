import { execFileSync } from 'node:child_process';
import { accessSync, copyFileSync, renameSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseCombo } from './parse-combo';
import { generateCombo } from './generate-combo';

const [name, folder, archive, ...extra] = process.argv.slice(2);
const match = parseCombo(name);
if (!match || !folder || extra.length) {
  throw Error('Expected "Singularity" new-folder [path/to/tavlei-fx.tgz]');
}
const { key, title, mask, layers } = match;
const variant = mask?.includes('0') ? ' / ' + layers.length + ' of ' + mask.length : '';
const definitions: Record<string, unknown> = {};
const files = new Set<string>();
for (const { ref, style, impact } of layers) {
  for (const id of [ref.split(':')[0], impact].filter(Boolean)) {
    const data = readFileSync(`effects/${id}/${style}.fx.json`, 'utf8');
    definitions[id + '/' + style] = JSON.parse(data, (field, value) => {
      if (field === 'file' && typeof value === 'string' && /^textures\/[\w/-]+\.png$/.test(value)) files.add(value);
      return value;
    });
  }
}
const hasLoops = layers.some(layer => layer.handle);
const dir = resolve(folder);
if (archive) accessSync(archive);
else {
  if (!process.env.npm_execpath) throw Error('Run via npm run arena:starter or provide an archive.');
  accessSync('runtimes/web/dist/index.js');
}
mkdirSync(dir); // Only a new directory. Never replace application files.
const write = (file: string, text: string) => writeFileSync(join(dir, file), text, { flag: 'wx' });
const target = join(dir, 'tavlei-fx.tgz');
if (archive) copyFileSync(archive, target);
else {
  const packed = execFileSync(process.execPath, [process.env.npm_execpath!, 'pack', './runtimes/web',
    '--ignore-scripts', '--pack-destination', dir, '--silent'], { encoding: 'utf8' }).trim();
  renameSync(join(dir, packed), target);
}
write('package.json', JSON.stringify({
  name: 'arena-' + key, private: true, type: 'module',
  scripts: { dev: 'vite', build: 'vite build', preview: 'vite preview' },
  dependencies: { three: '0.187.0', 'tavlei-fx': 'file:./tavlei-fx.tgz' },
  devDependencies: { vite: '8.4.1' },
}, null, 2));
write('effects.json', JSON.stringify(definitions));
write('combo.mjs', generateCombo(key, mask));
write('vite.config.js', `import { readFileSync } from 'node:fs'
const root = import.meta.resolve('tavlei-fx/package.json')
const files = ${JSON.stringify([...files])}.map(name => ({
  fileName: 'assets/' + name,
  source: readFileSync(new URL('assets/' + name, root))
}))
export default {
  appType: 'mpa',
  plugins: [{
    name: 'combo-textures',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const file = files.find(f => req.url?.split('?')[0].endsWith('/' + f.fileName))
        if (!file) return next()
        res.setHeader('Content-Type', 'image/png')
        res.end(file.source)
      })
    },
    generateBundle() {
      for (const file of files) this.emitFile({ type: 'asset', ...file })
    }
  }]
}
`);
write('index.html', `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · Tavlei FX</title>
<style>
body{margin:0;background:#090914;color:#faf6ed;font:16px system-ui}
canvas{display:block;width:100vw;height:100dvh}
header,footer{position:absolute;left:6vw}header{top:5vh}footer{bottom:6vh}
h1{font-size:clamp(24px,5vw,48px);font-weight:500;letter-spacing:-.04em;margin:.1em 0}
small{color:#c6b6ff;letter-spacing:.18em}
button{color:inherit;background:#211e33;border:1px solid #736596;padding:12px 22px;border-radius:24px;font:inherit;cursor:pointer}
button:disabled{opacity:.5;cursor:default}
button:first-child{background:#e2d5ff;color:#181527}
</style>
<canvas></canvas><header><small>TAVLEI FX${variant}</small><h1>${title}</h1></header>
<footer><button id="replay">Replay</button> ${hasLoops ? '<button id="stop">Stop loops</button>' : ''}</footer>
<script type="module" src="./main.js"></script></html>`);
write('main.js', `import * as THREE from 'three'
import { createFxWithRegistry, createRegistry, texturesReady } from 'tavlei-fx'
import definitions from './effects.json'
import { playCombo } from './combo.mjs'

const registry = createRegistry(definitions)
const renderer = new THREE.WebGLRenderer({ canvas: document.querySelector('canvas'), antialias: true })
const scene = new THREE.Scene()
scene.background = new THREE.Color('#090914')
const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 100)
const x = ${key === 'wings' ? -2.4 : 0}
function resize() {
  const {clientWidth: w, clientHeight: h} = renderer.domElement
  renderer.setSize(w, h, false)
  camera.aspect = w / h
  camera.position.set(x, 2.5, Math.max(6, ${key === 'wings' ? 5.6 : 4} / camera.aspect))
  camera.lookAt(x, 1, 0)
  camera.updateProjectionMatrix()
}
resize()
window.addEventListener('resize', resize)
const stopButton = document.querySelector('#stop')
let fx, stop, last
async function replay() {
  renderer.setAnimationLoop(null)
  fx?.dispose()
  const current = fx = createFxWithRegistry({ scene, renderer, camera, registry })
  stop = playCombo(fx)
  if (stopButton) stopButton.disabled = false
  await texturesReady()
  if (current !== fx) return
  last = performance.now()
  renderer.setAnimationLoop(now => {
    fx.update(Math.max(0, Math.min(0.1, (now - last) / 1000)))
    last = now
    renderer.render(scene, camera)
  })
}
document.querySelector('#replay').onclick = replay
if (stopButton) stopButton.onclick = () => {
  stop?.()
  stop = undefined
  stopButton.disabled = true
}
replay()
`);
console.log(title, dir, files.size, 'texture candidates. Run npm install and npm run dev there.');
