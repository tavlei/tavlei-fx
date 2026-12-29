// A read-only FXIR viewer. The generated index pins every source link to the
// revision of the emitting worktree. The URL selects a row, never a file path.
import { bindHarbor } from './harbor.js';
import { embedTag } from '../embed/links.mjs';
import { assetsFor } from '../../scripts/fx-assets.mjs';
import { resource, local, mapAssets, prepareResource } from './files.js';
import { crossingFor } from './crossings.mjs';
import { upgradeFor } from './upgrades.mjs';
import { festivalFor } from './festival.mjs';
import { patrolFor } from './patrol.mjs';
import { sentryFor } from './sentries.mjs';
import { switchFor } from './switches.mjs';
import { caravanFor } from './caravan.mjs';
import { revealFor } from './reveals.mjs';
import { treeFor } from './woodcut.mjs';
import { wildlifeFor } from './wildlife.mjs';
import { hasModel, pairFor } from './landmarks.mjs';
import { moduleButton } from './module.mjs';
import { prepareDiorama, prepareDownload, saveDownload } from './download.js';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { playFx } from '../../runtimes/web/src/effect';
import { preloadMeshes } from '../../runtimes/web/src/modules/mesh';
import { texturesReady } from '../../runtimes/web/src/textures';
import { placementFor, cameraFor, viewFor } from '../../tools/render/src/view';
import rig from '../../spec/render-rig.json';

const el = (name) => document.getElementById(name);
const mobile = matchMedia('(max-width:899px)');
const reduced = matchMedia('(prefers-reduced-motion:reduce)');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(rig.fovDegrees, 1, 0.01, 100);
const canvas = el('scene');
const names = new Map();
let pose, controls, renderer, active, fx, instance, selection, request, chosen;
const palette = el('palette');
const offerModule = local ? null : moduleButton({ after: el('download'), status: el('export-status') });
function shareUrl() {
  const url = new URL(local ? 'https://tavlei.github.io/tavlei-fx/preview/' : location.href);
  url.hash = '';
  url.searchParams.set('fx', active.slug);
  const set = el('collection').value;
  if (russian) url.searchParams.set('lang', 'ru');
  else url.searchParams.delete('lang');
  if (set && belongs(active, set)) url.searchParams.set('set', set);
  else url.searchParams.delete('set');
  if (el('setting').value) url.searchParams.set('stage', el('setting').value);
  else url.searchParams.delete('stage');
  if (chosen !== active.element) url.searchParams.set('element', chosen);
  else url.searchParams.delete('element');
  return url.href;
}
function editLink() {
  const url = new URL('../mix/', shareUrl());
  url.searchParams.set('stage', el('setting').value || 'studio');
  url.searchParams.set('fx', [active.slug, chosen, 0, 0, 0, 0].join(','));
  el('mixer').href = url.href;
}
function showPalette(row, selected, recording = false) {
  const choices = row.elements ?? [row.element];
  chosen = choices.includes(selected) ? selected : row.element;
  palette.replaceChildren(...choices.map((key) => new Option(label(key), key)));
  palette.value = chosen;
  palette.hidden = recording || choices.length < 2;
  el('details').textContent = [
    row.collection,
    label(row.role),
    palette.hidden ? label(chosen) : '',
    label(row.style),
    row.duration + ' s',
  ]
    .filter((v, i, a) => v && a.indexOf(v) === i)
    .join(' · ');
  editLink();
  const url = shareUrl();
  if (!local && url !== location.href) history.replaceState(null, '', url);
}
let list = [],
  visible = [];
let ready = false,
  playing = false,
  last = 0,
  cursor = 0,
  sample = 0,
  draw = true;
