import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Object3D, Scene } from 'three';
import { createFxWithRegistry, createRegistry } from '../../runtimes/web/src/game.ts';
import { aim, arrival, cast, delayMs, endMs, height, shots, snippet, task, tickMs } from './story.mjs';

const defs = {};
for (const { flight, burst } of shots) {
  for (const ref of [flight, burst]) {
    const [id, element] = ref.split(':');
    const fx = JSON.parse(readFileSync(new URL('../../effects/' + id + '/toon.fx.json', import.meta.url)));
    assert(Object.hasOwn(fx.elements, element));
    if (ref === burst) assert.equal(fx.phases.find((p) => p.name === 'impact')?.start, 0);
    defs[id + '/toon'] = fx;
  }
}
test('The comparison explosion has a 100 ms anticipation', () => {
  const fx = JSON.parse(readFileSync(new URL('../../effects/explosion/small/toon.fx.json', import.meta.url)));
  assert.equal(fx.phases.find((p) => p.name === 'impact').start, 0.1);
});
const registry = createRegistry(defs);
for (const shot of shots) {
  const fxir = registry.get(shot.flight.split(':')[0], 'toon');
  for (const lift of [0, 1.2])
    for (const mode of ['hit', 'timer']) {
      test(shot.key + ', lift ' + lift + ', burst on ' + mode, () => {
        const scene = new Scene(),
          target = new Object3D();
        scene.add(target);
        // Exercise the real effect clock and targets without a canvas.
        const fx = createFxWithRegistry({ scene, renderer: { isWebGLRenderer: true }, registry });
        const started = [],
          play = fx.play.bind(fx);
        fx.play = (ref, options) => {
          started.push(ref);
          return play(ref, options);
        };
        try {
          const expected = arrival(shot, fxir);
          const track = cast(fx, shot, target, mode, lift);
          track.advance(delayMs - tickMs);
          assert.equal(track.burst, undefined);
          track.advance(delayMs);
          if (mode === 'timer') {
            assert.equal(track.burst.ms, delayMs);
            assert.deepEqual(track.burst.position, target.position.toArray());
          }
          track.advance(expected - tickMs);
          assert.equal(track.hit, undefined);
          if (mode === 'hit') assert.equal(track.burst, undefined);
          track.advance(expected);
          assert.equal(track.hit.ms, expected);
          const end = [...aim];
          if (shot.key === 'homing') end[1] = height(expected, lift);
          assert.deepEqual(track.hit.position, end);
          if (mode === 'hit') assert.deepEqual(track.burst, track.hit);
          track.advance(endMs);
          assert.deepEqual(started, [shot.flight, shot.burst]);
          // Replay in the same scene after all effects expire.
          const second = cast(fx, shot, target, mode, 0);
          second.advance(endMs);
          assert.deepEqual(second.hit.position, aim);
          assert.deepEqual(started, [shot.flight, shot.burst, shot.flight, shot.burst]);
          assert.throws(() => track.advance(0));
        } finally {
          fx.dispose();
        }
        assert.deepEqual(scene.children, [target]);
      });
    }
}
test('Each task matches the selected event code', () => {
  for (const shot of shots)
    for (const engine of ['unity', 'three']) {
      const code = snippet(shot, engine);
      assert(task(shot, engine).includes(code));
      assert(code.includes(shot.flight.split(':')[0]) && code.includes(shot.burst.split(':')[0]));
      assert.match(code, engine === 'unity' ? /hit\.Position/ : /at: position/);
    }
  assert.throws(() => snippet({ flight: 'unknown' }, 'three'));
});
