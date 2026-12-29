import { temple, loadSwitches } from './stage.js';
import { readTime, share, switches } from './switches.mjs';
import { linkSwitches } from './link-switches.mjs';

const el = (id) => document.getElementById(id);
const canvas = document.querySelector('canvas');
const active = (node, label) => {
  if (node.textContent !== label) node.textContent = label;
};
let notice;
async function copy(text, message) {
  clearTimeout(notice);
  el('manual').hidden = true;
  try {
    await navigator.clipboard.writeText(text);
    el('notice').textContent = message;
    notice = setTimeout(() => (el('notice').textContent = ''), 2800);
  } catch {
    el('notice').textContent = 'Copy the selected text';
    const field = el('manual');
    field.value = text;
    field.hidden = false;
    field.focus();
    field.select();
  }
}

for (const b of document.querySelectorAll('[data-copy]')) {
  b.addEventListener('click', () =>
    copy(el(b.dataset.copy).textContent, b.dataset.copy === 'code' ? 'Code copied' : 'Task copied'),
  );
}

async function start() {
  const models = await loadSwitches();
  const gate = linkSwitches(models);
  const draw = temple(canvas, models, gate);
  const go = el('go'),
    hold = el('hold'),
    bar = el('time'),
    state = el('state');
  const steps = gate.steps.map(({ index, cue }) => ({ label: switches[index].label, time: cue }));
  steps.push({ label: 'Ready', time: gate.duration });
  let forward = true,
    paused = false,
    frame,
    previous;
  bar.max = String(Math.round(gate.duration * 1000));
  const marks = steps.map(({ label, time }, i) => {
    const b = document.createElement('button');
    b.append(label);
    const seconds = document.createElement('span');
    seconds.textContent = time.toFixed(3) + ' s';
    b.append(seconds);
    b.addEventListener('click', () => seek(time));
    el('marks').append(b);
    if (i < steps.length - 1) {
      const tick = document.createElement('i');
      const percent = time / gate.duration;
      tick.style.left = 'calc(' + percent * 100 + '% + ' + (8 - percent * 16) + 'px)';
      el('scrub').append(tick);
    }
    return b;
  });

  // Round towards the current interval so a URL never shows the next cue early.
  const position = () => Math.floor(gate.time * 1000 + 1e-8) / 1000;
  function update() {
    const t = position();
    draw();
    bar.value = String(Math.round(t * 1000));
    const seconds = t.toFixed(3) + ' s';
    active(el('value'), seconds);
    bar.setAttribute('aria-valuetext', seconds);
    const next = gate.moving ? !forward : !gate.open;
    active(go, next ? 'Open gate' : 'Close gate');
    hold.disabled = !gate.moving;
    active(hold, paused ? 'Resume' : 'Pause');
    const status = gate.open
      ? 'Passage open'
      : gate.time === 0
        ? 'Closed'
        : paused || !gate.moving
          ? 'Paused · blocked'
          : forward
            ? 'Opening'
            : 'Closing';
    active(state, status);
    state.toggleAttribute('data-open', gate.open);
    marks.forEach((button, i) => {
      button.toggleAttribute('data-lit', gate.time >= steps[i].time);
      if (t === steps[i].time) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
  }
  function bookmark() {
    if (location.protocol === 'file:') return;
    try {
      history.replaceState(null, '', new URL(share(position())).search);
    } catch {}
  }
  function tick(now) {
    const dt = previous == null ? 0 : (now - previous) / 1000;
    previous = now;
    gate.update(el('slow').checked ? dt / 2 : dt);
    update();
    if (gate.moving) frame = requestAnimationFrame(tick);
    else bookmark();
  }
  function animate() {
    cancelAnimationFrame(frame);
    previous = undefined;
    update();
    if (gate.moving && !paused) frame = requestAnimationFrame(tick);
    else bookmark();
  }
  function seek(time) {
    paused = false;
    gate.seek(time);
    animate();
  }
  go.addEventListener('click', () => {
    forward = gate.moving ? !forward : !gate.open;
    paused = false;
    gate.go(forward);
    animate();
  });
  hold.addEventListener('click', () => {
    paused = !paused;
    animate();
  });
  bar.addEventListener('input', () => seek(Number(bar.value) / 1000));
  el('share').addEventListener('click', () => {
    if (gate.moving && !paused) {
      paused = true;
      animate();
    }
    copy(share(position()), 'Frame link copied');
  });
  document.addEventListener('visibilitychange', () => {
    previous = undefined;
  });
  new ResizeObserver(() => draw()).observe(canvas);
  window.addEventListener('resize', draw);
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    cancelAnimationFrame(frame);
    paused = gate.moving;
    showFallback();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    showPlayer();
    animate();
  });
  function showPlayer() {
    el('cover').hidden = el('fallback').hidden = true;
    canvas.hidden = el('panel').hidden = el('share').hidden = false;
  }
  showPlayer();
  gate.seek(readTime(location.search, gate.duration));
  update();
}
function showFallback() {
  el('cover').hidden = el('fallback').hidden = false;
  canvas.hidden = el('panel').hidden = el('share').hidden = true;
}
start().catch(showFallback);