const label = (s) => s.replaceAll('_', ' ').replace(/^./, (c) => c.toUpperCase());
const modelSet = 'Models';
const belongs = (row, set) => (set === modelSet ? hasModel(row) : row.collection === set);
let russian = new URL(location.href).searchParams.get('lang') === 'ru';
const russianName = (row) => row.aliases?.find((name) => /[а-яё]/i.test(name));
// A building has two FXIR definitions. Keep its viewpoint when switching
// in place, including when a slow fetch is interrupted by a second click.
let framedPair;
let hasOrbited = false;
const buildingNames = {
  raise_shell_opera: 'Build the shell theatre',
  shell_opera_fall: 'Shell theatre collapse',
  raise_crab_cannery: 'Build the cannery',
  crab_cannery_burst: 'Boiler explosion',
  raise_whale_dock: 'Build the whale dock',
  whale_dock_breach: 'Whale dock collapse',
  raise_tide_clock: 'Build the tide clock',
  tide_clock_shatter: 'Tide clock collapse',
};
function pairButtons(row) {
  const group = el('building-clips'),
    pair = pairFor(row);
  group.hidden = !pair || !names.has(pair.build) || !names.has(pair.break);
  if (group.hidden) return;
  for (const key of ['build', 'break']) {
    const button = el('clip-' + key),
      slug = pair[key];
    const target = list.find((candidate) => candidate.slug === slug);
    button.textContent =
      key === 'build' ? (russian ? 'Постройка' : 'Build') : russian ? 'Разрушение' : 'Break';
    button.setAttribute('aria-pressed', String(slug === row.slug));
    button.onclick = () => {
      if (!target || active === target) return;
      if (!visible.includes(target)) {
        el('search').value = '';
        const scope = el('collection');
        if (scope.value && !belongs(target, scope.value)) scope.value = target.collection;
        filter();
      }
      select(target, target.elements?.includes(chosen) ? chosen : target.element, true);
      if (!mobile.matches) names.get(slug).scrollIntoView({ block: 'nearest' });
    };
  }
}
const title = (row) => {
  const alias = russian && russianName(row);
  return alias ? alias[0].toUpperCase() + alias.slice(1) : buildingNames[row.variant] ?? label(row.variant);
};
const slider = el('timeline');

