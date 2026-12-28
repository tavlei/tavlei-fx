import { stillName } from '../../scripts/still-name.mjs';
import { publicText } from '../../site/public/labels.mjs';
import { parseSelection } from './links.mjs';

const query = new URLSearchParams(location.search);
const chosen = parseSelection(query);
const t = publicText[chosen?.locale || 'en'];
const canvas = document.querySelector('canvas');
const el = (id) => document.getElementById(id);
// The first-party search page already links to the catalog next to the player.
const localView = document.documentElement.hasAttribute('data-portable') && globalThis.TavleiView;
const inSearch = !!localView || (!!window.frameElement && query.get('source') === 'home');
if (inSearch) {
  el('open').hidden = true;
  el('links').classList.add('search');
}
const motion = matchMedia('(prefers-reduced-motion:reduce)');
const still = el('still'),
  status = el('status'),
  hit = el('hit'),
  play = el('play'),
  replay = el('replay');
let active,
  visible = false,
  loading = false,
  failed = false,
  request = 0,
  last = 0;
let running = chosen && !chosen.still && !motion.matches && !navigator.connection?.saveData;
let disposed = false;
function showPoster() {
  canvas.hidden = true;
  still.hidden = false;
  play.toggleAttribute('data-paused', true);
  play.setAttribute('aria-label', t.play);
}
function stop() {
  cancelAnimationFrame(request);
  request = last = 0;
}
function unavailable(message) {
  if (failed || disposed) return;
  failed = true;
  stop();
  active?.destroy();
  active = undefined;
  showPoster();
  play.hidden = hit.hidden = replay.hidden = true;
  status.textContent = message;
}
function frame(now) {
  if (!running || !visible || document.hidden || !active) return;
  active.advance(last ? Math.min(0.083, (now - last) / 1000) : 1 / 60);
  last = now;
  request = requestAnimationFrame(frame);
}
function sync() {
  stop();
  if (disposed || failed) return;
  play.toggleAttribute('data-paused', !running);
  play.setAttribute('aria-label', running ? t.pause : t.play);
  if (!running || !visible || document.hidden) return;
  if (!active) {
    if (!loading) void open();
    return;
  }
  request = requestAnimationFrame(frame);
}
async function content() {
  if (localView) return localView.load();
  const response = await fetch(chosen.directory + 'data/' + chosen.slug + '.json');
  if (!response.ok) throw Error('Unknown effect');
  return { fx: await response.json() };
}
async function open() {
  loading = true;
  try {
    if (!canvas.getContext('webgl2', { alpha: true, antialias: true })) {
      unavailable(t.offline);
      return;
    }
    const [{ fx, assets }, { createScene }] = await Promise.all([content(), import('./scene.js')]);
    if (
      fx.id + '/' + fx.style !== chosen.slug ||
      (chosen.palette && !Object.hasOwn(fx.elements, chosen.palette))
    )
      throw Error('Unexpected selection');
    const scene = await createScene(canvas, fx, chosen, assets);
    if (failed || disposed) {
      scene.destroy();
      return;
    }
    active = scene;
    canvas.hidden = false;
    scene.fit();
    // Start continuous previews at the loop boundary so the first frame
    // is readable. Replay still runs the full intro from time zero.
    const start = inSearch && fx.taxonomy.lifecycle === 'loop'
      ? Math.min(0.8, fx.phases.find(p => p.name === 'loop')?.start ?? 0) : 0;
    scene.advance(start + 1 / 60);
    replay.hidden = false;
    hit.hidden = fx.taxonomy.lifecycle !== 'compound';
    still.hidden = true;
    status.textContent = '';
    sync();
  } catch {
    unavailable(t.retry);
  } finally {
    loading = false;
  }
}
if (chosen) {
  document.documentElement.lang = chosen.locale;
  document.title = chosen.name + ' · Tavlei FX';
  status.textContent = t.playing;
  replay.setAttribute('aria-label', t.replay);
  hit.textContent = t.hit;
  canvas.setAttribute('aria-label', chosen.name + ' · ' + t.orbit);
  el('open').href = chosen.target;
  el('open').setAttribute('aria-label', t.show + ' ' + chosen.name + ' · Tavlei FX');
  document.documentElement.classList.toggle('light', chosen.light);
  document.documentElement.classList.toggle('clear', chosen.clear);
  still.alt = chosen.name;
  still.onerror = () => {
    if (!active) {
      still.hidden = true;
      status.textContent = t.retry;
    }
  };
  still.onload = () => {
    if (!failed) status.textContent = '';
  };
  const hasAlternate = !chosen.review && chosen.palette &&
    __TAVLEI_ALTERNATE_STILLS__.includes(chosen.slug + ':' + chosen.palette);
  const stem = hasAlternate ? stillName(chosen.slug, null, chosen.palette) : chosen.slug;
  still.src = localView ? localView.poster : chosen.directory + 'thumbs/' + stem + '.png';
  showPoster();
  play.hidden = false;
  play.onclick = () => {
    running = !running;
    sync();
  };
  replay.onclick = () => {
    active.replay();
    running = true;
    sync();
  };
  hit.onclick = () => {
    active.trigger();
    running = true;
    sync();
  };
  canvas.ondblclick = () => active?.home();
  canvas.onkeydown = (event) => {
    if (event.key === 'Home') {
      event.preventDefault();
      active?.home();
    }
    if (event.key === ' ') {
      event.preventDefault();
      play.click();
    }
  };
  canvas.addEventListener('webglcontextlost', () => unavailable(t.retry));
  motion.addEventListener('change', () => {
    if (motion.matches) {
      running = false;
      sync();
    }
  });
  document.addEventListener('visibilitychange', sync);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  observer.observe(document.body);
  window.addEventListener('pagehide', (event) => {
    stop();
    if (event.persisted) return;
    disposed = true;
    observer.disconnect();
    active?.destroy();
  });
  window.addEventListener('pageshow', sync);
} else {
  status.textContent = 'Choose an effect in the catalog to embed it here.';
}
