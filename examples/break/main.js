import { phase, models, length } from './pose.mjs';
import { loadModel, panel, stage } from './stage.js';

const el = (id) => document.getElementById(id);
const canvas = document.querySelector('canvas');
const dots = [...document.querySelectorAll('.pin')];
const buttons = [...document.querySelectorAll('[data-id]')];
const input = el('timing');
const controls = [input, el('play'), el('hit'), el('before')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const url = new URL(location.href);
const base = 'https://tavlei.github.io/tavlei-fx/guides/model-break/';
const library = new Map();
const params = url.searchParams;
const first = models.find((item) => item.id === params.get('model')) ?? models[0];
const value = Number(params.get('at'));
const initial = params.get('at') && value >= 0 && value <= 4 ? value : first.time;
const label = { idle: 'Idle', hit: 'First frame', break: 'Break', build: 'Build' };
let board,
  views,
  info,
  at,
  mode,
  playhead,
  lastTick,
  token = 0;
let visible = true,
  requested = false;

function code() {
  el('download').href = 'Models/' + info.id + '.glb';
  el('download').setAttribute('aria-label', 'Get ' + info.name + ' GLB');
  el('code').textContent = `import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { shatter } from './shatter.mjs';

// Call once for each building in your scene.
export async function addBuilding(scene) {
  const loader = new GLTFLoader();
  const model = await loader.loadAsync('/${info.id}.glb');
  scene.add(model.scene);
  const fx = shatter(model);
  return {
    root: model.scene,
    tick: (dt) => fx.update(dt), // seconds
    destroy: fx.hit,
    respawn: fx.reset,
  };
}`;
  el('copy-state').textContent = '';
}

function mark(which) {
  for (const name of ['before', 'hit']) el(name).setAttribute('aria-pressed', String(which === name));
  el('play').textContent = which === 'auto' ? 'Pause' : which === 'paused' ? 'Resume' : 'Play sequence';
}

function display() {
  if (!views) return;
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.round((canvas.clientWidth * ratio) / 2),
    h = Math.round(canvas.clientHeight * ratio);
  if (!w || !h) return;
  const [which, t] = mode === 'before' ? ['idle', at] : phase(playhead, at);
  const head = Math.round((canvas.clientWidth < 490 ? 23 : 33) * ratio);
  const height = Math.max(1, h - head - Math.round(19 * ratio));
  board.resize(w * 2, h);
  board.clear();
  for (const [i, view] of views.entries()) {
    view.show(which, t, at);
    board.draw(view, i * w, head, w, height);
    const dot = dots[i];
    dot.hidden = which === 'build' || (which === 'break' && t > 0.08);
    if (!dot.hidden) {
      const [x, y] = view.track();
      dot.style.left = (x + i) * 50 + '%';
      dot.style.top = ((head + y * height) * 100) / h + '%';
    }
  }
  const name = mode === 'before' ? 'Before hit' : label[which];
  if (el('phase').textContent !== name) el('phase').textContent = name;
}
function request() {
  if (requested || !visible || document.hidden || mode !== 'auto' || !views) return;
  requested = true;
  requestAnimationFrame((stamp) => {
    requested = false;
    if (mode !== 'auto' || !views || !visible || document.hidden) return;
    const dt = lastTick ? Math.min(0.1, (stamp - lastTick) / 1000) : 0;
    lastTick = stamp;
    playhead = (playhead + dt) % length(at);
    display();
    request();
  });
}
function setMode(next) {
  mode = next;
  if (next === 'before' || next === 'hit') playhead = at;
  lastTick = 0;
  mark(mode);
  display();
  request();
}
function measure() {
  const delta = views.map((v) => v.measure(at));
  el('cut').textContent = info.label + ' jump ' + delta[0];
  el('kept').textContent = info.label + ' jump ' + delta[1];
  el('note').textContent =
    'The dot tracks ' +
    {
      windmill: 'one sail tip.',
      gatehouse: 'the bottom of the gate.',
      observatory: 'the end of the telescope.',
      'tea-house': 'the left lantern.',
    }[info.id] +
    ' Move the slider to inspect the first frame of Break.';
}

async function choose(item, time = item.time, start = reduced.matches ? 'hit' : 'auto') {
  const current = ++token;
  views = null;
  for (const c of controls) c.disabled = true;
  info = item;
  for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.id === info.id));
  input.value = time;
  at = input.valueAsNumber;
  el('seconds').textContent = at.toFixed(2) + ' s';
  el('note').textContent = 'Loading ' + info.name + '…';
  code();
  try {
    if (!board) board = stage(canvas);
    if (!library.has(item.id)) {
      library.set(
        item.id,
        loadModel(item).then((src) => [false, true].map((keep) => panel(src, item, keep))),
      );
    }
    const result = await library.get(item.id);
    if (current !== token) return;
    views = result;
    measure();
    playhead = 0;
    setMode(start);
    el('still').hidden = true;
    for (const c of controls) c.disabled = false;
  } catch {
    library.delete(item.id);
    if (current !== token) return;
    views = null;
    el('cut').textContent = 'Direct switch';
    el('kept').textContent = 'Additive clip';
    el('note').textContent =
      'The scene needs WebGL 2 and a readable model. You can still download the GLB and code.';
    el('still').hidden = false;
  }
}

input.addEventListener('input', () => {
  at = input.valueAsNumber;
  el('seconds').textContent = at.toFixed(2) + ' s';
  measure();
  setMode('hit');
});
el('before').onclick = () => setMode('before');
el('hit').onclick = () => setMode('hit');
el('play').onclick = () => {
  if (mode !== 'paused') {
    if (mode === 'auto') return setMode('paused');
    playhead = 0;
  }
  setMode('auto');
};
for (const b of buttons) b.onclick = () => choose(models.find((m) => m.id === b.dataset.id));
async function copy(text, status) {
  try {
    await navigator.clipboard.writeText(text);
    status.textContent = 'Copied.';
  } catch {
    status.textContent = text;
    const range = document.createRange();
    range.selectNodeContents(status);
    getSelection()?.removeAllRanges();
    getSelection()?.addRange(range);
  }
}
el('copy').onclick = () => copy(el('code').textContent, el('copy-state'));
el('share').onclick = () => {
  const link = new URL(base);
  link.searchParams.set('model', info.id);
  link.searchParams.set('at', at.toFixed(2));
  link.searchParams.set('frame', mode === 'before' ? 'before' : 'hit');
  copy(link.href, el('note'));
};
new ResizeObserver(display).observe(canvas);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  lastTick = 0;
  request();
}).observe(canvas);
document.addEventListener('visibilitychange', () => {
  lastTick = 0;
  request();
});
reduced.addEventListener('change', () => {
  if (reduced.matches && views) setMode('hit');
});
const frame = params.get('frame');
choose(first, initial, ['hit', 'before'].includes(frame) ? frame : undefined);
