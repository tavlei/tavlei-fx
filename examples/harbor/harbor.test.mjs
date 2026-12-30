import test from 'node:test';
import assert from 'node:assert/strict';
import {
  game,
  step,
  onRoad,
  roadLength,
  waves,
  maxLife,
  recharge,
  towers,
  stats,
  sightLine,
  pads,
  frostStatus,
  frost,
  rangeDots,
} from './harbor.mjs';

test('preview dots and percentage use the primary targeting radius on every pad', () => {
  for (const [i, [x, z]] of pads.entries())
    for (let kind = 0; kind < towers.length; kind++) {
      let last = 0;
      for (let tier = 1; tier <= 3; tier++) {
        const line = sightLine(i, kind, tier);
        const radius = stats(kind, tier).radius;
        const covers = (p) => Math.hypot(p.x - x, p.z - z) <= radius;
        assert.equal(line.radius, radius);
        assert.ok(line.marks.length && line.marks.length <= rangeDots);
        assert.ok(line.marks.every(covers));
        assert.ok(line.percent >= last && line.percent < 100);
        last = line.percent;
        let n = 0;
        const samples = 12000;
        for (let j = 0; j < samples; j++) if (covers(onRoad((roadLength * j) / samples))) n++;
        assert.ok(Math.abs(line.percent - (100 * n) / samples) < 0.6);
      }
    }
  assert.equal(sightLine(1, 2).percent, 27);
  assert.equal(sightLine(2, 2).percent, 52);
});

test('frost clock follows living targets, including overlapping slows and later arrivals', () => {
  const s = { time: 3, active: [{ slowed: 2 }, { slowed: 5.5 }, { slowed: 4.36 }, { slowed: 0 }] };
  assert.deepEqual(frostStatus(s), { count: 2, tenths: 25 });
  s.active.splice(1, 1);
  assert.deepEqual(frostStatus(s), { count: 1, tenths: 14 });
  s.time = 4.36;
  assert.deepEqual(frostStatus(s), { count: 0, tenths: 0 });
});

test('the pulse reduces free movement by the amount displayed on the HUD', () => {
  const run = game();
  run.command('build', 2, 1);
  run.command('start');
  untilEnd(run);
  run.command('start');
  run.advance(1);
  const lead = run.state.active[0];
  assert.ok(run.command('pulse'));
  assert.ok(run.state.active.includes(lead));
  const before = lead.along;
  run.advance(step);
  assert.ok(Math.abs(lead.along - before - step * lead.speed * frost.speed) < 1e-10);
  assert.equal(Math.round((1 - frost.speed) * 100), 61);
});

test('the planks and the walkers follow one continuous route at unit speed', () => {
  const first = onRoad(0),
    last = onRoad(roadLength);
  assert.deepEqual(onRoad(-1), first);
  assert.deepEqual(onRoad(roadLength + 1), last);
  assert.ok(Math.abs(last.x - 6.69) < 1e-6);
  assert.equal(first.z, last.z);
  for (let d = 0.01; d <= roadLength; d += 0.01) {
    const a = onRoad(d - 0.01),
      b = onRoad(d);
    assert.ok(Math.abs(Math.hypot(b.x - a.x, b.z - a.z) - 0.01) < 1e-6);
    const tangent = Math.sin(a.yaw) * (b.x - a.x) + Math.cos(a.yaw) * (b.z - a.z);
    assert.ok(tangent > 0.00999);
  }
});

test('buy and sell at most once, with construction delay and a rounded refund', () => {
  const { state: s, advance, command } = game();
  const initial = structuredClone(s);
  for (const order of [
    ['build', 0, 0],
    ['build', 5, 0],
    ['build', 2, 8],
    ['upgrade', 1],
    ['sell', 4],
    ['pulse'],
    ['unknown', 1],
  ])
    assert.equal(command(...order), false);
  assert.deepEqual(s, initial);
  for (const invalid of [-0.1, Infinity, NaN, 10.5]) assert.throws(() => advance(invalid));
  assert.ok(command('build', 4, 2));
  assert.equal(s.gold, 0);
  assert.equal(command('upgrade', 0), false);
  assert.equal(command('sell', 4), false);
  advance(1);
  assert.ok(command('sell', 4));
  assert.equal(command('sell', 4), false);
  assert.equal(s.gold, Math.floor(towers[2].cost * 0.75));
  assert.ok(command('build', 3, 0));
  assert.ok(command('start'));
  advance(1);
  assert.equal(command('start'), false);
  assert.equal(command('sell', 3), false);
  assert.equal(command('pulse'), false);
});

