import type { DecisionView } from './decide-core';

const NONE = 'none';
const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
const media = (rel: string): string => `/api/decide/media/${rel.split('/').map(encodeURIComponent).join('/')}`;
const BG_NAME = { dark: 'тёмный', light: 'светлый' } as const;

let items: DecisionView[] = [];

// Play only the videos on screen (a phone chokes on dozens at once); restart them when the phone wakes up.
const onScreen = new Set<HTMLVideoElement>();
const seen = new IntersectionObserver(
  (es) => {
    for (const e of es) {
      const v = e.target as HTMLVideoElement;
      if (e.isIntersecting) {
        onScreen.add(v);
        void v.play().catch(() => undefined);
      } else {
        onScreen.delete(v);
        v.pause();
      }
    }
  },
  { rootMargin: '200px' },
);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') for (const v of onScreen) void v.play().catch(() => undefined);
});

function counter(): void {
  $('counter').textContent = `решено ${items.filter((d) => d.choice).length} из ${items.length}`;
}

function mark(card: HTMLElement, d: DecisionView): void {
  const c = d.choice?.choice;
  card.classList.toggle('done', !!c);
  const label = c === NONE ? 'ни один' : d.options.find((o) => o.id === c)?.label;
  card.querySelector('.verdict')!.textContent = c ? `Выбор: ${label ?? c}` : '';
  card.querySelectorAll<HTMLElement>('[data-opt]').forEach((b) => b.classList.toggle('on', b.dataset.opt === c));
  card.querySelector<HTMLElement>('[data-none]')!.classList.toggle('on', c === NONE);
}

function card(d: DecisionView): HTMLElement {
  const el = ($<HTMLTemplateElement>('card').content.firstElementChild as HTMLElement).cloneNode(true) as HTMLElement;
  el.querySelector('.name')!.textContent = d.title;
  el.querySelector('.differs')!.textContent = d.differs;
  const grid = el.querySelector<HTMLElement>('.grid')!;
  grid.style.gridTemplateColumns = `repeat(${d.options.length}, 1fr)`;
  const note = el.querySelector<HTMLTextAreaElement>('.note')!;
  if (d.choice?.note) note.value = d.choice.note;
  const err = el.querySelector<HTMLElement>('.error')!;

  const choose = async (choice: string): Promise<void> => {
    const text = note.value.trim();
    err.hidden = true;
    if (choice === NONE && !text) {
      err.textContent = 'Для «Ни один» напишите в заметке, чего не хватает.';
      err.hidden = false;
      note.focus();
      return;
    }
    try {
      const res = await fetch('/api/decide/choice', { method: 'POST', body: JSON.stringify({ decision: d.id, choice, note: text }) });
      const body = (await res.json()) as { error?: string; choice?: DecisionView['choice'] };
      if (!res.ok || !body.choice) {
        err.textContent = `Не записалось: ${body.error ?? res.status}`;
        err.hidden = false;
        return;
      }
      d.choice = body.choice;
      mark(el, d);
      counter();
    } catch {
      err.textContent = 'Нет связи с сервером.';
      err.hidden = false;
    }
  };

  // Header row: one button per option.
  for (const o of d.options) {
    const b = document.createElement('button');
    b.className = 'opt';
    b.dataset.opt = o.id;
    b.textContent = o.label;
    if (o.note || o.pending) {
      const s = document.createElement('small');
      s.textContent = o.pending ? 'в работе' : o.note!;
      b.append(s);
    }
    b.disabled = !!o.pending;
    b.addEventListener('click', () => void choose(o.id));
    grid.append(b);
  }
  // Then per effect: a dark row and a light row, one cell per option; tapping a video picks its option.
  d.rows.forEach((row, ri) => {
    for (const bg of ['dark', 'light'] as const) {
      const name = document.createElement('div');
      name.className = 'rowname';
      name.textContent = `${row} · ${BG_NAME[bg]} фон`;
      grid.append(name);
      for (const o of d.options) {
        const cell = document.createElement('div');
        cell.className = 'cell';
        cell.dataset.opt = o.id;
        const shot = o.shots[ri];
        const rel = shot?.videos[bg];
        if (o.pending || !shot || !rel) {
          const m = document.createElement('div');
          m.className = 'pending';
          m.textContent = o.pending ?? (shot?.missing ? 'эффекта нет в main' : 'видео ещё не снято: перезапустите npm run pick:escalated');
          cell.append(m);
        } else {
          const v = document.createElement('video');
          Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none' });
          v.dataset.bg = bg;
          v.src = media(rel);
          seen.observe(v);
          cell.append(v);
          cell.addEventListener('click', () => void choose(o.id));
        }
        grid.append(cell);
      }
    }
  });
  el.querySelector<HTMLButtonElement>('[data-none]')!.addEventListener('click', () => void choose(NONE));
  mark(el, d);
  return el;
}

async function load(): Promise<void> {
  const r = (await (await fetch('/api/decide/list')).json()) as { decisions: DecisionView[] };
  items = r.decisions;
  $('list').replaceChildren(...items.map(card));
  counter();
}

void load();
