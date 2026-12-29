import { matches, selectClip, still, snippet, task, permalink } from './catalog.mjs';
import { loadIndex, loadModel } from './bytes.js';
import { stage } from './stage.js';

const el = (id) => document.getElementById(id);
const url = new URL(location.href);
const params = url.searchParams;
const ru = params.get('lang') === 'ru';
const t = (en, local) => (ru ? local : en);
const unit = t('s', 'с');
const title = (model) => (ru ? model.ru : model.title);
const thumb = (m) =>
  OFFLINE ? 'Thumbs/' + m.id + '.png' : '../preview/thumbs/' + m.studies[0].slug + '.png';
const mobile = matchMedia('(max-width:810px)');
const cards = new Map();
let active, animation, time, viewer, request, available, blob, frame, last, playing, noticeTimer;
let tracking = false,
  writeUrlTimer;
const slider = el('time');

function localize() {
  if (OFFLINE) el('checksum').hidden = true;
  if (!ru) return;
  document.documentElement.lang = 'ru';
  document.querySelectorAll('[data-ru]').forEach((n) => (n.textContent = n.dataset.ru));
  el('query').placeholder = 'Модели, события, точки крепления…';
  el('language').textContent = 'EN';
  el('language').lang = 'en';
  for (const [id, name] of Object.entries({
    scene: 'Вращайте модель мышью или пальцем',
    query: 'Поиск',
    time: 'Время в секундах',
    clips: 'Анимация',
    cues: 'Перейти к событию',
    collection: 'Коллекция',
    action: 'Анимация',
    manual: 'Выделите и скопируйте',
  }))
    el(id).setAttribute('aria-label', name);
}

function updateUrl() {
  params.set('model', active.id);
  params.set('clip', animation.name);
  params.set('at', time.toFixed(3));
  // Range inputs can exceed WebKit's history rate limit. Coalesce drags.
  clearTimeout(writeUrlTimer);
  if (!OFFLINE && location.href !== url.href)
    writeUrlTimer = setTimeout(() => {
      if (location.href !== url.href) history.replaceState(null, '', url.href);
    }, 180);
}
function note(message) {
  clearTimeout(noticeTimer);
  el('notice').textContent = message;
  noticeTimer = setTimeout(() => (el('notice').textContent = ''), 4000);
}
async function copy(text, message) {
  try {
    await navigator.clipboard.writeText(text);
    el('manual').hidden = true;
    note(message);
  } catch {
    const manual = el('manual');
    manual.value = text;
    manual.hidden = false;
    manual.select();
    note(t('Select and copy below', 'Скопируйте текст ниже'));
  }
}

