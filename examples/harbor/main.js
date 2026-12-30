import {
  game,
  pads,
  towers,
  stats,
  waves,
  toys,
  recharge,
  frost,
  frostStatus,
  sightLine,
} from './harbor.mjs';
import { pier, deck } from './islands.mjs';
import { stage } from './stage.js';
import { locale, translate } from './labels.mjs';
import { cues } from './cues.mjs';

const by = (id) => document.getElementById(id);
const make = (tag, parent, cls = '') => {
  const el = document.createElement(tag);
  el.className = cls;
  parent.append(el);
  return el;
};
function label(el, text) {
  el.setAttribute('aria-label', text);
  el.title = text;
}
function write(el, text) {
  if (el.textContent !== String(text)) el.textContent = text;
}
const params = new URLSearchParams(location.search);
let lang = locale(params.get('lang') || navigator.language.split('-')[0]);
let t = translate(lang);
const names = ['koi', 'prism', 'storm'],
  abilities = ['splash', 'slow', 'chain'];
const follow = by('follow'),
  cue = by('cue');
let unity = false,
  point = [-3.7, 1.01, 0.43];
for (const ref of new Set(Object.values(cues).flat())) cue.add(new Option(ref, ref));
cue.value = cues.hit[0];

function sample() {
  const [id, element] = cue.value.split(':');
  const xyz = point.map((v) => Math.round(v * 100) / 100);
  const snippet = unity
    ? `var at = new Vector3(${xyz.map((v) => v + 'f').join(', ')});\nFx.Play("${id}", at, element: "${element}", style: "toon");`
    : `const at = [${xyz.join(', ')}];\nfx.play('${cue.value}', { at, style: 'toon' });`;
  write(by('sample'), snippet);
  by('three').setAttribute('aria-pressed', String(!unity));
  by('unity').setAttribute('aria-pressed', String(unity));
  const args = new URLSearchParams({ style: 'toon', element });
  if (unity) args.set('engine', 'unity');
  by('open').href = 'https://tavlei.github.io/tavlei-fx/catalog/' + lang + '/effects/' + id + '/?' + args;
}
function copy(button, text, key) {
  const done = () => {
    write(button, t('copied'));
    setTimeout(() => write(button, t(key)), 1550);
  };
  const fallback = () => {
    const field = make('textarea', button.parentElement);
    field.value = text;
    field.select();
    if (document.execCommand('copy')) {
      field.remove();
      done();
    }
  };
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(done, fallback);
  else fallback();
}
function record(ref, p) {
  if (!follow.checked) return;
  point = p;
  cue.value = ref;
  sample();
}
cue.onchange = () => {
  follow.checked = false;
  sample();
};
by('three').onclick = () => {
  unity = false;
  sample();
};
by('unity').onclick = () => {
  unity = true;
  sample();
};
by('preview').onclick = () => {
  if (!world || focus) return;
  follow.checked = false;
  panel.scrollIntoView({ block: 'end' });
  world.replay(cue.value, point);
  by('preview').disabled = true;
  setTimeout(() => {
    by('preview').disabled = false;
  }, 350);
};
by('copy').onclick = () => copy(by('copy'), by('sample').textContent, 'copy');
by('task').onclick = () => {
  const engine = unity ? 'Unity 6 URP using Tavlei.Fx' : 'three.js with tavlei-fx/game';
  const task = [
    'Use Tavlei FX in this ' + engine + ' project.',
    'Find the gameplay event for ' + cue.value + '. Show a one-shot effect there.',
    'Replace the example coordinates with the actual world-space position at the event.',
    'Use the existing effects instance. Keep timing, damage and collision logic unchanged.',
    'Check the effect twice, including a moving target if applicable. Report what you tested.',
    by('sample').textContent,
    by('open').href,
  ].join('\n');
  copy(by('task'), task, 'task');
};
function localize() {
  document.documentElement.lang = lang;
  document.title = t('title') + ' · Tavlei FX';
  by('lang').value = lang;
  document.querySelectorAll('[data-i]').forEach((el) => write(el, t(el.dataset.i)));
  document.querySelectorAll('[data-label]').forEach((el) => label(el, t(el.dataset.label)));
  label(document.querySelector('.repo'), t('star'));
  label(document.querySelector('.zip'), t('download'));
  for (const link of [by('guide'), by('model')]) link.search = '?lang=' + (lang === 'ru' ? 'ru' : 'en');
  sample();
}
localize();
by('lang').onchange = (e) => {
  lang = locale(e.target.value);
  t = translate(lang);
  const url = new URL(location.href);
  url.searchParams.set('lang', lang);
  if (location.protocol !== 'file:') history.replaceState(null, '', url);
  localize();
  refresh(true);
};
by('retry').onclick = () => location.reload();
const panel = by('game'),
  board = by('board'),
  sheet = by('sheet'),
  action = by('action');
