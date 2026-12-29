import { pairFor, range } from './stage.js';
import { towers, targets, snippet, readSettings, linkFor, task } from './range.mjs';

const by = (id) => document.getElementById(id);
const text = (id, s) => {
  by(id).textContent = s;
};
const canvas = document.querySelector('canvas');
const controls = document.querySelector('.controls');
const config = readSettings(location.search);
const t = (en, ru) => (config.lang === 'ru' ? ru : en);
const number = (n, count = 2) => n.toFixed(count).replace('.', t('.', ','));
const seconds = (n, count = 3) => number(n, count) + t(' s', ' с');
const meters = (n) => number(n) + t(' m', ' м');
const lang = by('lang');
const intro = document.title;
const states = new Map(
  Array.from(document.querySelectorAll('[data-ru]'), (node) => [node, node.textContent]),
);
const labels = new Map(
  Array.from(document.querySelectorAll('[data-label-ru]'), (node) => [node, node.getAttribute('aria-label')]),
);
let stage, pair, plan, active;
let revision = 0,
  playing = false,
  poster = true,
  last,
  frame,
  pending = false,
  failed = false;
let hideStatus;

const compact = matchMedia('(max-width: 540px)');
const smallNames = {
  tower: ['Карп', 'Катапульта', 'Шпиль', 'Колокольня'],
  target: ['Краб', 'Баран', 'Дирижабль', 'Улитка'],
};
function modelChoices() {
  for (const [id, list] of [
    ['tower', towers],
    ['target', targets],
  ]) {
    by(id).replaceChildren(
      ...list.map((row, i) => {
        const full = t(row[1], row[2]);
        const label = compact.matches ? t(row[1], smallNames[id][i]) : full;
        const option = new Option(label, i);
        option.title = full;
        return option;
      }),
    );
    by(id).value = config[id];
  }
}
compact.addEventListener('change', modelChoices);