function fit() {
  if (!renderer) return;
  const { clientWidth: w, clientHeight: h } = canvas;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = THREE.MathUtils.radToDeg(
    2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(rig.fovDegrees / 2)) / Math.min(camera.aspect, 1)),
  );
  camera.updateProjectionMatrix();
  draw = true;
}
const mechanismFor = (row) => switchFor(row) || sentryFor(row) || patrolFor(row) || festivalFor(row) || upgradeFor(row) || crossingFor(row);
function resetCamera() {
  if (!controls || !fx) return;
  const { position, lookAt } = cameraFor(rig, viewFor(fx));
  framedPair = active && pairFor(active);
  const mechanism = active && mechanismFor(active);
  if (active && crossingFor(active) && !el('setting').value) {
    const { to } = placementFor(fx, rig);
    const [height, x, y, z] = {
      maple: [.587, .18, 2.655, 6.135],
      sun: [.611, .146, 3.096, 7.21],
      pine: [1.071, .268, 1.624, 6.256],
      mine: [1.161, .18, 1.721, 5.715],
    }[crossingFor(active).key];
    controls.target.set(to[0], to[1]+height, to[2]);
    camera.position.set(x, y, z).add(controls.target);
  } else if (active && upgradeFor(active) && !el('setting').value) {
    const { to } = placementFor(fx, rig);
    const [height, x, y, z] = {
      beacon: [1.203, 0.144, 1.7, 5.574],
      clock: [1.171, 0.16, 1.559, 5.513],
      lily: [1.195, -0.113, 2.148, 5.214],
      kite: [1.23, 0.11, 1.852, 5.767],
    }[upgradeFor(active).key];
    controls.target.set(to[0], to[1] + height, to[2]);
    camera.position.set(x, y, z).add(controls.target);
  } else if (mechanism && !el('setting').value) {
    const { to } = placementFor(fx, rig);
    const [height, x, y, z] = {
      waffle: [1.084, 0.255, 2.629, 5.899],
      ice: [1.063, -0.2, 2.294, 5.97],
      bao: [1.086, 0.244, 2.364, 5.773],
      corn: [1.093, -0.261, 2.148, 5.921],
      crab: [0.969, 0.133, 1.35, 4.931],
      puff: [1.351, 0.173, 1.428, 5.08],
      ram: [0.974, -0.216, 1.664, 4.861],
      snail: [1.189, -0.164, 1.422, 4.921],
      koi: [1.18, -0.24, 1.843, 4.859],
      oak: [1.301, -0.194, 1.894, 4.77],
      prism: [1.247, 0.124, 1.414, 4.819],
      bell: [1.373, 0.077, 1.501, 4.943],
      lever: [1.16, 0.18, 1.741, 5.138],
      lily: [1.12, -0.11, 2.257, 5.22],
      mirror: [1.294, 0.141, 1.684, 5.701],
      door: [1.319, 0.048, 1.447, 5.638],
    }[mechanism.key];
    controls.target.set(to[0], to[1] + height, to[2]);
    camera.position.set(x, y, z).add(controls.target);
  } else if (framedPair?.family === 'seafront' && !el('setting').value) {
    const { to } = placementFor(fx, rig);
    controls.target.set(to[0], to[1] + 1.227, to[2]);
    camera.position.set(0.102, 1.635, 5.71).add(controls.target);
  } else if (active && caravanFor(active) && !el('setting').value) {
    const { to } = placementFor(fx, rig);
    const { key } = caravanFor(active);
    const height = { tent: 0.916, cart: 1.233, tower: 1.363, stage: 1.103 }[key];
    controls.target.set(to[0], to[1] + height, to[2]);
    camera.position.set(key === 'cart' ? -0.33 : 0.27, key === 'stage' ? 1.07 : 1.624, key === 'stage' ? 4.576 : 5.43).add(controls.target);
  } else if (active && revealFor(active) && !el('setting').value) {
    const { to } = placementFor(fx, rig);
    controls.target.set(to[0], to[1] + 1.08, to[2]);
    camera.position.set(-0.44, 1.81, 4.7).add(controls.target);
  } else if (active && treeFor(active) && !el('setting').value) {
    const { from } = placementFor(fx, rig);
    controls.target.set(from[0] + 0.35, from[1] + 0.78, from[2]);
    camera.position.set(-0.58, 1.29, 3.56).add(controls.target);
  } else if (active?.collection === 'Footfalls' && !el('setting').value) {
    const { to } = placementFor(fx, rig);
    controls.target.set(to[0] - 0.06, to[1] + 0.08, to[2]);
    camera.position.set(-0.35, 1.86, 0.83).add(controls.target);
  } else {
    camera.position.set(...position);
    controls.target.set(...lookAt);
  }
  controls.update();
  draw = true;
}
function setPlaying(value) {
  playing = value;
  last = 0;
  el('play').textContent = playing ? 'Pause' : 'Play';
}
function place() {
  const { from, to } = placementFor(fx, rig);
  if (instance) instance.reset(from, to);
  else {
    instance = playFx(fx, { element: chosen, from, to, seed: fx.seed });
    scene.add(instance.object);
  }
  cursor = sample = 0;
  draw = true;
}
function showTime(t) {
  slider.value = String(t);
  el('time').textContent = t.toFixed(2) + ' s';
}
function advance(target) {
  const step = 1 / 60;
  if (target < cursor || (instance.done && target < fx.duration)) place();
  const frame = Math.max(1, Math.round(target / step));
  while (sample < frame && !instance.done) {
    sample++;
    instance.step(step);
    draw = true;
  }
  cursor = target;
  showTime(target);
}
function tick(now) {
  if (ready && playing && instance && !document.hidden) {
    const dt = last ? Math.min(0.09, (now - last) * 0.001) : 0;
    last = now;
    if (dt) {
      const next = cursor + dt * Number(el('speed').value);
      const loop = fx.phases.find((p) => p.name === 'loop');
      if (loop && next >= loop.end && active.lifecycle !== 'one_shot') {
        advance(loop.end);
        cursor = loop.start;
        sample = Math.round(loop.start * 60);
        advance(loop.start + next - loop.end);
      } else if (next > fx.duration) {
        place();
        advance(next - fx.duration);
      } else advance(next);
    }
  }
  if (renderer && ready && draw && !document.hidden) {
    pose?.(cursor, fx);
    renderer.render(scene, camera);
    draw = false;
  }
  requestAnimationFrame(tick);
}
function fallback(row) {
  showPalette(row, row.element, true);
  ready = false;
  setPlaying(false);
  canvas.hidden = el('view-controls').hidden = el('playback').hidden = el('help').hidden = true;
  el('loading').hidden = true;
  el('recording').src = reduced.matches ? 'thumbs/' + row.slug + '.png' : 'motion/' + row.slug + '.gif';
  el('recording').hidden = false;
}
function select(row, element, paired = false) {
  if (!row) return;
  request?.abort();
  request = new AbortController();
  const signal = request.signal;
  const ticket = Symbol();
  selection = ticket;
  ready = false;
  setPlaying(false);
  instance?.dispose();
  instance = null;
  fx = null;
  active = row;
  pairButtons(row);
  el('model').hidden = !hasModel(row);
  el('model').title = crossingFor(row)
    ? 'Two reversible clips with a landing node and timed events.'
    : upgradeFor(row)
    ? 'Build the base, then play Upgrade once and keep its final pose.'
    : festivalFor(row)
    ? 'Build the stall, Cook an order and play Serve when the customer collects it.'
    : patrolFor(row)
    ? 'Loop Patrol and play Hit on contact. The moving bullseye node marks the target.'
    : sentryFor(row)
    ? 'Build a tower, then play Fire for each shot. The muzzle node follows the moving part.'
    : switchFor(row)
    ? 'Play Activate once or use Reset to return to the idle pose. Each clip has three timed events.'
    : caravanFor(row)
    ? 'Deploy opens the building. Pack folds it up. Both clips include three timed events.'
    : revealFor(row)
    ? 'Play Open once. Read unlock, release and accent from the animation events.'
    : treeFor(row)
    ? 'Play Fell once. The tree starts upright and lands along its local +X axis.'
    : wildlifeFor(row)
    ? 'Takeoff plays the group. Fly loops one animal. Download ZIP includes the particles.'
    : 'Animated meshes and textures. For particle layers, use Download ZIP.';
  el('model').disabled = false;
  for (const id of ['download', 'share', 'embed']) el(id).disabled = false;
  el('export-status').textContent = '';
  showPalette(row, element);
  offerModule?.({ slug: row.slug, element: chosen, study: true });
  if (!local) {
    const archive = [...el('get-all').querySelectorAll('a[data-set]')].find(
      (a) => a.dataset.set === row.collection,
    );
    const direct = el('collection-zip');
    direct.hidden = !archive;
    if (archive) {
      direct.href = archive.href;
      direct.textContent = archive.textContent.replace(' ↓', ' ZIP ↓');
    } else {
      direct.removeAttribute('href');
      direct.textContent = '';
    }
  }
  el('name').textContent = title(row);
  document.title = title(row) + ' · Tavlei FX';
  el('summary').textContent = row.description;
  const guide = el('footfalls');
  guide.hidden = row.collection !== 'Footfalls';
  if (!guide.hidden) {
    const url = new URL('https://tavlei.github.io/tavlei-fx/guides/footfalls/');
    url.searchParams.set('ground', row.variant.replace(/_print$/, ''));
    guide.href = url.href;
  }
  el('source').href = row.source;
  el('gif').href = 'motion/' + row.slug + '.gif';
  el('gif').download = 'tavlei-' + row.slug.replaceAll('/', '-') + '.gif';
  el('review').href = 'https://github.com/tavlei/tavlei-fx/pull/' + row.pr;
  el('link').hidden = true;
  el('share').textContent = 'Copy link';
  el('embed').textContent = 'Copy embed';
  el('loading').hidden = false;
  el('recording').hidden = el('help').hidden = true;
  el('playback').hidden = el('view-controls').hidden = true;
  el('proc').hidden = row.lifecycle !== 'compound';
  el('loading').textContent = 'Loading effect…';
  for (const [slug, card] of names) card.setAttribute('aria-current', String(slug === row.slug));
  if (!renderer) {
    fallback(row);
    return;
  }
  canvas.hidden = false;
  loadRow(row, ticket, signal, paired);
}
async function loadRow(row, ticket, signal, paired) {
  try {
    const definition = 'data/' + row.slug + '.json';
    if (local) await prepareResource(definition);
    if (selection !== ticket) return;
    const response = await fetch(resource(definition), { signal });
    if (!response.ok) throw Error('Cannot load ' + row.slug);
    const data = await response.json();
    if (selection !== ticket) return;
    if (local) await Promise.all(assetsFor(data).map((path) => prepareResource('assets/' + path)));
    if (selection !== ticket) return;
    await preloadMeshes(data);
    if (selection !== ticket) return;
    fx = data;
    place();
    if (!paired || !framedPair || framedPair !== pairFor(row)) resetCamera();
    await texturesReady();
    if (selection !== ticket) return;
    ready = true;
    slider.max = String(fx.duration);
    el('loading').hidden = true;
    el('help').hidden = hasOrbited;
    el('playback').hidden = el('view-controls').hidden = false;
    // Measure with the toolbar visible. On a cached switch the transient
    // taller layout can disappear between two ResizeObserver deliveries.
    fit();
    setPlaying(!reduced.matches);
    const pair = pairFor(row);
    const still = pair ? (pair.build === row.slug ? 0.86 : 0.21) : 0.43;
    advance(reduced.matches ? fx.duration * still : 0.02);
  } catch (error) {
    if (signal.aborted || selection !== ticket) return;
    console.warn('Displaying the recorded WebGL reference.', error);
    instance?.dispose();
    instance = null;
    fallback(row);
  }
}

