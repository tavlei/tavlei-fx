import { gameEvents } from '../../scripts/game-events.mjs';
import { moduleGuide, packModule } from './module.mjs';
import { local, prepareResource, resource } from './files.js';
import { saveDownload } from './save.mjs';

const ruEvents = {
  landing: 'Приземление',
  jump: 'Прыжок',
  step: 'Шаг',
  fell: 'При рубке',
  hit: 'Попадание',
  trap: 'Срабатывание ловушки',
  spawn: 'Появление',
  death: 'Гибель',
  pickup: 'Подбор',
  cast: 'Заклинание',
  launch: 'Выстрел',
  dash: 'Рывок',
  swing: 'Взмах',
  flight: 'В полёте',
  equip: 'Экипировка',
  moving: 'Движение',
  place: 'Размещение',
  status: 'Наложение статуса',
  channel: 'Поддержание заклинания',
};

async function read(path, signal) {
  if (local) await prepareResource(path);
  signal.throwIfAborted();
  const response = await fetch(resource(path), { signal, redirect: 'error' });
  if (!response.ok) throw Error('Missing ' + path);
  return new Uint8Array(await response.arrayBuffer());
}

// The inspection and copy controls work with the selected FXIR alone.
// Load the module template and full-resolution artwork only on download.
export function bindIntegration(el, onChange) {
  const panel = el('integration');
  const trigger = el('trigger');
  const download = el('get-module');
  const status = el('module-status');
  const manual = el('module-fallback');
  let current,
    job,
    ru = false;
  const text = (en, translation) => (ru ? translation : en);
  function reset() {
    job?.abort();
    download.disabled = false;
    status.textContent = manual.value = '';
    manual.hidden = true;
  }
  function button(id, block) {
    const control = el(id);
    control.onclick = () => {
      const target = el(block);
      target.hidden = !target.hidden;
      control.setAttribute('aria-expanded', String(!target.hidden));
      if (!target.hidden) control.parentElement.scrollIntoView({ block: 'start' });
    };
  }
  button('inspect-module', 'module-code');
  button('inspect-task', 'module-task');

  function describe(guide) {
    panel.setAttribute('aria-label', text('Use this study in three.js', 'Добавить в игру на three.js'));
    trigger.setAttribute('aria-label', text('Game event', 'Событие в игре'));
    download.textContent = text('Download .mjs', 'Скачать .mjs');
    download.title = text('One file with runtime and artwork', 'Один файл с кодом и ресурсами');
    el('copy-module-task').textContent = text('Copy task for agent', 'Задание для агента');
    el('inspect-module').textContent = text('Code', 'Код');
    el('inspect-task').textContent = text('Read task', 'Показать задание');
    el('copy-call').textContent = text('Copy call', 'Копировать вызов');
    manual.setAttribute('aria-label', text('Select and copy', 'Текст для копирования'));
    el('module-instructions').textContent = text(
      'Save the .mjs next to your game code. Use the existing scene and three@0.187.0.',
      'Сохраните .mjs рядом с кодом игры. Используйте свою сцену и three@0.187.0.',
    );
    el('module-setup').textContent = guide.setup;
    el('module-frame').textContent = text(
      'Call fx.update(dt) with seconds before every render and fx.dispose() when you remove the scene. In the event handler, use this call.',
      'Перед отрисовкой каждого кадра вызовите fx.update(dt) со временем в секундах. При выгрузке сцены вызовите fx.dispose(). В обработчик события добавьте этот вызов.',
    );
    el('module-source').textContent = guide.snippet;
    el('module-replay').hidden = !guide.replay;
    el('module-replay').textContent =
      ru && guide.replay
        ? guide.row.id.startsWith('shield/')
          ? 'При блокировке удара вызовите handle.proc() на существующем щите.'
          : 'При подборе вызовите handle.proc(). Дождитесь конца вспышки, затем остановите эффект.'
        : guide.replay;
    el('module-task').textContent = guide.task;
  }
  function use(effect, slug, element, preferred, russian) {
    reset();
    ru = russian;
    const selection = { slug, element, study: true };
    const base = moduleGuide(effect, selection);
    const events = gameEvents(base.row);
    const match = events.find((option) => option.key === preferred);
    selection.event = match?.key;
    const guide = match ? moduleGuide(effect, selection) : base;
    current = { effect, selection, guide };
    trigger.replaceChildren(
      new Option(text('Preview pose', 'Как в превью'), ''),
      ...events.map((e) => new Option(ru ? (ruEvents[e.key] ?? e.title) : e.title, e.key)),
    );
    trigger.hidden = events.length === 0;
    trigger.value = selection.event ?? '';
    describe(guide);
    panel.hidden = false;
  }
  function clear() {
    reset();
    current = undefined;
    panel.hidden = true;
    trigger.replaceChildren();
    el('module-setup').textContent = el('module-source').textContent = el('module-task').textContent = '';
  }
  trigger.onchange = () => {
    if (!current) return;
    const { effect, selection } = current;
    use(effect, selection.slug, selection.element, trigger.value, ru);
    onChange();
  };
  download.onclick = async () => {
    if (!current || download.disabled) return;
    const ticket = current;
    reset();
    job = new AbortController();
    const { signal } = job;
    download.disabled = true;
    status.textContent = text('Preparing module…', 'Готовим модуль…');
    try {
      const payload = await packModule(ticket.selection, (path) => read(path, signal), signal);
      if (signal.aborted || ticket !== current) return;
      if (payload.task !== ticket.guide.task) throw Error('Definition changed during export');
      saveDownload(payload);
      status.textContent = text(
        'Save the file with your game code. Copy the task to connect it to your scene.',
        'Сохраните файл в проекте. Скопируйте задание для подключения к сцене.',
      );
    } catch {
      if (!signal.aborted)
        status.textContent = local
          ? text('Extract the entire ZIP and try again.', 'Распакуйте весь архив и повторите попытку.')
          : text(
              'Could not build the module. Reload the page and try again.',
              'Не удалось собрать модуль. Обновите страницу.',
            );
    } finally {
      if (!signal.aborted) download.disabled = false;
    }
  };
  let lastCopy;
  function copy(id, key) {
    el(id).onclick = async () => {
      const ticket = current;
      if (!ticket) return;
      const value = ticket.guide[key];
      const copyId = (lastCopy = Symbol());
      manual.hidden = true;
      try {
        await navigator.clipboard.writeText(value);
        if (current !== ticket || lastCopy !== copyId) return;
        status.textContent =
          key === 'task'
            ? text(
                'Task copied. Send it with the downloaded .mjs.',
                'Задание скопировано. Передайте его вместе с файлом .mjs.',
              )
            : text('Call copied.', 'Вызов скопирован.');
      } catch {
        if (current !== ticket || lastCopy !== copyId) return;
        status.textContent = text('Copy the selected text.', 'Скопируйте выделенный текст.');
        manual.value = value;
        manual.hidden = false;
        manual.focus();
        manual.select();
      }
    };
  }
  copy('copy-module-task', 'task');
  copy('copy-call', 'snippet');
  return {
    clear,
    use,
    get event() {
      return current?.selection.event;
    },
    fallback(element) {
      if (!current || current.selection.element === element) return;
      const {
        effect,
        selection: { slug, event },
      } = current;
      use(effect, slug, element, event, ru);
    },
    language(russian) {
      if (!current) return;
      const {
        effect,
        selection: { slug, element, event },
      } = current;
      use(effect, slug, element, event, russian);
    },
  };
}
