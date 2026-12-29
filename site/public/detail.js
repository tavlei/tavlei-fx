import { stillName } from '../../scripts/still-name.mjs';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { playFx } from '../../runtimes/web/src/effect';
import { texturesReady } from '../../runtimes/web/src/textures';
import { preloadMeshes } from '../../runtimes/web/src/modules/mesh';
import { placementLink } from '../../examples/place/link.mjs';
import { moduleButton } from '../../examples/previews/module.mjs';
import { prepareDownload, saveDownload } from '../../examples/previews/download';
import { byId as el, address } from './navigation';
import { bindHarbor } from '../../examples/previews/harbor.js';
import { embedTag } from '../../examples/embed/links.mjs';
import { pretty, eventTitle } from './labels.mjs';
import { eventNote } from './event-note.mjs';
import { gameEvent, gameEvents } from '../../scripts/game-events.mjs';
import { exampleText, agentTask } from '../../scripts/effect-call.mjs';

const { rows, t } = JSON.parse(el('study').textContent);
const offerModule = moduleButton({ after: el('zip'), status: el('help'), lang: document.body.dataset.lang });
const offerPlacement = placementLink(el('embed'), '../place/', document.body.dataset.lang);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const canvas = el('scene'),
  scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, 1, 0.01, 100);
const initial = new URL(location.href).searchParams;
const loading = new Map();
let pose, renderer, controls, row, element, fx, instance, controller;
let ready = false,
  play = false,
  last = 0,
  time = 0,
  stepIndex = 0,
  dirty = true;
const missing = new Set();
THREE.DefaultLoadingManager.onError = (url) => missing.add(url);

function resize() {
  if (!renderer || canvas.hidden) return;
  const w = canvas.clientWidth,
    h = canvas.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = THREE.MathUtils.radToDeg(
    2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(row.fov / 2)) / Math.min(camera.aspect, 1)),
  );
  camera.updateProjectionMatrix();
  dirty = true;
}

function cameraHome() {
  camera.position.set(...row.camera.position);
  controls.target.set(...row.camera.lookAt);
  controls.update();
  dirty = true;
}
function playing(value) {
  play = value;
  el('play').textContent = value ? t.pause : t.play;
  last = 0;
}
function reset() {
  instance.reset(row.from, row.to);
  time = 0;
  stepIndex = 0;
  dirty = true;
}
function advance(target) {
  if (target < time) reset();
  const n = Math.max(1, Math.round(target * 60));
  while (stepIndex < n && !instance.done) {
    instance.step(1 / 60);
    stepIndex++;
    dirty = true;
  }
  time = target;
  el('clock').value = String(time);
  el('time').textContent = time.toFixed(2) + ' s';
}
function tick(now) {
  if (ready && !document.hidden) {
    if (play) {
      const dt = last ? Math.min((now - last) / 1000, 0.092) : 0;
      last = now;
      const next = time + dt * Number(el('rate').value);
      const loop = fx.phases.find((phase) => phase.name === 'loop');
      if (loop && next >= loop.end) {
        advance(loop.end);
        time = loop.start;
        stepIndex = Math.round(time * 60);
        advance(time + next - loop.end);
      } else if (next > fx.duration) {
        reset();
        advance(next - fx.duration);
      } else if (dt) advance(next);
    }
    if (dirty) {
      pose?.(time, fx);
      renderer.render(scene, camera);
      dirty = false;
    }
  }
  requestAnimationFrame(tick);
}

function staticView(message) {
  ready = false;
  playing(false);
  el('camera').hidden = el('playback').hidden = canvas.hidden = true;
  el('poster').hidden = false;
  el('status').textContent = message;
  el('status').hidden = false;
}
const engine = el('engine');
const trigger = el('trigger');
function offerEvents(requested) {
  const choices = gameEvents(row);
  trigger.replaceChildren(
    new Option(t.noEvent, ''),
    ...choices.map((ev) => new Option(eventTitle(document.body.dataset.lang, ev), ev.key)),
  );
  trigger.value = gameEvent(row, requested)?.key ?? '';
  el('event-field').hidden = !choices.length;
}