const normalize = (s) =>
  s
    .toLowerCase()
    .replaceAll('ё', 'е')
    .replace(/[_/\s]+/g, ' ')
    .trim();
function filter() {
  const q = normalize(el('search').value);
  const set = el('collection').value;
  visible = list.filter(
    (row) =>
      (!set || belongs(row, set)) &&
      normalize(
        [
          row.slug,
          ...(row.elements ?? [row.element]),
          row.collection,
          row.description,
          buildingNames[row.variant] ?? '',
          ...(row.aliases ?? []),
        ].join(' '),
      ).includes(q),
  );
  el('cards').classList.toggle('quartet', visible.length === 4);
  const allowed = new Set(visible.map((row) => row.slug));
  for (const [slug, card] of names) card.hidden = !allowed.has(slug);
  // Small filtered groups fit in one request batch, even below the fold.
  if (visible.length <= 12) {
    for (const row of visible) {
      const img = names.get(row.slug).querySelector('img');
      img.loading = 'eager';
      if (!img.hasAttribute('src')) img.src = 'thumbs/' + row.slug + '.png';
    }
  }
  el('count').textContent =
    (visible.length === list.length ? list.length : visible.length + ' of ' + list.length) + ' effects';
  el('empty').hidden = visible.length !== 0;
  el('previous').disabled = el('next').disabled = visible.length < 1;
  if (!mobile.matches) document.querySelector('aside').scrollTop = 0;
}
function cycle(offset) {
  if (!visible.length) return;
  const current = visible.indexOf(active);
  const index =
    current < 0
      ? offset < 0
        ? visible.length - 1
        : 0
      : (current + offset + visible.length) % visible.length;
  select(visible[index]);
  if (!mobile.matches) names.get(active.slug).scrollIntoView({ block: 'nearest' });
}
function nameCard(card, row) {
  card.querySelector('span').textContent = title(row);
  const alternate = russian ? label(row.variant) : russianName(row);
  card.title = alternate || '';
  card.setAttribute('aria-label', title(row) + ' · ' + label(row.role) + ' · ' + row.collection);
}

