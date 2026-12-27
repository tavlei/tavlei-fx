import { expect, it } from 'vitest';
import { avenue, jet, droplets } from '../src/currents';
import { at, fade, part, glow } from '../src/layers';
import { carried } from '../src/bands';
it('aims every carrier and its child along the same axis', () => {
  const path = avenue(7, 2.051, 0.621, (p, time, i) =>
    at(
      p,
      part({
        id: 'step_' + i,
        phase: 'release',
        size: 0.14,
        lifetime: 0.631,
        color: fade('#fbcd72'),
        render: glow(),
      }),
      time,
    ),
  );
  expect(path).toHaveLength(14);
  expect(path.every((e) => e.anchor === 'source' && e.aim)).toBe(true);
  const end = path.at(-2)!;
  expect(carried(end.velocity!, 0.05)[0]).toBeCloseTo(2.051);
  expect(end.bursts[0]!.time).toBeCloseTo(0.621);
  expect(() => avenue(1, 0.5, 0.6, () => [])).toThrow();
});
it('leaves capacity for a slow step and rejects a backwards spray', () => {
  const plume = jet('gas', 46, [2, 0.03, 0], 0.5, 0.1, 18, fade('#cef1ef'), glow());
  expect(plume.maxParticles).toBeGreaterThan(23);
  expect(plume.anchor).toBe('source');
  expect(() => jet('gas', 1, [-1, 0, 0], 1, 1, 2, fade('#cef1ef'), glow())).toThrow();
});
it('drops falling on the surface lose height and speed', () => {
  const beads = droplets('bead', 7, 0.994, 2, 0.131, 5, 0.962, fade('#e2fafe')).filter((e) => e.sub);
  expect(beads).toHaveLength(7);
  for (const drop of beads) {
    expect(drop.gravity).toBeGreaterThan(0);
    expect(drop.velocity![1]).toBeGreaterThan(0);
    expect(drop.collision!.bounce).toBeLessThan(0.2);
  }
});
