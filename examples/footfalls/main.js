import { stage } from './stage.js';
import { local } from '../previews/files.js';
import { settings, slug } from './stride.mjs';

const byId = (id) => document.getElementById(id);
const canvas = document.querySelector('canvas');
const field = document.querySelector('fieldset');
const media = matchMedia('(prefers-reduced-motion: reduce)');
const current = settings(location.search);
if (media.matches) current.paused = true;
const options = [...document.querySelectorAll('[data-ground]')];
const descriptions = {
  snow: ['snow', byId('detail').textContent],
  mud: [
    'mud',
    'Watch the toe after touchdown. The clay settles first, then a film of water fills the grooves.',
  ],
  fox: ['fox', 'Four claw tips point the way. Watch the torn leaves settle around the heel pad.'],
  hoof: ['hoof', 'Gravel skips ahead of the hoof. As the dust clears, look for nail marks around the rim.'],
};
const pageURL = () => {
  const url = new URL('https://tavlei.github.io/tavlei-fx/guides/footfalls/');
  url.searchParams.set('ground', current.ground);
  url.searchParams.set('cm', current.cm);
  if (current.fast) url.searchParams.set('pace', 'run');
  if (current.paused) url.searchParams.set('paused', '1');
  return url;
};
let scene,
  ticket = 0,
  ready = false,
  pen = null,
  last = 0,
  frame = 0;
const drawing = () => canvas.dataset.mode === 'draw';
const pressed = (button, on) => button.setAttribute('aria-pressed', String(on));
function controls() {
  for (const button of options) pressed(button, button.dataset.ground === current.ground);
  pressed(byId('walk'), !current.fast);
  pressed(byId('run'), current.fast);
  byId('length').value = String(current.cm);
  byId('cm').textContent = current.cm + ' cm';
  byId('length').setAttribute('aria-valuetext', byId('cm').textContent);
  const [name, detail] = descriptions[current.ground];
  byId('detail').textContent = detail;
  byId('study').textContent = 'the ' + name + ' study';
  byId('study').href =
    (local ? 'Open.html' : '../../preview/') +
    '?set=Footfalls&fx=' +
    encodeURIComponent(slug(current.ground));
  byId('pause').textContent = drawing() ? 'Restart' : current.paused ? 'Play' : 'Pause';
  byId('step').disabled = !ready;
  byId('pause').disabled = !ready;
  byId('link').hidden = true;
  byId('shared').textContent = '';
  byId('instruction').textContent = drawing()
    ? 'Tap again or draw another path'
    : 'Tap to stamp or drag to draw';
  updateTask();
  if (!local) history.replaceState(null, '', pageURL().search);
  cancelAnimationFrame(frame);
  last = 0;
  if (ready && !current.paused && !document.hidden) frame = requestAnimationFrame(animate);
}
function animate(now) {
  if (!ready || document.hidden || current.paused) return;
  if (last) scene.advance((now - last) / 1000);
  last = now;
  frame = requestAnimationFrame(animate);
}
function fallback() {
  ready = false;
  cancelAnimationFrame(frame);
  field.disabled = true;
  byId('measure').hidden = true;
  byId('pause').disabled = byId('step').disabled = true;
  byId('waiting').hidden = true;
  byId('still').hidden = false;
  canvas.hidden = true;
  byId('instruction').textContent = 'Live tracks need WebGL 2 and the complete kit.';
}
async function change(ground) {
  const id = ++ticket;
  current.ground = ground;
  ready = false;
  byId('waiting').hidden = false;
  controls();
  try {
    await scene.select(current);
    if (id !== ticket) return;
    ready = true;
    byId('waiting').hidden = true;
    byId('measure').hidden = false;
    field.disabled = false;
    controls();
  } catch (e) {
    if (ticket === id) fallback();
  }
}
function reset() {
  if (!ready) return;
  scene.prime(current);
  controls();
}
for (const b of options) b.onclick = () => change(b.dataset.ground);
byId('walk').onclick = () => {
  current.fast = false;
  reset();
};
byId('run').onclick = () => {
  current.fast = true;
  reset();
};
byId('length').oninput = (e) => {
  current.cm = Number(e.target.value);
  reset();
};
byId('pause').onclick = () => {
  if (drawing()) scene.prime(current);
  current.paused = !current.paused;
  controls();
};
byId('step').onclick = () => {
  current.paused = true;
  if (drawing()) scene.prime(current);
  scene.single();
  controls();
};

