import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { type Fxir, validateFxir } from '../src/index';

function read(name: string): Fxir {
  return JSON.parse(readFileSync(new URL(`../../effects/status/${name}/realistic.fx.json`, import.meta.url), 'utf8'));
}

it('burn ignites immediately and local tongues expire within the outro', () => {
  const fx = read('burn');
  expect(validateFxir(fx).ok).toBe(true);
  const flame = fx.emitters.find(e => e.id === 'flame')!;
  expect(flame).toMatchObject({ space: 'local', bursts: [{ time: 0, count: 1 }] });
  expect(flame.colorOverLifetime![0]!.a).toBeGreaterThan(0);
  const tongues = fx.emitters.find(e => e.id === 'tongues')!;
  expect(tongues.space).toBe('local');
  const outro = fx.phases!.find(p => p.name === 'outro')!;
  expect(Math.max(...tongues.lifetime as number[])).toBeLessThanOrEqual(outro.end - outro.start);
});

it('freeze covers each attached loop facet with a solid texture across its UVs', () => {
  const fx = read('freeze');
  expect(validateFxir(fx).ok).toBe(true);
  const facets = fx.emitters.filter(e => e.id.startsWith('ice_loop_'));
  expect(facets.length).toBeGreaterThan(0);
  for (const e of facets) {
    expect(e).toMatchObject({ space: 'local', render: {
      mode: 'mesh', mesh: { procedural: 'cone' }, texture: { file: 'textures/toon/solid.png' },
    } });
  }
});