function localize() {
  document.documentElement.lang = config.lang;
  document.title = t(intro, 'Выстрел с упреждением в three.js · Tavlei FX');
  for (const [el, value] of states) el.textContent = t(value, el.dataset.ru);
  for (const [el, value] of labels) el.setAttribute('aria-label', t(value, el.dataset.labelRu));
  lang.lang = t('ru', 'en');
  lang.textContent = t('RU', 'EN');
  lang.setAttribute('aria-label', t('Русский', 'English'));
  by('restart').title = by('restart').getAttribute('aria-label');
  modelChoices();
  by('flight').value = String(Math.round(100 * config.flight));
  by('ahead').checked = config.lead;
  by('now').checked = !config.lead;
  text('duration', seconds(config.flight, 2));
  text('source', snippet(config));
  lang.hidden = false;
  by('copyCode').hidden = by('copyTask').hidden = false;
  notice();
}
function notice() {
  by('notice').hidden = !!plan && !pending && !failed;
  if (pending) text('notice', t('Loading the two models…', 'Загружаю две модели…'));
  if (failed)
    text(
      'notice',
      t(
        'Could not load this scene. Check WebGL 2 or try the ZIP below.',
        'Не удалось загрузить сцену. Проверьте WebGL 2 или откройте архив ниже.',
      ),
    );
}
function result() {
  const { contact, release, duration, distance, connects } = plan;
  const travel = plan.atContact.distanceTo(plan.atLaunch);
  text('distance', meters(distance));
  text('outcome', connects ? t('Hit', 'Попадание') : t('Miss', 'Промах'));
  by('outcome').classList.toggle('miss', !connects);
  const movement = meters(travel);
  text(
    'explain',
    !by('guide').checked
      ? t(
          'In flight, the center moves ' + movement + '. Turn on Path to compare the two positions.',
          'За время полёта центр смещается на ' + movement + '. Включите траекторию для сравнения.',
        )
      : connects
        ? t(
            'The mark shifts ' + movement + ' in flight. The shot meets it at the pale ring.',
            'За время полёта центр смещается на ' + movement + '. Снаряд встречает его в светлом кольце.',
          )
        : t(
            'The shot lands at the amber ring. The mark has moved ' + movement + ' away.',
            'Снаряд летит в оранжевое кольцо. За это время центр смещается на ' + movement + '.',
          ),
  );
  by('time').max = String(Math.round(duration * 1e6));
  text('rtime', seconds(release));
  text('ctime', seconds(contact));
  for (const [id, cue, button] of [
    ['startMark', release, 'release'],
    ['endMark', contact, 'contact'],
  ]) {
    const u = cue / duration;
    by(id).style.left = 'calc(' + u * 100 + '% + ' + (7 - 16 * u) + 'px)';
    by(button).title = seconds(cue);
  }
  text('source', snippet(config));
  text('duration', seconds(config.flight, 2));
}
function display(redraw = true) {
  if (!plan) return;
  if (redraw) stage.draw(by('guide').checked);
  text(
    'go',
    playing
      ? t('Pause', 'Пауза')
      : poster || plan.time === 0
        ? t('Fire', 'Огонь')
        : plan.end
          ? t('Replay', 'Ещё раз')
          : t('Resume', 'Продолжить'),
  );
  by('time').value = String(Math.round(plan.time * 1e6));
  by('time').setAttribute('aria-valuetext', seconds(plan.time));
  text('timer', seconds(plan.time));
  for (const id of ['release', 'contact'])
    by(id).setAttribute('aria-pressed', String(Math.abs(plan.time - plan[id]) < 0.0000005));
}
function halt() {
  playing = false;
  cancelAnimationFrame(frame);
}
function jump(to) {
  if (!plan || pending) return;
  halt();
  poster = false;
  plan.seek(to);
  display();
}
function tick(now) {
  if (!playing) return;
  const dt = Math.max(0, now - last) / 1000;
  last = now;
  plan.advance(dt * (by('slow').checked ? 0.25 : 1));
  if (plan.end) halt();
  display();
  if (playing) frame = requestAnimationFrame(tick);
}
function toggle() {
  if (!plan || pending) return;
  if (playing) {
    halt();
    display(false);
    return;
  }
  if (poster || plan.end) plan.seek(0);
  poster = false;
  playing = true;
  last = performance.now();
  display();
  frame = requestAnimationFrame(tick);
}
// Keep the same fraction of the windup, flight or reaction. A player can
// jump to arrival and compare both outcomes even after swapping towers.
function keepPhase(old, next) {
  const t = old.time;
  if (t <= old.release) return (t / old.release) * next.release;
  if (t === old.contact) return next.contact;
  if (t < old.contact) return next.release + ((t - old.release) / old.flight) * next.flight;
  if (old.end) return next.duration;
  return next.contact + ((t - old.contact) / (old.duration - old.contact)) * (next.duration - next.contact);
}
function busy(value) {
  pending = value;
  for (const b of [by('go'), by('restart'), by('time'), by('contact'), by('release'), by('share')])
    b.disabled = value;
  by('demo').setAttribute('aria-busy', String(value));
  notice();
}
async function setup() {
  const ticket = ++revision;
  halt();
  failed = false;
  const { tower, target } = config;
  text('duration', seconds(config.flight, 2));
  text('source', snippet(config));
  try {
    if (!pair || active.tower !== tower || active.target !== target) {
      busy(true);
      const loaded = await pairFor(config);
      if (ticket !== revision) return;
      stage ??= range(canvas);
      pair = loaded;
    }
    const previous = plan;
    active = { ...config };
    plan = stage.play(pair, active);
    if (previous) plan.seek(keepPhase(previous, plan));
    else if (config.at !== null) {
      plan.seek(config.at);
      poster = false;
    } else plan.seek(plan.release + 0.55 * plan.flight);
    busy(false);
    by('cover').hidden = true;
    canvas.hidden = controls.hidden = by('settings').hidden = by('share').hidden = false;
    result();
    display();
  } catch (e) {
    if (ticket !== revision) return;
    console.error(e);
    failed = true;
    busy(false);
    canvas.hidden = controls.hidden = by('share').hidden = true;
    by('cover').hidden = false;
  }
}
function clearMessage() {
  clearTimeout(hideStatus);
  text('message', '');
  by('manual').hidden = true;
}
async function copy(value, trigger) {
  clearMessage();
  const feedback = by('message');
  const manual = by('manual');
  const anchor =
    trigger === by('copyCode') ? document.querySelector('.source') : document.querySelector('.bar');
  anchor.after(feedback, manual);
  try {
    await navigator.clipboard.writeText(value);
    text('message', t('Copied.', 'Скопировано.'));
    hideStatus = setTimeout(clearMessage, 2600);
  } catch {
    text('message', t('Select the text below and copy it.', 'Скопируйте текст ниже.'));
    manual.hidden = false;
    manual.value = value;
    manual.focus();
    manual.select();
  }
}
by('go').onclick = toggle;
by('restart').onclick = () => jump(0);
by('release').onclick = () => jump(plan.release);
by('contact').onclick = () => jump(plan.contact);
by('time').oninput = (event) => jump(event.target.valueAsNumber / 1e6);
by('time').onkeydown = (event) => {
  const sign = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: -1, ArrowUp: 1 }[event.key];
  if (!sign || !plan) return;
  event.preventDefault();
  jump(plan.time + sign * (event.shiftKey ? 0.1 : 1 / 60));
};
by('guide').onchange = () => {
  display();
  result();
};
for (const id of ['tower', 'target', 'flight', 'ahead', 'now']) {
  by(id).oninput = () => {
    clearMessage();
    config.tower = Number(by('tower').value);
    config.target = Number(by('target').value);
    config.lead = by('ahead').checked;
    config.flight = by('flight').valueAsNumber / 100;
    setup();
  };
}
lang.onclick = () => {
  clearMessage();
  config.lang = t('ru', 'en');
  localize();
  if (plan && !pending) {
    result();
    display(false);
  }
};
by('copyCode').onclick = (e) => copy(snippet(config), e.currentTarget);
by('copyTask').onclick = (e) => copy(task(config), e.currentTarget);
by('share').onclick = (e) => copy(linkFor(config, plan.time, by('guide').checked), e.currentTarget);
document.addEventListener('visibilitychange', () => {
  if (document.hidden && playing) {
    halt();
    display(false);
  }
});
new ResizeObserver(() => {
  if (plan && !canvas.hidden && !playing) stage.draw(by('guide').checked);
}).observe(canvas);
canvas.addEventListener('webglcontextlost', () => {
  halt();
  failed = true;
  notice();
});
canvas.addEventListener('webglcontextrestored', () => {
  failed = false;
  notice();
  display();
});
by('guide').checked = new URLSearchParams(location.search).get('path') !== 'off';
localize();
setup();
