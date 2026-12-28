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
import { test } from 'node:test';
import { labels, languages, pickLanguage, message } from './languages.mjs';
import assert from 'node:assert/strict';
import { aim, land, nextWard, spells, startRound, targets, spellExample } from './spells.mjs';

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