const noMotion = matchMedia('(prefers-reduced-motion: reduce)');
let waiting = false,
  world,
  session,
  kind = 0,
  selected = -1,
  hover = -1,
  armed = -1,
  speed = 1,
  focus = '',
  last = 0,
  visible = true;
let note = '',
  until = -1,
  finishAt = Infinity,
  dirty = true,
  snapshot = '';
const bars = new Map(),
  money = [];
const steps = waves.map(() => make('i', by('progress')));
const sites = pads.map((_, i) => {
  const button = make('button', by('sites'), 'site');
  // Some mobile browsers send a MouseEvent for a touch-generated click.
  let direct = false;
  button.onpointerdown = (e) => {
    direct = e.pointerType === 'touch' || e.pointerType === 'pen';
  };
  button.onpointercancel = () => {
    direct = false;
  };
  button.onclick = (e) => {
    const touch = e.pointerType === 'touch' || e.pointerType === 'pen' || (direct && e.detail > 0);
    direct = false;
    choose(i, touch);
  };
  // After a touch and keyboard focus, WebKit may report a mouse move
  // on the same pad without a new pointerenter.
  const preview = (e) => {
    if (e.pointerType === 'mouse' && hover !== i) {
      hover = i;
      dirty = true;
    }
  };
  button.onpointerenter = button.onpointermove = preview;
  button.onpointerleave = () => {
    if (hover === i) {
      hover = -1;
      dirty = true;
    }
  };
  button.onfocus = () => {
    hover = i;
    dirty = true;
  };
  button.onblur = button.onpointerleave;
  return button;
});
board.addEventListener('pointerdown', (e) => {
  if (armed >= 0 && !e.target.closest('#sites button')) {
    armed = hover = -1;
    refresh();
  }
});
function cost(el, amount, short) {
  const tag = make('span', el, 'cost' + (short ? ' short' : ''));
  make('i', tag, 'coin');
  tag.append(String(amount));
}
const buttons = towers.map((spec, i) => {
  const button = make('button', by('build'));
  const img = make('img', button);
  img.alt = '';
  make('strong', button);
  make('small', button);
  cost(button, spec.cost, false);
  button.onclick = () => pick(i);
  return button;
});
function hint(key, duration = 2.7) {
  note = key;
  until = session.state.time + duration;
}
function pick(k) {
  if (!session || focus) return;
  selected = armed = hover = -1;
  kind = k;
  hint(session.state.gold < towers[kind].cost ? 'insufficient' : 'select');
  refresh();
}
function choose(i, touch) {
  if (!session || focus) return;
  const s = session.state;
  if (touch && !s.slots[i] && armed !== i) {
    hover = selected = -1;
    armed = i;
    until = -1;
    refresh();
    return;
  }
  armed = -1;
  if (s.slots[i]) {
    selected = selected === i ? -1 : i;
    until = -1;
  } else if (session.command('build', i, kind)) {
    selected = armed = hover = -1;
    hint(s.mode === 'wave' ? 'action' : 'waiting');
  } else hint('insufficient');
  refresh();
}
by('back').onclick = () => {
  selected = armed = hover = -1;
  refresh();
};
by('upgrade').onclick = () => {
  if (session?.command('upgrade', selected)) {
    until = -1;
    refresh();
  }
};
by('sell').onclick = () => {
  if (session?.command('sell', selected)) {
    selected = armed = hover = -1;
    refresh();
  }
};
action.onclick = () => {
  if (!session || focus) return;
  if (session.command(session.state.mode === 'ready' ? 'start' : 'pulse')) {
    selected = armed = hover = -1;
    until = -1;
    refresh();
  }
};