function showCode() {
  if (el('details').open) el('code').textContent = snippet(active, animation, time);
}
function seek(seconds, fromPlayer = false) {
  time = Math.min(animation.seconds, Math.max(0, seconds));
  slider.value = String(time);
  el('readout').textContent = time.toFixed(3) + ' / ' + animation.seconds.toFixed(3) + ' ' + unit;
  for (const button of el('cues').children)
    button.setAttribute('aria-pressed', String(Math.abs(time - Number(button.value)) < 0.0005));
  viewer?.seek(time);
  if (!fromPlayer) {
    updateUrl();
    showCode();
  }
}
function tick(now) {
  if (!playing) return;
  const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
  last = now;
  seek((time + dt) % animation.seconds, true);
  frame = requestAnimationFrame(tick);
}
function play(value) {
  cancelAnimationFrame(frame);
  playing = available && value;
  el('play').textContent = playing ? t('Pause', 'Пауза') : t('Play', 'Пуск');
  if (playing) {
    last = 0;
    if (time >= animation.seconds) seek(0);
    frame = requestAnimationFrame(tick);
  } else if (animation) {
    updateUrl();
    showCode();
  }
}
function button(label, onclick) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = label;
  b.onclick = onclick;
  return b;
}
function chooseClip(name, start) {
  play(false);
  animation = selectClip(active, name);
  slider.max = animation.seconds;
  const seconds = still(animation, start);
  el('clips').replaceChildren(
    ...active.clips.map((c) => {
      const b = button(c.name, () => chooseClip(c.name));
      b.setAttribute('aria-pressed', String(c === animation));
      b.disabled = !available;
      return b;
    }),
  );
  el('cues').replaceChildren(
    ...Object.entries(animation.events).map(([name, at]) => {
      const b = button(name + ' ' + at.toFixed(3), () => {
        play(false);
        seek(at);
      });
      b.value = String(at);
      b.disabled = !available;
      return b;
    }),
  );
  const study = active.studies[animation.name === 'Break' && active.studies.length > 1 ? 1 : 0];
  const preview = new URL('https://tavlei.github.io/tavlei-fx/preview/');
  preview.searchParams.set('fx', study.slug);
  preview.searchParams.set('set', active.collection);
  if (ru) preview.searchParams.set('lang', 'ru');
  el('preview').href = preview.href;
  el('source').href = study.source;
  if (available) viewer.clip(animation.name, seconds);
  seek(seconds);
}
function point(coords) {
  const name = active.sockets[0];
  el('socket').textContent = tracking
    ? name + ' · ' + coords.map((n) => n.toFixed(3)).join('  ')
    : t('Show ', 'Показать ') + name;
}
function fallback(message) {
  available = false;
  el('hint').hidden = el('scene').hidden = true;
  el('poster').src = thumb(active);
  el('poster').hidden = false;
  el('loading').textContent = message;
  el('loading').hidden = false;
  el('home').hidden = el('socket').hidden = el('marker').hidden = true;
  slider.disabled = el('play').disabled = true;
}

async function select(model, clip, at) {
  request?.abort();
  request = new AbortController();
  const { signal } = request;
  play(false);
  viewer?.clear();
  if (blob) URL.revokeObjectURL(blob);
  el('glb').removeAttribute('href');
  el('glb').setAttribute('aria-disabled', 'true');
  el('glb').textContent =
    t('Download GLB', 'Скачать GLB') + ' · ' + Math.round(model.bytes / 1000) + t(' KB', ' КБ');
  if (active) cards.get(active.id).removeAttribute('aria-current');
  active = model;
  cards.get(model.id).setAttribute('aria-current', 'true');
  available = false;
  el('poster').hidden = el('home').hidden = el('hint').hidden = true;
  el('marker').hidden = el('socket').hidden = el('manual').hidden = true;
  el('socket').setAttribute('aria-pressed', 'false');
  tracking = false;
  el('title').textContent = title(model);
  document.title = title(model) + ' · Tavlei FX';
  el('set').textContent = model.collection;
  el('loading').textContent = t('Loading model…', 'Загружаю модель…');
  el('loading').hidden = el('scene').hidden = false;
  slider.disabled = el('play').disabled = true;
  animation = null;
  chooseClip(clip, at);
  let bytes;
  try {
    bytes = await loadModel(model, signal);
    if (signal.aborted) return;
    const link = el('glb');
    blob = URL.createObjectURL(new Blob([bytes], { type: 'model/gltf-binary' }));
    link.href = blob;
    link.download = model.file.split('/').at(-1);
    link.removeAttribute('aria-disabled');
  } catch (error) {
    if (signal.aborted) return;
    console.error(error);
    fallback(t('Could not verify model. Try the ZIP.', 'Не удалось проверить модель. Откройте ZIP.'));
    return;
  }
  try {
    viewer ??= stage(el('scene'), el('marker'));
    await viewer.load(bytes.buffer, model.sockets[0], point, signal);
    if (signal.aborted) return;
    available = true;
    el('loading').hidden = true;
    el('home').hidden = el('hint').hidden = false;
    slider.disabled = el('play').disabled = false;
    el('socket').hidden = !active.sockets.length;
    chooseClip(animation.name, time);
  } catch (error) {
    if (signal.aborted) return;
    console.error(error);
    fallback(t('WebGL unavailable. Download the GLB below.', 'WebGL недоступен. Можно скачать GLB.'));
  }
}

