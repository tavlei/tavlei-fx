import { viteTextures } from './vite-textures';
import { comboAssets } from './combo-assets';
import { execFileSync } from 'node:child_process';
import { ensureStarterBuild, packStarter } from './pack-starter';
import { accessSync, copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { parseCombo } from './parse-combo';
import { generateCombo } from './generate-combo';

const launch = process.argv[2] === '--dev';
const [name, folder, archive, ...extra] = process.argv.slice(launch ? 3 : 2);
const match = parseCombo(name);
if (!match || !folder || extra.length || (launch && archive !== undefined)) {
  throw Error('Expected "Singularity" new-folder [path/to/tavlei-fx.tgz]');
}
const { key, title, mask, layers } = match;
const variant = mask?.includes('0') ? ' / ' + layers.length + ' of ' + mask.length : '';
const { definitions, files } = comboAssets(match);
const hasLoops = layers.some(layer => layer.handle);
const dir = resolve(folder);
if (existsSync(dir)) throw Error('Starter destination already exists. Choose a new directory.');
accessSync(dirname(dir));
if (archive) accessSync(archive);
else {
  if (!process.env.npm_execpath) throw Error('Run via npm run arena:starter or provide an archive.');
  ensureStarterBuild(files, process.env.npm_execpath);
}
mkdirSync(dir); // Only a new directory. Never replace application files.
const write = (file: string, text: string) => writeFileSync(join(dir, file), text, { flag: 'wx' });
const target = join(dir, 'tavlei-fx.tgz');
if (archive) copyFileSync(archive, target);
else packStarter(target, files, process.env.npm_execpath!);
write('package.json', JSON.stringify({
  name: 'arena-' + key, private: true, type: 'module',
  scripts: { dev: 'vite', build: 'vite build', preview: 'vite preview' },
  dependencies: { three: '0.187.0', 'tavlei-fx': 'file:./tavlei-fx.tgz' },
  devDependencies: { vite: '8.4.1', '@types/three': '0.187.0' },
}, null, 2));
const query = '?show=' + key + (mask ? '&layers=' + mask : '');
const list = layers.map(({ title, ref, style, impact }) =>
  '- ' + title + ' — `' + ref + '`' + (impact ? ' → `' + impact + '` on hit' : '') + ' (' + style + ')');
const task =
  'Integrate the ' + title + ' selection (' + query + ') from the attached starter folder into my three.js game. ' +
    'Read `main.js` for the registry setup. Use `combo.ts` for TypeScript or `combo.mjs` for JavaScript, as in the preview. ' +
    'Use the matching `effects.json` and texture paths from `vite.config.js`. ' +
    'Keep my scene, camera, renderer and gameplay logic. Use the full Tavlei FX package if my game already has it. ' +
    'Call `playCombo(fx, at)` at the chosen world position. ' +
    (hasLoops ? 'Save the returned function and call it when the ability ends. ' : '') +
    'Run `fx.update(dt)` once per frame with seconds, including during fade-out. ' +
    'Verify the effect and replay in a browser and check that all textures load.';
write('README.md', [
  '# ' + title + variant + ' · Tavlei FX',
  '',
  'Run these commands in this folder with Node.js 22.12+ and npm. Keep `tavlei-fx.tgz` beside `package.json`.',
  '',
  '```sh',
  'npm install',
  'npm run dev',
  '```',
  '',
  'Open the local URL printed by Vite. With reduced motion enabled, press Play to begin. ' +
    'Use Pause, Resume and Replay.' + (hasLoops ? ' Stop loops ends continuous emission and lets particles fade.' : ''),
  '',
  'Choose Code, select JavaScript, TypeScript or AI prompt, then press Copy. Give the agent access to this starter folder. The source also works without WebGL 2. Retry after enabling graphics acceleration.',
  '',
  'For a production preview, run `npm run build` then `npm run preview`. ' +
    'The Vite plugin in `vite.config.js` serves the textures locally and copies them into the build.',
  '',
  '## Selected layers',
  '',
  ...list,
  '',
  'To recreate this selection from a Tavlei FX checkout, run `npm ci` there and choose a new destination:',
  '',
  '```sh',
  'npm run arena:starter -- "' + query + '" ../' + key + '-demo',
  '```',
  '',
  archive ? 'The TypeScript module requires your custom archive to export the Fx type from `tavlei-fx/game`.' :
    'For TypeScript, import the Fx type from `tavlei-fx/game`. The compact package exposes only createFxWithRegistry, createRegistry and texturesReady at both entry points.',
  '',
  '## Task for a coding agent',
  '',
  '> ' + task,
  '',
].join('\n'));
write('effects.json', JSON.stringify(definitions));
write('combo.mjs', generateCombo(key, mask));
write('combo.ts', generateCombo(key, mask, true));
write('vite.config.js', viteTextures(files, true));
write('index.html', `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · Tavlei FX</title>
<style>
body{margin:0;background:#090914;color:#faf6ed;font:16px system-ui}
canvas{display:block;width:100vw;height:100dvh}
header,footer{position:absolute;left:6vw}header{top:5vh}footer{bottom:6vh;right:6vw;display:flex;flex-wrap:wrap;gap:6px}
h1{font-size:clamp(24px,5vw,48px);font-weight:500;letter-spacing:-.04em;margin:.1em 0}
small{color:#c6b6ff;letter-spacing:.18em}
button{color:inherit;background:#211e33;border:1px solid #736596;padding:12px clamp(8px,2.4vw,22px);border-radius:24px;font:inherit;cursor:pointer}
button:disabled{opacity:.5;cursor:default}
button:first-child{background:#e2d5ff;color:#181527}
body.fallback header{position:static}
body.fallback{padding:5vh 6vw}
main{max-width:760px}
dialog{box-sizing:border-box;width:min(92vw,760px);max-height:92dvh;background:#100e21;color:inherit;border:1px solid #736596;border-radius:16px}
dialog::backdrop{background:#050310cc}
#source label{display:block}
select{font:inherit;margin:0 0 12px 6px}
dialog textarea{max-height:40dvh}
dialog form{display:inline;margin-left:8px}
#source output{display:block;font-size:14px;min-height:20px}
main form{display:none}
@media(max-width:420px){footer button{font-size:14px;padding:12px 6px}}
textarea{display:block;width:100%;box-sizing:border-box;margin:8px 0 16px;padding:12px;background:#161326;color:inherit;border:1px solid #736596;line-height:1.5}
</style>
<canvas></canvas><header><small>TAVLEI FX${variant}</small><h1>${title}</h1></header>
<main hidden>
<h2>3D preview unavailable</h2>
<p>Try a browser with WebGL 2 and hardware acceleration enabled. You can still copy this module into your three.js project. See README.md for setup.</p>
<button id="retry">Retry</button>
</main>
<dialog aria-label="Combo source">
<section id="source">
<label>Content<select><option value="combo.mjs">JavaScript</option><option value="combo.ts">TypeScript</option><option value="AI prompt">AI prompt</option></select></label>
<label><span>combo.mjs</span><textarea rows="12" readonly></textarea></label>
<button id="copy">Copy</button><form method="dialog"><button>Close</button></form>
<output aria-live="polite"></output>
</section>
</dialog>
<footer><button id="replay">Play</button> <button id="pause" disabled>Pause</button> ${hasLoops ? '<button id="stop" disabled>Stop loops</button>' : ''}<button id="code">Code</button></footer>
<script type="module" src="./main.js"></script></html>`);
write('main.js', `import * as THREE from 'three'
import { createFxWithRegistry, createRegistry, texturesReady } from 'tavlei-fx'
import definitions from './effects.json'
import { playCombo } from './combo.mjs'
import source from './combo.mjs?raw'
import typedSource from './combo.ts?raw'

const dialog = document.querySelector('dialog')
const content = dialog.querySelector('select')
const feedback = dialog.querySelector('output')
const task = ${JSON.stringify(task)}
const filename = dialog.querySelector('span')
const field = dialog.querySelector('textarea')
function showSource() {
  filename.textContent = content.value
  feedback.textContent = ''
  field.value = content.value === 'AI prompt' ? task : content.value === 'combo.ts' ? typedSource : source
}
content.onchange = showSource
dialog.querySelector('#copy').onclick = async () => {
  const text = field.value
  feedback.textContent = ''
  try {
    await navigator.clipboard.writeText(text)
    if (text === field.value) feedback.textContent = 'Copied'
  } catch {
    if (text !== field.value) return
    field.focus()
    field.select()
    feedback.textContent = 'Selected. Copy manually.'
  }
}
field.onfocus = () => field.select()
showSource()

const canvas = document.querySelector('canvas')
let renderer
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
} catch (error) {
  console.error(error)
  canvas.remove()
  document.querySelector('footer').remove()
  document.body.classList.add('fallback')
  document.querySelector('main').hidden = false
  document.querySelector('#retry').before(document.querySelector('#source'))
  document.querySelector('#retry').onclick = () => location.reload()
}
if (renderer) start(renderer)

function start(renderer) {
  const registry = createRegistry(definitions)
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
    if (paused && fx) renderer.render(scene, camera)
  }
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const replayButton = document.querySelector('#replay')
  const pauseButton = document.querySelector('#pause')
  let fx, stop, last, paused = true
  resize()
  window.addEventListener('resize', resize)
  const stopButton = document.querySelector('#stop')
  function frame(now) {
    fx.update(Math.max(0, Math.min(0.1, (now - last) / 1000)))
    last = now
    renderer.render(scene, camera)
  }
  function setPaused(value) {
    paused = value
    pauseButton.textContent = paused ? 'Resume' : 'Pause'
    last = performance.now()
    renderer.setAnimationLoop(paused ? null : frame)
  }
  async function replay() {
    paused = false
    replayButton.textContent = 'Replay'
    pauseButton.disabled = true
    pauseButton.textContent = 'Pause'
    renderer.setAnimationLoop(null)
    fx?.dispose()
    const current = fx = createFxWithRegistry({ scene, renderer, camera, registry })
    stop = playCombo(fx)
    if (stopButton) stopButton.disabled = false
    await texturesReady()
    if (current !== fx) return
    pauseButton.disabled = false
    setPaused(paused)
  }
  let resumeAfterCode = false
  document.querySelector('#code').onclick = () => {
    resumeAfterCode = !paused
    if (resumeAfterCode) setPaused(true)
    feedback.textContent = ''
    dialog.showModal()
  }
  dialog.onclose = () => {
    if (!resumeAfterCode) return
    if (pauseButton.disabled) paused = false // replay starts after textures load
    else setPaused(false)
  }
  pauseButton.onclick = () => setPaused(!paused)
  motion.addEventListener('change', () => {
    if (motion.matches && fx) {
      resumeAfterCode = false
      setPaused(true)
    }
  })
  replayButton.onclick = replay
  if (stopButton) stopButton.onclick = () => {
    stop?.()
    stop = undefined
    stopButton.disabled = true
  }
  if (!motion.matches) replay()
}
`);
if (launch) {
  // Start only after this invocation created the directory and finished writing the project.
  const npm = process.env.npm_execpath!;
  const run = (...args: string[]) => execFileSync(process.execPath, [npm, ...args], { cwd: dir, stdio: 'inherit' });
  console.log('Installing', title, 'in', dir);
  run('install');
  run('run', 'dev');
} else {
  console.log(title, dir, files.size, 'texture candidates. Run npm install and npm run dev there.');
}
