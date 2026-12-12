import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import type { Fxir } from '../src/fxir';

const path = new URL('../../effects/vortex/black_hole/realistic.fx.json', import.meta.url);
const hole: Fxir = JSON.parse(readFileSync(path, 'utf8'));

const core = hole.emitters.find(e => e.id === 'core')!;

it('covers the next emission even with a late simulation step', () => {
  expect(core.phase).toBe('loop');
  expect(core.bursts).toContainEqual({ time: 0, count: 1 });
  const life = Number(core.lifetime);
  expect(core.maxParticles).toBeGreaterThan(Math.ceil(core.rate * life));
  const [start, hold] = core.colorOverLifetime;
  expect([start!.t, start!.a, hold!.a]).toEqual([0, 1, 1]);
  for (const hz of [30, 60, 120]) {
    expect(hold!.t * life).toBeGreaterThan(1 / core.rate + 1 / hz);
  }
});

it('fades the last core disc to transparent after emission stops', () => {
  expect(core.colorOverLifetime.at(-1)).toMatchObject({ t: 1, a: 0 });
});
