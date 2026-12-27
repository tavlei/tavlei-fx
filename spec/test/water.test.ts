import { expect, it } from 'vitest';
import { spray, foamRing, surf } from '../src/water';
const pulse = { id: 'tide', phase: 'impact' as const, lifetime: 0.92 };
it('places the vertical apex halfway through a ballistic splash', () => {
  const drops = spray({ ...pulse, height: 0.67 });
  const t = pulse.lifetime / 2;
  const y = (s: number) => drops.velocity![1] * s - drops.gravity! * s * s * 0.5;
  expect(y(t)).toBeCloseTo(0.67, 6);
  expect(y(t * 2)).toBeCloseTo(0, 6);
  expect(() => spray({ ...pulse, lifetime: 0 })).toThrow();
});
it('gives each kind of water the expected shape', () => {
  expect(foamRing({ ...pulse, size: 1.58 }).render.mode).toBe('horizontal');
  for (const mode of ['lip', 'column', 'cap'] as const) {
    const m = surf({ ...pulse, mode, height: 0.662, radius: 0.38 });
    expect(m.render.mesh).toMatchObject({ procedural: mode === 'cap' ? 'dome' : 'cone' });
  }
});
