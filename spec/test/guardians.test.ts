import { expect, it } from 'vitest';
import { visitor } from '../src/guardians';
it('attaches both wings on every beat including the entry and exit', () => {
  for (const name of ['drake', 'gryphon', 'silk_moth', 'wyrmling', 'firebird', 'orchid_fae'] as const) {
    const parts = visitor(name, 'swoop', 1.09, 0, 0.713);
    expect(parts.filter((e) => e.render.mesh)).toHaveLength(102);
    for (let i = 0; i < 34; i++) {
      const [body, left, right] = ['animal', 'left', 'right'].map(
        (prefix) => parts.find((e) => e.id === prefix + '_' + i + '_place')!,
      ) as [(typeof parts)[number], (typeof parts)[number], (typeof parts)[number]];
      expect(left.bursts).toEqual(body.bursts);
      expect(right.bursts).toEqual(body.bursts);
      expect(left.velocity![0] + right.velocity![0]).toBeCloseTo(body.velocity![0] * 2, 4);
      expect(left.velocity![1]).toEqual(right.velocity![1]);
    }
  }
});
it('uses a single rigid shape when no wings are present', () => {
  expect(visitor('walrus', 'swim', 1.152, -21, 0.421).filter((e) => e.render.mesh)).toHaveLength(34);
  expect(() => visitor('otter', 'rear', 0, 34, 0.233)).toThrow();
});
