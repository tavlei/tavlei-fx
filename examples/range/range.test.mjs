import test from 'node:test';
import assert from 'node:assert/strict';
import { AnimationClip, Group, Vector3, VectorKeyframeTrack } from 'three';
import { arcBetween, planShot } from './plan-shot.mjs';
import { linkFor, readSettings } from './range.mjs';

function model(name, actions) {
  const child = new Group(),
    scene = new Group();
  child.name = name;
  scene.add(child);
  const animations = actions.map(([id, last, cue]) => {
    const times = cue ? [0, cue, 2] : [0, 0.6, 1.2];
    const keys = [0, 0.4, 0, ...last, 0, 0.4, 0];
    const a = new AnimationClip(id, times.at(-1), [new VectorKeyframeTrack(name + '.position', times, keys)]);
    a.userData = { events: cue ? { release: cue } : {} };
    return a;
  });
  return { scene, animations };
}
function setup(extra = {}) {
  const tower = model('muzzle', [['Fire', [0, 0.5, 0.9], 0.675]]);
  const target = model('bullseye', [
    ['Patrol', [0.26, 0.63, 0.26]],
    ['Hit', [0, 0.1, -0.14]],
  ]);
  const root = new Group();
  root.position.set(-4, 0.7, 1);
  root.scale.setScalar(0.84);
  root.rotation.y = 0.331;
  root.add(tower.scene, target.scene);
  const placeTarget = (p, t) => p.position.set(6, 0, 1.731 * t);
  const shot = planShot(tower, target, { placeTarget, ...extra });
  return { tower, target, shot };
}

test('endpoints, velocity and acceleration agree for a fixed flight time', () => {
  const p = new Vector3(-2, 2, 1),
    q = new Vector3(3, 1, -1);
  for (const f of [0.19, 0.52, 0.879, 1, 2]) {
    for (const g of [0, 9.81, 14]) {
      const arc = arcBetween(p, q, f, g),
        mid = arc.at(f / 2);
      assert.ok(arc.at(f).distanceTo(q) < 1e-9);
      assert.ok(arc.at(-1).equals(p));
      assert.ok(Math.abs(mid.y - (1.5 + (g * f * f) / 8)) < 1e-9);
      assert.ok(
        mid.distanceTo(
          p
            .clone()
            .addScaledVector(arc.velocity, f / 2)
            .add(new Vector3(0, (-g * f * f) / 8, 0)),
        ) < 1e-10,
      );
    }
  }
  assert.throws(() => arcBetween(p, q, 0));
  assert.throws(() => arcBetween(p, q, NaN));
});
test('the old aim misses, the predicted aim reaches the animated point', () => {
  for (const lead of [true, false]) {
    const { shot: plan, tower, target } = setup({ lead });
    assert.equal(plan.connects, lead);
    plan.seek(plan.release);
    assert.ok(
      plan.origin.distanceTo(tower.scene.getObjectByName('muzzle').getWorldPosition(new Vector3())) < 1e-7,
    );
    plan.seek(plan.contact);
    const p = target.scene.getObjectByName('bullseye').getWorldPosition(new Vector3());
    assert.ok(p.distanceTo(plan.atContact) < 1e-7);
    assert.ok(lead ? plan.distance < 1e-7 : plan.distance > 0.81);
    assert.ok(!plan.airborne);
    plan.dispose();
  }
});
test('one slow frame and many short ones emit the same two events in order', () => {
  for (const lead of [true, false]) {
    const { shot } = setup({ lead });
    const both = shot.advance(10);
    assert.deepEqual(
      both.map((e) => e.kind),
      ['release', lead ? 'hit' : 'miss'],
    );
    assert.ok(shot.end);
    assert.deepEqual(shot.advance(0.6), []);
    for (const dt of [1 / 144, 1 / 60, 1 / 24, 0.287, 0.675]) {
      shot.seek(0);
      const events = [];
      while (!shot.end) events.push(...shot.advance(dt));
      assert.deepEqual(events, both);
    }
    shot.seek(shot.release);
    assert.ok(shot.airborne);
    assert.equal(shot.advance(10).length, 1);
    shot.seek(shot.contact);
    assert.deepEqual(shot.advance(0.2), []);
    shot.dispose();
    assert.deepEqual(shot.advance(10), []);
  }
});
test('a bad marker or missing anchor fails before playback', () => {
  const { shot, tower, target } = setup();
  shot.dispose();
  const opts = { placeTarget: () => {} };
  assert.throws(() => planShot(target, tower, opts), /muzzle/);
  assert.throws(() => planShot(tower, target, { ...opts, flight: Infinity }));
  tower.animations[0].userData.events.release = 2.3;
  assert.throws(() => planShot(tower, target, opts), /release/);
});
test('a shared moment keeps its exact position and omits unrelated fields', () => {
  const settings = { tower: 2, target: 3, flight: 0.51, lead: false, lang: 'ru', unknown: 'discard' };
  const url = linkFor(settings, 1.424);
  assert.ok(!url.includes('discard'));
  const { unknown, ...expected } = settings;
  assert.deepEqual(readSettings(new URL(url).search), { ...expected, at: 1.424 });
  assert.equal(readSettings('?flight=.80').flight, 0.8);
  assert.equal(readSettings('?at=.1').at, 0.1);
  assert.equal(readSettings('?at=.').at, null);
  const result = readSettings('?aim=old&target=../../foo&flight=1.4&at=NaN&lang=zh');
  assert.deepEqual(result, { tower: 0, target: 0, lang: 'en', flight: 0.72, lead: true, at: null });
});
