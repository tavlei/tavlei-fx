import { createFxWithRegistry, createRegistry } from 'tavlei-fx/game';
import definitions from 'lesson:effects';
import { buildStage } from './stage.js';
import { arrival, cast, delayMs, endMs, height, shots, snippet, task, tickMs } from './story.mjs';

const el = (id) => document.getElementById(id);
const qs = new URLSearchParams(location.search);
const registry = createRegistry(definitions);
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const inRange = (s, fallback, min, max, step) => {
  const v = Number(s);
  return s && Number.isFinite(v) && v >= min && v <= max ? Math.round(v / step) * step : fallback;
};
let shot = shots.find((s) => s.key === qs.get('shot')) ?? shots[0];
let engine = qs.get('engine') === 'unity' ? 'unity' : 'three';
let trigger = qs.get('trigger') === 'hit' ? 'hit' : 'timer';
let lift = inRange(qs.get('lift'), 1.1, 0, 1.2, 0.1);
let stage, fx, track;
let running = false,
  frame = 0,
  last,
  pending = 0,
  visible = true;
const definition = () => definitions[shot.flight.split(':')[0] + '/toon'];
const when = () => (trigger === 'timer' ? delayMs : arrival(shot, definition()));
const canvas = document.querySelector('canvas');
const transport = ['play', 'time', 'again', 'speed', 'inspect'];

function select(group, value) {
  for (const button of document.querySelectorAll('[data-' + group + ']'))
    button.setAttribute('aria-pressed', String(button.dataset[group] === value));
}
function example() {
  select('engine', engine);
  el('source').textContent = snippet(shot, engine);
  el('install').href = 'https://github.com/tavlei/tavlei-fx#' + (engine === 'three' ? 'threejs' : 'unity');
  el('setup').textContent =
    engine === 'three'
      ? 'Use scene objects for the muzzle and target. Call fx.update(dt) once per frame in seconds. Dispose the FX instance at scene teardown.'
      : 'Import Tavlei.Fx. Use Transform references for the muzzle and target. Verify the result in Unity 6 URP. The browser shows the three.js version.';
  for (const [key, id] of [
    ['flight', shot.flight],
    ['burst', shot.burst],
  ]) {
    el(key).textContent = id;
    const catalog = document.documentElement.hasAttribute('data-portable') ? '../../index.html' : '../../';
    el(key).href = catalog + '?' + new URLSearchParams({ fx: id, style: 'toon', engine });
  }
  clear('copy-result');
}
function explain() {
  select('shot', shot.key);
  select('trigger', trigger);
  const hit = arrival(shot, definition()),
    follows = shot.key === 'homing',
    exact = trigger === 'hit';
  el('lift').value = String(lift);
  el('distance').textContent = lift.toFixed(1) + (lift === 1 ? ' unit' : ' units');
  el('result').textContent = exact ? 'In sync at ' + hit + ' ms' : hit - delayMs + ' ms early';
  const noun = { arc: 'fireball', straight: 'bolt', homing: 'missile' }[shot.key];
  const position = follows ? 'follows the shield' : 'keeps its first aim point';
  const dy = Math.abs(height(delayMs, lift) - (follows ? height(hit, lift) : 0));
  const note = !lift
    ? 'The target stays still, so only the timing changes.'
    : 'The burst is ' +
      dy.toFixed(2) +
      ' units ' +
      (follows ? 'below' : 'above') +
      ' the shot’s final position.';
  el('explain').textContent = exact
    ? `The ${noun} ${position}. The burst starts where the projectile arrives, using the hit event.`
    : `The ${noun} arrives at ${hit} ms. ${note}`;
  el('result').parentElement.classList.toggle('exact', exact);
  el('motion').textContent = follows
    ? 'The missile reads the shield’s position during flight. To see the difference, keep the same target movement and switch back to Arc.'
    : 'The ' +
      noun +
      ' keeps the aim point from the instant you cast. If the shield rises, reading its position again at impact puts the burst above the shot.';
  el('mark').style.left = (100 * when()) / endMs + '%';
  clear('share-result');
}

