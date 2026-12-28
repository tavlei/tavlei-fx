// Daily boards are a pure function of the UTC calendar date. A shared
// puzzle keeps its original rows when it is played on another day.
import { cleared, matchingRows, shortestPlan } from './puzzles.mjs';
import { labels, message } from './languages.mjs';

const dayMs = 86400000;
export function utcDay(now = new Date()) {
  return now.toISOString().slice(0, 10);
}
export function calendarDay(value, today = utcDay()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < '2026-12-28' || value > today) return today;
  const time = Date.parse(value + 'T00:00:00Z');
  return Number.isFinite(time) && utcDay(new Date(time)) === value ? value : today;
}

function dailyRows(day) {
  const ordinal = Date.parse(day + 'T00:00:00Z') / dayMs;
  if (!Number.isInteger(ordinal)) throw Error('Invalid puzzle day');
  // A fixed sequence across runtimes. Keep this algorithm stable for links.
  let state = Math.imul(ordinal, 48271) >>> 0;
  const pick = (n) => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return Math.floor((state / 4294967296) * n);
  };
  const length = 5 + (ordinal % 3);
  const row = () => {
    let result = '';
    for (let i = 0; i < length; i++) {
      const options = i > 1 && result[i - 1] === result[i - 2] ? 'EFV'.replace(result[i - 1], '') : 'EFV';
      result += options[pick(options.length)];
    }
    return result;
  };
  // Choose a board with a real opening choice, several colours per row
  // and a triple somewhere along a shortest route.
  for (let attempt = 0; attempt < 48; attempt++) {
    const rows = Array.from({ length: 3 }, row);
    if (
      new Set(rows).size !== 3 ||
      new Set(rows.map((r) => r[0])).size < 2 ||
      rows.some((r) => new Set(r).size < 3)
    )
      continue;
    const plan = shortestPlan(rows);
    if (plan.length < length + 2 || plan.length > length + 5) continue;
    let rest = rows;
    for (const step of plan) {
      const hits = matchingRows(rest, step);
      if (hits.length === 3) return rows;
      rest = rest.map((value, i) => (hits.includes(i) ? value.slice(1) : value));
    }
  }
  // A bounded fallback for an unlucky seed.
  return ['VFEVF', 'EVFEV', 'FEVFE'].map((s) => s + 'EF'.slice(0, length - 5));
}
export function startDaily(day = utcDay()) {
  const rows = dailyRows(day);
  return { day, rows, par: shortestPlan(rows).length, history: [], casting: null, ward: 0 };
}

const bestKey = 'tavlei.runes.daily.v1';
export function personalBest(round, score = null) {
  const { day, par } = round;
  const max = (round.history[0] ?? round.rows).join('').length;
  let previous = {};
  try {
    const saved = JSON.parse(localStorage.getItem(bestKey));
    if (saved && typeof saved === 'object' && !Array.isArray(saved)) previous = saved;
  } catch {}
  const valid = (v) => Number.isInteger(v) && v >= par && v <= max;
  let best = valid(previous[day]) ? previous[day] : null;
  if (valid(score) && (best === null || score < best)) {
    best = score;
    previous[day] = score;
    // A small rolling history stays entirely in the player's browser.
    const recent = Object.keys(previous)
      .filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k) && Number.isInteger(previous[k]))
      .sort()
      .slice(-31);
    try {
      localStorage.setItem(bestKey, JSON.stringify(Object.fromEntries(recent.map((k) => [k, previous[k]]))));
    } catch {}
  }
  return best;
}
export function dailyLink(day, language) {
  const url = new URL('https://tavlei.github.io/tavlei-fx/fiber/daily/');
  url.searchParams.set('daily', day);
  url.searchParams.set('lang', language);
  return url.href;
}
export function dailyResult(round, language) {
  if (!round.day || !cleared(round)) throw Error('Finish the daily puzzle first');
  const t = labels[language];
  return [
    'Rune Break · ' + round.day,
    message(t.dailyFinish, { n: round.history.length, par: round.par }),
    dailyLink(round.day, language),
  ].join('\n');
}
