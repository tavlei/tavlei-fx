// The demo uses the exact helper included with the 48-sheet download.
// Every clip owns a playhead. Its sheet is shared until all copies expire.
import { Application, Assets } from 'pixi.js';
import { createEffect } from '../pixi.mjs';
const q = (id) => document.getElementById(id);
const sets = q('set'),
  board = q('screen'),
  info = q('status'),
  live = q('live');
const all = window.tavleiSprites;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const { searchParams } = new URL(location.href);
const initial = all.find((a) => a.name === searchParams.get('sprite'));
const running = new Map(),
  sheets = new Map();
const maxActive = 16,
  maxCached = 8;
let selected,
  items = [],
  buttons = [],
  version = 0,
  waiting = 0,
  app;
window.drawValley(q('backdrop'));

let timer;
const repeat = q('repeat');
function setLoop(on) {
  clearTimeout(timer);
  repeat.setAttribute('aria-pressed', String(on));
  if (on && !document.hidden && !running.size && !waiting) trio();
}
const looping = () => repeat.getAttribute('aria-pressed') === 'true';
const report = () => {
  live.value = String(running.size);
  if (!waiting && info.dataset.loading) info.hidden = true;
  clearTimeout(timer);
  if (looping() && !waiting && !running.size && !document.hidden && info.hidden)
    timer = setTimeout(trio, 310);
};
function clear(stopLoop = true) {
  if (stopLoop) setLoop(false);
  version++;
  info.hidden = true;
  delete info.dataset.loading;
  for (const item of running.keys()) item.destroy();
  running.clear();
  report();
  collect();
}
function collect() {
  // Keep recently used sheets and all in-flight textures. A short clip
  // can finish while the other two members of the trio are still loading.
  let count = [...sheets.values()].filter((record) => !record.unloading).length;
  for (const [src, record] of sheets) {
    if (count <= maxCached) break;
    if (record.waiting || record.unloading || [...running.values()].includes(src)) continue;
    count--;
    record.unloading = Assets.unload(src)
      .catch(() => {})
      .finally(() => {
        if (!record.waiting) sheets.delete(src);
        else record.unloading = null;
      });
  }
}
async function cast(entry, x, y, zoom = 1) {
  if (!app || waiting + running.size >= maxActive) return;
  const token = version;
  const src = '../sheets/' + entry.name + '/effect.json';
  const record = sheets.get(src) ?? { waiting: 0, unloading: null };
  const fresh = !sheets.has(src) || record.unloading;
  sheets.delete(src);
  sheets.set(src, record);
  waiting++;
  record.waiting++;
  if (fresh) {
    info.dataset.loading = '1';
    info.hidden = false;
    info.textContent = 'Loading sprite…';
  } else if (!info.dataset.loading) info.hidden = true;
  try {
    if (record.unloading) await record.unloading;
    const sprite = await createEffect(src);
    if (version !== token) {
      sprite.destroy();
      return;
    }
    sprite.position.set(x, y);
    sprite.scale.set(1.604 * zoom);
    sprite.loop = false;
    sprite.onComplete = () => {
      running.delete(sprite);
      sprite.destroy();
      report();
      collect();
    };
    app.stage.addChild(sprite);
    running.set(sprite, src);
    sprite.play();
  } catch {
    if (token === version) {
      delete info.dataset.loading;
      info.hidden = false;
      info.textContent = 'This sprite could not load. Try again or open Sprite sheets.';
    }
  } finally {
    record.waiting--;
    waiting--;
    report();
    collect();
  }
}
function choose(i, trigger = false) {
  selected = items[i];
  buttons.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
  q('numbers').textContent = `36 frames · ${Math.round(selected.duration * 1000).toLocaleString('en')} ms`;
  q('timing').textContent = `${(36 / selected.duration).toFixed(1)} fps`;
  q('name').textContent = selected.title;
  q('single').href = '../sheets/' + selected.name + '/effect.png';
  q('single').download = selected.name + '.png';
  q('edit').href = selected.href;
  const loc = new URL(location.href);
  loc.searchParams.set('sprite', selected.name);
  history.replaceState(null, '', loc);
  if (trigger) cast(selected, 512, 292);
}
function deck(row) {
  items = all.filter((item) => item.group === row.group);
  sets.value = row.group;
  buttons = items.map((item, i) => {
    const b = document.createElement('button'),
      picture = new Image(),
      key = document.createElement('kbd'),
      name = document.createElement('span');
    picture.src = '../sheets/' + item.name + '/poster.png';
    picture.alt = '';
    key.textContent = String(i + 1);
    key.setAttribute('aria-hidden', 'true');
    name.textContent = item.title;
    b.title = item.title;
    b.append(key, picture, name);
    b.onclick = () => choose(i, true);
    return b;
  });
  q('cards').replaceChildren(...buttons);
  choose(items.indexOf(row));
}
function trio() {
  clearTimeout(timer);
  const index = items.indexOf(selected);
  const pair = items.filter((item) => item !== selected);
  const secondary = index === 0 && selected.group === 'Wildlife' ? [items[1], items[5]] : [pair[0], pair[1]];
  cast(secondary[0], 247, 303, 0.924);
  cast(secondary[1], 781, 307, 0.939);
  cast(selected, 512, 287, 1.25);
}
async function open() {
  for (const group of new Set(all.map((e) => e.group))) sets.add(new Option(group, group));
  deck(initial ?? all.find((e) => e.name === 'summon-familiar-realistic'));
  sets.onchange = () => {
    clear(false);
    deck(all.find((e) => e.group === sets.value));
    if (!reduced.matches) trio();
  };
  const p = new Application();
  await p.init({
    width: 1024,
    height: 576,
    backgroundAlpha: 0,
    resolution: 1,
    preference: 'webgl',
    antialias: false,
  });
  app = p;
  board.appendChild(app.canvas);
  board.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const r = board.getBoundingClientRect();
    cast(selected, ((e.clientX - r.left) * 1024) / r.width, ((e.clientY - r.top) * 576) / r.height);
  });
  board.addEventListener('keydown', (e) => {
    if (e.code === 'Enter' || e.code === 'Space') {
      e.preventDefault();
      cast(selected, 512, 294);
    }
  });
  q('trio').onclick = trio;
  repeat.onclick = () => setLoop(!looping());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearTimeout(timer);
    else if (looping() && !running.size && !waiting) trio();
  });
  q('reset').onclick = clear;
  reduced.addEventListener('change', () => {
    if (reduced.matches) clear();
  });
  document.addEventListener('keydown', (e) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target === sets) return;
    if (/^[1-6]$/.test(e.key)) choose(Number(e.key) - 1, true);
    if (e.key === 'Escape') clear();
  });
  info.hidden = true;
  document.body.dataset.ready = 'true';
  if (!reduced.matches) setLoop(true);
}
open().catch(() => {
  info.hidden = false;
  info.textContent = 'WebGL is unavailable. Try the Canvas player in Sprite sheets.';
  q('trio').disabled = true;
  q('reset').disabled = true;
  repeat.disabled = true;
});