function draw() {
  stage.draw(track, definition());
  const ms = track.time;
  el('time').value = String(ms);
  el('time').setAttribute('aria-valuetext', ms + ' milliseconds');
  el('clock').textContent = (ms / 1000).toFixed(2) + ' s';
}
function seek(ms, reset = false) {
  if (!stage) return;
  try {
    if (reset || !track || ms < track.time) {
      // A completed pass can reuse the existing pool. Scrubbing back during
      // flight must also remove the previous shot and any pending callbacks.
      if (!fx || track?.time !== endMs) {
        fx?.dispose();
        fx = createFxWithRegistry({
          scene: stage.scene,
          camera: stage.camera,
          renderer: stage.renderer,
          registry,
        });
      }
      track = cast(fx, shot, stage.target, trigger, lift);
    }
    track.advance(ms);
    draw();
  } catch (error) {
    fallback(error);
  }
}
function schedule() {
  cancelAnimationFrame(frame);
  last = undefined;
  if (stage && running && !document.hidden && visible) frame = requestAnimationFrame(play);
}
function play(now) {
  if (!stage || !running) return;
  const dt = last === undefined ? 0 : Math.min(now - last, 100);
  last = now;
  pending += dt * Number(el('speed').value);
  const step = Math.floor(pending / tickMs) * tickMs;
  pending -= step;
  if (step) seek(Math.min(track.time + step, endMs));
  if (!stage) return;
  if (track.time === endMs) {
    if (motion.matches) return setRunning(false);
    seek(0, true);
  }
  if (stage) frame = requestAnimationFrame(play);
}
function setRunning(next) {
  running = next && !!stage;
  el('play').setAttribute('aria-label', running ? 'Pause' : 'Play');
  schedule();
}
function updateLesson() {
  explain();
  example();
  const ms = running ? 0 : (track?.time ?? when() + 60);
  seek(ms, true);
  pending = 0;
  schedule();
}
function pauseAt(ms) {
  setRunning(false);
  pending = 0;
  seek(ms);
}
function fallback(error) {
  setRunning(false);
  for (const id of transport) el(id).disabled = true;
  el('share').disabled = true;
  el('fallback').hidden = false;
  el('still').hidden = false;
  fx?.dispose();
  stage?.dispose();
  stage = undefined;
  if (error) console.warn('WebGL preview unavailable', String(error));
}

for (const button of document.querySelectorAll('[data-shot]')) {
  button.onclick = () => {
    shot = shots.find((s) => s.key === button.dataset.shot);
    updateLesson();
  };
}
for (const button of document.querySelectorAll('[data-trigger]')) {
  button.onclick = () => {
    trigger = button.dataset.trigger;
    updateLesson();
  };
}
for (const button of document.querySelectorAll('[data-engine]')) {
  button.onclick = () => {
    engine = button.dataset.engine;
    example();
    clear('share-result');
  };
}
el('lift').oninput = () => {
  lift = Number(el('lift').value);
  const ms = track?.time;
  explain();
  if (stage) seek(running || ms < delayMs ? when() + 60 : ms, true);
  setRunning(false);
};
el('play').onclick = () => {
  if (!running && track?.time === endMs) seek(0, true);
  setRunning(!running);
};
el('again').onclick = () => {
  pending = 0;
  seek(0, true);
  setRunning(true);
};
el('inspect').onclick = () => pauseAt(when() + 60);
el('time').oninput = () => pauseAt(Number(el('time').value));

const tokens = new Map();
function clear(id) {
  tokens.set(id, Symbol());
  el(id).replaceChildren();
}
async function copy(text, id, message) {
  clear(id);
  const key = tokens.get(id);
  try {
    await navigator.clipboard.writeText(text);
    if (tokens.get(id) === key) el(id).textContent = message;
  } catch {
    if (tokens.get(id) !== key) return;
    const field = document.createElement('textarea');
    field.value = text;
    field.rows = id === 'share-result' ? 2 : 5;
    field.readOnly = true;
    field.setAttribute('aria-label', 'Select and copy');
    el(id).append('Select and copy the text below.', field);
    field.focus();
    field.select();
  }
}
el('copy').onclick = () => copy(snippet(shot, engine), 'copy-result', 'Code copied.');
el('task').onclick = () => copy(task(shot, engine), 'copy-result', 'Task copied.');
el('share').onclick = () => {
  setRunning(false);
  const url = new URL(document.querySelector('link[rel=canonical]').href);
  url.search = new URLSearchParams({
    shot: shot.key,
    trigger,
    lift: lift.toFixed(1),
    engine,
    at: String(track.time),
  });
  copy(url.href, 'share-result', 'Link copied. The shared frame opens paused.');
};

explain();
example();
try {
  stage = buildStage(canvas);
  canvas.addEventListener('webglcontextlost', () => fallback());
  const ms = inRange(qs.get('at'), null, 0, endMs, tickMs);
  for (const id of transport) el(id).disabled = false;
  el('time').max = String(endMs);
  el('time').step = String(tickMs);
  seek(ms ?? (motion.matches ? when() + 60 : 0), true);
  if (stage) {
    el('still').hidden = true;
    const size = new ResizeObserver(() => {
      if (stage) {
        stage.resize();
        draw();
      }
    });
    size.observe(canvas);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    observer.observe(canvas);
    motion.addEventListener('change', () => {
      if (motion.matches) setRunning(false);
    });
    document.addEventListener('visibilitychange', schedule);
    setRunning(ms === null && !motion.matches);
    window.addEventListener('pagehide', (e) => {
      if (e.persisted) return;
      setRunning(false);
      size.disconnect();
      observer.disconnect();
      fx?.dispose();
      stage?.dispose();
      stage = undefined;
    });
  }
} catch (error) {
  fallback(error);
}
