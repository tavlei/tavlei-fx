import { createGlade } from './stage.js';
import { dispose } from './clearing.js';
import { names, readState, shareUrl, end, wrap } from './timing.mjs';

const el = (id) => document.getElementById(id);
const stage = el('stage'),
  message = el('message');
const page = 'https://tavlei.github.io/tavlei-fx/guides/tree-fall/';
const trees = [...document.querySelectorAll('[data-tree]')];
const marks = [...document.querySelectorAll('[data-cue]')];
const ticks = [...document.querySelectorAll('.ticks i')];
const state = readState(location.href);
const fields = [
  el('aim'),
  el('time'),
  el('reset'),
  el('speed'),
  el('share'),
  el('play'),
  el('agent'),
  ...marks,
];
const cache = new Map();
let glade,
  request,
  current,
  ready = false,
  playing = false,
  previous,
  frameId,
  rate = 1,
  drag;
const deg = (value) => (value > 180 ? value - 360 : value);

function announce(text) {
  message.textContent = text;
  el('manual').hidden = true;
}
function address() {
  if (location.protocol === 'file:') return;
  try {
    history.replaceState(null, '', shareUrl(state).slice(page.length));
  } catch {}
}
function range(node, value) {
  node.value = String(value);
  node.style.setProperty(
    '--fill',
    ((value - Number(node.min)) / (Number(node.max) - Number(node.min))) * 100 + '%',
  );
}
function run(value) {
  playing = value;
  previous = undefined;
  cancelAnimationFrame(frameId);
  const button = el('play');
  button.classList.toggle('running', playing);
  button.querySelector('span').textContent = playing
    ? 'Pause'
    : state.time >= end
      ? 'Replay'
      : state.time > 0
        ? 'Resume'
        : 'Fell tree';
  if (playing) frameId = requestAnimationFrame(tick);
}
function view() {
  glade.frame(state.angle, state.time);
  const time = Math.round(state.time * 1000) / 1000;
  const angle = state.angle === 180 && el('aim').value === '-180' ? -180 : deg(state.angle);
  range(el('time'), time);
  range(el('aim'), angle);
  el('degrees').value = angle + '°';
  el('aim').setAttribute('aria-valuetext', angle + ' degrees');
  el('time').setAttribute('aria-valuetext', time.toFixed(3) + ' seconds');
  el('clock').textContent = time.toFixed(2) + ' s';
  const last = marks.findLast((b) => time >= current.events[b.dataset.cue]);
  for (const b of marks) {
    b.classList.toggle('passed', time >= current.events[b.dataset.cue]);
    b.setAttribute('aria-current', String(b === last));
  }
}
function tick(now) {
  if (!playing) return;
  if (previous !== undefined) state.time = Math.min(end, state.time + ((now - previous) * rate) / 1000);
  previous = now;
  view();
  if (state.time >= end) {
    run(false);
    address();
  } else frameId = requestAnimationFrame(tick);
}
function seek(t, save = true) {
  if (!ready) return;
  state.time = t;
  run(false);
  view();
  if (save) address();
}
function play() {
  if (!ready) return;
  if (playing) seek(state.time);
  else {
    if (state.time >= end) state.time = 0;
    announce('');
    view();
    run(true);
  }
}
el('play').onclick = play;
el('time').oninput = () => seek(el('time').valueAsNumber, false);
el('time').onchange = el('aim').onchange = address;
el('reset').onclick = () => seek(0);
el('aim').oninput = () => {
  state.angle = wrap(el('aim').valueAsNumber);
  seek(state.time, false);
};
el('speed').onclick = () => {
  rate = rate === 1 ? 0.5 : 1;
  el('speed').setAttribute('aria-pressed', String(rate === 0.5));
};
for (const button of marks) button.onclick = () => seek(current.events[button.dataset.cue]);
document.addEventListener('visibilitychange', () => {
  if (document.hidden && playing) seek(state.time);
});
function point(event) {
  if (!ready || event.pointerId !== drag) return;
  state.angle = glade.angleAt(event, state.angle);
  view();
}
stage.onpointerdown = (e) => {
  if (!ready || e.button !== 0 || !e.isPrimary) return;
  drag = e.pointerId;
  stage.setPointerCapture(drag);
  seek(0);
  point(e);
};
stage.onpointermove = point;
stage.onlostpointercapture = () => {
  drag = undefined;
  address();
};
stage.onpointerup = (e) => {
  point(e);
  if (drag === e.pointerId) stage.releasePointerCapture(drag);
};

