import {
  seals,
  startSeal,
  matchingRows,
  shortestPlan,
  aimSeal,
  landSeal,
  cleared,
  undoCast,
  volley,
  readRow,
} from './puzzles.mjs';
import { calendarDay, dailyResult, startDaily, utcDay, personalBest } from './daily.mjs';
import { test } from 'node:test';
import { labels, languages, pickLanguage, message } from './languages.mjs';
import assert from 'node:assert/strict';
import { aim, land, nextWard, spells, startRound, targets, spellExample, spellKeys, spellKey } from './spells.mjs';

test('each spell has a digit and a letter, with a physical fallback for other layouts', () => {
  assert.equal(spellKeys.length, spells.length);
  for (const [i, key] of spellKeys.entries()) {
    const digit = String(i + 1);
    assert.equal(spellKey({ key: digit }), i);
    assert.equal(spellKey({ key: digit, code: 'Numpad' + digit }), i);
    assert.equal(spellKey({ key: key.toLowerCase() }), i);
    assert.equal(spellKey({ key: 'ячс'[i], code: 'Key' + key }), i);
  }
  assert.equal(spellKey({ key: 'z', code: 'KeyY' }), 0);
  for (const flag of ['repeat', 'ctrlKey', 'metaKey', 'altKey', 'isComposing', 'defaultPrevented']) {
    for (const key of ['1', 'z']) assert.equal(spellKey({ key, [flag]: true }), -1);
  }
  for (const key of ['4', 'F1', 'Enter', ' ', 'Escape', 'Dead']) assert.equal(spellKey({ key }), -1);
});

test('a UTC day selects a single shareable board, including leap days and old links', () => {
  assert.equal(utcDay(new Date('2026-12-29T08:59:59+09:00')), '2026-12-28');
  assert.equal(utcDay(new Date('2026-12-28T16:00:00-08:00')), '2026-12-29');
  assert.equal(calendarDay('2028-02-29', '2028-03-01'), '2028-02-29');
  for (const s of [
    undefined,
    null,
    '',
    '2027-02-29',
    '2027-13-11',
    '2027-01-02?',
    '2028-06-07',
    '../../index.html',
    '2026-12-27',
  ])
    assert.equal(calendarDay(s, '2027-07-28'), '2027-07-28');
  assert.deepEqual(startDaily('2026-12-28').rows, ['EVVFVE', 'VEFFVV', 'FFEVEV']);
  assert.deepEqual(startDaily('2026-12-29').rows, ['EFFVVEV', 'FEVFEVV', 'VEFVFEV']);
  assert.throws(() => dailyResult(startDaily('2027-04-05'), 'en'));
});

test('four years of daily boards offer a choice, a triple and the advertised minimum', () => {
  const seen = new Set();
  for (let i = 0; i < 1461; i++) {
    const day = utcDay(new Date(Date.UTC(2026, 11, 28 + i)));
    let round = startDaily(day);
    assert.equal(new Set(round.rows).size, 3);
    assert.ok(new Set(round.rows.map((row) => row[0])).size >= 2);
    assert.ok(round.rows.every((row) => row.length >= 5 && row.length <= 7 && new Set(row).size === 3));
    const key = round.rows.join('/');
    assert.ok(!seen.has(key), day);
    seen.add(key);
    const path = shortestPlan(round.rows);
    assert.equal(round.par, path.length);
    let triple = false;
    for (const step of path) {
      triple ||= matchingRows(round.rows, step).length === 3;
      round = landSeal(aimSeal(round, step));
    }
    assert.ok(cleared(round) && triple, day);
    assert.equal(round.history.length, round.par);
    assert.equal(undoCast(round).day, day);
    const text = dailyResult(round, 'ja');
    const [name, score, link] = text.split('\n');
    assert.equal(name, 'Rune Break · ' + day);
    assert.ok(score.includes(String(path.length)));
    assert.equal(link, 'https://tavlei.github.io/tavlei-fx/fiber/daily/?daily=' + day + '&lang=ja');
    assert.ok(!text.includes(key));
  }
});