function nameSwitch() {
  const hint = russian ? 'Show English effect names' : 'Show Russian effect names';
  el('language').textContent = russian ? 'EN' : 'RU';
  el('language').title = hint;
  el('language').setAttribute('aria-label', hint);
}

el('language').onclick = () => {
  russian = !russian;
  nameSwitch();
  for (const row of list) nameCard(names.get(row.slug), row);
  if (active) {
    pairButtons(active);
    el('name').textContent = title(active);
    document.title = title(active) + ' · Tavlei FX';
    if (!local) history.replaceState(null, '', shareUrl());
    el('link').hidden = true;
    el('share').textContent = 'Copy link';
    el('embed').textContent = 'Copy embed';
  }
};

// A native lazy image may be fetched several screens in advance. Keep
// the next rows warm without downloading a whole list at initial paint.
// The sidebar scrolls on desktop, while the page scrolls on phones.
function loadNearbyCards() {
  let observer;
  function load(tile) {
    const image = tile.querySelector('img');
    image.src = 'thumbs/' + tile.dataset.study + '.png';
  }
  function observe() {
    observer?.disconnect();
    const waiting = [...names.values()].filter((tile) => !tile.querySelector('img').hasAttribute('src'));
    if (!('IntersectionObserver' in window)) {
      waiting.forEach(load);
      return;
    }
    observer = new IntersectionObserver(
      (entries, activeObserver) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting || target.hidden) continue;
          activeObserver.unobserve(target);
          load(target);
        }
      },
      {
        root: mobile.matches ? null : document.querySelector('aside'),
        rootMargin: '300px 0px',
      },
    );
    waiting.forEach((tile) => observer.observe(tile));
  }
  observe();
  mobile.addEventListener('change', observe);
}

