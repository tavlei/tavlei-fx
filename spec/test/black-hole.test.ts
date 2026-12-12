import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import type { Fxir } from '../src/fxir';

const path = new URL('../../effects/vortex/black_hole/realistic.fx.json', import.meta.url);
const hole: Fxir = JSON.parse(readFileSync(path, 'utf8'));

it('keeps the realistic black hole opaque even when only one core disc survives', () => {
  const core = hole.emitters.find(e => e.id === 'core')!;
  expect(core.phase).toBe('loop');
  expect(core.colorOverLifetime.map(key => key.a)).toEqual([1, 1, 1]);
});