canvas.onpointerdown = (e) => {
  if (!ready || pen !== null || e.button !== 0) return;
  e.preventDefault();
  canvas.setPointerCapture(e.pointerId);
  pen = e.pointerId;
  current.paused = true;
  scene.begin(e);
  controls();
};
canvas.onpointermove = (e) => {
  if (ready && pen === e.pointerId) scene.trace(e);
};
canvas.onlostpointercapture = (e) => {
  if (pen !== e.pointerId) return;
  pen = null;
  if (ready) scene.finish();
};
canvas.onpointerup = (e) => {
  if (ready && e.pointerId === pen) scene.trace(e);
};
let unity = false;
function updateTask() {
  const trigger = unity
    ? 'Add a Unity 6 URP footstep to the existing character using the Tavlei FX package. Use Fx.Play(FxIds.Movement.Footstep, hit.point, element: "earth"). Apply the Step animation event once per plant on each clip. Assign the sole transforms and exclude the character layer from the ground raycast.'
    : 'Add ' +
      slug(current.ground) +
      ' to this three.js character. Use the Vite project from Download ZIP at https://tavlei.github.io/tavlei-fx/preview/?set=Footfalls&fx=' +
      encodeURIComponent(slug(current.ground)) +
      '. This study is in review. Load the supplied effect.json with its runtime and assets. Preload its meshes, orient each print along the horizontal heading and dispose or pool finished instances.';
  byId('task').textContent =
    trigger +
    ' Copy the ground hit at contact so the mark stays put. If there are no plant events, sample movement every ' +
    current.cm +
    ' cm along the ground instead. Carry the remainder across frames. Verify that changing frame rate keeps the same spacing and that standing still or teleporting adds no extra marks.';
  byId('copy-task').textContent = 'Copy task';
}
byId('copy-task').onclick = async () => {
  try {
    await navigator.clipboard.writeText(byId('task').textContent);
    byId('copy-task').textContent = 'Copied';
  } catch {
    selectText(byId('task'));
    byId('copy-task').textContent = 'Task selected';
  }
};
function selectText(node) {
  const sel = getSelection(),
    range = document.createRange();
  range.selectNodeContents(node);
  sel.removeAllRanges();
  sel.addRange(range);
}
function engine(isUnity) {
  unity = isUnity;
  updateTask();
  pressed(byId('unity'), unity);
  pressed(byId('three'), !unity);
  for (const id of ['unity-note', 'csharp', 'events']) byId(id).hidden = !unity;
  for (const id of ['web-note', 'code', 'tick']) byId(id).hidden = unity;
  byId('block').scrollTop = byId('block').scrollLeft = 0;
  byId('copy').textContent = 'Copy code';
}
byId('unity').onclick = () => engine(true);
byId('three').onclick = () => engine(false);
byId('copy').onclick = async () => {
  const node = byId(unity ? 'csharp' : 'code');
  try {
    await navigator.clipboard.writeText(node.textContent);
    byId('copy').textContent = 'Copied';
  } catch {
    selectText(node);
    byId('copy').textContent = 'Code selected';
  }
};
byId('share').onclick = async () => {
  const value = pageURL().href;
  try {
    await navigator.clipboard.writeText(value);
    byId('shared').textContent = drawing()
      ? 'Settings copied. The drawn path stays here.'
      : 'Settings copied.';
  } catch {
    const input = byId('link');
    input.value = value;
    input.hidden = false;
    input.select();
  }
};
if (local) {
  byId('offline').href = 'Open.html?set=Footfalls';
  byId('offline').removeAttribute('download');
  byId('offline').textContent = 'Open collection';
  byId('set').href = 'Open.html?set=Footfalls';
}
controls();
try {
  if (!canvas.getContext('webgl2', { antialias: true, preserveDrawingBuffer: true })) fallback();
  else {
    scene = stage(canvas);
    const observer = new ResizeObserver(() => scene.fit());
    observer.observe(canvas);
    canvas.addEventListener('webglcontextlost', fallback);
    media.addEventListener('change', () => {
      if (media.matches) current.paused = true;
      controls();
    });
    document.addEventListener('visibilitychange', controls);
    window.addEventListener('pagehide', (e) => {
      if (e.persisted) return;
      observer.disconnect();
      cancelAnimationFrame(frame);
      scene.dispose();
    });
    scene.fit();
    change(current.ground);
  }
} catch {
  fallback();
}