function viewIndex() {
  return hover >= 0 ? hover : armed >= 0 ? armed : selected;
}
function rangeText(index, slot) {
  const { percent } = sightLine(index, slot?.kind ?? kind, slot?.level ?? 1);
  return t('reach') + ' ' + percent + '%';
}
function indications(state) {
  const index = viewIndex();
  const sight = by('sight');
  sight.hidden = index < 0;
  if (index >= 0) write(sight, rangeText(index, state.slots[index]));
  const { count, tenths } = frostStatus(state);
  const tag = by('frost');
  tag.hidden = count === 0;
  if (count) {
    write(by('chilled'), t('slowed') + ' −' + Math.round((1 - frost.speed) * 100) + '%');
    const remaining = (tenths / 10).toFixed(1);
    write(by('duration'), (lang === 'ru' ? remaining.replace('.', ',') : remaining) + ' ' + t('sec'));
    tag.style.setProperty('--remaining', String(tenths / (frost.pulse * 10)));
  }
}

const coarse = matchMedia('(pointer: coarse)');
function hud(s, force = false) {
  indications(s);
  const { mode, wave, life, active, slots, gold, time, charge, incoming } = s;
  const ready = mode === 'ready';
  const canSell = ready && selected >= 0 && time >= (slots[selected]?.built ?? Infinity) + 0.81;
  const n = ready ? wave + 1 : wave;
  const key = [
    lang,
    selected,
    armed,
    kind,
    wave,
    mode,
    life,
    gold,
    active.length + incoming,
    canSell,
    active.length > 0,
    Math.ceil(charge),
    speed,
    until > time ? note : '',
    ...slots.map((x) => x?.level),
  ].join('/');
  if (charge > 0) action.style.setProperty('--ready', String(1 - charge / recharge));
  if (!force && snapshot === key) return;
  snapshot = key;
  write(by('gold'), gold);
  write(by('hp'), life);
  label(by('wallet'), t('coins') + ' ' + gold);
  label(by('health'), t('health') + ' ' + life);
  by('health').classList.toggle('low', life <= 2);
  write(by('wave'), `${t('wave')} ${n}/${waves.length}`);
  steps.forEach(
    (el, i) => (el.className = i < n - 1 || mode === 'won' ? 'clear' : i === n - 1 ? 'current' : ''),
  );
  write(by('speed'), speed + '×');
  label(by('expand'), t(panel.classList.contains('big') ? 'exit' : 'full'));
  for (const [i, b] of buttons.entries()) {
    b.setAttribute('aria-pressed', String(kind === i));
    write(b.querySelector('strong'), t(names[i]));
    write(b.querySelector('small'), t(abilities[i]));
    b.querySelector('.cost').classList.toggle('short', gold < towers[i].cost);
    label(b, [t(names[i]), t(abilities[i]), t('coins') + ' ' + towers[i].cost].join(' · '));
  }
  for (const [i, b] of sites.entries()) {
    const slot = slots[i];
    b.setAttribute('aria-pressed', String(i === selected || i === armed));
    b.className = slot ? 'placed' : 'site' + (gold >= towers[kind].cost ? ' afford' : '');
    const pending = i === armed;
    b.classList.toggle('armed', pending);
    const state = slot ? 'tower' + slot.level : pending ? 'confirm' : 'pad';
    if (b.dataset.show !== state) {
      b.dataset.show = state;
      b.replaceChildren();
      const badge = make('span', b);
      if (slot) for (let j = 0; j < slot.level; j++) make('i', badge);
      else badge.append(pending ? '✓' : '+');
    }
    label(
      b,
      slot
        ? [i + 1, t(names[slot.kind]), t('level') + ' ' + slot.level, rangeText(i, slot)].join(' · ')
        : [
            t(pending ? 'confirm' : 'pad') + ' ' + (i + 1),
            t(names[kind]),
            towers[kind].cost,
            rangeText(i),
          ].join(' · '),
    );
  }
  const slot = slots[selected];
  by('build').hidden = !!slot;
  by('inspect').hidden = !slot;
  if (slot) {
    const spec = stats(slot.kind, slot.level);
    by('name').replaceChildren(t(names[slot.kind]) + ' ');
    make('small', by('name')).append(t('level') + ' ' + slot.level);
    const up = by('upgrade'),
      sell = by('sell');
    up.replaceChildren(t(spec.upgrade ? 'upgrade' : 'max'));
    if (spec.upgrade) cost(up, spec.upgrade, gold < spec.upgrade);
    up.disabled = !spec.upgrade || gold < spec.upgrade;
    sell.replaceChildren(t('sell'));
    cost(sell, Math.floor(slot.cost * 0.75), false);
    sell.disabled = !canSell;
    sell.title = t('trade');
  }
  let caption, style;
  action.title = '';
  if (ready) {
    caption = t(wave ? 'next' : 'start');
    style = 'start';
    action.disabled = false;
  } else if (wave >= 2 && mode === 'wave') {
    caption = t('pulse') + (charge > 0 ? ' ' + Math.ceil(charge) : '');
    action.disabled = charge > 0 || !active.length;
    style = charge > 0 ? 'cool' : action.disabled ? 'wait' : 'freeze';
    action.title = t('slowAll');
  } else {
    caption = t('incoming') + ' ' + (active.length + incoming);
    style = 'wait';
    action.disabled = true;
  }
  write(by('caption'), caption);
  action.className = style;
  const message =
    until > time
      ? note
      : slot
        ? ready
          ? 'trade'
          : 'action'
        : ready
          ? !wave
            ? slots.filter(Boolean).length === 1
              ? 'intro'
              : 'waiting'
            : n === waves.length
              ? 'boss'
              : wave === 1
                ? 'unlocked'
                : 'bonus'
          : wave === waves.length
            ? 'boss'
            : wave < 2
              ? 'action'
              : 'slowAll';
  const guide =
    armed >= 0
      ? gold < towers[kind].cost
        ? 'insufficient'
        : 'confirmPad'
      : coarse.matches && (message === 'intro' || message === 'select')
        ? 'scout'
        : message;
  write(by('hint'), t(guide));
}
function at(el, xyz) {
  const [x, y] = world.place(...xyz);
  el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
}
function position() {
  world.resize();
  const [x] = world.place(0, 0, 0),
    [u] = world.place(1, 0, 1);
  board.style.setProperty('--pad', Math.min(106, Math.max(37, Math.abs(x - u) * 1.65)) + 'px');
  sites.forEach((el, i) => at(el, [pads[i][0], pier, pads[i][1]]));
}
function health(s) {
  for (const [unit, bar] of bars)
    if (!s.active.includes(unit)) {
      bar.remove();
      bars.delete(unit);
    }
  for (const unit of s.active) {
    if (!unit.boss && unit.life === unit.max && s.time >= unit.slowed) continue;
    if (!bars.has(unit)) {
      const bar = make('div', by('markers'), 'bar');
      make('span', bar);
      bars.set(unit, bar);
    }
    const bar = bars.get(unit);
    const hp = unit.life / unit.max;
    bar.classList.toggle('cold', s.time < unit.slowed);
    bar.classList.toggle('boss', unit.boss);
    bar.classList.toggle('fast', hp < 0.35);
    bar.firstChild.style.width = hp * 100 + '%';
    const h = toys[unit.type].scale * (unit.boss ? 3.98 : 2.51);
    at(bar, [unit.x, deck + h, unit.z]);
  }
  for (let i = money.length - 1; i >= 0; i--) {
    const { x, z, node, time } = money[i];
    const age = (s.time - time) / 0.83;
    if (age > 1) {
      node.remove();
      money.splice(i, 1);
      continue;
    }
    at(node, [x, deck + 1.17 + (noMotion.matches ? 0 : age * 1.354), z]);
    node.style.opacity = String(Math.min(1, 4 * (1 - age)));
  }
}
function changed(event, state) {
  world.handle(event, state);
  const { type, time, unit } = event;
  if (type === 'breach' || event.kill) {
    const bad = type === 'breach';
    const amount = event.amount;
    const node = make('span', by('markers'), 'profit' + (bad ? ' bad' : ''));
    node.append((bad ? '' : '+') + amount);
    money.push({ x: unit.x, z: unit.z, time, node });
  }
  if (type === 'ready') hint('bonus', 2.4);
  if (type === 'won' || type === 'lost') finishAt = time + (type === 'won' ? 1.66 : 0.54);
}