function untilEnd(run) {
  for (let i = 0; i < 600 && run.state.mode === 'wave'; i++) run.advance(0.1);
  assert.notEqual(run.state.mode, 'wave', 'the wave must end');
}
test('waiting costs no health and doing nothing loses the second wave', () => {
  const run = game(),
    { command, state: s, advance } = run;
  for (let i = 0; i < 60; i++) advance(10);
  assert.equal(s.life, maxLife);
  assert.equal(s.wave, 0);
  command('start');
  untilEnd(run);
  assert.equal(s.mode, 'ready');
  assert.notEqual(s.beaconAt, null);
  command('start');
  untilEnd(run);
  assert.equal(s.mode, 'lost');
  assert.equal(s.life, 0);
  assert.equal(command('start'), false);
  assert.equal(command('build', 1, 0), false);
  assert.equal(s.projectiles.length, 0);
});

test('sampling a frame in smaller pieces does not change hits or positions', () => {
  function sample(durations) {
    const events = [];
    const run = game((e) => events.push([e.type, e.time, e.shot?.serial, e.unit?.id]));
    run.command('build', 2, 2);
    run.command('start');
    for (let i = 0; i < 12; i++) for (const dt of durations) run.advance(dt);
    return { state: run.state, events };
  }
  assert.deepEqual(sample([1]), sample([0.08, 0.23, 0.173, 0.017, 0.5]));
  assert.deepEqual(sample([1]), sample(Array.from({ length: 120 }, () => 1 / 120)));
});

test('the pulse affects the current wave and respects its cooldown', () => {
  const run = game(),
    { command, state: s, advance } = run;
  command('build', 2, 1);
  command('start');
  untilEnd(run);
  assert.equal(command('pulse'), false);
  command('start');
  assert.equal(command('pulse'), false);
  advance(2);
  const before = s.active.map((u) => [u, u.life]);
  assert.ok(before.length > 0);
  assert.ok(command('pulse'));
  assert.equal(s.charge, recharge);
  for (const [unit, life] of before) {
    assert.equal(unit.slowed, s.time + 2.5);
    assert.equal(unit.life, Math.max(0, life - 3));
  }
  advance(9);
  advance(4 - step);
  assert.equal(command('pulse'), false);
  advance(step);
  assert.equal(s.charge, 0);
});

test('five waves, every attack type and the last ram can be cleared at full health', () => {
  let boss = 0,
    fired = 0,
    arrived = 0,
    chains = 0;
  const pending = new Set(),
    hits = new Set(),
    kills = new Set();
  const run = game((e, s) => {
    // Slowing the front of the line must not stack carts on the same plank.
    for (let i = 1; i < s.active.length; i++) {
      assert.ok(s.active[i - 1].along - s.active[i].along >= 1.05);
    }
    if (e.type === 'fire') {
      assert.ok(s.active.includes(e.shot.unit));
      const delta = e.time - e.tower.fireAt;
      assert.ok(delta >= -1e-8 && delta < step + 1e-8);
      assert.ok(e.shot.arrive > e.time);
      pending.add(e.shot.serial);
      fired++;
    }
    if (e.type === 'land' || e.type === 'miss') {
      assert.ok(pending.delete(e.shot.serial));
      if (e.type === 'land') hits.add(e.shot.kind);
      arrived++;
    }
    if (e.type === 'chain') {
      assert.notEqual(e.from, e.to);
      assert.ok(Math.hypot(e.from.x - e.to.x, e.from.z - e.to.z) < 2.9);
      chains++;
    }
    if (e.kill) {
      assert.ok(!kills.has(e.unit.id));
      kills.add(e.unit.id);
      if (e.unit.boss) {
        boss++;
        assert.equal(e.amount, 4);
      }
    }
  });
  const { state: s, advance, command } = run;
  const plan = [[[2, 1]], [[1, 0]], [[4, 2], [2]], [[3, 2], [4], [1]], [[2], [0]]];
  let total = 0;
  for (const [index, orders] of plan.entries()) {
    for (const [slot, kind] of orders)
      assert.ok(command(kind === undefined ? 'upgrade' : 'build', slot, kind));
    advance(1);
    assert.ok(command('start'));
    total += waves[index].code.replaceAll('.', '').length;
    untilEnd(run);
    assert.equal(s.kills, total);
    assert.equal(s.mode, index === 4 ? 'won' : 'ready');
    assert.equal(s.life, maxLife);
    assert.equal(s.active.length + s.projectiles.length + s.incoming, 0);
    assert.equal(
      s.gold,
      9 + towers[0].cost + s.earned - s.slots.reduce((n, slot) => n + (slot?.cost ?? 0), 0),
    );
  }
  assert.equal(stats(1, 3).upgrade, null);
  assert.equal(s.slots[2].level, 3);
  assert.equal(s.kills, 73);
  assert.equal(boss, 1);
  assert.ok(chains > 0);
  assert.equal(arrived, fired);
  assert.deepEqual(hits, new Set([0, 1, 2]));
  assert.equal(command('start'), false);
  assert.equal(command('pulse'), false);
});
