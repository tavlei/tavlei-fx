import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aim, land, nextWard, spells, startRound, targets } from './spells.mjs';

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