function refresh(force = false) {
  if (!session) return;
  const s = session.state;
  hud(s, force);
  health(s);
  dirty = true;
}
function dialog(key) {
  if (!session) return;
  armed = hover = -1;
  focus = key;
  const s = session.state;
  const ended = s.mode === 'won' || s.mode === 'lost';
  const subject = ended ? s.mode : key;
  write(by('subject'), t(subject));
  const copy = by('description');
  copy.replaceChildren();
  function line(text) {
    make('p', copy).append(text);
  }
  if (key === 'help' && !ended) {
    for (const msg of ['intro', 'guide1', 'action', 'trade', 'guide2', 'keys']) line(t(msg));
  } else if (key !== 'sure' || ended) {
    line(by('wave').textContent + ' · ' + t('enemies') + ' ' + s.kills + ' · ' + t('health') + ' ' + s.life);
    if (ended) line(t(s.mode === 'lost' ? 'guide1' : 'developer'));
  }
  write(by('continue'), t(ended ? 'again' : key === 'sure' ? 'reset' : 'resume'));
  write(by('reset'), t(key === 'sure' ? 'close' : 'reset'));
  by('reset').hidden = ended;
  if (!sheet.open) sheet.showModal();
}
function close() {
  sheet.close();
  last = 0;
  focus = '';
  dirty = true;
}
function fresh() {
  close();
  waiting = false;
  world.reset();
  session = game(changed);
  selected = armed = hover = -1;
  bars.clear();
  money.length = 0;
  by('markers').replaceChildren();
  kind = 0;
  speed = 1;
  until = -1;
  finishAt = Infinity;
  position();
  refresh(true);
}
function ended() {
  return ['won', 'lost'].includes(session.state.mode);
}
function pause() {
  if (!session) return;
  if (focus && !ended()) close();
  else dialog(ended() ? session.state.mode : 'paused');
}
function toggle() {
  panel.classList.toggle('big');
  if (!panel.classList.contains('big')) panel.scrollIntoView({ block: 'nearest' });
  if (world) {
    position();
    refresh(true);
  }
}
by('help').onclick = () => dialog('help');
by('speed').onclick = () => {
  speed = speed === 1 ? 2 : 1;
  refresh();
};
by('pause').onclick = pause;
by('expand').onclick = toggle;
by('continue').onclick = () => {
  if (ended() || focus === 'sure') fresh();
  else close();
};
by('reset').onclick = () => (focus === 'sure' ? close() : dialog('sure'));
sheet.oncancel = (event) => {
  event.preventDefault();
  if (!ended()) close();
};
document.addEventListener('keydown', (e) => {
  if (
    !session ||
    e.repeat ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey ||
    e.target.matches('select,input,textarea') ||
    !visible
  )
    return;
  if (e.key === 'Escape' && !focus) {
    if (selected >= 0 || armed >= 0) {
      selected = armed = hover = -1;
      refresh();
    } else if (panel.classList.contains('big')) toggle();
    else pause();
    return;
  }
  if (e.code === 'Space' && (!e.target.matches('button,a') || e.target === action)) {
    e.preventDefault();
    if (focus || session.state.mode !== 'ready') pause();
    else action.click();
    return;
  }
  if (focus) return;
  if (['Digit1', 'Digit2', 'Digit3'].includes(e.code)) pick(Number(e.code.at(-1)) - 1);
  if (e.code === 'KeyP' && session.state.mode === 'wave') action.click();
  if (e.code === 'KeyF') by('speed').click();
});
function suspend() {
  last = 0;
  if (session?.state.mode === 'wave' && !focus) waiting = true;
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) suspend();
  else last = 0;
});
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  if (!visible) suspend();
  else last = 0;
}).observe(board);
function loop(now) {
  if (visible && !focus && !document.hidden) {
    if (waiting) {
      waiting = false;
      dialog('paused');
      requestAnimationFrame(loop);
      return;
    }
    const s = session.state;
    if (
      dirty ||
      s.mode === 'wave' ||
      (s.time < finishAt && Number.isFinite(finishAt)) ||
      now - last >= 1000 / (noMotion.matches ? 12 : 30)
    ) {
      const dt = last ? Math.min(0.133, Math.max(0, (now - last) / 1000)) : 0;
      last = now;
      session.advance(dt * speed);
      world.draw(s, viewIndex(), kind);
      health(s);
      hud(s);
      dirty = false;
      if (s.time >= finishAt) dialog(s.mode);
    }
  }
  requestAnimationFrame(loop);
}
async function init() {
  const canvas = board.querySelector('canvas');
  world = await stage(canvas, record);
  for (const [i, icon] of world.icons.entries()) buttons[i].querySelector('img').src = icon;
  fresh();
  new ResizeObserver(() => {
    position();
    dirty = true;
  }).observe(board);
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    suspend();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    dirty = true;
  });
  world.draw(session.state);
  by('load').hidden = true;
  by('preview').disabled = false;
  requestAnimationFrame(loop);
}
init().catch((error) => {
  console.error(error);
  const message = by('load').querySelector('span');
  message.dataset.i = 'error';
  write(message, t('error'));
  by('retry').hidden = false;
});
