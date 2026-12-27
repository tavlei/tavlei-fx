import { expect, it } from 'vitest';
import { front, shunt, tongues, rainColumn, ringSpray, cycle16 } from '../src/rupture';
import { fade, part, paint } from '../src/layers';
const tint = fade('#a7c7ee', '#69819e');
it('lets the pressure front outrun debris and emits an even radial fan', () => {
  const air = front('air', 3, 0.7, tint),
    earth = front('grit', 3, 0.7, tint, 0, true);
  expect(air.sizeOverLifetime![1]![0]).toBeLessThan(earth.sizeOverLifetime![1]![0]);
  const fan = tongues('spike', 8, 2, 0.12, 0.6, tint);
  expect(fan).toHaveLength(16);
  expect(new Set(fan.map((e) => e.id)).size).toBe(16);
  expect(fan[1]!.velocity![0]).toBe(-fan[9]!.velocity![0]);
  expect(fan[1]!.velocity![2]).toBeCloseTo(-fan[9]!.velocity![2]);
  expect(shunt('slate', 8, 1.84, 0.72, tint)[1]!.collision?.plane).toBe('ground');
  expect(ringSpray('drops', 5, 0.96, 1.4, tint)).toHaveLength(10);
  expect(cycle16(3)).toEqual({ cols: 4, rows: 4, mode: 'lifetime', cycles: 3 });
});
it('times a secondary splash from the fall duration and height', () => {
  const splash = part({
    id: 'land',
    phase: 'impact',
    color: tint,
    lifetime: 0.4,
    size: 0.24,
    render: paint('puff'),
  });
  const [leader, drop, mark] = rainColumn('drop', [0.3, 2, 0.1], 0.22, 0.4, 0.04, tint, splash);
  expect(leader!.bursts[0]!.time).toBe(0.22);
  expect(mark!.bursts[0]!.time).toBe(0.62);
  expect(drop!.velocity).toEqual([0, -5, 0]);
  expect(() => rainColumn('bad', [1, 0, 0], 0, 0.5, 0.2, tint, splash)).toThrow();
});
