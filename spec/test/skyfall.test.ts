import { expect, it } from 'vitest';
import { carried } from '../src/bands';
import { plunge, descent, prop } from '../src/skyfall';
import type { Vec3 } from '../src/fxir';

it('steers a falling prop to the same point on the last live simulation step', () => {
  const start: Vec3 = [-1.4, 1.77, -0.12],
    end: Vec3 = [0.15, 0.087, 0.21];
  for (const flight of [0.24, 0.35, 0.523, 0.8]) {
    const v = descent(start, end, flight, 9.81),
      d = carried(v, flight, 9.81);
    for (let k = 0; k < 3; k++) expect(start[k]! + d[k]!).toBeCloseTo(end[k]!, 6);
  }
  expect(() => descent(start, end, 0, 0)).toThrow();
  expect(() => descent(start, end, Infinity, 9)).toThrow();
});
it('preserves orientation, contact time and mesh across the handoff', () => {
  const shot = plunge({
    id: 'arrow',
    model: 'fletched_arrow',
    top: [-0.3, 2, 0],
    foot: [0, 0, 0],
    size: 1,
    turn: [0, 0, 17],
    lead: 0.47,
    flight: 0.31,
    delay: 0.26,
    hang: 0.92,
  });
  expect(shot[0]!.phase).toBe('telegraph');
  expect(shot[0]!.bursts[0]!.time).toBe(0.42);
  expect(shot[2]!.phase).toBe('impact');
  expect(shot[2]!.bursts[0]!.time).toBe(0.26);
  expect(shot[3]!.render.mesh).toEqual(shot[1]!.render.mesh);
  expect(shot[3]!.rotation3d).toEqual(shot[1]!.rotation3d);
  expect(prop('basalt').texture).toEqual({ file: 'textures/procedural/forge_stone.png' });
  expect(prop('smith_anvil').mesh).toEqual({ file: 'meshes/smith_anvil.mesh.json' });
});