// Share only selections from this catalog. A referrer, search term or
// fragment from the incoming URL must not follow a copied link.
function selectedUrl(path = location.pathname) {
  const url = new URL(path, location.origin);
  if (row !== rows[0]) url.searchParams.set('style', row.style);
  if (element !== row.element) url.searchParams.set('element', element);
  if (engine.value === 'unity') url.searchParams.set('engine', 'unity');
  if (trigger.value) url.searchParams.set('event', trigger.value);
  if (el('setting').value) url.searchParams.set('stage', el('setting').value);
  return url.href;
}
el('language').onchange = (event) => location.assign(selectedUrl(event.target.value));
trigger.onchange = () => {
  showCode();
  address({ event: trigger.value });
};
engine.value = initial.get('engine') === 'unity' ? 'unity' : 'three';
function showCode() {
  const unity = engine.value === 'unity';
  offerModule(unity ? null : { slug: row.slug, element, event: trigger.value });
  offerPlacement(unity ? null : row, element, trigger.value);
  trigger.toggleAttribute('data-active', Boolean(trigger.value));
  el('snippet').textContent = exampleText(row, element, engine.value, trigger.value);
  el('task').textContent = agentTask(row, element, engine.value, trigger.value);
  const event = gameEvent(row, trigger.value);
  el('setup').textContent = event ? eventNote(document.body.dataset.lang, event) : unity ? t.unitySetup : t.setup;
  el('setup-guide').href = 'https://github.com/tavlei/tavlei-fx#' + (unity ? 'unity' : 'threejs');
  el('manual').hidden = true;
}
engine.onchange = () => {
  showCode();
  address({ engine: engine.value === 'unity' ? 'unity' : '' });
};
async function select(next, selected, requested = trigger.value) {
  controller?.abort();
  controller = new AbortController();
  const signal = controller.signal;
  if (instance) {
    scene.remove(instance.object);
    instance.dispose();
    instance = null;
  }
  row = next;
  element = row.elements.includes(selected) ? selected : row.element;
  el('style').value = row.style;
  el('element').replaceChildren(...row.elements.map((k) => new Option(pretty(k), k)));
  el('element').value = element;
  el('element').disabled = row.elements.length < 2;
  el('source').href = row.source;
  el('fxir').href = row.definition;
  offerEvents(requested);
  showCode();
  el('duration').textContent = row.duration + ' s';
  el('phases').textContent = row.phases.join(' → ');
  el('count').textContent = String(row.count);
  el('manual').hidden = true;
  el('origins').replaceChildren(
    ...row.files.map((file) => {
      const a = document.createElement('a');
      a.href = 'assets/' + file + '.provenance.json';
      a.textContent = file.split('/').at(-1);
      a.title = t.provenance;
      return a;
    }),
  );
  el('poster').src = 'thumbs/' + stillName(row.slug, row.element, element) + '.png';
  el('zip').disabled = false;
  el('help').textContent = t.starter;
  el('hit').hidden = row.lifecycle !== 'compound';
  el('clock').max = String(row.duration);
  address({
    style: row === rows[0] ? '' : row.style,
    element: element === row.element ? '' : element,
    event: trigger.value,
    engine: engine.value === 'unity' ? 'unity' : '',
  });
  staticView(renderer ? t.playing : t.offline);
  if (!renderer) return;
  try {
    let def = loading.get(row.slug);
    if (!def) {
      const response = await fetch('data/' + row.slug + '.json', { signal });
      if (!response.ok) throw Error('FXIR was unavailable');
      def = await response.json();
      if (signal.aborted) return;
      if (def.id + '/' + def.style !== row.slug) throw Error('Unexpected effect');
      loading.set(row.slug, def);
    }
    await preloadMeshes(def);
    if (signal.aborted) return;
    fx = def;
    instance = playFx(fx, { from: row.from, to: row.to, element, seed: fx.seed });
    scene.add(instance.object);
    await texturesReady();
    if (signal.aborted) return;
    if (row.files.some((f) => missing.has(new URL('assets/' + f, document.baseURI).href)))
      throw Error('Missing asset');
    el('poster').hidden = el('status').hidden = true;
    el('camera').hidden = el('playback').hidden = canvas.hidden = false;
    cameraHome();
    resize();
    ready = true;
    time = stepIndex = 0;
    advance(reduced.matches ? (row.frames?.[element] ?? row.frame) : 0.02);
    playing(!reduced.matches);
  } catch (e) {
    if (signal.aborted) return;
    console.warn(e);
    staticView(t.offline);
  }
}

