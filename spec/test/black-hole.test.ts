import { expect, it } from 'vitest';
import hole from '../../effects/vortex/black_hole/realistic.fx';

it('keeps the realistic black hole opaque even when only one core disc survives', () => {
  const core = hole.emitters.find(e => e.id === 'core')!;
  expect(core.phase).toBe('loop');
  expect(core.colorOverLifetime.map(key => key.a)).toEqual([1, 1, 1]);
});
