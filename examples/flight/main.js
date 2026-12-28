import { sceneOptions, defaultHeight, looks, snippet, task } from './flight.mjs';
import { stage } from './stage.js';

const el = (id) => document.getElementById(id);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const canvas = document.querySelector('canvas');
const height = el('height');
const q = sceneOptions(location.search);
let value = q.height,
  look = q.look,
  engine = q.engine,
  frozen = q.frozen || reduced.matches;
let air = value > 0 ? value : defaultHeight;
let view,
  busy = false,
  visible = true,
  animation,
  frame = 0,
  last;
const initial = new Map(['attach', 'events', 'tick'].map((id) => [id, el(id).innerHTML]));
const tokens = new Map();
function clear(id) {
  tokens.set(id, Symbol());
  el(id).replaceChildren();
}
async function copy(text, id) {
  clear(id);
  const token = tokens.get(id);
  try {
    await navigator.clipboard.writeText(text);
    if (token === tokens.get(id)) el(id).textContent = 'Copied.';
  } catch {
    if (token !== tokens.get(id)) return;
    const field = document.createElement('textarea');
    field.readOnly = true;
    field.rows = id === 'link-result' ? 3 : 5;
    field.value = text;
    field.setAttribute('aria-label', 'Select and copy');
    el(id).append('Select and copy the text below.', field);
    field.focus();
    field.select();
  }
}

function sample() {
  for (const b of document.querySelectorAll('[data-look]'))
    b.setAttribute('aria-pressed', String(b.dataset.look === look.key));
  for (const b of document.querySelectorAll('[data-engine]'))
    b.setAttribute('aria-pressed', String(b.dataset.engine === engine));
  el('effect').textContent = 'aura/wings:' + look.element + ' · ' + look.style;
  el('sample').textContent = snippet(look, engine);
  if (engine === 'unity') {
    el('attach').innerHTML =
      'On the right, pass a <code>Transform</code>. Create a child at the player’s back and assign it to the <code>back</code> field. The effect follows its world position.';
    el('events').innerHTML =
      'Save this component as <code>FlightWings.cs</code> and add it to the player. Call <code>TakeOff()</code> once at liftoff and <code>Land()</code> on landing or cancellation.';
    el('tick').textContent =
      'The Unity driver updates the effect. Disabling this component also stops the loop.';
  } else {
    for (const [key, html] of initial) el(key).innerHTML = html;
  }
  el('setup').href = 'https://github.com/tavlei/tavlei-fx#' + (engine === 'unity' ? 'unity' : 'threejs');
  el('setup').textContent = engine === 'unity' ? 'Set up Unity 6 URP ↗' : 'Set up three.js ↗';
  clear('copy-result');
  clear('link-result');
}

function pose() {
  height.value = String(value);
  el('metres').textContent = value.toFixed(2) + ' m';
  height.setAttribute('aria-valuetext', value.toFixed(2) + ' metres');
  const flying = (animation?.to ?? value) > 0;
  el('land').textContent = flying ? 'Land both' : 'Take off';
  el('pause').textContent = frozen ? 'Resume' : 'Pause';
  const text =
    value === 0
      ? 'Both loops have stopped. Take off to start them again.'
      : 'The left spell stays at takeoff height. The right spell follows the player.';
  if (el('state').textContent !== text) el('state').textContent = text;
}

function request() {
  if (frame || !view || busy || !visible || document.hidden || (frozen && !animation)) return;
  frame = requestAnimationFrame(tick);
}
function tick(now) {
  frame = 0;
  if (!view || busy || !visible || document.hidden || (frozen && !animation)) return;
  const dt = Math.min(0.05, (now - (last ?? now)) / 1000);
  last = now;
  if (animation) {
    const a = animation;
    a.t = Math.min(1, a.t + dt / 0.64);
    const f = a.to > a.from ? 1 - (1 - a.t) ** 3 : a.t ** 2;
    value = a.t === 1 ? a.to : a.from + (a.to - a.from) * f;
    if (a.t === 1) animation = null;
    view.move(value);
    pose();
  }
  view.draw(frozen ? 0 : dt);
  request();
}
function freeze(state) {
  frozen = state;
  if (frozen && animation) {
    animation = null;
    value = Number(height.value);
    view?.move(value);
    view?.draw();
  }
  last = undefined;
  pose();
  request();
}
function jump() {
  const to = (animation?.to ?? value) > 0 ? 0 : air;
  clear('link-result');
  if (frozen || reduced.matches) {
    animation = null;
    value = to;
    view.move(value);
    view.draw();
  } else {
    animation = { from: value, to, t: 0 };
    request();
  }
  pose();
}
function controls(disabled) {
  for (const id of ['land', 'pause', 'height']) el(id).disabled = disabled;
}
function failed() {
  if (frame) cancelAnimationFrame(frame);
  frame = 0;
  animation = null;
  controls(true);
  el('fallback').hidden = false;
  el('still').hidden = false;
  el('state').textContent = 'The still shows the fire preset. Choose any style to see its code.';
  const old = view;
  view = undefined;
  old?.dispose();
}
async function load() {
  sample();
  if (!view) return;
  controls(true);
  animation = null;
  value = Number(height.value);
  busy = true;
  last = undefined;
  try {
    if (!(await view.select(look, value)) || !view) return;
    view.resize();
    view.draw();
    el('still').hidden = true;
    busy = false;
    controls(false);
    pose();
    request();
  } catch {
    failed();
  }
}
for (const b of document.querySelectorAll('[data-look]'))
  b.onclick = () => {
    const next = looks.find((x) => x.key === b.dataset.look);
    if (!next || look === next) return;
    look = next;
    load();
  };
for (const b of document.querySelectorAll('[data-engine]'))
  b.onclick = () => {
    engine = b.dataset.engine;
    sample();
  };
height.oninput = () => {
  animation = null;
  value = Number(height.value);
  if (value > 0) air = value;
  clear('link-result');
  pose();
  view.move(value);
  view.draw();
};
el('land').onclick = jump;
el('pause').onclick = () => freeze(!frozen);
el('copy').onclick = () => copy(snippet(look, engine), 'copy-result');
el('agent').onclick = () => copy(task(look, engine), 'copy-result');
el('share').onclick = () => {
  const url = new URL(document.querySelector('link[rel=canonical]').href);
  url.search = new URLSearchParams({ height: height.value, look: look.key, engine, still: '1' });
  copy(url.href, 'link-result');
};
for (const id of ['agent', 'copy', 'share']) el(id).disabled = false;

sample();
pose();
try {
  view = stage(canvas);
  canvas.addEventListener('webglcontextlost', failed, { once: true });
  new ResizeObserver(() => {
    if (view && !busy) {
      view.resize();
      view.draw();
    }
  }).observe(canvas);
  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    last = undefined;
    request();
  }).observe(canvas);
  document.addEventListener('visibilitychange', () => {
    last = undefined;
    request();
  });
  reduced.addEventListener('change', () => {
    if (reduced.matches) freeze(true);
  });
  window.addEventListener('pagehide', (e) => {
    if (!e.persisted) view?.dispose();
  });
  load();
} catch {
  failed();
}