el('style').onchange = () =>
  select(
    rows.find((item) => item.style === el('style').value),
    element,
  );
el('element').onchange = () => select(row, el('element').value);
el('home-view').onclick = cameraHome;
el('day').onclick = () => {
  const on = el('stage').classList.toggle('day');
  el('day').textContent = on ? t.dark : t.light;
  el('day').setAttribute('aria-pressed', String(on));
};
el('clock').oninput = () => {
  if (ready) {
    playing(false);
    advance(Number(el('clock').value));
  }
};
el('play').onclick = () => {
  if (ready) playing(!play);
};
el('restart').onclick = () => {
  if (ready) {
    reset();
    advance(0);
    playing(true);
  }
};
el('hit').onclick = () => {
  if (ready) {
    instance.proc();
    playing(true);
  }
};
reduced.addEventListener('change', (e) => {
  if (e.matches) playing(false);
});
document.addEventListener('visibilitychange', () => {
  last = 0;
});
el('zip').onclick = async () => {
  const signal = controller.signal;
  el('zip').disabled = true;
  el('help').textContent = t.working;
  try {
    const archive = await prepareDownload({ ...row, preferred: element }, signal);
    if (signal.aborted) return;
    saveDownload(archive);
    el('help').textContent = t.zipReady;
  } catch (e) {
    if (!signal.aborted) el('help').textContent = t.retry;
  } finally {
    if (!signal.aborted) el('zip').disabled = false;
  }
};
for (const [id, get] of [
  ['copy', () => el('snippet').textContent],
  ['copy-task', () => el('task').textContent],
  ['share', () => selectedUrl()],
  [
    'embed',
    () =>
      embedTag(row.slug, element, {
        lang: document.documentElement.lang.split('-')[0],
        stage: el('setting').value,
        light: el('stage').classList.contains('day'),
      }),
  ],
]) {
  const button = el(id),
    label = button.textContent;
  let timer;
  button.onclick = async () => {
    const value = get();
    el('manual').hidden = true;
    try {
      await navigator.clipboard.writeText(value);
      clearTimeout(timer);
      button.textContent = t.copied;
      timer = setTimeout(() => {
        button.textContent = label;
      }, 1700);
    } catch {
      const box = el('manual');
      box.value = value;
      box.hidden = false;
      box.focus();
      box.select();
    }
  };
}
try {
  if (canvas.getContext('webgl2', { alpha: true, antialias: true })) {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0, 0);
    controls = new OrbitControls(camera, canvas);
    controls.minDistance = 1;
    controls.maxDistance = 22;
    pose = bindHarbor(scene, controls, el, (stage) => {
      dirty = true;
      address({ stage });
    });
    controls.addEventListener('change', () => {
      dirty = true;
    });
    new ResizeObserver(resize).observe(el('stage'));
    requestAnimationFrame(tick);
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      staticView(t.offline);
    });
    canvas.addEventListener('webglcontextrestored', () => select(row, element));
  }
} catch {
  renderer = undefined;
}
select(rows.find((r) => r.style === initial.get('style')) || rows[0], initial.get('element'), initial.get('event'));
