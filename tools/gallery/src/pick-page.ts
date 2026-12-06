import type { Candidate } from './pick-core';
import { TIER_NAMES, applyTierFilter, parseTierFilter, tierParam, type TierName } from './tier-filter';

const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
const media = (rel: string): string => `/api/pick/media/${rel.split('/').map(encodeURIComponent).join('/')}`;
const NAMES: Record<string, string> = { readability: 'Читаемость', value_colour: 'Цвет и тон', timing_weight: 'Тайминг', layering_richness: 'Слои', style_fidelity: 'Стиль', technical: 'Техника' };

let all: Candidate[] = [];
let queue: Candidate[] = [];
let busy = false;
let wantTiers = parseTierFilter(location.search);
const filterQueue = (): void => {
  queue = applyTierFilter(all, wantTiers, (c) => c.tier as TierName);
};

function show(): void {
  const c = queue[0];
  $('empty').hidden = !!c;
  $('stage').hidden = !c;
  $('counter').textContent = c ? `Осталось: ${queue.length}` : '';
  if (!c) return;
  const badge = $('tier');
  badge.textContent = c.tier === 'unrated' ? '?' : c.tier;
  badge.dataset.tier = c.tier;
  badge.title = `Уровень ${c.tier} (пороги угаданные)`;
  $('title-text').textContent = `${c.key.id} · ${c.key.style}`;
  $('title').querySelector('small')?.remove();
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
  all = r.candidates;
  filterQueue();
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
    all = all.filter((x) => x !== c);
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

const tierSelect = $<HTMLSelectElement>('tier-filter');
const OPTIONS: [string, TierName[]][] = [
  ['Уровни: S, A, B (без C)', ['S', 'A', 'B', 'unrated']],
  ['Только S', ['S']],
  ['S и A', ['S', 'A']],
  ['Только B', ['B']],
  ['Только C', ['C']],
  ['Все уровни', [...TIER_NAMES]],
];
for (const [label, want] of OPTIONS) tierSelect.add(new Option(label, tierParam(want)));
tierSelect.value = tierParam(wantTiers);
if (tierSelect.selectedIndex < 0) tierSelect.add(new Option(`Уровни: ${wantTiers.join(', ')}`, tierParam(wantTiers), true, true));
tierSelect.onchange = () => {
  wantTiers = parseTierFilter(`?tier=${tierSelect.value}`);
  const u = new URL(location.href);
  if (tierSelect.value) u.searchParams.set('tier', tierSelect.value);
  else u.searchParams.delete('tier');
  history.replaceState(null, '', u);
  filterQueue();
  show();
};

void load();