test('daily bests stay separate and bounded, even when storage is unavailable', () => {
  const old = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const store = new Map([['tavlei.runes.seals.v1', '[3]']]);
  const daily = 'tavlei.runes.daily.v1';
  const round = startDaily('2027-02-22');
  try {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      value: { getItem: (k) => store.get(k), setItem: (k, v) => store.set(k, v) },
    });
    store.set(daily, 'bad json');
    assert.equal(personalBest(round), null);
    store.set(daily, JSON.stringify({ [round.day]: -1 }));
    assert.equal(personalBest(round), null);
    for (let i = 0; i < 40; i++) {
      const state = startDaily(utcDay(new Date(Date.UTC(2026, 11, 28 + i))));
      assert.equal(personalBest(state, state.par), state.par);
    }
    assert.equal(Object.keys(JSON.parse(store.get(daily))).length, 31);
    assert.equal(personalBest(round, round.par + 2), round.par + 2);
    assert.equal(personalBest(round, round.par), round.par);
    assert.equal(personalBest(round, round.par + 1), round.par);
    assert.equal(store.get('tavlei.runes.seals.v1'), '[3]');
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get() {
        throw Error('denied');
      },
    });
    assert.equal(personalBest(round), null);
    assert.equal(personalBest(round, round.par), round.par);
  } finally {
    if (old) Object.defineProperty(globalThis, 'localStorage', old);
    else delete globalThis.localStorage;
  }
});

test('all game languages have the same placeholders and code', () => {
  assert.equal(pickLanguage('zh-CN'), 'zh');
  assert.equal(pickLanguage('JA-jp'), 'ja');
  for (const unsupported of ['es', null, 'constructor', '__proto__', '<script>'])
    assert.equal(pickLanguage(unsupported), 'en');
  const holes = (value) =>
    String(value)
      .match(/\{[a-z]+\}/g)
      ?.sort() ?? [];
  for (const language of Object.keys(languages)) {
    const words = labels[language];
    assert.deepEqual(Object.keys(words), Object.keys(labels.en));
    assert.equal(new Set(words.spellNames).size, spells.length);
    for (const [id, text] of Object.entries(words)) {
      assert.ok(text);
      assert.deepEqual(holes(text), holes(labels.en[id]), id);
    }
    for (const engine of ['three', 'unity'])
      for (const many of [false, true])
        for (let i = 0; i < spells.length; i++) {
          const example = spellExample(i, engine, many, language);
          const english = spellExample(i, engine, many);
          assert.equal(example.source, english.source);
          assert.equal(example.flight, english.flight);
          assert.equal(example.impact, english.impact);
          assert.ok(example.instructions.includes(words.spellNames[i]));
          assert.ok(example.instructions.includes(example.source));
          assert.ok(example.instructions.includes(words.check));
          assert.equal(example.instructions.includes(words.cancel), many);
          assert.ok(!example.instructions.includes('undefined'));
        }
  }
  assert.equal(message(labels.en.seal, { n: 2 }), 'Seal 2');
});

test('each spell can lead to either of the others', () => {
  for (let i = 0; i < spells.length; i++) {
    const other = new Set([nextWard(i, () => 0), nextWard(i, () => 0.999999)]);
    assert.equal(other.size, spells.length - 1);
    assert(!other.has(i));
  }
});
test('a shot owns the input until its onHit, even if a key repeats', () => {
  const r = startRound();
  assert.equal(land(r, 87), r);
  for (const n of [-1, 3, '1', null]) assert.equal(aim(r, n, 0), r);
  const waiting = aim(r, 1, 0);
  assert.equal(aim(waiting, 0, 5), waiting);
  const deflected = land(waiting, 433);
  assert.equal(deflected.ward, r.ward);
  assert.equal(deflected.hits, 0);
  assert.equal(deflected.misses, 1);
  assert.equal(aim(deflected, 0, 540).started, 0);
});
test('time runs between the first shot and the final impact', () => {
  let r = startRound();
  for (let i = 0; i < targets; i++) {
    r = land(aim(r, r.ward, 300 + i * 1000), 900 + i * 1000);
    assert.equal(r.hits, i + 1);
  }
  assert.equal(r.seconds, targets - 0.4);
  assert.equal(aim(r, r.ward, 12300), r);
  assert.equal(land(r, 13400), r);
});

test('the two engine examples use the exact shot and impact from the game', () => {
  for (const [i, s] of spells.entries()) {
    const js = spellExample(i, 'three'),
      cs = spellExample(i, 'unity');
    const [projectile, element] = s.shot.split(':'),
      [impact, tint] = s.impact.split(':');
    assert.ok(js.source.includes("'" + s.shot + "'"));
    assert.ok(js.source.includes("'" + s.impact + "'"));
    assert.match(js.source, /\.onHit[\s\S]+at: position/);
    assert.ok(cs.source.includes('Fx.Play("' + projectile + '"'));
    assert.ok(cs.source.includes('element: "' + element + '"'));
    assert.ok(cs.source.includes('Fx.Play("' + impact + '", hit.Position'));
    assert.ok(cs.source.includes('element: "' + tint + '"'));
    for (const [key, ref] of [
      ['flight', s.shot],
      ['impact', s.impact],
    ]) {
      const shared = new URL(cs[key]);
      assert.equal(shared.searchParams.get('style'), 'toon');
      assert.equal(shared.searchParams.get('fx'), ref);
      assert.equal(shared.searchParams.get('engine'), 'unity');
      assert.ok(cs.instructions.includes(cs.source));
      assert.ok(js.instructions.includes(js.source));
    }
  }
  assert.throws(() => spellExample(-1, 'unity'));
  assert.throws(() => spellExample('constructor', 'three'));
  assert.throws(() => spellExample(0, 'invalid'));
});

