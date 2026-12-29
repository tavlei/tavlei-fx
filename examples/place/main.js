import './csp.js';
import { prepare, modelData } from './assets.js';
import { maxBytes } from './model.mjs';
import { needsPair, selection } from './anchors.mjs';
import { createStage } from './stage.js';

const el = (id) => document.getElementById(id);
const $ = (s) => document.querySelector(s);
const canvas = $('canvas');
const input = el('file');
const stageRoot = el('studio');
const coords = ['x', 'y', 'z'].map(el);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const title = (s) => s.replaceAll('_', ' ').replace(/^./, (c) => c.toUpperCase());
const data = new URLSearchParams(location.search);
let playing = !reduced.matches && !navigator.connection?.saveData;
function startup(message) {
  el('startup').textContent = message;
  el('startup').hidden = false;
  stageRoot.hidden = true;
  input.disabled = el('open').disabled = true;
}
function note(text) {
  el('manual').hidden = true;
  el('note').textContent = text;
}
async function copy(text, label) {
  try {
    await navigator.clipboard.writeText(text);
    note(label + ' copied');
  } catch {
    note('Copy the selected text');
    const field = el('manual');
    field.value = text;
    field.hidden = false;
    field.focus();
    field.select();
  }
}
async function boot() {
  const kit = await prepare(data);
  const initial = await kit.example();
  el('startup').hidden = true;
  stageRoot.hidden = false;
  let item,
    pins,
    slot = 0,
    mill = true,
    loading = false,
    code;
  const stage = createStage(canvas, kit.registry, [el('pin-a'), el('pin-b')], (pin) => {
    if (!pin) return note('Pick a mesh or the grid closer to the model.');
    updatePin(pin);
  });
  const atBlade = $('[data-at=blade]');
  const control = el('play');
  function showSlot(next) {
    slot = next;
    el('source').setAttribute('aria-pressed', String(next === 0));
    el('target').setAttribute('aria-pressed', String(next === 1));
    const pin = pins[next];
    el('node').textContent = pin.path.length ? 'part ' + pin.path.join(' / ') : 'model root';
    coords.forEach((input, i) => (input.value = String(pin.xyz[i])));
  }
  function show() {
    note('');
    el('zip').textContent = mill ? 'Download windmill project' : 'Download three.js ZIP';
    el('zipInfo').textContent = mill
      ? 'Includes a Vite project, the public windmill GLB and your effect.'
      : 'Includes the effect and your attachment code. Your GLB stays separate.';
    code = selection(item.row, item.element, pins, item.event);
    el('code').textContent = code.code;
    el('instructions').textContent = code.task;
    el('snippet').hidden = el('task-panel').hidden = false;
    el('slug').textContent = item.row.id + ':' + item.element + ' · ' + item.row.style;
    const pair = needsPair(item.row);
    $('#source span').textContent = pair ? 'Launch' : 'Position';
    el('target').hidden = el('swap').hidden = !pair;
    el('tip').textContent = item.row.homing
      ? 'The missile follows B while it moves. Select A or B, then click the model.'
      : pair
        ? 'Set A and B on the model or grid. Drag to check the distance.'
        : 'Click a part or the grid to move A. Edit the local offset for finer control.';
    if (item.event)
      el('tip').textContent =
        item.event.title +
        '. ' +
        (code.freeze
          ? 'Placement is captured when the event fires.'
          : 'Placement follows the part during playback.');
    showSlot(pair ? slot : 0);
    stage.place(item, pins, playing);
    control.textContent = playing ? 'Pause' : 'Play';
    const ref = item.row.id + ':' + item.element;
    const query = new URLSearchParams({ fx: ref, style: item.row.style });
    if (item.event) query.set('event', item.event.key);
    el('return').href = '../?' + query;
  }
  function updatePin(pin) {
    pins[slot] = pin;
    show();
  }

  function defaults() {
    const pair = needsPair(item.row);
    const ground = item.row.id.startsWith('nova/');
    const part = mill && item.row.id !== 'aura/wings' ? 'blade' : 'center';
    pins = pair ? [stage.preset('left'), stage.preset(part)] : [stage.preset(ground ? 'base' : part)];
    slot = pair ? 1 : 0;
  }

  function choose(index) {
    const old = item;
    item = kit.list[index];
    el('palette').replaceChildren(...item.row.elements.map((k) => new Option(title(k), k)));
    el('palette').value = item.element;
    el('palette').disabled = item.row.elements.length < 2;
    if (!old) defaults();
    else if (needsPair(old.row) !== needsPair(item.row)) {
      // The current point is the target when a second endpoint is needed.
      if (needsPair(item.row)) {
        pins = [stage.preset('left'), pins[0]];
        slot = 1;
      } else {
        pins = [pins[1]];
        slot = 0;
      }
    }
    show();
  }
  el('fx').replaceChildren(...kit.list.map(({ label }, i) => new Option(label, String(i))));
  el('fx').onchange = () => choose(Number(el('fx').value));
  el('palette').onchange = () => {
    item.element = el('palette').value;
    show();
  };
  el('source').onclick = () => showSlot(0);
  el('target').onclick = () => showSlot(1);
  for (const b of document.querySelectorAll('[data-at]'))
    b.onclick = () => updatePin(stage.preset(b.dataset.at));
  el('swap').onclick = () => {
    pins.reverse();
    show();
  };
  for (const coord of coords)
    coord.onchange = () => {
      const xyz = coords.map((c) => c.valueAsNumber);
      if (!xyz.every((x) => Number.isFinite(x) && Math.abs(x) < 1e9)) {
        showSlot(slot);
        return note('Enter three finite local coordinates.');
      }
      updatePin({ path: pins[slot].path, xyz });
    };
  function setMotion(on) {
    playing = on;
    stage.run(playing);
    control.textContent = playing ? 'Pause' : 'Play';
  }
  control.onclick = () => setMotion(!playing);
  el('again').onclick = () => {
    playing = true;
    show();
  };
  el('turn').onchange = (e) => {
    stage.spin(e.target.checked);
    if (e.target.checked) setMotion(true);
  };
  reduced.addEventListener('change', (e) => {
    if (e.matches) setMotion(false);
  });
  el('fit').onclick = () => stage.fit();
  el('light').onclick = (e) =>
    e.currentTarget.setAttribute('aria-pressed', String(el('view').classList.toggle('light')));
  canvas.addEventListener('keydown', (event) => {
    if (event.code === 'Space' || event.key === 'Home') {
      event.preventDefault();
      if (event.key === 'Home') stage.fit();
      else setMotion(!playing);
    }
  });
  canvas.addEventListener('webglcontextlost', () => {
    stage.run(false);
    startup('The graphics context stopped. Reload to open the viewer again.');
  });
  el('zip').onclick = async (e) => {
    const b = e.currentTarget;
    b.disabled = true;
    const active = code;
    try {
      await kit.download({ ...item }, active, mill);
      if (code === active) note('ZIP ready. Open README.md for setup.');
    } catch {
      note('The ZIP could not be created. Copy the code below.');
    } finally {
      b.disabled = false;
    }
  };
  el('copy').onclick = () => copy(code.code, 'Attachment');
  el('task').onclick = () => copy(code.task, 'Task');

  async function load(file) {
    if (loading) return;
    if (file && (file.size > maxBytes || file.size < 48 || !file.name.toLowerCase().endsWith('.glb'))) {
      return note('Choose a GLB file up to 32 MiB.');
    }
    loading = input.disabled = el('open').disabled = el('example').disabled = true;
    note('Opening model…');
    try {
      const next = file ? await modelData(await file.arrayBuffer()) : await kit.example();
      stage.install(next);
      mill = !file;
      el('kind').textContent = mill ? 'Windmill' : 'Local model';
      el('example').hidden = mill;
      atBlade.hidden = !mill;
      el('turn').checked = false;
      stage.spin(false);
      defaults();
      show();
    } catch {
      note(
        'Could not read this GLB. Use a self-contained model with uncompressed meshes and embedded PNG or JPEG images.',
      );
    } finally {
      loading = input.disabled = el('open').disabled = el('example').disabled = false;
    }
  }
  el('example').onclick = () => load(null);
  el('open').onclick = () => input.click();
  input.onchange = () => {
    const file = input.files?.[0];
    input.value = '';
    if (file) void load(file);
  };
  document.addEventListener('dragover', (e) => {
    e.preventDefault();
    if ([...e.dataTransfer.types].includes('Files')) el('drop').hidden = false;
  });
  document.addEventListener('dragleave', (e) => {
    if (!e.relatedTarget) el('drop').hidden = true;
  });
  document.addEventListener('drop', (e) => {
    e.preventDefault();
    el('drop').hidden = true;
    const list = e.dataTransfer.files;
    if (list.length === 1) void load(list[0]);
    else note('Drop a single GLB file.');
  });
  stage.install(initial);
  choose(0);
  el('open').disabled = input.disabled = false;
}
boot().catch(() =>
  startup('Unable to load this effect. Choose another in the catalog or check WebGL 2 support.'),
);
