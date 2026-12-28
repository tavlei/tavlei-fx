// A cast removes only the leading rune of each matching row.
// Each seal uses the same three spells as the nine-rune sprint.
import { spells } from './spells.mjs';

export const seals = [
  ['EFV', 'EV'],
  ['VF', 'EVF'],
  ['FEF', 'EVF'],
  ['VFE', 'FEV', 'EVF'],
  ['FEVF', 'FEV', 'VFEF'],
  ['VEVE', 'VFEF', 'EVVF'],
  ['VFFEV', 'VEEVF', 'EVFEE'],
  ['FFEVV', 'VFEVE', 'EFFEV'],
  ['VFEFVF', 'EVEVFF', 'EVEFVE'],
  ['FEFVEV', 'FEVFEF', 'VFEVEF'],
  ['EEVFVEE', 'EEVVFEF', 'FEEVFVE'],
  ['EVFEVFVE', 'FVVEFVEF', 'VEVFEFEV'],
];
const codes = spells.map((s) => s.name[0]);

export function readRow(row) {
  return Array.from(row, (letter) => spells[codes.indexOf(letter)]);
}

export function matchingRows(rows, index) {
  return rows.flatMap((row, i) => (row.length && row[0] === codes[index] ? [i] : []));
}

function removeFront(rows, index) {
  return rows.map((row) => (row[0] === codes[index] ? row.slice(1) : row));
}

// Every legal move shortens at least one row. For three rows of eight
// runes, there are at most 9^3 different suffixes to consider.
export function shortestPlan(rows) {
  const memo = new Map();
  function search(rest) {
    if (!rest.some(Boolean)) return [];
    const key = rest.join('/');
    if (memo.has(key)) return memo.get(key);
    let best;
    for (const index of spells.keys()) {
      if (!matchingRows(rest, index).length) continue;
      const path = [index, ...search(removeFront(rest, index))];
      if (!best || best.length > path.length) best = path;
    }
    if (!best) throw Error('Unknown rune');
    memo.set(key, best);
    return best;
  }
  return search(rows);
}

export function startSeal(level) {
  if (!Number.isInteger(level) || !seals[level]) throw Error('Unknown seal');
  const rows = seals[level];
  return { level, rows, par: shortestPlan(rows).length, history: [], casting: null, ward: 0 };
}
export function aimSeal(round, index) {
  if (round.casting !== null || !Number.isInteger(index) || !matchingRows(round.rows, index).length)
    return round;
  return { ...round, casting: index };
}
export function landSeal(round) {
  if (round.casting === null) return round;
  return {
    ...round,
    history: [...round.history, round.rows],
    rows: removeFront(round.rows, round.casting),
    ward: round.casting,
    casting: null,
  };
}
export function undoCast(round) {
  if (round.casting !== null || !round.history.length) return round;
  return { ...round, rows: round.history.at(-1), history: round.history.slice(0, -1) };
}
export function cleared(round) {
  return round.rows ? !round.rows.some(Boolean) : round.seconds !== null;
}

// Impact each destination as it arrives. Commit the turn once, when the
// final shot lands. In R3F, play() also invalidates the demand frame loop.
export function volley(play, shot, impact, from, destinations, complete) {
  if (!destinations.length) throw Error('A cast needs a target');
  let pending = destinations.length;
  for (const to of destinations) {
    play(shot, { from, to }).onHit(({ position }) => {
      play(impact, { at: position });
      if (--pending === 0) complete();
    });
  }
}