async function model(name, signal) {
  if (!names.includes(name)) throw Error('Unknown tree');
  if (cache.has(name)) return cache.get(name);
  let data;
  if (window.woodland) {
    const str = atob(window.woodland[name]);
    data = Uint8Array.from(str, (c) => c.charCodeAt(0)).buffer;
  } else {
    const response = await fetch('Models/' + name + '.glb', { signal });
    if (!response.ok) throw Error('Cannot load model');
    data = await response.arrayBuffer();
  }
  signal.throwIfAborted();
  cache.set(name, data);
  return data;
}
async function select(name, time = 0) {
  request?.abort();
  request = new AbortController();
  const { signal } = request;
  run(false);
  ready = false;
  announce('');
  for (const node of fields) node.disabled = true;
  for (const b of trees) b.setAttribute('aria-pressed', String(b.dataset.tree === name));
  const file = name + '.glb';
  el('model').href = 'Models/' + file;
  el('model').download = 'tavlei-' + file;
  el('model').querySelector('span').textContent = 'Download ' + file;
  el('filename').textContent = file;
  el('notice').hidden = false;
  el('notice').textContent = 'Loading ' + name + '…';
  el('still').hidden = false;
  el('gap').textContent = '';
  for (const b of marks) b.querySelector('b').textContent = '—';
  try {
    if (!glade) glade = createGlade(stage);
    const bytes = await model(name, signal);
    const body = await glade.load(bytes.slice(0));
    if (signal.aborted) {
      body.close();
      dispose(body.model);
      return;
    }
    glade.install(name, body);
    current = body;
    state.tree = name;
    const delta = Math.round((body.events.land - body.events.brush) * 1000);
    el('gap').textContent = 'The crown lands ' + delta + ' ms after the first branch.';
    for (const [i, b] of marks.entries()) {
      const at = current.events[b.dataset.cue];
      b.querySelector('b').textContent = at.toFixed(3) + ' s';
      ticks[i].style.left = (100 * at) / end + '%';
    }
    ready = true;
    for (const node of fields) node.disabled = false;
    seek(time);
    el('still').hidden = true;
    el('notice').hidden = true;
  } catch (err) {
    if (signal.aborted) return;
    ready = false;
    el('notice').textContent = glade
      ? 'Model unavailable. Choose a tree to retry.'
      : 'Interactive view needs WebGL 2. Downloads still work.';
  }
}
for (const b of trees) b.onclick = () => select(b.dataset.tree);
async function copy(text, button) {
  const node = button.querySelector('span') ?? button;
  if (!node.dataset.title) node.dataset.title = node.textContent;
  try {
    await navigator.clipboard.writeText(text);
    node.textContent = 'Copied';
    clearTimeout(button.restore);
    button.restore = setTimeout(() => (node.textContent = node.dataset.title), 1600);
    announce(button === el('share') ? 'Link copied. It opens on this frame.' : 'Copied to clipboard.');
  } catch {
    announce('Select and copy the text below.');
    const out = el('manual');
    out.hidden = false;
    out.value = text;
    out.focus();
    out.select();
  }
}
el('share').onclick = () => {
  seek(state.time);
  copy(shareUrl(state), el('share'));
};
el('copy').onclick = () => copy(el('source').textContent, el('copy'));
el('agent').onclick = () => {
  seek(state.time);
  const { tree, angle } = state;
  const { cut, brush, land } = current.events;
  const a = (angle * Math.PI) / 180;
  const text = [
    'Make the ' +
      tree +
      ' tree fall in my existing three.js game. Use the Tavlei FX Woodcut preview model at ' +
      page +
      'Models/' +
      tree +
      '.glb and the helper at ' +
      page +
      'fell.mjs.',
    'Match this frame ' +
      shareUrl(state) +
      '. Place the upright model at the stump on level ground and face local +X along [' +
      Math.cos(a).toFixed(5) +
      ', 0, ' +
      (-Math.sin(a)).toFixed(5) +
      '] in world space.',
    'Use the existing chop event. Play Fell once and clamp the last frame. Advance the mixer once per tick in seconds. Read the clip events and trigger cut at ' +
      cut +
      ' s, brush at ' +
      brush +
      ' s and land at ' +
      land +
      ' s. Keep rewards and collision logic unchanged.',
    'Try a second tree at another heading and test a slow frame that crosses both impacts. At teardown, call tree.dispose() and release only resources you own. Include licenses from ' +
      page +
      'LICENSE.txt.',
  ];
  copy(text.join('\n'), el('agent'));
};
if (location.protocol === 'file:') {
  const offline = el('offline');
  offline.textContent = 'Browse the four studies online';
  offline.href = 'https://tavlei.github.io/tavlei-fx/preview/?set=Woodcut';
  offline.removeAttribute('download');
}
select(state.tree, state.time);
