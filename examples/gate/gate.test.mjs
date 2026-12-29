import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Group, AnimationClip, NumberKeyframeTrack } from 'three';
import { linkSwitches } from './link-switches.mjs';
import { readTime, share } from './switches.mjs';

function props() {
  return [
    [0.764, 1.457],
    [0.622, 1.731],
    [1.278, 1.666],
    [0.841, 1.823],
  ].map(([trigger, ready]) => {
    const motion = new NumberKeyframeTrack('.position[y]', [0, ready, 2.9], [0, ready, ready]);
    const clip = new AnimationClip('Activate', 2.9, [motion]);
    clip.userData.events = { trigger, ready };
    return { scene: new Group(), animations: [clip] };
  });
}
test('only the ready gate permits passage, even on one very long frame', () => {
  const models = props();
  const chain = linkSwitches(models);
  assert.equal(chain.duration, 4.487);
  assert.deepEqual(
    chain.steps.map((s) => s.cue),
    [0.764, 1.386, 2.664, 3.505],
  );
  chain.go(true);
  const opened = chain.update(12);
  assert.deepEqual(
    opened.map((v) => v.index),
    [0, 1, 2, 3],
  );
  assert.ok(opened.every((v) => v.active));
  assert.equal(chain.time, chain.duration);
  assert.equal(chain.open, true);
  assert.deepEqual(chain.update(2), []);
  chain.go(false);
  assert.equal(chain.open, false);
  assert.equal(chain.moving, true);
  const closed = chain.update(7);
  assert.deepEqual(
    closed.map((v) => v.index),
    [3, 2, 1, 0],
  );
  assert.ok(closed.every((v) => !v.active));
  assert.equal(chain.time, 0);
  chain.seek(3.505);
  assert.equal(chain.open, false);
});
test('a cue belongs to the activated side of the boundary', () => {
  const chain = linkSwitches(props());
  chain.go(true);
  assert.deepEqual(chain.update(0.764), [{ index: 0, cue: 0.764, active: true }]);
  chain.go(false);
  chain.go(true);
  assert.deepEqual(chain.update(0.01), []);
  chain.seek(1.386);
  assert.deepEqual(chain.update(0.8), []);
  chain.go(false);
  assert.deepEqual(chain.update(0.622), [{ index: 1, cue: 1.386, active: false }]);
  assert.deepEqual(chain.update(0.001), [{ index: 0, cue: 0.764, active: false }]);
});
test('each interrupted pose retraces its own path and dispose restores the original nodes', () => {
  const models = props();
  const chain = linkSwitches(models);
  const values = () => models.map((x) => x.scene.position.y);
  for (let i = 0; i <= 360; i++) {
    const at = (chain.duration * i) / 360;
    chain.seek(at);
    assert.ok(
      values().every(
        (v, j) =>
          Math.abs(
            v - Math.min(chain.steps[j].end - chain.steps[j].start, Math.max(0, at - chain.steps[j].start)),
          ) < 1e-6,
      ),
    );
    const pose = values();
    chain.go(false);
    assert.deepEqual(values(), pose);
    const dt = Math.min(0.18, at);
    chain.update(dt);
    chain.go(true);
    chain.update(dt);
    assert.ok(values().every((v, j) => Math.abs(v - pose[j]) < 1e-6));
  }
  for (const dt of [0, -1, Infinity, NaN]) assert.deepEqual(chain.update(dt), []);
  chain.dispose();
  chain.dispose();
  chain.go(true);
  chain.seek(2);
  assert.equal(chain.open, false);
  assert.equal(chain.moving, false);
  assert.deepEqual(chain.update(8), []);
  assert.deepEqual(values(), [0, 0, 0, 0]);
});
test('at 15, 24, 30, 60, 120 and 144 Hz the cues cross once in each direction', () => {
  for (const hz of [15, 24, 30, 60, 120, 144]) {
    const chain = linkSwitches(props());
    const events = [];
    for (const on of [true, false]) {
      chain.go(on);
      for (let i = 0; i < 5 * hz; i++) events.push(...chain.update(1 / hz));
    }
    assert.deepEqual(
      events.map((e) => (e.active ? 1 : -1) * (e.index + 1)),
      [1, 2, 3, 4, -4, -3, -2, -1],
    );
  }
});
test('reject missing clips and invalid timing, drop untrusted URL fields', () => {
  assert.throws(() => linkSwitches([]));
  assert.throws(() => linkSwitches([{ scene: new Group(), animations: [] }]));
  for (const ready of [0.5, 4, Infinity, NaN]) {
    const m = props();
    m[2].animations[0].userData.events.ready = ready;
    assert.throws(() => linkSwitches(m));
  }
  for (const query of ['', '?at=-1', '?at=2%0A', '?at=x', '?at=NaN', '?at=Infinity', '?at=1e2'])
    assert.equal(readTime(query, 4.487), 0);
  assert.equal(readTime('?at=99.1', 4.487), 4.487);
  assert.equal(
    share(readTime('?at=1.386&name=example', 4.487)),
    'https://tavlei.github.io/tavlei-fx/guides/owl-gate/?at=1.386',
  );
});