function buildCards() {
  nameSwitch();
  el('language').hidden = !list.some(russianName);
  const groups = new Set();
  for (const row of list) {
    groups.add(row.collection);
    const card = document.createElement('button');
    const img = document.createElement('img');
    const caption = document.createElement('span');
    img.loading = 'lazy';
    img.alt = '';
    img.decoding = 'async';
    card.dataset.study = row.slug;
    const picture = document.createElement('picture');
    if (row.crop) {
      const [zoom, x, y] = row.crop;
      img.style.transform = `scale(${zoom}) translate(${x}%,${y}%)`;
    }
    picture.append(img);
    card.append(picture, caption);
    nameCard(card, row);
    card.onclick = () => {
      select(row);
      if (mobile.matches) {
        el('name').tabIndex = -1;
        el('name').focus({ preventScroll: true });
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    };
    names.set(row.slug, card);
    el('cards').append(card);
  }
  const requested = new URL(location.href).searchParams.get('set')?.toLowerCase();
  const models = list.filter(hasModel).length;
  if (models) {
    el('collection').add(new Option('Studies with GLB (' + models + ')', modelSet));
    if (requested === modelSet.toLowerCase()) el('collection').value = modelSet;
  }
  for (const set of [...groups].sort()) {
    const option = new Option(set, set);
    el('collection').add(option);
    if (requested === set.toLowerCase()) el('collection').value = set;
  }
  filter();
  loadNearbyCards();
}

el('model').onclick = async () => {
  const button = el('model');
  if (!active || !hasModel(active) || button.disabled) return;
  const signal = request.signal;
  const status = el('export-status');
  button.disabled = true;
  status.textContent = 'Building the animated model…';
  try {
    const payload = await prepareDiorama(active, signal);
    if (signal.aborted) return;
    saveDownload(payload);
    if (crossingFor(active)) {
      status.textContent = crossingFor(active).ride
        ? 'Ride and Return. Attach to landing at depart. Detach at arrive.'
        : 'Deploy and Retract. Read landing in world space. Open the route at ready after deployment.';
      return;
    }
    if (upgradeFor(active)) {
      status.textContent = 'Change tier at ready. Use power_socket at power. Hold the last Upgrade frame.';
      return;
    }
    if (festivalFor(active)) {
      status.textContent = 'Hold the end of Cook. During Serve, read pickup at collect. The ZIP includes the particles.';
      return;
    }
    if (patrolFor(active)) {
      status.textContent = 'Aim at bullseye. Play Hit once, then loop Patrol. Download ZIP includes impact particles.';
      return;
    }
    if (sentryFor(active)) {
      status.textContent = 'Play Fire and launch from muzzle at the release event. Download ZIP includes the particles.';
      return;
    }
    if (switchFor(active)) {
      status.textContent = 'Activate marks touch, trigger and ready. Reset reverses the mechanism. Use Download ZIP for particles.';
      return;
    }
    if (caravanFor(active)) {
      status.textContent = 'Play Deploy once and hold the last frame. Play Pack to fold it up. The ZIP includes the particles.';
      return;
    }
    if (revealFor(active)) {
      status.textContent = 'Play Open once and hold the last frame. The clip includes three event times. Use Download ZIP for particles.';
      return;
    }
    if (treeFor(active)) {
      status.textContent = 'Play Fell once. Cut, brush and landing times are stored in the clip. Use Download ZIP for particles.';
      return;
    }
    if (wildlifeFor(active)) {
      status.textContent = 'Play Takeoff once for the group or loop Fly for one animal. Download ZIP includes the particles.';
      return;
    }
    status.textContent = pairFor(active)
      ? 'GLB includes Build, Idle and Break. Use Download ZIP for particles.'
      : 'The GLB includes both meshes, textures and one looping animation. Use Download ZIP for particles.';
  } catch {
    if (!signal.aborted)
      status.textContent = 'Could not build the GLB. Check the gallery files and try again.';
  } finally {
    if (!signal.aborted) button.disabled = false;
  }
};

el('download').onclick = async () => {
  if (!active || el('download').disabled) return;
  const row = { ...active, preferred: chosen };
  const signal = request.signal;
  const status = el('export-status');
  const button = el('download');
  button.disabled = true;
  status.textContent = 'Preparing the local player and three.js project…';
  try {
    const archive = await prepareDownload(row, signal);
    if (signal.aborted) return;
    saveDownload(archive);
    status.textContent = 'Extract the ZIP and open Play.html. Editable Vite source is included.';
  } catch (error) {
    if (!signal.aborted)
      status.textContent = local
        ? 'Could not export. Try extracting the entire collection again.'
        : 'Download failed. Check your connection and try again.';
  } finally {
    if (!signal.aborted) button.disabled = false;
  }
};

palette.onchange = () => select(active, palette.value);
el('search').oninput = filter;
el('collection').onchange = () => {
  filter();
  if (visible.length && !visible.includes(active)) select(visible[0]);
  else if (active && !local) history.replaceState(null, '', shareUrl());
};
el('clear').onclick = () => {
  el('search').value = el('collection').value = '';
  filter();
  if (active && !local) history.replaceState(null, '', shareUrl());
  el('search').focus();
};
el('previous').onclick = () => cycle(-1);
el('next').onclick = () => cycle(1);
el('restart').onclick = () => {
  if (ready) {
    place();
    advance(0);
    setPlaying(true);
  }
};
el('play').onclick = () => {
  if (ready) setPlaying(!playing);
};
el('camera').onclick = resetCamera;
el('day').onclick = () => {
  const enabled = canvas.parentElement.classList.toggle('day');
  el('day').setAttribute('aria-pressed', String(enabled));
  el('day').textContent = enabled ? 'Dark background' : 'Light background';
};
el('proc').onclick = () => {
  if (ready) {
    instance.proc();
    setPlaying(true);
  }
};
slider.oninput = () => {
  if (ready) {
    setPlaying(false);
    advance(Number(slider.value));
  }
};
for (const [id, value] of [
  ['share', shareUrl],
  [
    'embed',
    () =>
      embedTag(active.slug, chosen, {
        review: true,
        stage: el('setting').value,
        light: el('day').getAttribute('aria-pressed') === 'true',
      }),
  ],
]) {
  const button = el(id),
    label = button.textContent;
  let restore;
  button.onclick = async () => {
    const text = value();
    el('link').hidden = true;
    try {
      await navigator.clipboard.writeText(text);
      if (text !== value()) return;
      button.textContent = 'Copied';
      clearTimeout(restore);
      restore = setTimeout(() => {
        button.textContent = label;
      }, 1750);
    } catch {
      if (text !== value()) return;
      el('link').value = text;
      el('link').hidden = false;
      el('link').select();
    }
  };
}
window.addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.target.closest('input,select,button,a'))
    return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    cycle(e.key === 'ArrowRight' ? 1 : -1);
  } else if (e.key === ' ' && ready) {
    e.preventDefault();
    setPlaying(!playing);
  }
});
reduced.addEventListener('change', () => {
  if (reduced.matches) setPlaying(false);
  if (!renderer && active) fallback(active);
});

