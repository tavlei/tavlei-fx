import type { EscalatedItem } from './escalated-core';

type Verdict = 'yes' | 'no' | 'rework';
const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
const media = (rel: string): string => `/api/pick/media/${rel.split('/').map(encodeURIComponent).join('/')}`;
const NAMES: Record<string, string> = { readability: 'Читаемость', value_colour: 'Цвет', timing_weight: 'Тайминг', layering_richness: 'Слои', style_fidelity: 'Стиль', technical: 'Техника' };
const SAID: Record<Verdict, string> = { yes: 'Решение: да', no: 'Решение: нет', rework: 'Решение: переделать' };

let items: EscalatedItem[] = [];

// Play only the cards on screen: 74 videos at once would choke a phone.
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
// A phone that locked or switched apps pauses videos: start the visible ones again.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') for (const v of onScreen) void v.play().catch(() => undefined);
});

function counter(): void {
  const done = items.filter((i) => i.pick).length;
  $('counter').textContent = `решено ${done} из ${items.length}`;
  const open = $<HTMLInputElement>('open-only').checked;
  document.querySelectorAll<HTMLElement>('.card').forEach((c, i) => (c.hidden = open && !!items[i]!.pick));
  $('empty').hidden = items.some((i) => !(open && i.pick));
}

function mark(card: HTMLElement, it: EscalatedItem): void {
  card.classList.toggle('done', !!it.pick);
  card.querySelector('.verdict')!.textContent = it.pick ? SAID[it.pick.verdict] : '';
  card.querySelectorAll<HTMLButtonElement>('.votes button').forEach((b) => b.classList.toggle('on', b.dataset.v === it.pick?.verdict));
}

function card(it: EscalatedItem): HTMLElement {
  const el = ($<HTMLTemplateElement>('card').content.firstElementChild as HTMLElement).cloneNode(true) as HTMLElement;
  el.querySelector('.name')!.textContent = `${it.key.id} · ${it.key.style}`;
  const r = it.review;
  el.querySelector('.meta')!.textContent = `${it.batch}${r ? ` · среднее ${r.mean}` : ''}`;
  el.querySelectorAll<HTMLVideoElement>('video').forEach((v) => {
    const rel = it.videos[v.dataset.bg as 'dark' | 'light'];
    if (!rel) {
      const m = document.createElement('div');
      m.className = 'missing';
      m.textContent = 'видео ещё не снято: перезапустите npm run pick:escalated';
      v.replaceWith(m);
      return;
    }
    v.src = media(rel);
    seen.observe(v);
  });
  if (r) {
    el.querySelector('.scores')!.replaceChildren(
      ...Object.entries(r.scores).map(([k, v]) => {
        const d = document.createElement('div');
        d.className = `score${v < 7 ? ' low' : ''}`;
        const b = document.createElement('b');
        b.textContent = String(v);
        d.append(b, NAMES[k] ?? k);
        return d;
      }),
    );
    el.querySelector('summary')!.textContent = `Заметка критика, раунд ${r.round}${r.stale ? ' (к старой версии эффекта)' : ''}`;
    el.querySelector('.notes')!.textContent = r.notes;
    el.querySelector('.fixes')!.replaceChildren(
      ...r.fixes.map((f) => {
        const li = document.createElement('li');
        li.textContent = f;
        return li;
      }),
    );
  } else {
    el.querySelector('summary')!.textContent = 'Отзыва критика Opus нет';
  }
  const note = el.querySelector<HTMLTextAreaElement>('.note')!;
  if (it.pick?.note) note.value = it.pick.note;
  const err = el.querySelector<HTMLElement>('.error')!;
  el.querySelectorAll<HTMLButtonElement>('.votes button').forEach((b) =>
    b.addEventListener('click', async () => {
      const verdict = b.dataset.v as Verdict;
      const text = note.value.trim();
      err.hidden = true;
      if (verdict === 'rework' && !text) {
        err.textContent = 'Для «Переделать» напишите в заметке, что поправить.';
        err.hidden = false;
        note.focus();
        return;
      }
      const buttons = el.querySelectorAll<HTMLButtonElement>('.votes button');
      buttons.forEach((x) => (x.disabled = true));
      try {
        const res = await fetch('/api/pick/verdict', { method: 'POST', body: JSON.stringify({ effect: it.key.id, style: it.key.style, fxHash: it.fxHash, verdict, note: text }) });
        if (!res.ok) {
          const e = ((await res.json()) as { error: string }).error;
          err.textContent = res.status === 409 ? 'Эффект изменился, пока страница была открыта. Обновите страницу.' : `Не записалось: ${e}`;
          err.hidden = false;
          return;
        }
        it.pick = { effect: it.key.id, style: it.key.style, fxHash: it.fxHash, verdict, ...(text ? { note: text } : {}), at: new Date().toISOString() };
        mark(el, it);
        counter();
      } catch {
        err.textContent = 'Нет связи с сервером.';
        err.hidden = false;
      } finally {
        buttons.forEach((x) => (x.disabled = false));
      }
    }),
  );
  mark(el, it);
  return el;
}

async function load(): Promise<void> {
  const r = (await (await fetch('/api/pick/list')).json()) as { source: string; candidates: EscalatedItem[] };
  if (r.source !== 'escalated') {
    $('intro').textContent = 'Эта страница работает только через npm run pick:escalated.';
    return;
  }
  items = r.candidates;
  $('list').replaceChildren(...items.map(card));
  counter();
}

$('open-only').addEventListener('change', counter);
void load();