test('copied three.js volleys play impacts at the reported positions and signal only once', () => {
  for (const [i, spell] of spells.entries()) {
    const hits = [];
    const impacts = [];
    let completed = 0;
    const wand = {};
    const targets = [{}, {}, {}];
    const fx = {
      play(id, options) {
        assert.equal(options.style, 'toon');
        if (id === spell.shot) {
          assert.equal(options.from, wand);
          assert.equal(options.to, targets[hits.length]);
          return {
            onHit(fn) {
              hits.push(fn);
            },
          };
        }
        assert.equal(id, spell.impact);
        impacts.push(options.at);
      },
    };
    const { source, instructions } = spellExample(i, 'three', true);
    assert.ok(instructions.includes(source));
    // Only the local example built from the three hard-coded spells is evaluated.
    const cast = new Function('fx', 'wand', 'targets', 'onAllHits', source);
    cast(fx, wand, targets, () => completed++);
    hits[1]({ position: 'B' });
    hits[2]({ position: 'C' });
    assert.equal(completed, 0);
    hits[0]({ position: 'A' });
    assert.equal(completed, 1);
    assert.deepEqual(impacts, ['B', 'C', 'A']);
  }
});

test('all twelve minimums agree with an independent breadth-first search', () => {
  const minimums = [3, 3, 4, 5, 5, 7, 8, 8, 9, 9, 10, 12];
  assert.equal(seals.length, minimums.length);
  for (const [level, rows] of seals.entries()) {
    assert.ok(rows.every((row) => row.length <= 8 && readRow(row).every((s) => spells.includes(s))));
    let layer = [rows];
    const seen = new Set();
    for (let depth = 0; depth <= minimums[level]; depth++) {
      assert.equal(
        layer.some((r) => r.join('') === ''),
        depth === minimums[level],
      );
      const next = [];
      for (const state of layer)
        for (const rune of 'EFV') {
          const advanced = state.map((row) => (row.startsWith(rune) ? row.slice(1) : row));
          const key = advanced.join('/');
          if (!seen.has(key)) {
            seen.add(key);
            next.push(advanced);
          }
        }
      layer = next;
    }
    let round = startSeal(level);
    const solution = shortestPlan(rows);
    assert.equal(round.par, minimums[level]);
    assert.equal(solution.length, round.par);
    for (const index of solution) {
      const cast = aimSeal(round, index);
      assert.equal(aimSeal(cast, 0), cast);
      assert.equal(undoCast(cast), cast);
      const hit = landSeal(cast);
      assert.deepEqual(undoCast(hit).rows, round.rows);
      assert.equal(landSeal(hit), hit);
      round = hit;
    }
    assert.ok(cleared(round));
    assert.equal(aimSeal(round, 1), round);
    assert.equal(round.history.length, round.par);
  }
});

test('only exposed glyphs can fire and a hint may favor a single hit over a double', () => {
  const first = startSeal(0);
  for (const n of [null, '0', 1, 2, -1, 3]) assert.equal(aimSeal(first, n), first);
  assert.equal(undoCast(first), first);
  assert.deepEqual(landSeal(aimSeal(first, 0)).rows, ['FV', 'V']);
  const fork = startSeal(4);
  assert.deepEqual(matchingRows(fork.rows, 1), [0, 1]);
  assert.deepEqual(matchingRows(fork.rows, 2), [2]);
  assert.equal(shortestPlan(fork.rows)[0], 2);
});

test('a volley waits for all hits even when the last projectile arrives first', () => {
  const callbacks = [],
    impacts = [];
  let turns = 0;
  const play = (ref, options) => {
    if (ref === 'burst') {
      impacts.push(options.at);
      return;
    }
    assert.equal(ref, 'dart');
    assert.equal(options.from, 'wand');
    assert.equal(options.to, callbacks.length);
    return {
      onHit(cb) {
        callbacks.push(cb);
      },
    };
  };
  volley(play, 'dart', 'burst', 'wand', [0, 1, 2], () => turns++);
  callbacks[2]({ position: 'bottom' });
  callbacks[0]({ position: 'top' });
  assert.equal(turns, 0);
  callbacks[1]({ position: 'middle' });
  assert.deepEqual(impacts, ['bottom', 'top', 'middle']);
  assert.equal(turns, 1);
});
