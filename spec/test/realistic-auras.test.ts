import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { carried, type Fxir, validateFxir } from '../src/index';

function read(name: string): Fxir {
  return JSON.parse(readFileSync(new URL(`../../effects/aura/${name}/realistic.fx.json`, import.meta.url), 'utf8'));
}

for (const name of ['halo', 'wings']) {
  it(`${name} has a valid defensive loop`, () => {
    const fx = read(name);
    expect(validateFxir(fx).ok).toBe(true);
    expect(fx.taxonomy).toMatchObject({ lifecycle: 'loop', intensity: 'defensive' });
  });
}

it('wing carriers land symmetrically at the shoulder and fan out above it', () => {
  const { emitters } = read('wings');
  const at = (id: string) => {
    const e = emitters.find(x => x.id === id)!;
    return carried(e.velocity!, Number(e.lifetime));
  };
  const root = at('edge_r_seed');
  expect(root[1]).toBeCloseTo(.36);
  expect(at('f_r0_seed')[1] - root[1]).toBeGreaterThan(.6);
  for (let i = 0; i < 7; i++) {
    const [x,y,z] = at(`f_r${i}_seed`);
    expect(at(`f_l${i}_seed`)).toEqual([-x,y,z]);
  }
});

it('halo follows a tilted orbit and keeps element-specific particles separate', () => {
  const fx = read('halo');
  const arcs = fx.emitters.filter(e => /^arc\d+$/.test(e.id));
  expect(arcs.length).toBeGreaterThan(0);
  for (const e of arcs) {
    expect(e.velocity![1]).toBeCloseTo(-.13 * e.velocity![2], 2);
    expect(fx.elements.fire!.gradients[e.id]!.every(k => k.a === 0)).toBe(true);
    expect(fx.elements.lightning!.gradients[e.id]!.some(k => k.a > 0)).toBe(true);
  }
});
