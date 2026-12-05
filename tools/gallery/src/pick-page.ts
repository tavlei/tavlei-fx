import type { Candidate } from './pick-core';

const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
const media = (rel: string): string => `/api/pick/media/${rel.split('/').map(encodeURIComponent).join('/')}`;
const NAMES: Record<string, string> = { readability: 'Читаемость', value_colour: 'Цвет и тон', timing_weight: 'Тайминг', layering_richness: 'Слои', style_fidelity: 'Стиль', technical: 'Техника' };

let queue: Candidate[] = [];
let busy = false;

function show(): void {
  const c = queue[0];
  $('empty').hidden = !!c;
  $('stage').hidden = !c;
  $('counter').textContent = c ? `Осталось: ${queue.length}` : '';
  if (!c) return;
  $('title').innerHTML = '';
  $('title').textContent = `${c.key.id} · ${c.key.style}`;
  const small = document.createElement('small');
  small.textContent = `среднее ${c.mean} · Unity: ${c.parity === 'pending' ? 'ожидает' : c.parity === 'pass' ? 'совпало' : 'не совпало'}`;
  $('title').append(small);
  const web = $<HTMLImageElement>('web');
  web.hidden = !c.webSheet;
  if (c.webSheet) web.src = media(c.webSheet);
  const unity = $<HTMLImageElement>('unity');
  unity.hidden = !c.unitySheet;
  $('unity-none').hidden = !!c.unitySheet;
  if (c.unitySheet) unity.src = media(c.unitySheet);
  const gif = $<HTMLImageElement>('gif');
  gif.hidden = !c.gif;
  if (c.gif) gif.src = media(c.gif);
  $('scores').replaceChildren(
    ...Object.entries(c.scores).map(([k, v]) => {
      const d = document.createElement('div');
      d.className = 'score';
      const b = document.createElement('b');
      b.textContent = String(v);
      const s = document.createElement('span');
      s.textContent = NAMES[k] ?? k;
      d.append(b, s);
      return d;
    }),
  );
  $('notes').textContent = [c.notes, ...c.fixes.map((f) => `• ${f}`)].filter(Boolean).join('\n');
  ($('note') as HTMLInputElement).value = '';
  $('error').hidden = true;
}

async function load(): Promise<void> {
  const r = (await (await fetch('/api/pick/list')).json()) as { batch: string; picker: string; candidates: Candidate[] };
  queue = r.candidates;
  $('status').textContent = `${r.batch} · ${r.picker || 'PICKER не задан'}`;
  show();
}

async function vote(verdict: 'yes' | 'no' | 'rework'): Promise<void> {
  const c = queue[0];
  if (!c || busy) return;
  const note = ($('note') as HTMLInputElement).value.trim();
  if (verdict === 'rework' && !note) {
    $('error').textContent = 'Для «Переделать» нужна заметка.';
    $('error').hidden = false;
    $('note').focus();
    return;
  }
  busy = true;
  try {
    const r = await fetch('/api/pick/verdict', { method: 'POST', body: JSON.stringify({ effect: c.key.id, style: c.key.style, fxHash: c.fxHash, verdict, note }) });
    if (!r.ok) {
      $('error').textContent = ((await r.json()) as { error: string }).error;
      $('error').hidden = false;
      return;
    }
    queue.shift();
    show();
  } finally {
    busy = false;
  }
}

document.querySelectorAll<HTMLButtonElement>('.votes button').forEach((b) => b.addEventListener('click', () => void vote(b.dataset.v as 'yes' | 'no' | 'rework')));
document.addEventListener('keydown', (e) => {
  if (e.target instanceof HTMLInputElement && e.key !== 'Enter') return;
  const k = e.key.toLowerCase();
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (k === 'y' || k === 'n' || k === 'r') e.preventDefault();
  if (k === 'y') void vote('yes');
  else if (k === 'n') void vote('no');
  else if (k === 'r') void vote('rework');
  else if (e.key === 'Enter' && e.target instanceof HTMLInputElement) void vote('rework');
});

void load();
