import { defaultScene, maxFrame, request, sceneUrl, settings, snippet } from './ground.mjs';
import { stage } from './stage.js';

const id = (x) => document.getElementById(x);
const canvas = document.querySelector('canvas');
const state = settings(location.search);
const palette = [...document.querySelectorAll('[data-color]')];
const display = () => state.frame / 60;
const base = id('module').getAttribute('href');
const frame = id('frame'),
  angle = id('angle');
let view,
  playing = false,
  pending,
  resume = false,
  start;
function pause(keep = playing) {
  resume = keep && state.frame > 0 && state.frame < maxFrame;
  playing = false;
  cancelAnimationFrame(pending);
  id('play').textContent = resume ? 'Resume' : 'Replay';
}
function move() {
  frame.value = state.frame;
  id('time').textContent = display().toFixed(2) + ' s';
  view?.render(state);
}
function update() {
  angle.value = state.degrees;
  id('angle-value').textContent = state.degrees + '°';
  id('step').checked = state.obstruction;
  id('compare').value = state.compare;
  id('before').textContent = state.compare === 'through' ? 'Depth test off' : 'No offset';
  id('explain').textContent =
    state.compare === 'through'
      ? 'The first ring can draw through solid objects. Use the step to check where the edge disappears in the second view.'
      : 'Both views use the same frame. The second uses a small depth offset. The difference depends on your GPU, camera angle and resolution.';
  for (const b of palette) b.setAttribute('aria-pressed', String(b.dataset.color === state.element));
  id('module').href = base.replace('%3Aice', '%3A' + state.element);
  id('call').querySelector('code').textContent = snippet(state.element);
  id('task').textContent = request(state.element);
  move();
}
function replay(now) {
  if (!playing) return;
  const next = Math.max(state.frame, Math.min(maxFrame, Math.floor(((now - start) * 60) / 1000)));
  if (next !== state.frame) {
    state.frame = next;
    move();
  }
  if (next === maxFrame) {
    pause();
    return;
  }
  pending = requestAnimationFrame(replay);
}
function fallback() {
  pause();
  view?.dispose();
  view = undefined;
  canvas.hidden = id('controls').hidden = id('captions').hidden = id('share').parentElement.hidden = true;
  id('cover').hidden = id('fallback').hidden = false;
}
function activate() {
  try {
    view = stage(canvas);
    canvas.hidden = id('controls').hidden = id('captions').hidden = id('share').parentElement.hidden = false;
    id('cover').hidden = id('fallback').hidden = true;
    update();
  } catch {
    fallback();
  }
}
const clipboard = new Map();
async function copy(value, target) {
  const label = id(target + '-status');
  const token = Symbol();
  clipboard.set(label, token);
  label.replaceChildren();
  try {
    await navigator.clipboard.writeText(value);
    if (clipboard.get(label) === token) label.textContent = 'Copied.';
  } catch {
    if (clipboard.get(label) !== token) return;
    const field = document.createElement('textarea');
    field.readOnly = true;
    field.rows = target === 'share' ? 3 : 6;
    field.setAttribute('aria-label', 'Select and copy');
    field.value = value;
    label.append('Select and copy the text below.', field);
    field.focus();
    field.select();
  }
}
function clear() {
  for (const label of clipboard.keys()) label.replaceChildren();
  clipboard.clear();
}
id('task').parentElement.hidden = false;
for (const b of document.querySelectorAll('[data-copy]')) {
  b.hidden = false;
  b.onclick = () => copy(id(b.dataset.copy).textContent, b.dataset.copy === 'material' ? 'material' : 'call');
}
id('share').onclick = () => {
  pause();
  copy(sceneUrl(state), 'share');
};
id('play').onclick = () => {
  clear();
  if (playing) {
    pause();
    return;
  }
  playing = true;
  if (!resume) state.frame = 0;
  start = performance.now() - (state.frame * 1000) / 60;
  id('play').textContent = 'Pause';
  move();
  pending = requestAnimationFrame(replay);
};
id('compare').onchange = () => {
  clear();
  state.compare = id('compare').value;
  update();
};
id('step').onchange = () => {
  clear();
  state.obstruction = id('step').checked;
  update();
};
id('reset').onclick = () => {
  clear();
  Object.assign(state, defaultScene);
  pause(false);
  update();
};
for (const b of palette)
  b.onclick = () => {
    clear();
    state.element = b.dataset.color;
    update();
  };
angle.oninput = () => {
  clear();
  state.degrees = Number(angle.value);
  update();
};
frame.oninput = () => {
  clear();
  state.frame = Number(frame.value);
  pause(false);
  move();
};
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  fallback();
});
canvas.addEventListener('webglcontextrestored', activate);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
});
if ('ResizeObserver' in window) new ResizeObserver(() => view?.render(state)).observe(id('views'));
else window.addEventListener('resize', () => view?.render(state));
window.addEventListener('pagehide', (e) => {
  pause();
  if (!e.persisted) view?.dispose();
});
update();
activate();
