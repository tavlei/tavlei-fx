import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { type Fxir, validateFxir } from '../src/index';

function read(name: string): Fxir {
  return JSON.parse(readFileSync(new URL(`../../effects/${name}/realistic.fx.json`, import.meta.url), 'utf8'));
}

for (const [id, ring] of [['cast/charge', 'release'], ['projectile/orb', 'hit_ring']] as const) {
  it(id + ' retains plasma and ring contrast on bright ground', () => {
    const fx = read(id);
    expect(validateFxir(fx).ok).toBe(true);
    for (const layer of ['plasma', ring]) {
      expect(fx.emitters.find(e => e.id === layer)!.render.blend).toBe('alpha');
    }
  });
}
