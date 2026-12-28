import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aim, land, nextWard, spells, startRound, targets, spellExample } from './spells.mjs';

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
