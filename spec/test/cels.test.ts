import { expect, it } from 'vitest';
import { bands, cel } from '../src/cels';
it('keeps hard breaks within the cross-engine gradient key budget', () => {
  const stops = bands([0, '#fceeff'], [0.25, '#aabbcc'], [0.5, '#cfffaa'], [0.9, '#998822', 0.5]);
  expect(stops.map((k) => k.t)).toEqual([0, 0.25, 0.25, 0.5, 0.5, 0.9, 0.9, 1]);
  expect(() => bands([0.2, '#ff0000'])).toThrow();
});
it('maps cel pages to the authoring grids', () => {
  const p = { id: 'atlas', phase: 'impact', map: 'test', size: 1, lifetime: 2 } as const;
  for (const frames of [1, 12, 16, 24, 32] as const) {
    const s = cel({ ...p, frames }).textureSheet;
    if (frames === 1) expect(s).toBeUndefined();
    else expect(s!.cols * s!.rows).toBe(frames);
  }
});