function setup(models) {
  const collection = el('collection'),
    filter = el('action'),
    query = el('query');
  collection.add(new Option(t('All collections', 'Все коллекции'), ''));
  filter.add(new Option(t('All clips', 'Все анимации'), ''));
  for (const s of [...new Set(models.map((m) => m.collection))].sort()) collection.add(new Option(s, s));
  for (const name of [...new Set(models.flatMap((m) => m.clips.map((c) => c.name)))].sort())
    filter.add(new Option(name, name));
  for (const m of models) {
    const b = button('', () => {
      select(m, filter.value);
      if (mobile.matches) el('inspector').scrollIntoView({ block: 'start' });
    });
    b.dataset.model = m.id;
    const picture = document.createElement('picture');
    const image = document.createElement('img');
    image.alt = '';
    image.loading = 'lazy';
    image.decoding = 'async';
    image.src = thumb(m);
    const [scale, x, y] = m.crop;
    image.style.transform = 'scale(' + scale + ') translate(' + x + '%, ' + y + '%)';
    picture.append(image);
    const caption = document.createElement('span');
    caption.textContent = title(m);
    b.title = m.clips.map((c) => c.name).join(' · ');
    b.append(picture, caption);
    el('cards').append(b);
    cards.set(m.id, b);
  }

  function list() {
    let n = 0;
    for (const m of models) {
      const show = matches(m, query.value, filter.value, collection.value);
      cards.get(m.id).hidden = !show;
      if (show) n++;
    }
    el('total').textContent = n + ' / ' + models.length;
    el('cards').scrollTop = 0;
    el('clear').hidden = !!n;
  }
  query.oninput = collection.onchange = filter.onchange = list;
  el('clear').onclick = () => {
    query.value = collection.value = filter.value = '';
    list();
    query.focus();
  };
  list();
  const first = models.find((m) => m.id === params.get('model')) ?? models[0];
  select(first, params.get('clip'), params.get('at'));
  if (!mobile.matches) {
    const selected = cards.get(first.id),
      grid = el('cards');
    const y = selected.getBoundingClientRect().top - grid.getBoundingClientRect().top;
    if (y > grid.clientHeight - selected.clientHeight) grid.scrollTop = Math.max(0, y - 20);
  }

  el('play').onclick = () => play(!playing);
  el('socket').onclick = () => {
    tracking = !tracking;
    el('socket').setAttribute('aria-pressed', String(tracking));
    el('marker').hidden = !tracking;
    viewer.seek(time);
  };
  el('home').onclick = () => viewer.reset();
  slider.oninput = () => {
    play(false);
    seek(slider.valueAsNumber);
  };
  el('language').onclick = () => {
    play(false);
    clearTimeout(writeUrlTimer);
    if (ru) params.delete('lang');
    else params.set('lang', 'ru');
    location.href = url.href;
  };
  el('details').ontoggle = () => {
    play(false);
    showCode();
  };
  el('share').onclick = () => {
    play(false);
    copy(permalink(active, animation, time, ru), t('Link copied', 'Ссылка скопирована'));
  };
  el('agent').onclick = () => {
    play(false);
    copy(task(active, animation, time, ru), t('Task copied', 'Задание скопировано'));
  };
  el('copy-code').onclick = () => {
    play(false);
    copy(snippet(active, animation, time), t('Code copied', 'Код скопирован'));
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) play(false);
  });
}

localize();
loadIndex()
  .then(({ models }) => setup(models))
  .catch((error) => {
    console.error(error);
    el('loading').textContent = t('Index unavailable. Open the ZIP.', 'Каталог недоступен. Откройте ZIP.');
  });
