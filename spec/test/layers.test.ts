import { it, expect } from 'vitest';
import { at, part, paint, fade, phases, radial, stroke } from '../src/layers';
import { carried } from '../src/bands';
const dot = part({
  id: 'seed',
  phase: 'impact',
  lifetime: 1,
  size: 0.08,
  color: fade('#bb4422'),
  render: paint('disc'),
});
it('places a burst after a known number of rig steps without a second phase', () => {
  const [carrier, payload] = at([1, 2, -0.25], dot, 0.12);
  expect(carried(carrier!.velocity!, carrier!.lifetime as number)).toEqual([1, 2, -0.25]);
  expect(carrier!.bursts).toEqual([{ time: 0.12, count: 1 }]);
  expect(carrier!.subEmitters).toEqual([{ trigger: 'death', emitter: payload!.id }]);
  expect(payload!.phase).toBeUndefined();
  expect(payload!.sub).toBe(true);
  expect(() => at([0, 0, 0], { ...dot, rate: 1 })).toThrow();
});
it('keeps loop timing independent of a proc and computes a stroke in world units', () => {
  expect(phases(['loop', 3], ['proc', 0.6], ['outro', 3.2]).map((p) => p.start)).toEqual([0, 0, 3]);
  expect(radial(Math.PI / 2, 1)).toEqual([0, 0, 1]);
  const line = stroke('mark', 'impact', [0, 0, 0], [1, 0, 0], 0.05, 0.2, fade('#ffffff'));
  expect(line[1]!.render.stretch! * 0.016).toBeCloseTo(1);
});
