import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { type Fxir, validateFxir } from '../src/index';

function nova(name: string): Fxir {
  return JSON.parse(readFileSync(new URL(`../../effects/nova/${name}/realistic.fx.json`, import.meta.url), 'utf8'));
}

for (const name of ['pulse', 'ring', 'shockwave']) {
  it(`${name} ends all bursts inside its one-shot duration`, () => {
    const fx = nova(name);
    expect(validateFxir(fx).ok).toBe(true);
    for (const e of fx.emitters) {
      const start = fx.phases.find(p => p.name === e.phase)!.start;
      const life = Array.isArray(e.lifetime) ? e.lifetime[1] : e.lifetime;
      for (const burst of e.bursts) expect(start + burst.time + life).toBeLessThanOrEqual(fx.duration + 1e-8);
    }
  });
}

it('frost recoils before blooming again, with low-alpha matte suppression', () => {
  const fx = nova('pulse');
  const sizes = fx.emitters.find(e => e.id === 'frost')!.sizeOverLifetime!.map(k => k[1]);
  expect(sizes[1]).toBeGreaterThan(sizes[2]!);
  expect(sizes[3]).toBeGreaterThan(sizes[1]!);
  expect(fx.materials!.clip!.nodes).toContainEqual(expect.objectContaining({ node: 'ramp', input: 'alpha' }));
});

it('ring stays hollow and the blue trough outlives its crest', () => {
  const { emitters } = nova('ring');
  const trough = emitters.find(e => e.id === 'backing')!;
  expect(trough.render).toMatchObject({ texture: 'ring', blend: 'alpha', mode: 'horizontal' });
  expect(Number(trough.lifetime)).toBeGreaterThan(Number(emitters.find(e => e.id === 'front')!.lifetime));
});

it('shockwave has a delayed second discharge and a coloured core', () => {
  const { emitters } = nova('shockwave');
  expect(emitters.find(e => e.id === 'ring_wide')!.phase).toBe('hold');
  expect(emitters.find(e => e.id === 'burst')!.render).toMatchObject({ mode: 'billboard', blend: 'alpha' });
});