async function start() {
  if (local) el('get-all').hidden = true;
  mapAssets(THREE.DefaultLoadingManager);
  list = await (await fetch(resource('index.json'))).json();
  if (!list.length) throw Error('No previews in this build');
  // Start the grid with examples of different roles. Keep the rest in batch order.
  const highlights = [
    'cloud_keep',
    'lantern_mouse',
    'apple_fall',
    'solar_scar',
    'copper_drake',
    'hill_tram',
    'sunwall',
    'dawn_sword',
    'crystal_harp',
    'cloud_inn',
    'solar_loop',
    'celestial_knot',
    'frost_dial',
    'knight_order',
    'comet_dive',
    'ember_spiral',
    'rose_chapel',
    'heartline',
    'sunset_strait',
    'pocket_watch',
    'fair_wheel',
    'familiar',
    'snow_globe',
    'mushroom_circle',
    'tome',
    'firestorm',
    'crescent_wings',
    'frozen_spires',
    'sword_rain',
    'lantern',
    'seed_pod',
    'ice_bridge',
    'astrolabe',
    'prism',
  ];
  const rank = (r) => (highlights.includes(r.variant) ? highlights.indexOf(r.variant) : highlights.length);
  list.sort((a, b) => rank(a) - rank(b));
  buildCards();
  if (canvas.getContext('webgl2', { alpha: true, antialias: true })) {
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      renderer.setClearColor(0, 0);
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      controls = new OrbitControls(camera, canvas);
      controls.enablePan = false;
      controls.minDistance = 2;
      controls.maxDistance = 15;
      pose = bindHarbor(scene, controls, el, () => {
        if (active?.collection === 'Footfalls' || (active && (pairFor(active) || treeFor(active) || revealFor(active) || caravanFor(active) || mechanismFor(active)))) resetCamera();
        draw = true;
        if (active) editLink();
        if (active && !local) history.replaceState(null, '', shareUrl());
      });
      controls.addEventListener('change', () => {
        draw = true;
      });
      controls.addEventListener('start', () => {
        hasOrbited = true;
        el('help').hidden = true;
      });
      new ResizeObserver(fit).observe(canvas);
      fit();
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        renderer = null;
        fallback(active);
      });
    } catch {
      renderer = null;
    }
  }
  const key = new URL(location.href).searchParams.get('fx');
  const row =
    visible.find((r) => r.slug === key) ??
    (el('collection').value ? visible[0] : list.find((r) => r.slug === 'portal/snow_globe/toon')) ??
    visible[0];
  select(row, key === row.slug ? new URL(location.href).searchParams.get('element') : undefined);
  if (!mobile.matches && key) {
    const card = names.get(row.slug);
    if (card.offsetTop > el('gallery').clientHeight) el('gallery').scrollTop = card.offsetTop - 148;
  }
  requestAnimationFrame(tick);
}
start().catch((error) => {
  el('loading').textContent = 'Could not load the collection. Reload to try again.';
  console.error(error);
});
