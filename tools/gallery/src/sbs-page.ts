import type { Tally, Totals } from './sbs-core';

const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
const vl = $<HTMLVideoElement>('vl');
const vr = $<HTMLVideoElement>('vr');
let token: string | null = null;
let busy = false;
let speed = 1;

function setSpeed(s: number): void {
  speed = s;
  vl.playbackRate = vr.playbackRate = s;
  $('speed').textContent = `${s}×`;
}

/** Both clips start together once both can play; looped by the browser, re-synced on every restart. */
function restart(): void {
  vl.currentTime = vr.currentTime = 0;
  vl.playbackRate = vr.playbackRate = speed;
  void vl.play();
  void vr.play();
}

/** Keep the pair together: when either loops back, pull the other with it. */
setInterval(() => {
  if (Math.abs(vl.currentTime - vr.currentTime) > 0.25 && !vl.paused && !vr.paused) vr.currentTime = vl.currentTime;
}, 500);

async function loadPair(): Promise<void> {
  const r = (await (await fetch('/api/sbs/next')).json()) as { pair: { token: string; prompt: string; promptId: string; left: string; right: string } | null; total?: number };
  $('empty').hidden = !!r.pair;
  $('stage').hidden = !r.pair;
  if (!r.pair) {
    token = null;
    return;
  }
  token = r.pair.token;
  $('prompt').textContent = r.pair.prompt || r.pair.promptId;
  ($('comment') as HTMLInputElement).value = '';
  for (const id of ['nl', 'nr']) {
    $(id).classList.remove('reveal');
    $(id).textContent = id === 'nl' ? 'Левый' : 'Правый';
  }
  $('stage').querySelector('.votes')!.classList.remove('locked');
  let ready = 0;
  const go = (): void => {
    if (++ready === 2) restart();
  };
  for (const [v, src] of [[vl, r.pair.left], [vr, r.pair.right]] as const) {
    v.addEventListener('canplaythrough', go, { once: true });
    v.src = src;
    v.load();
  }
  busy = false;
}

async function vote(v: string): Promise<void> {
  if (busy || !token) return;
  busy = true;
  $('stage').querySelector('.votes')!.classList.add('locked');
  const res = await fetch('/api/sbs/vote', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ token, vote: v, comment: ($('comment') as HTMLInputElement).value }),
  });
  if (!res.ok) {
    await loadPair();
    return;
  }
  const names = (await res.json()) as { left: string; right: string };
  $('nl').textContent = names.left;
  $('nr').textContent = names.right;
  $('nl').classList.add('reveal');
  $('nr').classList.add('reveal');
  token = null;
  setTimeout(() => void loadPair(), 1000);
}

const pct = (x: number | null): string => (x === null ? '—' : `${Math.round(x * 100)}%`);

function table(t: Record<string, Tally>): string {
  const rows = Object.entries(t)
    .sort((a, b) => (b[1].winRate ?? -1) - (a[1].winRate ?? -1))
    .map(
      ([g, x]) =>
        `<tr><td>${esc(g)}</td><td class="n">${x.votes}</td><td class="n">${x.wins}</td><td class="n">${x.losses}</td><td class="n">${x.ties}</td><td class="n">${x.bad}</td><td class="n">${pct(x.winRate)}<span class="rate" style="width:${Math.round((x.winRate ?? 0) * 80)}px"></span></td></tr>`,
    )
    .join('');
  return `<table><tr><th>Генератор</th><th class="n">Голосов</th><th class="n">Побед</th><th class="n">Проигрышей</th><th class="n">Одинаково</th><th class="n">Оба плохо</th><th class="n">Доля побед</th></tr>${rows}</table>`;
}

const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

async function showTotals(): Promise<void> {
  const t = (await (await fetch('/api/sbs/totals')).json()) as Totals;
  let h = `<h2>Всего голосов: ${t.votes}</h2>`;
  h += Object.keys(t.overall).length ? table(t.overall) : '<div id="empty">Голосов пока нет.</div>';
  const group = (title: string, m: Record<string, Record<string, Tally>>): void => {
    const keys = Object.keys(m).sort();
    if (!keys.length) return;
    h += `<h2>${title}</h2>`;
    for (const k of keys) h += `<h2 style="color:var(--text)">${esc(k)}</h2>${table(m[k]!)}`;
  };
  group('По стилям', t.byStyle);
  group('По промптам', t.byPrompt);
  $('totals').innerHTML = h;
}

function tab(name: 'vote' | 'totals'): void {
  $('vote').hidden = name !== 'vote';
  $('totals').hidden = name !== 'totals';
  $('tab-vote').classList.toggle('on', name === 'vote');
  $('tab-totals').classList.toggle('on', name === 'totals');
  if (name === 'totals') void showTotals();
}

$('tab-vote').onclick = () => tab('vote');
$('tab-totals').onclick = () => tab('totals');
$('speed').onclick = () => setSpeed(speed === 1 ? 0.5 : 1);
$('restart').onclick = restart;
for (const b of Array.from(document.querySelectorAll<HTMLButtonElement>('.votes button'))) b.onclick = () => void vote(b.dataset.v!);
window.addEventListener('keydown', (e) => {
  if ((e.target as HTMLElement).tagName === 'INPUT' || $('vote').hidden) return;
  const v = ({ '1': 'left', '2': 'tie', '3': 'right', '4': 'bad' } as Record<string, string>)[e.key];
  if (v) void vote(v);
});

void loadPair();
// New clips appear without a restart: an empty page re-asks every few seconds.
setInterval(() => {
  if (!$('empty').hidden && !$('vote').hidden) void loadPair();
}, 4000);
if (location.hash === '#totals') tab('totals');
